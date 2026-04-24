"use client";

import { useState } from "react";

type Payload = {
  title?: string;
  policyArea?: string;
  latestAction?: string;
  summaryHtml?: string;
};

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; text: string }
  | { kind: "error"; message: string };

export default function AISummaryButton({ payload }: { payload: Payload }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function run() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({
          kind: "error",
          message: data.error || `Request failed (${res.status})`,
        });
        return;
      }
      setState({ kind: "done", text: data.text });
    } catch (e) {
      setState({
        kind: "error",
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return (
    <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base">✨</span>
            <h3 className="text-sm font-semibold text-violet-900">
              AI plain-English explainer
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-violet-800/70">
            Powered by Gemini. Translates the official summary into something
            you can skim in 10 seconds.
          </p>
        </div>
        {state.kind === "idle" && (
          <button
            onClick={run}
            className="shrink-0 rounded-md bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
          >
            Explain it for me
          </button>
        )}
        {state.kind === "loading" && (
          <span className="shrink-0 rounded-md bg-violet-100 px-3 py-1.5 text-sm font-semibold text-violet-700">
            Thinking…
          </span>
        )}
        {(state.kind === "done" || state.kind === "error") && (
          <button
            onClick={run}
            className="shrink-0 rounded-md border border-violet-300 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-50"
          >
            Regenerate
          </button>
        )}
      </div>

      {state.kind === "loading" && (
        <div className="mt-3 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-violet-200/70" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-violet-200/70" />
          <div className="h-3 w-9/12 animate-pulse rounded bg-violet-200/70" />
        </div>
      )}

      {state.kind === "done" && (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {state.text}
        </p>
      )}

      {state.kind === "error" && (
        <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <strong className="font-semibold">Couldn&apos;t get an explanation:</strong>{" "}
          {state.message}
        </div>
      )}
    </div>
  );
}
