import { cget } from "@/lib/congress";
import type { BillsResponse } from "@/lib/types";
import BillCard from "@/components/BillCard";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 20;

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const data = await cget<BillsResponse>(
    "/bill",
    { sort: "updateDate desc", limit: PAGE_SIZE, offset },
    { revalidate: 900 }
  );

  const bills = data.bills ?? [];
  const hasNext = Boolean(data.pagination?.next);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Recent Bills</h1>
        <p className="mt-1 text-sm text-slate-600">
          Sorted by most recently updated. Click a bill for sponsors, actions,
          and a plain-language summary.
        </p>
      </header>

      {bills.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No bills returned.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {bills.map((b) => (
            <BillCard
              key={`${b.congress}-${b.type}-${b.number}`}
              bill={b}
            />
          ))}
        </div>
      )}

      <Pagination basePath="/bills" page={page} hasNext={hasNext} />
    </div>
  );
}
