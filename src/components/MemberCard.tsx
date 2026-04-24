import Link from "next/link";
import type { MemberListItem } from "@/lib/types";
import PartyBadge from "./PartyBadge";
import { cleanMemberName } from "@/lib/format";

export default function MemberCard({ member }: { member: MemberListItem }) {
  const img = member.depiction?.imageUrl;
  const chamber = chamberOf(member);
  return (
    <Link
      href={`/reps/member/${member.bioguideId}`}
      className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={member.name ?? ""}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            no photo
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <PartyBadge party={member.partyName} />
          <span className="text-xs text-slate-500">{chamber}</span>
        </div>
        <h3 className="mt-1 truncate text-base font-semibold text-slate-900">
          {cleanMemberName(member.name)}
        </h3>
        <div className="text-sm text-slate-600">
          {member.state}
          {member.district != null && member.district !== 0
            ? ` · District ${member.district}`
            : ""}
        </div>
      </div>
    </Link>
  );
}

function chamberOf(m: MemberListItem): string {
  const terms = m.terms?.item ?? [];
  if (terms.length === 0) return "";
  const last = terms[terms.length - 1];
  const ch = last.chamber || "";
  if (ch.toLowerCase().startsWith("senate")) return "Senator";
  if (ch.toLowerCase().startsWith("house")) return "Representative";
  return ch;
}
