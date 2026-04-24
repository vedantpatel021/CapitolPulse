import Link from "next/link";
import { cget } from "@/lib/congress";
import type { MemberListItem, MembersResponse } from "@/lib/types";
import { stateName } from "@/lib/states";
import MemberCard from "@/components/MemberCard";
import StateDistrictPicker from "@/components/StateDistrictPicker";

function isSenator(m: MemberListItem): boolean {
  const last = (m.terms?.item ?? []).slice(-1)[0];
  if (last?.chamber?.toLowerCase().includes("senate")) return true;
  return m.district == null;
}

function districtNum(m: MemberListItem): number {
  if (m.district == null) return Number.POSITIVE_INFINITY;
  return m.district;
}

export default async function StateRepsPage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  const code = state.toUpperCase();
  const name = stateName(code) ?? code;

  const data = await cget<MembersResponse>(
    `/member/${code}`,
    { currentMember: "true", limit: 50 },
    { revalidate: 86400, timeoutMs: 25000, retries: 3 }
  );

  const members = (data.members ?? []).slice().sort((a, b) => {
    const aSen = isSenator(a) ? 0 : 1;
    const bSen = isSenator(b) ? 0 : 1;
    if (aSen !== bSen) return aSen - bSen;
    return districtNum(a) - districtNum(b);
  });

  const senators = members.filter(isSenator);
  const reps = members.filter((m) => !isSenator(m));

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/reps" className="text-slate-500 hover:text-slate-800">
          ← Change state
        </Link>
      </div>

      <header>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {code}
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          {name} — Your Representatives in Congress
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {senators.length} senator{senators.length === 1 ? "" : "s"} · {reps.length}{" "}
          House member{reps.length === 1 ? "" : "s"}
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Senate
        </h2>
        {senators.length === 0 ? (
          <p className="text-sm text-slate-500">No senators found.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {senators.map((m) => (
              <MemberCard key={m.bioguideId} member={m} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          House of Representatives
        </h2>
        {reps.length === 0 ? (
          <p className="text-sm text-slate-500">No representatives found.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reps.map((m) => (
              <MemberCard key={m.bioguideId} member={m} />
            ))}
          </div>
        )}
      </section>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Different state?
        </h2>
        <StateDistrictPicker defaultState={code} />
      </div>
    </div>
  );
}
