import { useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Flag,
  Info,
  LifeBuoy,
  Link2,
  MessageSquareWarning,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { ScamCheckerWidget } from '../components/ScamCheckerWidget';
import { SCAM_GUIDES } from '../data/nepalScamData';
import type {
  CheckedHistoryItem,
  CheckerDraft,
  CheckerMode,
  MessageSource,
  PageRoute,
} from '../types';

interface HomePageProps {
  checkerDraft: CheckerDraft;
  onCheckerDraftChange: (next: CheckerDraft) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenCheckerMode: (mode: CheckerMode) => void;
  onAnalysisComplete: (item: CheckedHistoryItem) => void;
  onReportMessage: (message: string, source: MessageSource, scamType: string) => void;
  onOpenGuide: (guideId: string) => void;
}

export function HomePage({
  checkerDraft,
  onCheckerDraftChange,
  onNavigate,
  onOpenCheckerMode,
  onAnalysisComplete,
  onReportMessage,
  onOpenGuide,
}: HomePageProps) {
  const [rightPanelTab, setRightPanelTab] = useState<'awareness' | 'tools'>('awareness');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(SCAM_GUIDES[0]?.id ?? null);

  const handleScrollToQuickCheck = () => {
    const el = document.getElementById('home-quick-checker');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const input = document.getElementById('scam-message-input') as HTMLTextAreaElement | null;
      input?.focus({ preventScroll: true });
    } else {
      onOpenCheckerMode('message');
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setRightPanelTab((prev) => (prev === 'awareness' ? 'tools' : 'awareness'));
    }
  };

  return (
    <div>
      {/* Compact Welcome Hero + Main Actions */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-teal-700">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>SATARK Nepal · Stay Alert. Stay Safe.</span>
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
                Verify suspicious messages before you trust or pay
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                A Nepal-focused digital safety platform to check suspicious SMS, links, and phone
                numbers, follow step-by-step scam recovery guidance, and read community experiences.
              </p>
            </div>

            {/* Quick Section Links */}
            <nav
              aria-label="Secondary safety sections"
              className="flex flex-wrap items-center gap-2 text-xs shrink-0"
            >
              <button
                type="button"
                onClick={() => onNavigate('community-talk')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-slate-100 active:bg-slate-200/70 whitespace-nowrap cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Community Talk</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-slate-100 active:bg-slate-200/70 whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Safety Resources</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('check-trust')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-slate-100 active:bg-slate-200/70 whitespace-nowrap cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Check Before You Trust</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-navy-900 transition-colors hover:border-navy-900/30 hover:bg-slate-100 active:bg-slate-200/70 whitespace-nowrap cursor-pointer"
              >
                <Info className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>About</span>
              </button>
            </nav>
          </div>

          {/* 4 Main Action Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Check a suspicious message */}
            <button
              type="button"
              onClick={handleScrollToQuickCheck}
              className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-navy-900/50 hover:bg-slate-50/70 hover:shadow-sm active:translate-y-px cursor-pointer"
            >
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-2.5 text-sm sm:text-base font-semibold text-navy-900 group-hover:text-teal-700 transition-colors">
                  Check a suspicious message
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Analyze SMS, WhatsApp, email, or job offers with AI in English or Nepali.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-teal-700">
                <span>Analyze message</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Card 2: Check a number or link */}
            <button
              type="button"
              onClick={() => onOpenCheckerMode('lookup')}
              className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-navy-900/50 hover:bg-slate-50/70 hover:shadow-sm active:translate-y-px cursor-pointer"
            >
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-2.5 text-sm sm:text-base font-semibold text-navy-900 group-hover:text-teal-700 transition-colors">
                  Check a number or link
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Inspect unfamiliar URLs, Nepal phone prefixes, and check warning references.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-teal-700">
                <span>Inspect number or link</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Card 3: I've been scammed — Get Help */}
            <button
              type="button"
              onClick={() => onNavigate('get-help')}
              className="group flex h-full flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/45 p-4 text-left transition-all hover:border-amber-400 hover:bg-amber-50/80 hover:shadow-sm active:translate-y-px cursor-pointer"
            >
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-800">
                  <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-2.5 text-sm sm:text-base font-semibold text-navy-900">
                  I&apos;ve been scammed — Get Help
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  Step-by-step response checklist and verified Nepal Police Cyber Bureau contacts.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-900">
                <span>Start recovery steps</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Card 4: Scam Awareness */}
            <button
              type="button"
              onClick={() => onNavigate('awareness')}
              className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-navy-900/50 hover:bg-slate-50/70 hover:shadow-sm active:translate-y-px cursor-pointer"
            >
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-2.5 text-sm sm:text-base font-semibold text-navy-900 group-hover:text-teal-700 transition-colors">
                  Scam Awareness
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Learn how Nepal job, shopping, banking phishing, and giveaway scams work.
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-teal-700">
                <span>Browse 5 scam guides</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Two-Column Compact Laptop Workspace */}
      <section id="home-quick-checker" className="scroll-mt-16 bg-slate-50/60">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Column (7 cols): Quick AI Message Check */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-navy-900">
                    Quick AI Message Check
                  </h2>
                  <p className="text-xs text-slate-600">
                    Your typed message and analysis stay saved when navigating between sections.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCheckerMode('message')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-navy-900/40 hover:bg-slate-50 active:bg-slate-100 whitespace-nowrap cursor-pointer"
                >
                  <span>Full Checker &amp; History</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <ScamCheckerWidget
                compact
                draft={checkerDraft}
                onDraftChange={onCheckerDraftChange}
                onAnalysisComplete={onAnalysisComplete}
                onReportMessage={onReportMessage}
              />
            </div>

            {/* Right Column (5 cols): Tabbed Compact Accordion Reference & Tools */}
            <aside className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
              <div
                className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
                role="tablist"
                aria-label="Quick reference tabs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanelTab === 'awareness'}
                  onClick={() => setRightPanelTab('awareness')}
                  onKeyDown={handleTabKeyDown}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    rightPanelTab === 'awareness'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Scam Awareness (5)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanelTab === 'tools'}
                  onClick={() => setRightPanelTab('tools')}
                  onKeyDown={handleTabKeyDown}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    rightPanelTab === 'tools'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Community &amp; Tools
                </button>
              </div>

              {rightPanelTab === 'awareness' ? (
                <div className="mt-3.5" role="tabpanel" aria-label="Scam Awareness summary">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-sm font-semibold text-navy-900">
                      Common Nepal Scams
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('awareness')}
                      className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                    >
                      All guides →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-200 border-y border-slate-200">
                    {SCAM_GUIDES.map((guide) => {
                      const expanded = expandedGuideId === guide.id;
                      return (
                        <div key={guide.id} className="py-2">
                          <button
                            type="button"
                            aria-expanded={expanded}
                            onClick={() =>
                              setExpandedGuideId(expanded ? null : guide.id)
                            }
                            className="flex w-full items-center justify-between gap-2 rounded-md py-1 text-left transition-colors hover:text-teal-700 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-teal-700">{guide.category}</p>
                              <p className="text-sm font-semibold text-navy-900 truncate">
                                {guide.title}
                              </p>
                            </div>
                            {expanded ? (
                              <ChevronUp
                                className="h-4 w-4 shrink-0 text-slate-500"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronDown
                                className="h-4 w-4 shrink-0 text-slate-500"
                                aria-hidden="true"
                              />
                            )}
                          </button>

                          {expanded && (
                            <div className="mt-1.5 space-y-2 pb-1 text-xs leading-relaxed text-slate-600">
                              <p>{guide.shortSummary}</p>
                              <p className="text-slate-700">
                                <strong className="text-navy-900">Key warning:</strong>{' '}
                                {guide.warningSigns[0]}
                              </p>
                              <button
                                type="button"
                                onClick={() => onOpenGuide(guide.id)}
                                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline cursor-pointer"
                              >
                                <span>Open full guide &amp; example</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mt-3.5 space-y-2.5" role="tabpanel" aria-label="Community and Safety Tools">
                  <button
                    type="button"
                    onClick={() => onNavigate('community-talk')}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-teal-700/50 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <Flag className="mt-0.5 h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          Community Talk &amp; Discussions
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Read scam experiences, search warnings, and share safety tips.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('resources')}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-teal-700/50 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 text-teal-700 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">Safety Resources</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Action playbooks, contact verification rules, and interactive checklist.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('check-trust')}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-teal-700/50 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <Search className="mt-0.5 h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          Check Before You Trust
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Search phone numbers, URLs, social pages, and phrases safely.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-teal-700/50 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <Info className="mt-0.5 h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">About SATARK Nepal</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Mission, privacy commitments, and transparent verification limits.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
