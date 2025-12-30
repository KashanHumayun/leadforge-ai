export interface LLMResponse {
  content: string;
}

export interface LLMProvider {
  name: string;
  generateResponse(systemPrompt: string, userPrompt: string): Promise<LLMResponse>;
}
