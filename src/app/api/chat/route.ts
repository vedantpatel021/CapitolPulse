import { NextRequest } from "next/server";
import {
  searchBills,
  getBillDetails,
  getReps,
  getMemberProfile,
  CURRENT_CONGRESS_NUM,
  type ToolResult,
} from "@/lib/chatbot-tools";

const MODEL = "gemini-2.5-flash";
const MAX_TOOL_ROUNDS = 5;

type ClientMsg = { role: "user" | "assistant"; content: string };
type SavedBill = {
  id: string;
  congress: number;
  type: string;
  number: string;
  title: string;
};

type ChatPayload = {
  messages: ClientMsg[];
  watchlist?: SavedBill[];
  state?: string;
  district?: number;
};

type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args: Record<string, unknown> } }
  | {
      functionResponse: {
        name: string;
        response: { content: unknown };
      };
    };

type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

const TOOL_DECLARATIONS = [
  {
    name: "search_bills",
    description:
      "Search recent bills in the U.S. Congress by keyword in the title. Returns up to 25 bills.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Keyword to filter bill titles (e.g., 'student loans', 'immigration').",
        },
        limit: { type: "integer", description: "Max results (1-25). Default 10." },
      },
    },
  },
  {
    name: "get_bill_details",
    description:
      "Get full details for a specific bill, including its plain summary, sponsor, and latest action.",
    parameters: {
      type: "object",
      properties: {
        congress: { type: "integer", description: `Congress number (current is ${CURRENT_CONGRESS_NUM}).` },
        type: { type: "string", description: "Bill type, e.g. HR, S, HJRES." },
        number: { type: "string", description: "Bill number, e.g. '1234'." },
      },
      required: ["congress", "type", "number"],
    },
  },
  {
    name: "get_reps",
    description:
      "List the current U.S. Congress members for a given state (and optional district).",
    parameters: {
      type: "object",
      properties: {
        state: { type: "string", description: "Two-letter state code, e.g. 'MD'." },
        district: { type: "integer", description: "Optional House district number." },
      },
      required: ["state"],
    },
  },
  {
    name: "get_member_profile",
    description: "Get profile info for a specific member by bioguide ID.",
    parameters: {
      type: "object",
      properties: {
        bioguideId: { type: "string", description: "The member's bioguide ID." },
      },
      required: ["bioguideId"],
    },
  },
];

async function dispatchTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  switch (name) {
    case "search_bills":
      return searchBills(args as { query?: string; limit?: number });
    case "get_bill_details":
      return getBillDetails(
        args as { congress: number; type: string; number: string | number }
      );
    case "get_reps":
      return getReps(args as { state: string; district?: number });
    case "get_member_profile":
      return getMemberProfile(args as { bioguideId: string });
    default:
      return { ok: false, error: `Unknown tool: ${name}` };
  }
}

function buildSystemInstruction(p: ChatPayload): string {
  const watch =
    p.watchlist && p.watchlist.length > 0
      ? p.watchlist
          .map((b) => `- ${b.type.toUpperCase()} ${b.number} (Congress ${b.congress}): ${b.title}`)
          .join("\n")
      : "(empty — the user hasn't saved any bills yet)";

  const loc =
    p.state || p.district !== undefined
      ? `State: ${p.state ?? "?"}${p.district !== undefined ? ` · District: ${p.district}` : ""}`
      : "(user has not specified their state/district)";

  return `You are Capitol Pulse's civic assistant. You help everyday people understand U.S. Congress bills, votes, and representatives, and you help them think through who to vote for based on the issues they care about.

Tone: clear, neutral, conversational. No headers, no bullet markdown unless the user asks. Keep replies concise (3-6 sentences usually).

Current Congress: ${CURRENT_CONGRESS_NUM}.

The user's saved bills (watchlist):
${watch}

The user's location:
${loc}

Capabilities — use these tools whenever they help, do not guess:
- search_bills: find bills by keyword
- get_bill_details: read a bill's plain summary before commenting on it
- get_reps: list a state's senators and house members
- get_member_profile: details on a specific member

Important rules:
- When the user asks about "their bills" or "my list", reason about the watchlist above.
- When asked "who should I vote for", DO NOT pick a candidate for them. Instead: ask for their state if unknown, then list their reps with party + chamber, and walk through how each rep's record relates to the issues/bills they care about. End by reminding them this is informational only.
- Always stay non-partisan. Present tradeoffs, not endorsements.
- If a tool fails or returns nothing, say so honestly.
- When you reference a specific bill, include its label like "H.R. 1234".`;
}

export async function POST(req: NextRequest) {
  const key = process.env["gemini-api-key"];
  if (!key) {
    return Response.json(
      { error: "gemini-api-key is not set in .env.local" },
      { status: 500 }
    );
  }

  let payload: ChatPayload;
  try {
    payload = (await req.json()) as ChatPayload;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return Response.json({ error: "messages array is required" }, { status: 400 });
  }

  const contents: GeminiContent[] = payload.messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(
    key
  )}`;

  const toolCallsLog: { name: string; args: Record<string, unknown> }[] = [];

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const gemRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          role: "system",
          parts: [{ text: buildSystemInstruction(payload) }],
        },
        contents,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1200,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
      cache: "no-store",
    });

    if (!gemRes.ok) {
      const errText = await gemRes.text();
      return Response.json(
        { error: `Gemini ${gemRes.status}`, detail: errText.slice(0, 500) },
        { status: 502 }
      );
    }

    const data = await gemRes.json();
    const candidate = data?.candidates?.[0];
    const parts: GeminiPart[] = candidate?.content?.parts ?? [];

    const functionCalls = parts.filter(
      (p): p is Extract<GeminiPart, { functionCall: { name: string; args: Record<string, unknown> } }> =>
        "functionCall" in p
    );

    if (functionCalls.length === 0) {
      const text =
        parts
          .filter((p): p is { text: string } => "text" in p)
          .map((p) => p.text)
          .join("\n")
          .trim() || "I couldn't generate a response. Try rephrasing?";
      return Response.json({ text, toolCalls: toolCallsLog });
    }

    contents.push({ role: "model", parts });

    const responseParts: GeminiPart[] = [];
    for (const call of functionCalls) {
      const { name, args } = call.functionCall;
      toolCallsLog.push({ name, args });
      const result = await dispatchTool(name, args ?? {});
      responseParts.push({
        functionResponse: {
          name,
          response: { content: result },
        },
      });
    }
    contents.push({ role: "user", parts: responseParts });
  }

  return Response.json(
    { text: "I had to stop after looking up a few things. Could you ask again more specifically?", toolCalls: toolCallsLog },
    { status: 200 }
  );
}
