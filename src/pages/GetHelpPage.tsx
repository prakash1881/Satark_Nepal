import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
  Lock,
  Phone,
  RotateCcw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { SectionBackBar } from '../components/SectionBackBar';
import {
  type ActionPriority,
  VICTIM_RESPONSE_CONTENT,
  type VictimScenarioId,
} from '../data/victimResponseData';
import type { PageRoute } from '../types';

interface GetHelpPageProps {
  onNavigate: (page: PageRoute) => void;
  backLabel: string;
  onBack: () => void;
  selectedScenarioId?: VictimScenarioId;
  onSelectScenario?: (id: VictimScenarioId) => void;
  completedStepIds?: string[];
  onToggleStep?: (stepId: string) => void;
  onResetSteps?: (stepIds: string[]) => void;
}

function getPriorityTextClass(priority: ActionPriority): string {
  switch (priority) {
    case 'Immediate':
      return 'text-red-800';
    case 'Next':
      return 'text-teal-800';
    default:
      return 'text-amber-900';
  }
}

export function GetHelpPage({
  onNavigate,
  backLabel,
  onBack,
  selectedScenarioId: controlledScenarioId,
  onSelectScenario,
  completedStepIds: controlledCompletedIds,
  onToggleStep,
  onResetSteps,
}: GetHelpPageProps) {
  const content = VICTIM_RESPONSE_CONTENT.en;

  const [localScenarioId, setLocalScenarioId] =
    useState<VictimScenarioId>('transferred-money');
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>([]);

  const selectedScenarioId = controlledScenarioId ?? localScenarioId;
  const completedStepIds = controlledCompletedIds ?? localCompletedIds;

  const activeScenario =
    content.scenarios.find((s) => s.id === selectedScenarioId) ?? content.scenarios[0];

  const completedInActiveCount = activeScenario.steps.filter((s) =>
    completedStepIds.includes(s.id)
  ).length;
  const allStepsDone = completedInActiveCount === activeScenario.steps.length;

  const handleScenarioClick = (id: VictimScenarioId) => {
    if (onSelectScenario) {
      onSelectScenario(id);
    } else {
      setLocalScenarioId(id);
    }
  };

  const handleToggleStep = (stepId: string) => {
    if (onToggleStep) {
      onToggleStep(stepId);
    } else {
      setLocalCompletedIds((prev) =>
        prev.includes(stepId) ? prev.filter((item) => item !== stepId) : [...prev, stepId]
      );
    }
  };

  const handleResetActive = () => {
    const activeIds = activeScenario.steps.map((s) => s.id);
    if (onResetSteps) {
      onResetSteps(activeIds);
    } else {
      const idSet = new Set(activeIds);
      setLocalCompletedIds((prev) => prev.filter((id) => !idSet.has(id)));
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="I've Been Scammed — Get Help"
          currentPage="get-help"
        />

        <div className="border-b border-slate-200 pb-5">
          <p className="text-xs sm:text-sm font-semibold text-red-800">{content.eyebrow}</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
            {content.pageTitle}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
            {content.pageSubtitle}
          </p>
        </div>

        {/* Two-Column Compact Laptop Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column (7 cols): Interactive Situation Selector & Prioritized Checklist */}
          <div className="lg:col-span-7 space-y-6">
            <section aria-labelledby="what-happened-heading">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="what-happened-heading"
                  className="text-base sm:text-lg font-bold text-navy-900"
                >
                  1. {content.questionHeading}
                </h2>
                <span className="text-xs font-medium text-teal-700">Step 1 of 2</span>
              </div>

              <div
                className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3"
                role="group"
                aria-labelledby="what-happened-heading"
              >
                {content.scenarios.map((scenario) => {
                  const selected = scenario.id === activeScenario.id;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleScenarioClick(scenario.id)}
                      className={`flex h-full flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-teal-700/60 hover:bg-slate-50/60'
                      }`}
                    >
                      <p
                        className={`text-xs sm:text-sm font-semibold leading-snug ${
                          selected ? 'text-white' : 'text-navy-900'
                        }`}
                      >
                        {scenario.label}
                      </p>
                      <p
                        className={`mt-2 text-xs font-medium ${
                          selected ? 'text-teal-50' : 'text-teal-700'
                        }`}
                      >
                        {selected ? 'Active checklist ↓' : 'Select →'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Urgent Callout & Checklist */}
            <section aria-live="polite" aria-labelledby="prioritized-checklist-heading">
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-red-800">
                      Urgent Priority · {activeScenario.label}
                    </p>
                    <h2
                      id="prioritized-checklist-heading"
                      className="mt-0.5 text-base font-bold text-navy-900"
                    >
                      {activeScenario.urgentBannerTitle}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-800">
                      {activeScenario.urgentBannerBody}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    2. {content.checklistHeading}
                  </h3>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                      allStepsDone ? 'text-teal-800' : 'text-navy-900'
                    }`}
                  >
                    {allStepsDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    )}
                    <span>
                      {completedInActiveCount} / {activeScenario.steps.length} done
                    </span>
                  </span>
                  {completedInActiveCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetActive}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {activeScenario.steps.map((step, idx) => {
                  const checked = completedStepIds.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => handleToggleStep(step.id)}
                      aria-pressed={checked}
                      className={`flex min-h-[60px] w-full items-start gap-3 rounded-xl border p-3.5 sm:p-4 text-left transition-colors cursor-pointer ${
                        checked
                          ? 'border-teal-200 bg-teal-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare
                          className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-5 w-5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="font-mono text-slate-500 tabular-nums">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={getPriorityTextClass(step.priority)}>
                            {step.priority} Priority
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 text-sm font-semibold ${
                            checked ? 'text-teal-950 line-through' : 'text-navy-900'
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-navy-900">
                      {content.recoveryWarningTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {content.recoveryWarningBody}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column (5 cols): Official Nepal Police Contacts, Complaint Steps & Disclaimers */}
          <aside className="lg:col-span-5 space-y-4">
            <section
              aria-labelledby="official-contacts-heading"
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="official-contacts-heading"
                  className="text-base font-bold text-navy-900"
                >
                  {content.contactsSectionTitle}
                </h2>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {content.contactsLastVerified}
                </span>
              </div>

              <div className="space-y-2.5">
                {content.officialContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-lg border border-slate-200 bg-white p-3.5"
                  >
                    <p className="text-xs font-semibold text-navy-900">{contact.organization}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{contact.purpose}</p>
                    {contact.note && (
                      <p className="mt-1 text-xs font-medium text-teal-800">{contact.note}</p>
                    )}
                    <a
                      href={contact.telHref}
                      className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-navy-900 hover:border-teal-700 hover:bg-teal-50 tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                      <span>{contact.displayPhone}</span>
                    </a>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-1">
                {content.officialLinks.map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 hover:border-teal-700/60"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy-900 group-hover:text-teal-700">
                        {portal.label}
                      </p>
                      <p className="truncate font-mono text-xs text-teal-700">{portal.url}</p>
                    </div>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-teal-700"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </section>

            {/* Expandable Cybercrime Complaint Guide */}
            <details className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-navy-900">
                <span>{content.complaintSectionTitle}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {content.complaintSectionIntro}
              </p>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                {content.complaintSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-teal-700 tabular-nums">
                      {index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </details>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
                <FileText className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Organize an incident summary</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Prepare dates, platform details, and description in our session-only Community
                Reports tool before filing officially.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
              >
                <span>Open Community Reports Tool</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-navy-900">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{content.disclaimerTitle}</span>
              </div>
              {content.disclaimerPoints.map((pt, i) => (
                <p key={i} className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{pt}</span>
                </p>
              ))}
              <p className="flex items-start gap-1.5 pt-1 text-slate-700">
                <Lock className="mt-0.5 h-3 w-3 shrink-0 text-teal-700" aria-hidden="true" />
                <span>
                  SATARK Nepal never requests OTPs, passwords, MPINs, or citizenship numbers.
                </span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
