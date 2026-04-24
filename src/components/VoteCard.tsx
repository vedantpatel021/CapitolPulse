import Link from "next/link";
import type { RollCallVote } from "@/lib/types";
import { formatDate, billLabel } from "@/lib/format";

export default function VoteCard({ vote }: { vote: RollCallVote }) {
  const result = vote.result ?? "";
  const passed = result.toLowerCase().includes("pass") || result.toLowerCase().includes("agreed");
  return (
    <Link
      href={`/votes/${vote.congress}/${vote.sessionNumber}/${vote.rollCallNumber}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="font-mono text-xs font-semibold text-slate-500">
          Roll Call #{vote.rollCallNumber} · Session {vote.sessionNumber}
        </div>
        <span
          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
            passed
              ? "bg-emerald-100 text-emerald-800"
              : result
              ? "bg-rose-100 text-rose-800"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {result || "—"}
        </span>
      </div>
      <div className="mt-2 text-sm font-semibold text-slate-900">
        {vote.legislationNumber
          ? billLabel(vote.legislationType ?? "", vote.legislationNumber)
          : "—"}
      </div>
      <div className="mt-1 text-xs text-slate-500">
        {vote.voteType ?? ""} · {formatDate(vote.startDate)}
      </div>
    </Link>
  );
}
