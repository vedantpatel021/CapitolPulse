import { NextRequest } from "next/server";
import { searchBills } from "@/lib/chatbot-tools";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const result = await searchBills({ query: q, limit: 12 });
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 502 });
  }
  return Response.json({ bills: result.data });
}
