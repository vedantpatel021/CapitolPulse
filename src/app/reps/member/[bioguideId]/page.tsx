import Link from "next/link";
import { cget } from "@/lib/congress";
import type { MemberDetail } from "@/lib/types";
import PartyBadge from "@/components/PartyBadge";
import { cleanMemberName, formatDate } from "@/lib/format";

type SponsoredItem = {
  congress: number;
  introducedDate?: string;
  latestAction?: { actionDate: string; text: string };
  latestTitle?: string;
  number?: string;
  type?: string;
  policyArea?: { name: string };
};
type SponsoredResponse = { sponsoredLegislation?: SponsoredItem[] };

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ bioguideId: string }>;
}) {
  const { bioguideId } = await params;

  const [detail, sponsored] = await Promise.all([
    cget<MemberDetail>(`/member/${bioguideId}`, {}, { revalidate: 86400, timeoutMs: 25000 }),
    cget<SponsoredResponse>(
      `/member/${bioguideId}/sponsored-legislation`,
      { limit: 10 },
      { revalidate: 3600, timeoutMs: 25000 }
    ).catch(() => ({ sponsoredLegislation: [] } as SponsoredResponse)),
  ]);

  const m = detail.member;
  const img = m.depiction?.imageUrl;
  const terms = m.terms?.item ?? [];
  const bills = sponsored.sponsoredLegislation ?? [];

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/reps" className="text-slate-500 hover:text-slate-800">
          ← Find your reps
        </Link>
      </div>

      <header className="flex flex-col items-start gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row">
        <div className="h-44 w-36 shrink-0 overflow-hidden rounded-lg bg-slate-100">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={m.name ?? ""} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
              no photo
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <PartyBadge party={m.partyName} />
            <span className="text-xs text-slate-500">
              {m.state}
              {m.district != null && m.district !== 0
                ? ` · District ${m.district}`
                : ""}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {cleanMemberName(m.directOrderName ?? m.name)}
          </h1>
          {m.officialWebsiteUrl && (
            <a
              href={m.officialWebsiteUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-sm text-slate-600 underline hover:text-slate-900"
            >
              Official website
            </a>
          )}
          {m.addressInformation && (
            <dl className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {m.addressInformation.officeAddress && (
                <Field label="Office">
                  {m.addressInformation.officeAddress}
                </Field>
              )}
              {m.addressInformation.phoneNumber && (
                <Field label="Phone">{m.addressInformation.phoneNumber}</Field>
              )}
            </dl>
          )}
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Terms served
        </h2>
        {terms.length === 0 ? (
          <p className="text-sm text-slate-500">No term data.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {terms.map((t, i) => (
              <li key={i}>
                {t.chamber} · {t.startYear}
                {t.endYear ? `–${t.endYear}` : "–present"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Recent bills sponsored
        </h2>
        {bills.length === 0 ? (
          <p className="text-sm text-slate-500">
            No sponsored legislation in the API response.
          </p>
        ) : (
          <ul className="space-y-3">
            {bills.map((b, i) => {
              const hasSlug = b.type && b.number;
              const key = `${b.congress}-${b.type ?? "?"}-${b.number ?? i}`;
              const body = (
                <>
                  <div className="font-mono text-xs font-semibold text-slate-500">
                    {(b.type ?? "").toUpperCase()} {b.number ?? ""} · {b.congress}th
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-slate-900">
                    {b.latestTitle}
                  </div>
                  {b.latestAction && (
                    <div className="mt-1 text-xs text-slate-500">
                      {formatDate(b.latestAction.actionDate)} · {b.latestAction.text}
                    </div>
                  )}
                </>
              );
              return (
                <li key={key}>
                  {hasSlug ? (
                    <Link
                      href={`/bills/${b.congress}/${b.type!.toLowerCase()}/${b.number}`}
                      className="block rounded-lg border border-slate-200 p-3 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className="block rounded-lg border border-slate-200 p-3">
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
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
