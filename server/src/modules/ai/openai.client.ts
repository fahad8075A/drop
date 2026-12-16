import OpenAI from "openai";
import { config } from "../../config/index.js";

// Cached client instance
let openaiInstance: OpenAI | null = null;

/**
 * Returns an initialized OpenAI client or null if no valid API key is configured.
 * Never prints or logs the raw API key to console or error streams.
 */
export function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY || config.OPENAI_API_KEY;

  if (!apiKey || apiKey === "your-openai-api-key-here" || apiKey.trim().length === 0) {
    return null;
  }

  if (!openaiInstance) {
    openaiInstance = new OpenAI({
      apiKey: apiKey.trim(),
      timeout: 20000,
      maxRetries: 1,
    });
  }

  return openaiInstance;
}

/**
 * Resolves the target OpenAI model name from environment variables,
 * defaulting to gpt-4o if not specified.
 */
export function getOpenAIModel(): string {
  return process.env.OPENAI_MODEL || config.OPENAI_MODEL || "gpt-4o";
}

/**
 * Fallback models in priority order in case the primary configured model
 * is not yet available on the customer's OpenAI tier.
 */
export const MODEL_FALLBACK_CHAIN = [
  "gpt-5.5",
  "gpt-4o",
  "gpt-4o-mini",
  "gpt-4-turbo",
];

