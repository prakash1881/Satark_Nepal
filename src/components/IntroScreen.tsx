import { ArrowRight, BookOpenCheck, LifeBuoy, ScanSearch, ShieldCheck } from 'lucide-react';

interface IntroScreenProps {
  onEnterApp: () => void;
  onEmergencyHelp: () => void;
}

export function IntroScreen({ onEnterApp, onEmergencyHelp }: IntroScreenProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-white text-slate-900">
      {/* Quiet top brand bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-navy-900">
            <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>SATARK Nepal</span>
          </div>
          <button
            type="button"
            onClick={onEmergencyHelp}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LifeBuoy className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>Emergency Help</span>
          </button>
        </div>
      </header>

      {/* Main Welcome Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-teal-700">
            Nepal Digital Safety Platform · Stay Alert. Stay Safe.
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-900 sm:text-5xl sm:leading-[1.12] [text-wrap:balance]">
            Pause and verify before you click, reply, or send money online.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            SATARK Nepal helps individuals and families across Nepal check suspicious messages,
            inspect unfamiliar links and phone numbers, recognize local fraud patterns, and take
            calm next steps if something goes wrong.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onEnterApp}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 whitespace-nowrap cursor-pointer"
            >
              <span>Enter SATARK Nepal</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onEmergencyHelp}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <LifeBuoy className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>I&apos;ve been scammed — get help</span>
            </button>
          </div>
        </div>

        {/* Three calm capability pillars */}
        <div className="mt-12 grid grid-cols-1 gap-5 border-t border-slate-200 pt-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <ScanSearch className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Message, Link &amp; Number Checks</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Review suspicious texts in English or Nepali and inspect lookalike domains without
              opening links.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <BookOpenCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Nepal-Focused Awareness</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Learn how wallet KYC phishing, fake overseas job offers, online shopping fraud, and
              account impersonation work.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <LifeBuoy className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Immediate Recovery Steps</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Clear actions for accidental clicks, money transfers, lost accounts, and preserving
              evidence safely.
            </p>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>SATARK Nepal · Stay Alert. Stay Safe.</span>
          <span>No account required · Never share OTPs, MPINs, or passwords</span>
        </div>
      </footer>
    </div>
  );
}
