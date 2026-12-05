import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  MessageSquareQuote,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SectionBackBar } from '../components/SectionBackBar';
import { SCAM_GUIDES } from '../data/nepalScamData';
import type { MessageSource, PageRoute, ScamGuide, ScamGuideCategory } from '../types';

const CATEGORIES: ScamGuideCategory[] = [
  'All',
  'Employment & Jobs',
  'Online Shopping',
  'Banking & Phishing',
  'Social Media',
  'Investments & Giveaways',
];

interface AwarenessPageProps {
  selectedGuideId?: string | null;
  onSelectGuide: (guideId: string | null) => void;
  onTestInChecker: (message: string, source: MessageSource) => void;
  onNavigate: (page: PageRoute) => void;
  backLabel: string;
  onBack: () => void;
}

export function AwarenessPage({
  selectedGuideId,
  onSelectGuide,
  onTestInChecker,
  onNavigate,
  backLabel,
  onBack,
}: AwarenessPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<ScamGuideCategory>('All');
  const [detailSection, setDetailSection] = useState<'works' | 'signs' | 'prevention'>('works');

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SCAM_GUIDES.filter((guide) => {
      const matchesCat = category === 'All' || guide.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        guide.title.toLowerCase().includes(q) ||
        guide.shortSummary.toLowerCase().includes(q) ||
        guide.channels.toLowerCase().includes(q) ||
        guide.exampleMessage.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, category]);

  const activeGuide: ScamGuide | null = useMemo(
    () => SCAM_GUIDES.find((g) => g.id === selectedGuideId) ?? null,
    [selectedGuideId]
  );

  if (activeGuide) {
    const currentIndex = SCAM_GUIDES.findIndex((g) => g.id === activeGuide.id);
    const otherGuides = SCAM_GUIDES.filter((g) => g.id !== activeGuide.id);
    const tabs: ('works' | 'signs' | 'prevention')[] = ['works', 'signs', 'prevention'];

    const handleDetailTabKeyDown = (
      e: React.KeyboardEvent<HTMLButtonElement>,
      currentTab: 'works' | 'signs' | 'prevention'
    ) => {
      const idx = tabs.indexOf(currentTab);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setDetailSection(tabs[(idx + 1) % tabs.length]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setDetailSection(tabs[(idx - 1 + tabs.length) % tabs.length]);
      }
    };

    return (
      <div className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <SectionBackBar
            backLabel={backLabel}
            onBack={onBack}
            sectionTitle={`Category ${currentIndex + 1} of ${SCAM_GUIDES.length}`}
            onEmergencyHelp={() => onNavigate('get-help')}
            currentPage="awareness"
          />

          <div className="border-b border-slate-200 pb-5">
            <p className="text-xs sm:text-sm font-semibold text-teal-700">
              {activeGuide.category} · {activeGuide.channels}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
              {activeGuide.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-600">
              {activeGuide.shortSummary}
            </p>
          </div>

          {/* Two-column compact laptop layout */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Column (7 cols): Tabbed + Expandable Guide Breakdown */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1"
                role="tablist"
                aria-label="Guide sections"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={detailSection === 'works'}
                  onClick={() => setDetailSection('works')}
                  onKeyDown={(e) => handleDetailTabKeyDown(e, 'works')}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    detailSection === 'works'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  1. How it works
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={detailSection === 'signs'}
                  onClick={() => setDetailSection('signs')}
                  onKeyDown={(e) => handleDetailTabKeyDown(e, 'signs')}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    detailSection === 'signs'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  2. Warning signs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={detailSection === 'prevention'}
                  onClick={() => setDetailSection('prevention')}
                  onKeyDown={(e) => handleDetailTabKeyDown(e, 'prevention')}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    detailSection === 'prevention'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  4. Prevention
                </button>
              </div>

              {detailSection === 'works' && (
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="text-base font-semibold text-navy-900">1. How the scam works</h2>
                  <ol className="mt-3 space-y-2.5 text-sm leading-[1.65] text-slate-700">
                    {activeGuide.howItWorks.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-mono text-xs font-semibold text-teal-700 tabular-nums shrink-0">
                          {i + 1}.
                        </span>
                        <span className="break-words">{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {detailSection === 'signs' && (
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-navy-900">
                      2. Common warning signs
                    </h2>
                  </div>
                  <ul className="mt-3 space-y-2.5 text-sm leading-[1.65] text-slate-700">
                    {activeGuide.warningSigns.map((sign, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-700"
                          aria-hidden="true"
                        />
                        <span className="break-words">{sign}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {detailSection === 'prevention' && (
                <section className="rounded-xl border border-teal-200 bg-teal-50/40 p-5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-navy-900">
                      4. Practical prevention steps
                    </h2>
                  </div>
                  <ul className="mt-3 space-y-2.5 text-sm leading-[1.65] text-slate-800">
                    {activeGuide.protectionSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700"
                          aria-hidden="true"
                        />
                        <span className="break-words">{step}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Right Column (5 cols): Fictional Example + Other Categories */}
            <aside className="lg:col-span-5 space-y-4">
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareQuote
                      className="h-4 w-4 text-navy-900 shrink-0"
                      aria-hidden="true"
                    />
                    <h2 className="text-sm font-semibold text-navy-900">3. Fictional example</h2>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {activeGuide.exampleSource}
                  </span>
                </div>

                <blockquote className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs sm:text-sm italic leading-[1.6] text-slate-800 break-words">
                  &ldquo;{activeGuide.exampleMessage}&rdquo;
                </blockquote>

                <button
                  type="button"
                  onClick={() =>
                    onTestInChecker(activeGuide.exampleMessage, activeGuide.exampleSource)
                  }
                  className="mt-3.5 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  <span>Test Example in AI Scam Checker</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </section>

              <details className="rounded-xl border border-slate-200 bg-white p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-navy-900">
                  <span>Switch to another scam category ({otherGuides.length})</span>
                  <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </summary>
                <div className="mt-3 space-y-2">
                  {otherGuides.map((guide) => (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => {
                        onSelectGuide(guide.id);
                        setDetailSection('works');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-left hover:border-teal-700/50 hover:bg-white cursor-pointer"
                    >
                      <span className="truncate text-xs font-semibold text-navy-900">
                        {guide.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </details>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="Scam Awareness"
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="awareness"
        />

        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">Scam Awareness</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
            Common online scams in Nepal and how to spot them
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Select any category below to inspect how the scam works, warning signs, a fictional
            example, and prevention steps.
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="mt-5 flex flex-col gap-3 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter scam categories">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs, shopping, OTP, QR..."
              aria-label="Search scam awareness categories"
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-9 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {filteredGuides.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <BookOpenCheck className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-navy-900">No matching guides found</h2>
            <p className="mt-1 text-sm text-slate-600">
              Try searching for a different keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategory('All');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredGuides.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => {
                  onSelectGuide(guide.id);
                  setDetailSection('works');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-teal-700/60 hover:bg-slate-50/40 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-medium text-teal-700">
                    {guide.category} · {guide.channels}
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-navy-900 leading-snug group-hover:text-teal-700 transition-colors">
                    {guide.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {guide.shortSummary}
                  </p>

                  <p className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-500 tabular-nums">
                    <AlertTriangle
                      className="h-3.5 w-3.5 text-amber-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {guide.warningSigns.length} warning signs · {guide.protectionSteps.length}{' '}
                      prevention steps
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy-900 group-hover:text-teal-700 transition-colors">
                  <span>View full guide</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
