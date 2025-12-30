import { OpenAI } from "openai";
import { LLMProvider, LLMResponse } from "./provider.interface";

export class OpenAIProvider implements LLMProvider {
  name = "openai";
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateResponse(
    systemPrompt: string,
    userPrompt: string
  ): Promise<LLMResponse> {
    const resp = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
    });

    const content = resp.choices[0]?.message?.content ?? "{}";
    return { content };
  }
}
