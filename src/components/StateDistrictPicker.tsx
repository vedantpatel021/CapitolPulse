"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STATES } from "@/lib/states";

export default function StateDistrictPicker({
  defaultState = "MD",
}: {
  defaultState?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState(defaultState);
  const [district, setDistrict] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const d = district.trim();
    if (d) router.push(`/reps/${state}/${d}`);
    else router.push(`/reps/${state}`);
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          State
        </label>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        >
          {STATES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>
      </div>
      <div className="w-full sm:w-40">
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          District (optional)
        </label>
        <input
          type="number"
          min={0}
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="e.g. 3"
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Find reps
      </button>
    </form>
  );
}
