import StateDistrictPicker from "@/components/StateDistrictPicker";

export default function RepsLanding() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Find Your Reps</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick your state to see your two senators and all House members.
          Add your district number to jump to your specific representative.
        </p>
      </header>

      <StateDistrictPicker defaultState="MD" />

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
        <strong className="font-semibold text-slate-900">Not sure what district you&apos;re in?</strong>{" "}
        Use{" "}
        <a
          href="https://www.house.gov/representatives/find-your-representative"
          className="underline hover:text-slate-900"
          target="_blank"
          rel="noreferrer"
        >
          house.gov/find-your-representative
        </a>{" "}
        — enter your ZIP and they&apos;ll tell you.
      </div>
    </div>
  );
}
