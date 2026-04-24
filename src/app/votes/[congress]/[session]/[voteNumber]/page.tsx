import Link from "next/link";
import { cget } from "@/lib/congress";
import type { MemberVote, VoteDetail, VoteMembersResponse } from "@/lib/types";
import PartyBadge from "@/components/PartyBadge";
import { billLabel, formatDate, voteCastColor } from "@/lib/format";
import type { VotePartyTotal } from "@/lib/types";

function partyLabel(row: VotePartyTotal): string {
  if (typeof row.party === "string") return row.party;
  if (row.party?.name) return row.party.name;
  if (row.voteParty) return row.voteParty;
  return "?";
}

function extractMembers(resp: VoteMembersResponse): MemberVote[] {
  if (resp.results?.members?.length) return resp.results.members;
  const h = resp.houseRollCallVoteMemberVotes;
  if (h?.results?.length) return h.results;
  if (h?.voteMembers?.length) return h.voteMembers;
  return [];
}

export default async function VoteDetailPage({
  params,
}: {
  params: Promise<{ congress: string; session: string; voteNumber: string }>;
}) {
  const { congress, session, voteNumber } = await params;
  const base = `/house-vote/${congress}/${session}/${voteNumber}`;

  const [detailResp, membersResp] = await Promise.all([
    cget<VoteDetail>(base, {}, { revalidate: 600 }),
    cget<VoteMembersResponse>(`${base}/members`, {}, { revalidate: 600 }).catch(
      () => ({} as VoteMembersResponse)
    ),
  ]);

  const v = detailResp.houseRollCallVote;
  const members = extractMembers(membersResp);

  const byParty: Record<string, { yea: number; nay: number; present: number; nv: number }> =
    {};
  for (const m of members) {
    const p = (m.voteParty || "?").toUpperCase();
    byParty[p] ||= { yea: 0, nay: 0, present: 0, nv: 0 };
    const c = (m.voteCast || "").toLowerCase();
    if (c === "yea" || c === "aye" || c === "yes") byParty[p].yea++;
    else if (c === "nay" || c === "no") byParty[p].nay++;
    else if (c === "present") byParty[p].present++;
    else byParty[p].nv++;
  }

  const partyTotals = v.votePartyTotal ?? [];

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/votes" className="text-slate-500 hover:text-slate-800">
          ← Back to votes
        </Link>
      </div>

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
          <span className="font-mono">
            Roll Call #{v.rollCallNumber} · {v.congress}th Congress · Session {v.sessionNumber}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 ${
              (v.result ?? "").toLowerCase().includes("pass") ||
              (v.result ?? "").toLowerCase().includes("agreed")
                ? "bg-emerald-100 text-emerald-800"
                : v.result
                ? "bg-rose-100 text-rose-800"
                : "bg-slate-100"
            }`}
          >
            {v.result ?? "—"}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {v.voteQuestion ?? "—"}
        </h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
          <div>
            <span className="text-xs uppercase tracking-wide text-slate-400">
              Type
            </span>
            <div>{v.voteType ?? "—"}</div>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wide text-slate-400">
              Date
            </span>
            <div>{formatDate(v.startDate)}</div>
          </div>
          {v.legislationNumber && (
            <div>
              <span className="text-xs uppercase tracking-wide text-slate-400">
                Legislation
              </span>
              <div>
                <Link
                  href={`/bills/${v.congress}/${(v.legislationType ?? "").toLowerCase()}/${v.legislationNumber}`}
                  className="underline hover:text-slate-900"
                >
                  {billLabel(v.legislationType ?? "", v.legislationNumber)}
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {(partyTotals.length > 0 || Object.keys(byParty).length > 0) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Party breakdown
          </h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="pb-2">Party</th>
                <th className="pb-2 text-right">Yea</th>
                <th className="pb-2 text-right">Nay</th>
                <th className="pb-2 text-right">Present</th>
                <th className="pb-2 text-right">Not voting</th>
              </tr>
            </thead>
            <tbody>
              {(partyTotals.length > 0
                ? partyTotals.map((p) => ({
                    party: partyLabel(p),
                    yea: p.yeaTotal ?? 0,
                    nay: p.nayTotal ?? 0,
                    present: p.presentTotal ?? 0,
                    nv: p.notVotingTotal ?? 0,
                  }))
                : Object.entries(byParty).map(([party, c]) => ({
                    party,
                    ...c,
                  }))
              ).map((row) => (
                <tr key={row.party} className="border-t border-slate-100">
                  <td className="py-2 font-medium">{row.party}</td>
                  <td className="py-2 text-right">{row.yea}</td>
                  <td className="py-2 text-right">{row.nay}</td>
                  <td className="py-2 text-right">{row.present}</td>
                  <td className="py-2 text-right text-slate-500">{row.nv}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          How each member voted ({members.length})
        </h2>
        {members.length === 0 ? (
          <p className="text-sm text-slate-500">
            Per-member data not available for this vote.
          </p>
        ) : (
          <div className="max-h-[600px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-2">Member</th>
                  <th className="pb-2">Party</th>
                  <th className="pb-2">State</th>
                  <th className="pb-2">Vote</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m, i) => {
                  const id = m.bioguideId || m.bioguideID;
                  const name = `${m.firstName ?? ""} ${m.lastName ?? ""}`.trim();
                  return (
                    <tr
                      key={(id || `${name}-${i}`) + i}
                      className="border-t border-slate-100"
                    >
                      <td className="py-1.5 pr-3">
                        {id ? (
                          <Link
                            href={`/reps/member/${id}`}
                            className="hover:underline"
                          >
                            {name || id}
                          </Link>
                        ) : (
                          name
                        )}
                      </td>
                      <td className="py-1.5 pr-3">
                        <PartyBadge party={m.voteParty} />
                      </td>
                      <td className="py-1.5 pr-3 text-slate-600">
                        {m.voteState ?? ""}
                      </td>
                      <td className="py-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-xs font-medium ${voteCastColor(m.voteCast)}`}
                        >
                          {m.voteCast ?? "—"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
