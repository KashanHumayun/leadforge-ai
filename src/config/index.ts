import path from "path";
import { config as dotenvConfig } from "dotenv";

// Load .env from project root
const envPath = path.resolve(process.cwd(), ".env");
dotenvConfig({ path: envPath });

export type LLMProviderType = "openai" | "ollama";

const llmProvider = (process.env.LLM_PROVIDER || "openai") as LLMProviderType;

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  llmProvider: llmProvider,
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "neural-chat",
  requestTimeout: 120000, // 2 minutes for LLM response
};
