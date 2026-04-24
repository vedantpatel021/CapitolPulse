import { partyShort, partyColor } from "@/lib/format";

export default function PartyBadge({ party }: { party?: string }) {
  const short = partyShort(party);
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${partyColor(
        party
      )}`}
      title={party}
    >
      {short}
    </span>
  );
}
