import { cget, CURRENT_CONGRESS } from "@/lib/congress";
import type {
  BillsResponse,
  BillDetail,
  SummariesResponse,
  MembersResponse,
  MemberDetail,
} from "@/lib/types";

function stripHtml(s: string): string {
  return s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type ToolResult = { ok: true; data: unknown } | { ok: false; error: string };

export async function searchBills(args: {
  query?: string;
  limit?: number;
}): Promise<ToolResult> {
  const limit = Math.min(Math.max(args.limit ?? 10, 1), 25);
  try {
    const data = await cget<BillsResponse>(
      "/bill",
      { sort: "updateDate desc", limit: 50 },
      { revalidate: 900 }
    );
    const q = (args.query ?? "").toLowerCase().trim();
    const bills = (data.bills ?? []).filter((b) =>
      q ? (b.title ?? "").toLowerCase().includes(q) : true
    );
    return {
      ok: true,
      data: bills.slice(0, limit).map((b) => ({
        id: `${b.congress}-${b.type}-${b.number}`,
        congress: b.congress,
        type: b.type,
        number: b.number,
        title: b.title,
        latestAction: b.latestAction?.text,
        latestActionDate: b.latestAction?.actionDate,
      })),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function getBillDetails(args: {
  congress: number;
  type: string;
  number: string | number;
}): Promise<ToolResult> {
  try {
    const path = `/bill/${args.congress}/${args.type.toLowerCase()}/${args.number}`;
    const detail = await cget<BillDetail>(path, {}, { revalidate: 3600 });
    let summaryText = "";
    try {
      const sums = await cget<SummariesResponse>(
        `${path}/summaries`,
        {},
        { revalidate: 3600 }
      );
      const last = sums.summaries?.[sums.summaries.length - 1];
      if (last?.text) summaryText = stripHtml(last.text).slice(0, 2000);
    } catch {
      // summaries may not exist — that's fine
    }
    const b = detail.bill;
    return {
      ok: true,
      data: {
        id: `${b.congress}-${b.type}-${b.number}`,
        title: b.title,
        policyArea: b.policyArea?.name,
        sponsor: b.sponsors?.[0]?.fullName,
        sponsorParty: b.sponsors?.[0]?.party,
        sponsorState: b.sponsors?.[0]?.state,
        latestAction: b.latestAction?.text,
        latestActionDate: b.latestAction?.actionDate,
        summary: summaryText || "No official summary available yet.",
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function getReps(args: {
  state: string;
  district?: number;
}): Promise<ToolResult> {
  try {
    const data = await cget<MembersResponse>(
      `/member/${args.state.toUpperCase()}`,
      { currentMember: "true", limit: 50 },
      { revalidate: 86400 }
    );
    const members = (data.members ?? []).filter((m) => {
      if (args.district === undefined) return true;
      return m.district === args.district || m.district == null;
    });
    return {
      ok: true,
      data: members.map((m) => ({
        bioguideId: m.bioguideId,
        name: m.name,
        party: m.partyName,
        state: m.state,
        district: m.district,
        chamber: m.terms?.item?.[m.terms.item.length - 1]?.chamber,
      })),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function getMemberProfile(args: {
  bioguideId: string;
}): Promise<ToolResult> {
  try {
    const data = await cget<MemberDetail>(
      `/member/${args.bioguideId}`,
      {},
      { revalidate: 86400 }
    );
    const m = data.member;
    return {
      ok: true,
      data: {
        bioguideId: m.bioguideId,
        name: m.directOrderName ?? m.name,
        party: m.partyName,
        state: m.state,
        district: m.district,
        sponsoredCount: m.sponsoredLegislation?.count,
        cosponsoredCount: m.cosponsoredLegislation?.count,
        officialWebsite: m.officialWebsiteUrl,
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export const CURRENT_CONGRESS_NUM = CURRENT_CONGRESS;
