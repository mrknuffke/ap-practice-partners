import { ThinkingLevel, type ThinkingConfig } from "@google/genai";

/**
 * Centralized AI model configuration.
 *
 * Change the default model in one place, or override per-environment
 * with the GEMINI_MODEL env var. Every API route imports from here.
 * When swapping models, also check that GENERATION_THINKING is still valid.
 */

const DEFAULT_MODEL = "gemini-3.8-flash";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || DEFAULT_MODEL;

/**
 * Thinking setting for the question generators (MCQ, FRQ, source packet),
 * where latency matters most. Gemini 3.8 Flash cannot turn thinking off:
 * LOW is its minimum, and MINIMAL or `thinkingBudget: 0` are rejected.
 * Routes that omit this use the model's default level.
 */
export const GENERATION_THINKING: ThinkingConfig = {
  thinkingLevel: ThinkingLevel.LOW,
};
