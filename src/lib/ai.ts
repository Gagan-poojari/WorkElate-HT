import { GoogleGenAI } from "@google/genai";

export const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function isAiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to .env.local and restart the dev server."
    );
  }
  return new GoogleGenAI({ apiKey });
}

export async function generateText(options: {
  prompt: string;
  systemInstruction?: string;
  model?: string;
}): Promise<{ text: string; model: string }> {
  const ai = getAiClient();
  const model = options.model || DEFAULT_MODEL;

  const response = await ai.models.generateContent({
    model,
    contents: options.prompt,
    config: options.systemInstruction
      ? { systemInstruction: options.systemInstruction }
      : undefined,
  });

  return {
    text: response.text ?? "",
    model,
  };
}

export async function generateStructured<T = unknown>(options: {
  prompt: string;
  systemInstruction?: string;
  responseJsonSchema?: Record<string, unknown>;
  model?: string;
}): Promise<{ data: T; model: string }> {
  const ai = getAiClient();
  const model = options.model || DEFAULT_MODEL;

  const response = await ai.models.generateContent({
    model,
    contents: options.prompt,
    config: {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      ...(options.responseJsonSchema
        ? { responseJsonSchema: options.responseJsonSchema }
        : {}),
    },
  });

  const raw = response.text ?? "{}";
  return {
    data: JSON.parse(raw) as T,
    model,
  };
}
