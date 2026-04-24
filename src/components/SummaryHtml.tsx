import parse from "html-react-parser";
import { stripCdata } from "@/lib/format";

export default function SummaryHtml({ html }: { html?: string }) {
  if (!html) return null;
  const cleaned = stripCdata(html);
  return (
    <div className="prose prose-sm max-w-none text-slate-800">
      {parse(cleaned)}
    </div>
  );
}
