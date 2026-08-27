import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { buildCvSystemPrompt } from "@/lib/cvContext";

type ChatMessage = { role: "user" | "assistant"; content: string };

/**
 * Chat widget endpoint. Answers visitor questions grounded in the CV data
 * under data/*.ts (see lib/cvContext.ts). Requires ANTHROPIC_API_KEY to be
 * set - see README.md "Setting up the AI chat widget".
 */
function isValidHistory(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 20 &&
    value.every(
      (m): m is ChatMessage =>
        !!m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0 &&
        m.content.length <= 2000,
    ) &&
    value[value.length - 1]?.role === "user"
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { messages } = (body ?? {}) as Record<string, unknown>;

  if (!isValidHistory(messages)) {
    return NextResponse.json(
      { error: "A non-empty message history (max 20 turns) ending in a user message is required." },
      { status: 400 },
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "The AI assistant isn't configured yet - please use the contact form instead." },
      { status: 503 },
    );
  }

  const client = new Anthropic();

  try {
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: buildCvSystemPrompt(),
      messages: messages as Anthropic.MessageParam[],
    });

    const reply = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();

    return NextResponse.json({ reply: reply || "Sorry, I couldn't come up with an answer to that." });
  } catch (error) {
    console.error("Chat API error:", error);

    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json({ error: "The AI assistant isn't configured correctly." }, { status: 503 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "The assistant is busy right now - please try again in a moment." },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json({ error: "The assistant hit an error - please try again." }, { status: 502 });
    }
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
