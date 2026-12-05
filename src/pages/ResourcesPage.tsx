import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CheckSquare,
  FolderCheck,
  KeyRound,
  MessageSquareWarning,
  MousePointerClick,
  RotateCcw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { SectionBackBar } from '../components/SectionBackBar';
import {
  SAFETY_CHECKLIST_ITEMS,
  SAFETY_RESOURCES,
  SAFETY_SCENARIO_GUIDES,
} from '../data/nepalScamData';
import type { PageRoute } from '../types';

const STORAGE_KEY = 'satark_nepal_safety_checklist_v1';

interface ResourcesPageProps {
  onNavigate: (page: PageRoute) => void;
  backLabel: string;
  onBack: () => void;
}

function getScenarioIcon(id: string) {
  switch (id) {
    case 'receiving-suspicious-message':
      return MessageSquareWarning;
    case 'clicked-suspicious-link':
      return MousePointerClick;
    case 'sent-money-scammer':
      return Banknote;
    case 'lost-account-access':
      return KeyRound;
    case 'preserving-evidence':
      return FolderCheck;
    default:
      return ShieldCheck;
  }
}

export function ResourcesPage({ onNavigate, backLabel, onBack }: ResourcesPageProps) {
  const [activeTab, setActiveTab] = useState<'playbooks' | 'verification' | 'checklist'>(
    'playbooks'
  );
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SAFETY_SCENARIO_GUIDES[0]?.id ?? 'receiving-suspicious-message'
  );

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage failures
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeGuide =
    SAFETY_SCENARIO_GUIDES.find((g) => g.id === selectedScenarioId) ?? SAFETY_SCENARIO_GUIDES[0];
  const ActiveIcon = getScenarioIcon(activeGuide.id);
  const allChecked = checkedIds.length === SAFETY_CHECKLIST_ITEMS.length;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="Safety Resources"
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="resources"
        />

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-teal-700">Safety Resources</p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
              Practical guidance for responding to online scams
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Choose a situation playbook, verify support contacts safely, or review the family
              digital safety checklist.
            </p>
          </div>

          <div
            className="inline-grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 shrink-0"
            role="tablist"
            aria-label="Safety resources tabs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'playbooks'}
              onClick={() => setActiveTab('playbooks')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'playbooks'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Playbooks (5)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'verification'}
              onClick={() => setActiveTab('verification')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'verification'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Verify Contacts
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'checklist'}
              onClick={() => setActiveTab('checklist')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'checklist'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Checklist (<span className="tabular-nums">{checkedIds.length}/5</span>)
            </button>
          </div>
        </div>

        {/* TAB 1: TWO-COLUMN SITUATION PLAYBOOKS */}
        {activeTab === 'playbooks' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Selector Column (4 cols) */}
            <div className="lg:col-span-4 space-y-2" role="group" aria-label="Select situation">
              {SAFETY_SCENARIO_GUIDES.map((guide, idx) => {
                const selected = guide.id === activeGuide.id;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedScenarioId(guide.id)}
                    className={`flex w-full flex-col rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-medium tabular-nums ${
                        selected ? 'text-teal-50' : 'text-teal-700'
                      }`}
                    >
                      0{idx + 1} · {guide.urgency}
                    </span>
                    <span className="mt-1 text-sm font-semibold leading-snug">{guide.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Active Playbook Column (8 cols) */}
            <article className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-teal-700">{activeGuide.urgency}</p>
                  <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-navy-900">
                    {activeGuide.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {activeGuide.summary}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-5">
                <h3 className="text-sm font-semibold text-navy-900">Recommended steps</h3>
                <ol className="mt-3 space-y-2.5">
                  {activeGuide.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-navy-900 tabular-nums">
                        {i + 1}
                      </span>
                      <span className="leading-[1.6] break-words">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>What to avoid</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{activeGuide.avoid}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                {activeGuide.id === 'receiving-suspicious-message' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('checker')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                  >
                    <span>Check message in AI Scam Checker</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {activeGuide.id === 'preserving-evidence' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('report')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                  >
                    <span>Open Community Scam Reports</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('get-help')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  <span>Open Victim Response Checklist</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: WHERE TO SEEK HELP (VERIFICATION REQUIRED) */}
        {activeTab === 'verification' && (
          <section className="mt-6 space-y-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
                <p className="text-xs sm:text-sm leading-relaxed text-slate-800">
                  <strong className="text-navy-900">Verification notice:</strong> Never trust phone
                  numbers or links pasted inside suspicious texts. Confirm numbers from your card,
                  installed app, or official directories.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {SAFETY_RESOURCES.map((res) => (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <h2 className="text-base font-semibold text-navy-900">{res.organization}</h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">{res.role}</p>

                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="flex items-start gap-2 text-xs font-semibold text-amber-900">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                        <span>{res.verificationStatus}</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                        <strong className="text-navy-900">How to verify safely: </strong>
                        {res.howToVerifySafely}
                      </p>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                      <strong className="text-navy-900">When to contact: </strong>
                      {res.whenToContact}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: PERSONAL DIGITAL SAFETY CHECKLIST */}
        {activeTab === 'checklist' && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  Personal Digital Safety Checklist
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Progress stays saved in this browser for quick review with family members.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums ${
                    allChecked ? 'text-teal-800' : 'text-navy-900'
                  }`}
                >
                  {allChecked && (
                    <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  )}
                  <span>
                    {checkedIds.length} / {SAFETY_CHECKLIST_ITEMS.length} reviewed
                  </span>
                </span>
                {checkedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds([])}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {SAFETY_CHECKLIST_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-pressed={checked}
                    className={`flex min-h-[60px] w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      checked
                        ? 'border-teal-200 bg-teal-50/60'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          checked ? 'text-teal-950' : 'text-navy-900'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
