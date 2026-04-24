import { cget, CURRENT_CONGRESS } from "@/lib/congress";
import type { VotesResponse } from "@/lib/types";
import VoteCard from "@/components/VoteCard";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 20;

export default async function VotesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const data = await cget<VotesResponse>(
    `/house-vote/${CURRENT_CONGRESS}`,
    { limit: PAGE_SIZE, offset },
    { revalidate: 600 }
  );

  const votes = (data.houseRollCallVotes ?? [])
    .slice()
    .sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
  const hasNext = Boolean(data.pagination?.next);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">
          House Roll-Call Votes
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {CURRENT_CONGRESS}th Congress. Click a vote for the question, party
          totals, and how each member voted.
        </p>
      </header>

      {votes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No votes returned.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {votes.map((v) => (
            <VoteCard
              key={`${v.congress}-${v.sessionNumber}-${v.rollCallNumber}`}
              vote={v}
            />
          ))}
        </div>
      )}

      <Pagination basePath="/votes" page={page} hasNext={hasNext} />
    </div>
  );
}
