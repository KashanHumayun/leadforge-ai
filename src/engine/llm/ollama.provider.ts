import { LLMProvider, LLMResponse } from "./provider.interface";
import { config } from "../../config";

export interface OllamaConfig {
  baseUrl: string;
  model: string;
}

export class OllamaProvider implements LLMProvider {
  name = "ollama";
  private baseUrl: string;
  private model: string;

  constructor(config: OllamaConfig) {
    this.baseUrl = config.baseUrl || "http://localhost:11434";
    this.model = config.model || "neural-chat";
  }

  async generateResponse(
    systemPrompt: string,
    userPrompt: string
  ): Promise<LLMResponse> {
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.requestTimeout);

    try {
      const resp = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          prompt: fullPrompt,
          stream: false,
          temperature: 0.4,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        throw new Error(`Ollama error: ${resp.statusText}`);
      }

      const data = (await resp.json()) as { response: string };
      return { content: data.response };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
