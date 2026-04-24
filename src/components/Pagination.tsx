import Link from "next/link";

export default function Pagination({
  basePath,
  page,
  hasNext,
  extra = {},
}: {
  basePath: string;
  page: number;
  hasNext: boolean;
  extra?: Record<string, string>;
}) {
  const qs = (p: number) => {
    const sp = new URLSearchParams({ ...extra, page: String(p) });
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav className="mt-6 flex items-center justify-between text-sm">
      <div>
        {page > 1 ? (
          <Link
            href={qs(page - 1)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
          >
            ← Previous
          </Link>
        ) : (
          <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-400">
            ← Previous
          </span>
        )}
      </div>
      <div className="text-slate-500">Page {page}</div>
      <div>
        {hasNext ? (
          <Link
            href={qs(page + 1)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
          >
            Next →
          </Link>
        ) : (
          <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-400">
            Next →
          </span>
        )}
      </div>
    </nav>
  );
}
