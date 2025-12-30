import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

import { config } from "../config";
import { LeadInput, PipelineResult, Prospect } from "./types";
import { LeadSource } from "./sources/source.interface";
import { LLMProvider } from "./llm/provider.interface";
import { OpenAIProvider } from "./llm/openai.provider";
import { OllamaProvider } from "./llm/ollama.provider";
import { enrichProspects } from "./enrich/enrich.mock";
import { safeJoin } from "./utils/text";
import { hasQualityIssues, stripMarkdownJson } from "./utils/quality";
import { createLogger } from "./utils/logger";

const EmailSchema = z.object({
  subject: z.string().min(1),
  body: z.string().min(1),
});

const logger = createLogger("Pipeline");

function loadPrompt(relPath: string): string {
  const p = path.join(process.cwd(), relPath);
  return fs.readFileSync(p, "utf-8");
}

function applyTemplate(template: string, vars: Record<string, string>): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{{${k}}}`, v ?? "");
  }
  return out;
}

function getLLMProvider(): LLMProvider {
  const providerType = config.llmProvider;

  logger.info(`Initializing LLM provider: ${providerType}`);

  if (providerType === "ollama") {
    logger.info("Using Ollama", {
      baseUrl: config.ollamaBaseUrl,
      model: config.ollamaModel,
    });
    return new OllamaProvider({
      baseUrl: config.ollamaBaseUrl,
      model: config.ollamaModel,
    });
  }

  // Default to OpenAI
  if (!config.openaiApiKey) {
    throw new Error("Missing OPENAI_API_KEY in .env");
  }
  logger.info("Using OpenAI with model: gpt-4o-mini");
  return new OpenAIProvider(config.openaiApiKey);
}

export async function runPipeline(input: LeadInput, source: LeadSource): Promise<PipelineResult> {
  logger.info("Starting pipeline", { niche: input.niche, companyUrl: input.companyUrl });

  const llmProvider = getLLMProvider();

  logger.info(`Fetching prospects from source: ${source.name}`);
  const prospectsRaw = await source.fetchProspects(input);
  logger.success(`Fetched ${prospectsRaw.length} prospects`);

  logger.info("Enriching prospects...");
  const prospects = await enrichProspects(prospectsRaw);
  logger.success("Enrichment completed");

  const systemPrompt = loadPrompt("src/prompts/cold-email.system.txt");
  const userTemplate = loadPrompt("src/prompts/cold-email.user.txt");

  const results: PipelineResult["prospects"] = [];

  for (let i = 0; i < prospects.length; i++) {
    const p = prospects[i];
    logger.info(`Processing prospect ${i + 1}/${prospects.length}: ${p.contactName}`);

    const userPrompt = applyTemplate(userTemplate, {
      SENDER_NAME: input.sender.senderName,
      SENDER_COMPANY: input.sender.senderCompany,
      SENDER_ROLE: input.sender.senderRole || "",
      SENDER_WEBSITE: input.sender.senderWebsite || "",
      NICHE: input.niche,
      COMPANY_NAME: p.companyName || "",
      COMPANY_URL: p.companyUrl || "",
      CONTACT_NAME: p.contactName || "",
      ROLE_TITLE: p.roleTitle || "",
      NOTES: safeJoin(p.personalizationNotes),
    });

    try {
      logger.info(`Generating email for ${p.contactName}...`);
      const resp = await llmProvider.generateResponse(systemPrompt, userPrompt);

      let text = stripMarkdownJson(resp.content);
      
      const parsed = EmailSchema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        logger.error("Invalid email format", parsed.error);
        throw new Error("Model returned invalid JSON for email draft");
      }

      // Quality gate: check for common issues
      let finalEmailDraft = parsed.data;
      const qualityCheck = hasQualityIssues(parsed.data.body, p.contactName || "");
      if (qualityCheck.hasIssues) {
        logger.warn(`Quality issues detected for ${p.contactName}: ${qualityCheck.issues.join(", ")}`);
        logger.info(`Retrying with stricter prompt...`);

        // Retry with stricter system prompt
        const stricterSystemPrompt = systemPrompt + "\n\nIMPORTANT: Do NOT use ANY brackets [] or placeholders. Do NOT use 'mention' without specifics.";
        const retryResp = await llmProvider.generateResponse(stricterSystemPrompt, userPrompt);
        
        let retryText = stripMarkdownJson(retryResp.content);
        const retryParsed = EmailSchema.safeParse(JSON.parse(retryText));
        
        if (retryParsed.success) {
          const retryCheck = hasQualityIssues(retryParsed.data.body, p.contactName || "");
          if (!retryCheck.hasIssues) {
            logger.success(`Retry successful for ${p.contactName}`);
            finalEmailDraft = retryParsed.data;
          } else {
            logger.warn(`Retry also had issues, using original`);
          }
        } else {
          logger.warn(`Retry parsing failed, using original`);
        }
      }

      logger.success(`Email generated for ${p.contactName}`);

      results.push({
        ...p,
        emailDraft: finalEmailDraft,
      });
    } catch (err) {
      logger.error(`Failed to generate email for ${p.contactName}`, err);
      throw err;
    }
  }

  logger.success(`Pipeline completed! Generated ${results.length} emails`);
  return { input, prospects: results };
}
