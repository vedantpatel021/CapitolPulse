import { NextRequest } from "next/server";

type ExplainPayload = {
  title?: string;
  policyArea?: string;
  latestAction?: string;
  summaryHtml?: string;
};

const MODEL = "gemini-2.5-flash";

function stripHtml(s: string): string {
  return s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  const key = process.env["gemini-api-key"];
  if (!key) {
    return Response.json(
      { error: "gemini-api-key is not set in .env.local" },
      { status: 500 }
    );
  }

  let body: ExplainPayload;
  try {
    body = (await req.json()) as ExplainPayload;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = body.title?.trim() || "Untitled bill";
  const policyArea = body.policyArea?.trim() || "";
  const latestAction = body.latestAction?.trim() || "";
  const summary = body.summaryHtml ? stripHtml(body.summaryHtml).slice(0, 8000) : "";

  const prompt = `You are explaining a U.S. Congress bill to a regular person who doesn't follow politics closely. Be clear, neutral, and conversational.

Bill title: ${title}
Policy area: ${policyArea || "unspecified"}
Latest action: ${latestAction || "none"}

Official CRS summary (may be empty):
${summary || "Not available."}

Write 3–5 short sentences that cover:
- What this bill would actually do in everyday terms
- Who it affects
- Whether it's likely to become law, based on the latest action

Rules:
- Plain paragraph only. No headers, no bullets, no markdown formatting.
- No hedging phrases like "it's important to note".
- If the CRS summary is missing, do your best from the title alone and say so briefly.
- Stay neutral — don't editorialize.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(
    key
  )}`;

  const gemRes = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 800,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
    cache: "force-cache",
    next: { revalidate: 604800 },
  });

  if (!gemRes.ok) {
    const errText = await gemRes.text();
    return Response.json(
      { error: `Gemini ${gemRes.status}`, detail: errText.slice(0, 400) },
      { status: 502 }
    );
  }

  const data = await gemRes.json();
  const text: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "Gemini returned no text.";

  return Response.json({ text });
}
