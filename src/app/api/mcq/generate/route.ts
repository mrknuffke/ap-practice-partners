import { GoogleGenAI } from "@google/genai";
import { type NextRequest } from "next/server";
import { GEMINI_MODEL, FAST_THINKING } from "@/lib/ai-config";
import { COURSE_BY_SLUG } from '@/constants/courses';
import { loadCedData, buildCedBlock } from "@/lib/ced";
import {
  PEDAGOGY_ADAPTATIONS
} from '@/constants/activeLearning';
import { rateLimit } from "@/lib/rate-limit";
import { FORMATTING_RULES, STIMULUS_RULES, CED_SCOPE_RULES } from "@/lib/prompt-fragments";
import { requireAuth } from "@/lib/auth-guard";

export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth();
    if (authResult instanceof Response) return authResult;

    const limited = rateLimit(req, "generate", authResult);
    if (limited) return limited;

    const { slug, examParam, unit, format, topic: rawTopic } = await req.json();
    const isPassage = format === "passage";
    // Optional focus within the unit, from the tutor's :::mcq tag ("DNA replication").
    const topic = typeof rawTopic === "string" ? rawTopic.trim().slice(0, 200) : "";

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return new Response("API Key not configured", { status: 500 });

    const entry = COURSE_BY_SLUG[slug];
    if (!entry) return new Response(`Unknown course slug: ${slug}`, { status: 400 });

    const cedData = loadCedData(entry, examParam);
    const cedBlock = cedData ? buildCedBlock(cedData, entry, unit) : "";

    const pedagogy = PEDAGOGY_ADAPTATIONS[entry.subjectArea] || "";

    const systemInstruction = `
You are a highly specialized AP Exam Item Writer. Your task is to generate exactly 5 high-quality, stimulus-based Multiple Choice Questions (MCQs) for the following course and unit:

COURSE: ${entry.displayName} ${examParam ? `(${examParam})` : ""}
UNIT: ${unit}
${topic ? `TOPIC FOCUS: ${topic}
Every one of the 5 questions must assess this topic. Use the rest of the unit only as context a question about this topic needs.
` : ""}FORMAT: ${isPassage ? "PASSAGE-BASED (5 questions on one shared stimulus)" : "INDEPENDENT (5 questions each with their own stimulus)"}

${cedBlock}

${pedagogy}

${CED_SCOPE_RULES}

${STIMULUS_RULES}

${FORMATTING_RULES}

GENERAL MCQ RULES:
- Questions must use AP task verbs accurately (Explain, Identify, Predict, Calculate).
- Distractors MUST be plausible and based on common student misconceptions.
- All 4 options (A-D) must be of similar length.
- Randomize the position of the correct answer across A, B, C, and D.

${isPassage ? `PASSAGE-BASED FORMAT:
Generate ONE shared stimulus (a 300–500 word passage, a detailed data table, or a rich experimental scenario with multiple data points). All 5 questions must reference this shared stimulus.
Each question stem should begin with "Based on the passage above," or "According to the data," or similar.

OUTPUT FORMAT — return a JSON object:
{
  "stimulus": "string (the shared passage/data/scenario — markdown allowed, use mermaid or tables for data)",
  "questions": [
    {
      "id": "string",
      "question": "string",
      "options": { "A": "string", "B": "string", "C": "string", "D": "string" },
      "correctAnswer": "A" | "B" | "C" | "D",
      "explanation": "string (concise 2-3 sentence explanation: why the correct answer is right and why key distractors are misconceptions)"
    }
  ]
}` : `INDEPENDENT FORMAT:
Each of the 5 questions has its own short stimulus (a specific data table, a brief scenario with concrete numbers, or a mermaid diagram).

OUTPUT FORMAT — return a JSON array:
[
  {
    "id": "string",
    "stimulus": "string (markdown allowed — must be actual rendered content, not placeholder language)",
    "question": "string",
    "options": { "A": "string", "B": "string", "C": "string", "D": "string" },
    "correctAnswer": "A" | "B" | "C" | "D",
    "explanation": "string (concise 2-3 sentence explanation: why the correct answer is right and why the primary distractor is wrong)"
  }
]`}

Do NOT include any commentary before or after the JSON.
`;

    const ai = new GoogleGenAI({ apiKey });

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: "user", parts: [{ text: `Generate 5 ${isPassage ? "passage-based" : "independent"} MCQs for Unit ${unit} of ${entry.displayName}${topic ? `, all on the topic: ${topic}` : ""}.` }] }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        thinkingConfig: FAST_THINKING,
      }
    });

    const text = result.text;
    return new Response(text, {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: unknown) {
    console.error("MCQ Generation Error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return new Response(message, { status: 500 });
  }
}
