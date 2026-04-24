"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
      <h2 className="text-lg font-semibold text-rose-900">
        Something went wrong
      </h2>
      <p className="mt-1 text-sm text-rose-800">
        {error.message || "The Congress API may be temporarily unavailable."}
      </p>
      <p className="mt-3 text-xs text-rose-700">
        The Congress.gov API occasionally returns 5xx errors under load. Give
        it a moment and try again.
      </p>
      <button
        onClick={reset}
        className="mt-4 rounded-md bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-rose-700"
      >
        Retry
      </button>
    </div>
  );
}
