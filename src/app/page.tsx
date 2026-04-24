import Link from "next/link";

const cards = [
  {
    href: "/bills",
    title: "Recent Bills",
    blurb:
      "What's moving through Congress right now — titles, sponsors, and plain-English summaries.",
    emoji: "📜",
  },
  {
    href: "/reps",
    title: "Find Your Reps",
    blurb:
      "Pick your state and district to see who represents you — senators and representative.",
    emoji: "🗺️",
  },
  {
    href: "/votes",
    title: "House Votes",
    blurb:
      "The latest roll-call votes in the House. See the result and how each member voted.",
    emoji: "🗳️",
  },
  {
    href: "/bills",
    title: "Dig Deeper",
    blurb:
      "Every bill has a full history — sponsors, cosponsors, action timeline, and CRS summary.",
    emoji: "🔎",
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <div className="max-w-2xl">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            119th Congress · 2025–2026
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Congress, for the rest of us.
          </h1>
          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Bills, representatives, and House roll-call votes — displayed so
            you can actually skim them.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/bills"
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Browse recent bills
            </Link>
            <Link
              href="/reps"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Find your reps
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.title + c.href}
            href={c.href}
            className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div className="text-2xl">{c.emoji}</div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900 group-hover:underline">
              {c.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{c.blurb}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
