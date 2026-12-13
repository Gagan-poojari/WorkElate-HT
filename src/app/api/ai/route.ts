import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_MODEL,
  generateStructured,
  generateText,
  isAiConfigured,
} from "@/lib/ai";

const DEFAULT_JSON_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          priority: { type: "string", enum: ["low", "medium", "high"] },
          detail: { type: "string" },
        },
        required: ["title", "priority", "detail"],
      },
    },
  },
  required: ["summary", "items"],
};

export async function GET() {
  return NextResponse.json({
    ok: true,
    configured: isAiConfigured(),
    model: DEFAULT_MODEL,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      systemInstruction?: string;
      mode?: "json" | "text";
      schema?: Record<string, unknown>;
    };

    const prompt = body.prompt?.trim();
    if (!prompt) {
      return NextResponse.json(
        { ok: false, error: "Prompt is required." },
        { status: 400 }
      );
    }

    if (body.mode === "text") {
      const { text, model } = await generateText({
        prompt,
        systemInstruction: body.systemInstruction,
      });
      return NextResponse.json({ ok: true, mode: "text", result: text, model });
    }

    const { data, model } = await generateStructured({
      prompt,
      systemInstruction:
        body.systemInstruction ||
        "Extract clear, actionable items from the input.",
      responseJsonSchema: body.schema || DEFAULT_JSON_SCHEMA,
    });

    return NextResponse.json({ ok: true, mode: "json", result: data, model });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected AI error";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
