import { ArrowRight, ChevronDown, Info, LifeBuoy, Lock, ScanSearch, ShieldCheck } from 'lucide-react';
import { SectionBackBar } from '../components/SectionBackBar';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
  onShowIntro: () => void;
  backLabel: string;
  onBack: () => void;
}

export function AboutPage({ onNavigate, onShowIntro, backLabel, onBack }: AboutPageProps) {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="About SATARK Nepal"
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="about"
        />

        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">About SATARK</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
            Helping people in Nepal pause, verify, and stay safe online
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
            SATARK Nepal (&ldquo;Stay Alert. Stay Safe.&rdquo;) is a public-interest digital safety
            platform designed around everyday online threats in Nepal—including digital wallet
            phishing, fake overseas employment offers, online shopping fraud, and social media
            impersonation.
          </p>
        </div>

        {/* Two-Column Compact Laptop Layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column (7 cols): Core Principles & Scope Accordion */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-navy-900">
                  Practical Checking
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  AI message review in English or Nepali plus local link and Nepal phone pattern
                  checks without opening untrusted URLs.
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-navy-900">
                  Data Minimization
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  No account required. Never asks for passwords, OTPs, MPINs, bank credentials, or
                  citizenship numbers.
                </p>
              </article>

              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-navy-900">
                  Honest Scope
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Never fabricates official statistics, fake community reports, or unverified
                  helpline numbers.
                </p>
              </article>
            </div>

            <details open className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-navy-900">
                <span className="flex items-center gap-2">
                  <Info className="h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
                  <span>What SATARK Nepal Can and Cannot Verify</span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </summary>
              <div className="mt-3 space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-700">
                <p>
                  <strong>AI Message Analysis:</strong> Automated text checks highlight urgency
                  cues and credential requests, but AI can make mistakes and cannot verify sender
                  identity from text alone.
                </p>
                <p>
                  <strong>Phone Number &amp; Link Inspection:</strong> Checks URL structure and
                  Nepal number formatting locally—it does not search external telecom registries or
                  live blocklists.
                </p>
                <p>
                  <strong>Check Before You Trust (Demonstration Search):</strong> Searches clearly
                  labeled demonstration records, an official Cyber Bureau portal reference, and
                  public web search links without scraping private groups or accounts.
                </p>
                <p>
                  <strong>Community Scam Reports (Session Preview):</strong> Allows reading and
                  submitting unverified community reports, redacted screenshots, safety comments,
                  abuse flags, and moderation controls in your current session. Persistent database
                  storage and video uploads remain disabled until secure storage and access controls
                  are ready.
                </p>
              </div>
            </details>
          </div>

          {/* Right Column (5 cols): Quick Actions */}
          <aside className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-navy-900">Explore SATARK Nepal</h2>
            <button
              type="button"
              onClick={() => onNavigate('checker')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
            >
              <span>Open Scam Checker</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('get-help')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-lg border border-amber-200 bg-amber-50/50 px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-amber-50 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-amber-800" aria-hidden="true" />
                <span>I&apos;ve Been Scammed — Get Help</span>
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
            >
              <span>Open Safety Resources</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onShowIntro}
              className="inline-flex min-h-[36px] items-center pt-1 text-xs font-medium text-slate-600 hover:text-navy-900 hover:underline cursor-pointer"
            >
              View welcome screen overview
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
