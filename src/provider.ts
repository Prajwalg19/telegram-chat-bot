import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

// https://ollama.com/v1/chat/completions
export const provider = createOpenAICompatible({
  name: "ollama",
  apiKey: process.env.PROVIDER_API_KEY,
  baseURL: "https://ollama.com/v1",
  includeUsage: true, // Include usage information in streaming responses
});
