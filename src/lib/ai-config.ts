import { ThinkingLevel, type ThinkingConfig } from "@google/genai";

/**
 * Centralized AI model configuration.
 *
 * Change the default model in one place, or override per-environment
 * with the GEMINI_MODEL env var. Every API route imports from here.
 * When swapping models, also check that the thinking levels below are valid.
 */

const DEFAULT_MODEL = "gemini-4-hydrogen";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || DEFAULT_MODEL;

/**
 * Every route sets a thinking level explicitly: Gemini 4 Hydrogen defaults to
 * HIGH, which is slower and bills the extra thinking as output tokens. LOW is
 * its minimum (MINIMAL and `thinkingBudget: 0` are not supported).
 */

/** Tutor chat, question generators, summary, mentor tip: a student is waiting. */
export const FAST_THINKING: ThinkingConfig = {
  thinkingLevel: ThinkingLevel.LOW,
};

/** FRQ, source and oral grading: accuracy matters more than speed. */
export const GRADING_THINKING: ThinkingConfig = {
  thinkingLevel: ThinkingLevel.MEDIUM,
};
