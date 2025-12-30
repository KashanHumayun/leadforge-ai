import { runPipeline } from "../src/engine/pipeline";
import { MockLeadSource } from "../src/engine/sources/mock.source";
import { config } from "../src/config";
import { createLogger } from "../src/engine/utils/logger";

const logger = createLogger("Demo");

async function main() {
  logger.info("🚀 Starting LeadForge AI Demo");
  logger.info("Configuration", { provider: config.llmProvider });

  const source = new MockLeadSource();

  try {
    logger.info("Running pipeline...");
    const result = await runPipeline(
      {
        niche: "b2b_it_services",
        companyUrl: "https://example.com",
        sender: {
          senderName: "Kashan Humayun",
          senderCompany: "LeadForge AI",
          senderRole: "Founder",
          senderWebsite: "https://leadforge.ai"
        }
      },
      source
    );

    logger.success("Demo completed successfully!");
    logger.info("Generated emails:", result);
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    logger.error("Demo failed", err);
    process.exit(1);
  }
}

main();
