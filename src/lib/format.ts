export function formatDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function partyShort(party?: string): "R" | "D" | "I" | "?" {
  if (!party) return "?";
  const p = party.toLowerCase();
  if (p.startsWith("republican") || p === "r") return "R";
  if (p.startsWith("democrat") || p === "d") return "D";
  if (p.startsWith("independent") || p === "i") return "I";
  return "?";
}

export function partyColor(party?: string): string {
  switch (partyShort(party)) {
    case "R":
      return "bg-red-100 text-red-800 ring-red-200";
    case "D":
      return "bg-blue-100 text-blue-800 ring-blue-200";
    case "I":
      return "bg-purple-100 text-purple-800 ring-purple-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

const BILL_TYPE_LABELS: Record<string, string> = {
  HR: "H.R.",
  HJRES: "H.J.Res.",
  HCONRES: "H.Con.Res.",
  HRES: "H.Res.",
  S: "S.",
  SJRES: "S.J.Res.",
  SCONRES: "S.Con.Res.",
  SRES: "S.Res.",
};

export function billLabel(type: string, number: string | number): string {
  const upper = type.toUpperCase();
  const label = BILL_TYPE_LABELS[upper] ?? upper + ".";
  return `${label} ${number}`;
}

export function stripCdata(html: string): string {
  return html.replace(/<!\[CDATA\[|\]\]>/g, "");
}

export function cleanMemberName(name?: string): string {
  if (!name) return "";
  if (name.includes(",")) {
    const [last, rest] = name.split(",", 2);
    return `${rest.trim()} ${last.trim()}`;
  }
  return name;
}

export function voteCastColor(cast?: string): string {
  const c = (cast || "").toLowerCase();
  if (c === "yea" || c === "aye" || c === "yes")
    return "bg-emerald-100 text-emerald-800";
  if (c === "nay" || c === "no") return "bg-rose-100 text-rose-800";
  if (c === "present") return "bg-amber-100 text-amber-800";
  return "bg-slate-100 text-slate-600";
}
