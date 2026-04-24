import Link from "next/link";
import { cget, CURRENT_CONGRESS } from "@/lib/congress";
import type { MembersResponse } from "@/lib/types";
import { stateName } from "@/lib/states";
import MemberCard from "@/components/MemberCard";

export default async function DistrictRepPage({
  params,
}: {
  params: Promise<{ state: string; district: string }>;
}) {
  const { state, district } = await params;
  const code = state.toUpperCase();
  const name = stateName(code) ?? code;
  const d = String(parseInt(district, 10) || 0);

  const data = await cget<MembersResponse>(
    `/member/congress/${CURRENT_CONGRESS}/${code}/${d}`,
    { currentMember: "true" },
    { revalidate: 86400, timeoutMs: 25000, retries: 3 }
  );

  const members = data.members ?? [];

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link
          href={`/reps/${code}`}
          className="text-slate-500 hover:text-slate-800"
        >
          ← All {name} reps
        </Link>
      </div>

      <header>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {name} · District {d}
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Your Representative
        </h1>
      </header>

      {members.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          No member found for this district.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {members.map((m) => (
            <MemberCard key={m.bioguideId} member={m} />
          ))}
        </div>
      )}
    </div>
  );
}
