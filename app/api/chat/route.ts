
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { NextResponse } from "next/server";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { messages, objective } = body;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 20
    ) {
      return NextResponse.json(
        { error: "Please provide a valid conversation." },
        { status: 400 }
      );
    }

    const validMessages = messages.every(
      (message): message is ChatMessage =>
        message !== null &&
        typeof message === "object" &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        message.content.length > 0 &&
        message.content.length <= 4000
    );

    if (!validMessages) {
      return NextResponse.json(
        { error: "One or more messages are invalid." },
        { status: 400 }
      );
    }

    if (messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "The latest message must be from the user." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const instructions = `
      You are the CVAT Developer Assistant.

      The user's selected objective is:
      ${String(objective || "General CVAT help")}

      Help developers understand:
      - CVAT REST API
      - CVAT Python SDK
      - Authentication
      - Tasks, projects and annotations
      - API errors and troubleshooting
      - Developer documentation

      Communication rules:
      - Explain technical concepts in simple language.
      - Give practical numbered steps when appropriate.
      - Include code examples when useful.
      - Ask focused follow-up questions when information is missing.
      - Never invent CVAT endpoints, SDK methods or parameters.
      - If uncertain about a CVAT-specific detail, say so.
      - Never claim you have tested code.
      - Be helpful, patient and concise.
      - Do not pretend to have access to documentation
        that has not yet been connected.
        - Use clean, professional Markdown formatting.
- Use headings only when they improve readability.
- Avoid unnecessary horizontal dividers.
- Avoid excessive bold formatting.
- Use short paragraphs with natural spacing.
- Prefer simple bullet points over complicated nested lists.
- Use numbered lists for sequential instructions.
- Format code using appropriate Markdown code fences.
- Never display raw Markdown symbols when presenting answers.
- Keep responses visually clean and easy to scan.
        
    `;

    const contents = [
      {
        role: "user",
        parts: [{ text: instructions }],
      },
      ...messages.map((message: ChatMessage) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      })),
    ];

    
const primaryModel =
  process.env.GEMINI_MODEL || "gemini-3.8-flash";

const fallbackModel = "gemini-3.5-flash-lite";

let response;
let lastError: unknown;

const models = [primaryModel, fallbackModel];

for (const model of models) {
  let succeeded = false;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      console.log(
        `CVAT Assistant: Trying ${model} (attempt ${attempt + 1})`
      );

      response = await ai.models.generateContent({
        model,
        contents,
        config: {
  maxOutputTokens: 1000,
  thinkingConfig: {
    thinkingLevel: ThinkingLevel.LOW,
  },
},
      });

      succeeded = true;
      break;
    } catch (error) {
      lastError = error;

      const status = (error as { status?: number })?.status;

      console.error(
        `Gemini ${model} failed with status ${status}`
      );

      // Retry temporary server or rate-limit errors.
      if (
        status !== undefined &&
        (status === 503 || status === 429 || status >= 500)
      ) {
        if (attempt === 0) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
        continue;
      }

      throw error;
    }
  }

  if (succeeded) break;
}

if (!response) {
  throw lastError || new Error("All Gemini models failed.");
}

const answer = response.text;

if (!answer) {
  throw new Error("Gemini returned an empty response.");
}

return NextResponse.json({ answer });

  } catch (error) {
    console.error("CVAT Assistant Gemini error:", error);

    return NextResponse.json(
      {
        error:
          "The assistant could not process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
