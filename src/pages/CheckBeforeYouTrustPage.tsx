import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  Lock,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SectionBackBar } from '../components/SectionBackBar';
import {
  buildPublicWebSearchUrl,
  searchTrustRecords,
  TRUST_SEARCH_PRESETS,
  type TrustResultLabel,
  type TrustSearchResponse,
  type TrustSearchTargetType,
} from '../data/trustSearchService';
import type { CheckerMode, PageRoute } from '../types';

export interface TrustSearchDraft {
  targetType: TrustSearchTargetType;
  query: string;
  response: TrustSearchResponse | null;
}

interface CheckBeforeYouTrustPageProps {
  draft?: TrustSearchDraft;
  onDraftChange?: (next: TrustSearchDraft) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenCheckerMode: (mode: CheckerMode) => void;
  backLabel: string;
  onBack: () => void;
}

const TARGET_TYPES: { id: TrustSearchTargetType; label: string; placeholder: string }[] = [
  {
    id: 'all',
    label: 'All Types',
    placeholder: 'Search phone number, URL, @username, page name, or phrase...',
  },
  {
    id: 'phone',
    label: 'Phone number',
    placeholder: 'e.g., 9800000123 or +977 980-000-0123',
  },
  {
    id: 'url',
    label: 'Website URL',
    placeholder: 'e.g., esewa-kyc-verify-np.example or cyberbureau.nepalpolice.gov.np',
  },
  {
    id: 'social',
    label: 'Social handle / page',
    placeholder: 'e.g., @nepal_flash_deals_demo or page name',
  },
  {
    id: 'keyword',
    label: 'Keyword / phrase',
    placeholder: 'e.g., visa file charge, scan QR to receive',
  },
];

function getLabelPresentation(label: TrustResultLabel) {
  switch (label) {
    case 'Official warning.':
      return {
        Icon: ShieldAlert,
        containerClass: 'border-red-200 bg-red-50/40',
        labelClass: 'text-red-800',
      };
    case 'Community-reported — unverified.':
      return {
        Icon: AlertTriangle,
        containerClass: 'border-amber-200 bg-amber-50/40',
        labelClass: 'text-amber-900',
      };
    case 'Public reference.':
      return {
        Icon: Globe,
        containerClass: 'border-teal-200 bg-teal-50/40',
        labelClass: 'text-teal-800',
      };
    default:
      return {
        Icon: Info,
        containerClass: 'border-slate-200 bg-slate-50/50',
        labelClass: 'text-slate-700',
      };
  }
}

export function CheckBeforeYouTrustPage({
  draft,
  onDraftChange,
  onNavigate,
  onOpenCheckerMode,
  backLabel,
  onBack,
}: CheckBeforeYouTrustPageProps) {
  const [localTargetType, setLocalTargetType] = useState<TrustSearchTargetType>('all');
  const [localQuery, setLocalQuery] = useState('');
  const [localResponse, setLocalResponse] = useState<TrustSearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const targetType = draft ? draft.targetType : localTargetType;
  const query = draft ? draft.query : localQuery;
  const response = draft ? draft.response : localResponse;

  const updateDraft = (patch: Partial<TrustSearchDraft>) => {
    if (draft && onDraftChange) {
      onDraftChange({ ...draft, ...patch });
    } else {
      if (patch.targetType !== undefined) setLocalTargetType(patch.targetType);
      if (patch.query !== undefined) setLocalQuery(patch.query);
      if ('response' in patch) setLocalResponse(patch.response ?? null);
    }
  };

  const resultsRef = useRef<HTMLElement>(null);
  const activeTypeMeta = TARGET_TYPES.find((t) => t.id === targetType) ?? TARGET_TYPES[0];

  const runSearch = async (rawQuery: string, type: TrustSearchTargetType) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setError('Please enter a phone number, website URL, username, page name, or phrase to search.');
      updateDraft({ response: null });
      return;
    }

    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters to run a search.');
      updateDraft({ response: null });
      return;
    }

    setError(null);
    setSearching(true);

    try {
      const data = await searchTrustRecords(trimmed, type);
      updateDraft({ query: rawQuery, targetType: type, response: data });
      requestAnimationFrame(() => resultsRef.current?.focus({ preventScroll: true }));
    } catch {
      setError('Unable to complete the search right now. Please try again.');
      updateDraft({ response: null });
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query, targetType);
  };

  const handleSelectPreset = (
    presetQuery: string,
    presetType: Exclude<TrustSearchTargetType, 'all'>
  ) => {
    updateDraft({ targetType: presetType, query: presetQuery });
    void runSearch(presetQuery, presetType);
  };

  const handleClear = () => {
    updateDraft({ query: '', response: null });
    setError(null);
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="Check Before You Trust"
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="check-trust"
        />

        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">
            Check Before You Trust · Demonstration Search
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
            Search phone numbers, links, social pages, or phrases
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Search clearly labeled demonstration records and jump directly to public web results
            without scraping private groups or accounts.
          </p>
        </div>

        {/* Two-column laptop layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Search & Results Column */}
          <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <form onSubmit={handleSubmit} noValidate>
              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-2">
                  What are you checking?
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Search category">
                  {TARGET_TYPES.map((typeOption) => {
                    const active = targetType === typeOption.id;
                    return (
                      <button
                        key={typeOption.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateDraft({ targetType: typeOption.id })}
                        className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {typeOption.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="trust-search-input"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Enter phone number, website URL, social handle/page, or phrase
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="trust-search-input"
                      type="search"
                      maxLength={240}
                      value={query}
                      onChange={(e) => {
                        updateDraft({ query: e.target.value });
                        if (error) setError(null);
                      }}
                      placeholder={activeTypeMeta.placeholder}
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="submit"
                      disabled={searching}
                      className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      {searching ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Searching...</span>
                        </>
                      ) : (
                        <>
                          <Search className="h-4 w-4" aria-hidden="true" />
                          <span>Search</span>
                        </>
                      )}
                    </button>

                    {(query || response || error) && (
                      <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600 mr-1">
                  Try demonstration data:
                </span>
                {TRUST_SEARCH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.query, preset.targetType)}
                    className="min-h-[34px] rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-teal-700/40 hover:bg-teal-50 hover:text-navy-900 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </form>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50/80 p-4 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            {!response && !error && !searching && (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Search before you send money or share information
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Review available demonstration entries, what each result does and does not
                      prove, and run a public web search.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {response && !searching && (
              <section
                ref={resultsRef}
                tabIndex={-1}
                aria-live="polite"
                className="mt-6 space-y-5 border-t border-slate-200 pt-5 focus:outline-none"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-base font-bold text-navy-900">
                    Search Results for &ldquo;{response.query}&rdquo;
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    Demonstration search index
                  </span>
                </div>

                <div className="space-y-4">
                  {response.results.map((item) => {
                    const style = getLabelPresentation(item.label);
                    const LabelIcon = style.Icon;
                    return (
                      <article
                        key={item.id}
                        className={`rounded-xl border p-4 sm:p-5 ${style.containerClass}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                            <LabelIcon className={`h-4 w-4 shrink-0 ${style.labelClass}`} aria-hidden="true" />
                            <span className={style.labelClass}>{item.label}</span>
                          </div>
                          {item.isDemonstrationData && (
                            <span className="text-xs font-semibold text-slate-600">
                              Demonstration Data
                            </span>
                          )}
                        </div>

                        <dl className="mt-3 grid grid-cols-1 gap-3 border-y border-slate-200/80 py-3 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-medium text-slate-500">Searched term</dt>
                            <dd className="mt-0.5 font-mono text-xs font-semibold text-navy-900 break-words [overflow-wrap:anywhere]">
                              {item.searchedTerm}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-xs font-medium text-slate-500">Category</dt>
                            <dd className="mt-0.5 text-xs font-semibold text-navy-900">
                              {item.classification}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-xs font-medium text-slate-500">Source</dt>
                            <dd className="mt-0.5 text-xs font-medium text-slate-800 break-words">
                              {item.source}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-xs font-medium text-slate-500">
                              Report / publication date
                            </dt>
                            <dd className="mt-0.5 font-mono text-xs font-medium text-slate-800 tabular-nums">
                              {item.reportDate ?? 'Not known / No report'}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-3">
                          <p className="text-sm font-semibold text-navy-900 break-words">
                            {item.matchedEntry}
                          </p>
                          <p className="mt-1 text-sm leading-[1.6] text-slate-700">{item.summary}</p>

                          {item.externalUrl && (
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                            >
                              <span>Open official public reference</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <div className="mt-3.5 rounded-lg border border-slate-200 bg-white p-3.5">
                          <p className="text-xs font-semibold text-navy-900">
                            What this result does and does not prove
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            {item.whatItProvesAndDoesNotProve}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Public Web Search Action */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-navy-900">
                        Search public web results
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Opens external open-web results in a new tab (never scrapes private groups).
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={buildPublicWebSearchUrl(response.query, false)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                      >
                        <span>Search Web Results</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <a
                        href={buildPublicWebSearchUrl(response.query, true)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <span>+ &ldquo;scam Nepal&rdquo;</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </section>

          {/* Right Sidebar: Scope Notice, Ethics & Quick Links */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-navy-900">Demonstration Search Notice</p>
                  <p className="mt-1">
                    Uses clearly labeled <strong>demonstration sample data</strong> plus an official
                    Cyber Bureau portal reference. Not connected to a live database yet.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-navy-900">Safe &amp; responsible checking</p>
                  <p className="mt-1">
                    Never post private personal information, citizenship numbers, or unverified
                    accusations online, and never harass anyone based on an unverified report.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2.5">
              <p className="text-sm font-semibold text-navy-900">Related Tools</p>
              <button
                type="button"
                onClick={() => onOpenCheckerMode('lookup')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
              >
                <span>Open Phone &amp; Link Inspector</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenCheckerMode('message')}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
              >
                <span>Open AI Message Checker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
