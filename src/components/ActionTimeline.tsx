import type { BillAction } from "@/lib/types";
import { formatDate } from "@/lib/format";

export default function ActionTimeline({ actions }: { actions: BillAction[] }) {
  if (!actions.length) {
    return <div className="text-sm text-slate-500">No actions yet.</div>;
  }
  return (
    <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
      {actions.map((a, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-slate-300 bg-white" />
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {formatDate(a.actionDate)}
            {a.type ? (
              <span className="ml-2 font-normal normal-case text-slate-400">
                · {typeof a.type === "string" ? a.type : a.type.name || a.type.type || ""}
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 text-sm text-slate-800">{a.text}</div>
        </li>
      ))}
    </ol>
  );
}
