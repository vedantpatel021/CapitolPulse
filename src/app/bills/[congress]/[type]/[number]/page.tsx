import Link from "next/link";
import { cget } from "@/lib/congress";
import type {
  ActionsResponse,
  BillDetail,
  CosponsorsResponse,
  SummariesResponse,
} from "@/lib/types";
import ActionTimeline from "@/components/ActionTimeline";
import SummaryHtml from "@/components/SummaryHtml";
import PartyBadge from "@/components/PartyBadge";
import AISummaryButton from "@/components/AISummaryButton";
import { billLabel, cleanMemberName, formatDate } from "@/lib/format";

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ congress: string; type: string; number: string }>;
}) {
  const { congress, type, number } = await params;
  const basePath = `/bill/${congress}/${type}/${number}`;

  const [detail, actions, cosponsors, summaries] = await Promise.all([
    cget<BillDetail>(basePath, {}, { revalidate: 1800 }),
    cget<ActionsResponse>(`${basePath}/actions`, { limit: 30 }, { revalidate: 1800 }).catch(
      () => ({ actions: [] } as ActionsResponse)
    ),
    cget<CosponsorsResponse>(
      `${basePath}/cosponsors`,
      { limit: 20 },
      { revalidate: 3600 }
    ).catch(() => ({ cosponsors: [] } as CosponsorsResponse)),
    cget<SummariesResponse>(
      `${basePath}/summaries`,
      {},
      { revalidate: 3600 }
    ).catch(() => ({ summaries: [] } as SummariesResponse)),
  ]);

  const b = detail.bill;
  const sponsor = (b.sponsors ?? [])[0];
  const cosCount = b.cosponsors?.count ?? cosponsors.cosponsors.length;
  const latestSummary = (summaries.summaries ?? []).slice(-1)[0];

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/bills" className="text-slate-500 hover:text-slate-800">
          ← Back to bills
        </Link>
      </div>

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="font-mono text-xs font-semibold text-slate-500">
          {billLabel(b.type, b.number)} · {b.congress}th Congress
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {b.title}
        </h1>
        {b.policyArea?.name && (
          <div className="mt-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            {b.policyArea.name}
          </div>
        )}
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <Field label="Introduced">{formatDate(b.introducedDate)}</Field>
          <Field label="Origin chamber">{b.originChamber ?? "—"}</Field>
          <Field label="Cosponsors">{cosCount}</Field>
        </dl>
        {b.latestAction && (
          <div className="mt-4 rounded-lg bg-slate-50 p-3">
            <div className="text-xs uppercase tracking-wide text-slate-500">
              Latest action · {formatDate(b.latestAction.actionDate)}
            </div>
            <div className="mt-0.5 text-sm text-slate-800">
              {b.latestAction.text}
            </div>
          </div>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <AISummaryButton
            payload={{
              title: b.title,
              policyArea: b.policyArea?.name,
              latestAction: b.latestAction?.text,
              summaryHtml: latestSummary?.text,
            }}
          />

          <Section title="Plain-language summary (CRS)">
            {latestSummary?.text ? (
              <>
                {latestSummary.actionDesc && (
                  <div className="mb-2 text-xs uppercase tracking-wide text-slate-500">
                    Stage: {latestSummary.actionDesc}
                    {latestSummary.actionDate
                      ? ` · ${formatDate(latestSummary.actionDate)}`
                      : ""}
                  </div>
                )}
                <SummaryHtml html={latestSummary.text} />
              </>
            ) : (
              <p className="text-sm text-slate-500">
                No summary is available yet. Summaries are written by the
                Congressional Research Service and usually appear after a bill
                is introduced.
              </p>
            )}
          </Section>

          <Section title={`Actions (${actions.actions.length})`}>
            <ActionTimeline actions={actions.actions} />
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Sponsor">
            {sponsor ? (
              <div className="flex items-start gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <PartyBadge party={sponsor.party} />
                    <span className="text-xs text-slate-500">
                      {sponsor.state}
                      {sponsor.district != null
                        ? ` · Dist ${sponsor.district}`
                        : ""}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-slate-900">
                    {cleanMemberName(sponsor.fullName ?? sponsor.lastName)}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No sponsor listed.</p>
            )}
          </Section>

          <Section title={`Cosponsors (${cosCount})`}>
            {cosponsors.cosponsors.length === 0 ? (
              <p className="text-sm text-slate-500">None.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {cosponsors.cosponsors.slice(0, 15).map((c) => (
                  <li
                    key={c.bioguideId}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <PartyBadge party={c.party} />
                      <span className="truncate">
                        {cleanMemberName(c.fullName ?? c.lastName)}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {c.state}
                      {c.district != null ? `-${c.district}` : ""}
                    </span>
                  </li>
                ))}
                {cosponsors.cosponsors.length > 15 && (
                  <li className="pt-1 text-xs text-slate-500">
                    +{cosponsors.cosponsors.length - 15} more…
                  </li>
                )}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-0.5 text-slate-800">{children}</dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h2>
      {children}
    </section>
  );
}
