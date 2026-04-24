import Link from "next/link";
import type { BillListItem } from "@/lib/types";
import { billLabel, formatDate } from "@/lib/format";

export default function BillCard({ bill }: { bill: BillListItem }) {
  const href = `/bills/${bill.congress}/${bill.type.toLowerCase()}/${bill.number}`;
  return (
    <Link
      href={href}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="font-mono text-xs font-semibold text-slate-500">
          {billLabel(bill.type, bill.number)}
        </div>
        <div className="text-xs text-slate-500">
          {bill.originChamber ?? ""}
        </div>
      </div>
      <h3 className="mt-1 text-base font-semibold leading-snug text-slate-900">
        {bill.title}
      </h3>
      {bill.latestAction && (
        <div className="mt-3 text-sm text-slate-600">
          <div className="text-xs uppercase tracking-wide text-slate-400">
            Latest action · {formatDate(bill.latestAction.actionDate)}
          </div>
          <div className="mt-0.5 line-clamp-2">{bill.latestAction.text}</div>
        </div>
      )}
    </Link>
  );
}
