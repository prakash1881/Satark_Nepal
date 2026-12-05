import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Eye,
  LifeBuoy,
  Link2,
  MessageSquareText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PhoneLinkInspector } from '../components/PhoneLinkInspector';
import { ScamCheckerWidget } from '../components/ScamCheckerWidget';
import { SectionBackBar } from '../components/SectionBackBar';
import type {
  CheckedHistoryItem,
  CheckerDraft,
  CheckerMode,
  InspectorDraft,
  MessageSource,
  PageRoute,
  RiskLevel,
} from '../types';

interface ScamCheckerPageProps {
  activeMode: CheckerMode;
  onChangeMode: (mode: CheckerMode) => void;
  checkerDraft: CheckerDraft;
  onCheckerDraftChange: (next: CheckerDraft) => void;
  inspectorDraft: InspectorDraft;
  onInspectorDraftChange: (next: InspectorDraft) => void;
  history: CheckedHistoryItem[];
  onAnalysisComplete: (item: CheckedHistoryItem) => void;
  onClearHistory: () => void;
  onLoadHistoryItem: (item: CheckedHistoryItem) => void;
  onReportMessage: (message: string, source: MessageSource, scamType: string) => void;
  onNavigate: (page: PageRoute) => void;
  backLabel: string;
  onBack: () => void;
}

function getHistoryRiskIndicator(level: RiskLevel) {
  switch (level) {
    case 'High':
      return { Icon: ShieldAlert, textClass: 'text-red-800' };
    case 'Medium':
      return { Icon: AlertTriangle, textClass: 'text-amber-900' };
    default:
      return { Icon: ShieldCheck, textClass: 'text-teal-800' };
  }
}

export function ScamCheckerPage({
  activeMode,
  onChangeMode,
  checkerDraft,
  onCheckerDraftChange,
  inspectorDraft,
  onInspectorDraftChange,
  history,
  onAnalysisComplete,
  onClearHistory,
  onLoadHistoryItem,
  onReportMessage,
  onNavigate,
  backLabel,
  onBack,
}: ScamCheckerPageProps) {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle={activeMode === 'lookup' ? 'Check Number or Link' : 'Scam Checker'}
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="checker"
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
              Check suspicious messages, links, or phone numbers
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Analyze SMS, WhatsApp, or social messages in English or Nepali, or inspect an
              unfamiliar web link or phone number safely without opening links.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="inline-grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1"
              role="group"
              aria-label="Scam checker tools"
            >
              <button
                type="button"
                aria-pressed={activeMode === 'message'}
                onClick={() => onChangeMode('message')}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeMode === 'message'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Check Message</span>
              </button>

              <button
                type="button"
                aria-pressed={activeMode === 'lookup'}
                onClick={() => onChangeMode('lookup')}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeMode === 'lookup'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Number / Link</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('check-trust')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Check Before You Trust</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Primary Checker Column */}
          <div className="lg:col-span-8">
            {activeMode === 'message' ? (
              <ScamCheckerWidget
                draft={checkerDraft}
                onDraftChange={onCheckerDraftChange}
                onAnalysisComplete={onAnalysisComplete}
                onReportMessage={onReportMessage}
              />
            ) : (
              <PhoneLinkInspector
                draft={inspectorDraft}
                onDraftChange={onInspectorDraftChange}
              />
            )}
          </div>

          {/* Right Sidebar: Session History, Trust Lookup, Manual Checks, Help */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Clock className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                  <h2>Recent Message Checks</h2>
                </div>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                  Messages analyzed during this session appear here so you can reload them anytime.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-200">
                  {history.map((item) => {
                    const riskInfo = getHistoryRiskIndicator(item.result.riskLevel);
                    return (
                      <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${riskInfo.textClass}`}
                          >
                            <riskInfo.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.result.riskLevel} Risk</span>
                          </span>
                          <span className="text-slate-500">
                            {item.source} · {item.language}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2 break-words">
                          {item.messagePreview}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onChangeMode('message');
                            onLoadHistoryItem(item);
                          }}
                          className="mt-1.5 inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 py-1 -ml-2 text-xs font-semibold text-teal-700 hover:bg-teal-50 hover:text-navy-900 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Load message</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-navy-900">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>Manual checks to do too</span>
                </span>
                <span className="text-xs font-medium text-teal-700">Toggle</span>
              </summary>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                <li>
                  Check the sender domain—official Nepali banks do not use random hyphenated URLs.
                </li>
                <li>
                  Watch for artificial deadlines (&ldquo;blocked in 2 hours&rdquo;) meant to stop you
                  from verifying first.
                </li>
                <li>Never share an OTP, MPIN, or ATM PIN even if a caller knows your full name.</li>
              </ul>
            </details>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <LifeBuoy className="h-4 w-4 text-amber-800 shrink-0" aria-hidden="true" />
                <h2>Already clicked or paid?</h2>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                Open the step-by-step victim-response checklist and official Cyber Bureau contacts.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('get-help')}
                className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-amber-50 cursor-pointer"
              >
                I&apos;ve Been Scammed — Get Help
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
