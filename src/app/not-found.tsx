import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl font-medium text-[#1C1C1C]">
        This story has wandered off.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#6E6A63]">
        The editorial feature or curated find you are looking for is not here.
        Return to Issue 14 to explore our latest interior stories.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1C1C1C] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#C86D51]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Return to CATASTROPHY</span>
      </Link>
    </div>
  );
}
