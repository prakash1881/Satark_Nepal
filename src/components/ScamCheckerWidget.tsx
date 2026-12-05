import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  Copy,
  Flag,
  Info,
  Loader2,
  RotateCcw,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_MESSAGES } from '../data/nepalScamData';
import type {
  AnalysisLanguage,
  CheckedHistoryItem,
  CheckerDraft,
  MessageSource,
  RiskLevel,
  ScamAnalysisResult,
} from '../types';

const SOURCES: MessageSource[] = [
  'SMS',
  'WhatsApp',
  'Facebook',
  'Instagram',
  'Email',
  'Online job offer',
  'Other',
];

const LANGUAGES: { id: AnalysisLanguage; label: string }[] = [
  { id: 'English', label: 'English' },
  { id: 'Nepali', label: 'नेपाली (Nepali)' },
];

const MAX_CHARS = 4000;

interface ScamCheckerWidgetProps {
  initialMessage?: string;
  initialSource?: MessageSource;
  draft?: CheckerDraft;
  onDraftChange?: (next: CheckerDraft) => void;
  onAnalysisComplete?: (item: CheckedHistoryItem) => void;
  onReportMessage?: (message: string, source: MessageSource, scamType: string) => void;
  compact?: boolean;
}

function getRiskPresentation(level: RiskLevel, language: AnalysisLanguage) {
  const isNepali = language === 'Nepali';
  switch (level) {
    case 'High':
      return {
        containerClass: 'border-red-200 bg-red-50/70',
        titleClass: 'text-red-900',
        labelClass: 'text-red-800',
        badgeText: isNepali ? 'उच्च जोखिम (High Risk)' : 'High Risk',
        Icon: ShieldAlert,
        iconClass: 'text-red-700',
      };
    case 'Medium':
      return {
        containerClass: 'border-amber-200 bg-amber-50/70',
        titleClass: 'text-amber-950',
        labelClass: 'text-amber-900',
        badgeText: isNepali ? 'मध्यम जोखिम (Medium Risk)' : 'Medium Risk',
        Icon: AlertTriangle,
        iconClass: 'text-amber-700',
      };
    default:
      return {
        containerClass: 'border-teal-200 bg-teal-50/80',
        titleClass: 'text-teal-950',
        labelClass: 'text-teal-800',
        badgeText: isNepali ? 'कम जोखिम (Low Risk)' : 'Low Risk',
        Icon: ShieldCheck,
        iconClass: 'text-teal-700',
      };
  }
}

export function ScamCheckerWidget({
  initialMessage = '',
  initialSource = 'SMS',
  draft,
  onDraftChange,
  onAnalysisComplete,
  onReportMessage,
  compact = false,
}: ScamCheckerWidgetProps) {
  const [localMessage, setLocalMessage] = useState(initialMessage);
  const [localSource, setLocalSource] = useState<MessageSource>(initialSource);
  const [localLanguage, setLocalLanguage] = useState<AnalysisLanguage>('English');
  const [localResult, setLocalResult] = useState<ScamAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const message = draft ? draft.message : localMessage;
  const source = draft ? draft.source : localSource;
  const language = draft ? draft.language : localLanguage;
  const result = draft ? draft.result : localResult;

  const updateDraft = (patch: Partial<CheckerDraft>) => {
    if (draft && onDraftChange) {
      onDraftChange({ ...draft, ...patch });
    } else {
      if (patch.message !== undefined) setLocalMessage(patch.message);
      if (patch.source !== undefined) setLocalSource(patch.source);
      if (patch.language !== undefined) setLocalLanguage(patch.language);
      if ('result' in patch) setLocalResult(patch.result ?? null);
    }
  };

  const abortRef = useRef<AbortController | null>(null);
  const userCancelledRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!draft && initialMessage) {
      setLocalMessage(initialMessage);
      setLocalSource(initialSource);
      setLocalResult(null);
      setError(null);
    }
  }, [draft, initialMessage, initialSource]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = message.trim();

    if (!trimmed) {
      setError('Please paste or type a suspicious message before running an analysis.');
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }

    if (trimmed.length < 4) {
      setError('Please enter at least a few words from the message so it can be evaluated.');
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    userCancelledRef.current = false;

    setLoading(true);
    setError(null);
    updateDraft({ result: null });
    setCopied(false);

    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch('/api/check-scam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          source,
          language,
        }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
      } catch {
        throw new Error(
          response.ok
            ? 'Received an unexpected response format from the server. Please try again.'
            : `Analysis request failed (HTTP ${response.status}). Please try again.`
        );
      }

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to analyze the message right now. Please try again.'
        );
      }

      const analysis = data as unknown as ScamAnalysisResult;
      updateDraft({ result: analysis });

      if (onAnalysisComplete) {
        onAnalysisComplete({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          source,
          language,
          messagePreview: trimmed.length > 90 ? `${trimmed.slice(0, 90)}...` : trimmed,
          fullMessage: trimmed,
          result: analysis,
        });
      }

      requestAnimationFrame(() => {
        resultRef.current?.focus({ preventScroll: true });
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (userCancelledRef.current) {
          setError(null);
        } else {
          setError('The analysis request timed out. Please click Retry Analysis.');
          requestAnimationFrame(() => errorRef.current?.focus());
        }
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'A network error occurred while analyzing the message. Please try again.';
        setError(msg);
        requestAnimationFrame(() => errorRef.current?.focus());
      }
      updateDraft({ result: null });
    } finally {
      clearTimeout(timeoutId);
      abortRef.current = null;
      setLoading(false);
    }
  };

  const handleCancelAnalyze = () => {
    userCancelledRef.current = true;
    abortRef.current?.abort();
    setLoading(false);
  };

  const handleSelectSample = (sampleText: string, sampleSource: MessageSource) => {
    if (loading) return;
    updateDraft({ message: sampleText, source: sampleSource, result: null });
    setError(null);
  };

  const handleReset = () => {
    if (loading) return;
    updateDraft({ message: '', result: null });
    setError(null);
    setCopied(false);
    textareaRef.current?.focus();
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const textToCopy = [
      `SATARK Nepal — Message Analysis`,
      `Risk Level: ${result.riskLevel} (${result.scamType})`,
      `Source: ${result.source} | Language: ${result.language}`,
      ``,
      `Summary: ${result.shortSummary}`,
      result.suspiciousIndicators.length > 0
        ? `\nSuspicious Indicators:\n${result.suspiciousIndicators
            .map((item) => `- ${item.indicator}: ${item.explanation}`)
            .join('\n')}`
        : '',
      `\nRecommended Actions:\n${result.recommendedActions.map((act) => `- ${act}`).join('\n')}`,
      `\nThings to Avoid:\n${result.thingsToAvoid.map((avoid) => `- ${avoid}`).join('\n')}`,
      `\nUncertainty Notice:\n${result.uncertaintyNote}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const riskUi = result ? getRiskPresentation(result.riskLevel, result.language) : null;
  const isNepaliResult = result?.language === 'Nepali';

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header strip */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">AI Scam Checker</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
              Paste a suspicious message to review potential scam indicators in English or Nepali.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Server-side AI · Links are never opened
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <form onSubmit={handleAnalyze} noValidate aria-busy={loading}>
          {/* Controls row: Source dropdown + Language selection */}
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="message-source-select"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Message source
              </label>
              <select
                id="message-source-select"
                value={source}
                disabled={loading}
                onChange={(e) => updateDraft({ source: e.target.value as MessageSource })}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-50 disabled:text-slate-500"
              >
                {SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span
                id="analysis-language-label"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Analysis language
              </span>
              <div
                className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
                role="group"
                aria-labelledby="analysis-language-label"
              >
                {LANGUAGES.map((lang) => {
                  const active = language === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      disabled={loading}
                      onClick={() => updateDraft({ language: lang.id })}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-md px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                        active
                          ? 'bg-white text-navy-900 shadow-sm'
                          : 'text-slate-600 hover:text-navy-900'
                      }`}
                    >
                      {lang.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Textarea */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="scam-message-input"
                className="text-sm font-semibold text-slate-800"
              >
                Suspicious message text
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {message.length} / {MAX_CHARS}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="scam-message-input"
              rows={compact ? 4 : 6}
              maxLength={MAX_CHARS}
              value={message}
              disabled={loading}
              aria-describedby="scam-message-privacy-note"
              onChange={(e) => {
                updateDraft({ message: e.target.value });
                if (error) setError(null);
              }}
              placeholder="Paste the SMS, WhatsApp, Facebook, Instagram, email, or job offer message here..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm leading-[1.65] text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-50 disabled:text-slate-600"
            />
          </div>

          {/* Sample presets */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 mr-1">Try a sample:</span>
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={loading}
                onClick={() => handleSelectSample(sample.text, sample.source)}
                className="min-h-[38px] sm:min-h-[34px] rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-700/40 hover:bg-teal-50 hover:text-navy-900 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Analyzing Message...</span>
                  </>
                ) : (
                  <>
                    <SearchCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Analyze Message</span>
                  </>
                )}
              </button>

              {(message.trim().length > 0 || result || error) && !loading && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <p id="scam-message-privacy-note" className="text-xs text-slate-500">
              Never paste real passwords, full card numbers, or active OTP codes.
            </p>
          </div>
        </form>

        {/* Loading State */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <Loader2
                  className="mt-0.5 h-5 w-5 animate-spin text-teal-700 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    {language === 'Nepali'
                      ? 'सन्देशको सुरक्षित विश्लेषण हुँदैछ...'
                      : 'Analyzing message safely...'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {language === 'Nepali'
                      ? 'सन्देशभित्रका लिङ्कहरू नखोलीकनै शङ्कास्पद सङ्केतहरूको जाँच गरिँदैछ।'
                      : 'Reviewing language cues, link patterns, and Nepal-specific scam indicators without opening links.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancelAnalyze}
                className="inline-flex min-h-[36px] self-start items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="mt-4 space-y-2.5 border-t border-slate-200/80 pt-4" aria-hidden="true">
              <div className="h-3.5 w-2/3 rounded bg-slate-200/80" />
              <div className="h-3 w-full rounded bg-slate-200/60" />
              <div className="h-3 w-5/6 rounded bg-slate-200/60" />
            </div>
          </div>
        )}

        {/* Error & Retry State */}
        {!loading && error && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50/80 p-4 sm:p-5 focus:outline-none"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-red-900">Unable to analyze message</h3>
                  <p className="mt-1 text-sm leading-relaxed text-red-800">{error}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {message.trim().length >= 4 ? (
                  <button
                    type="button"
                    onClick={() => handleAnalyze()}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Retry Analysis
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => textareaRef.current?.focus()}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Focus Message Box
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && !result && (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Ready to inspect your message
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Select where the message arrived, choose English or Nepali, and click Analyze
                  Message for a structured risk breakdown.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Result */}
        {!loading && !error && result && riskUi && (
          <div
            ref={resultRef}
            tabIndex={-1}
            aria-live="polite"
            className="mt-6 space-y-6 focus:outline-none"
          >
            {/* Risk Header + Short Summary */}
            <div className={`rounded-xl border p-5 ${riskUi.containerClass}`}>
              <div className="flex items-start gap-3.5">
                <riskUi.Icon
                  className={`mt-0.5 h-6 w-6 shrink-0 ${riskUi.iconClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                    <span className={riskUi.labelClass}>{riskUi.badgeText}</span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-800 break-words">{result.scamType}</span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-600">{result.source}</span>
                  </div>
                  <h3 className={`mt-2 text-base font-semibold ${riskUi.titleClass}`}>
                    {isNepaliResult ? 'संक्षिप्त निष्कर्ष' : 'Short Summary'}
                  </h3>
                  <p className="mt-1 text-sm leading-[1.65] text-slate-800 break-words [overflow-wrap:anywhere]">
                    {result.shortSummary}
                  </p>
                </div>
              </div>
            </div>

            {/* Suspicious Indicators & Explanations */}
            <div className="border-t border-slate-200 pt-5">
              <h4 className="text-sm font-semibold text-navy-900">
                {isNepaliResult
                  ? 'शङ्कास्पद सङ्केत र तिनको व्याख्या'
                  : 'Suspicious Indicators & Explanations'}
              </h4>
              {result.suspiciousIndicators.length > 0 ? (
                <ul className="mt-3 divide-y divide-slate-200/80">
                  {result.suspiciousIndicators.map((item, idx) => (
                    <li key={idx} className="py-3.5 first:pt-1 last:pb-0">
                      <p className="text-sm font-semibold text-navy-900 break-words">
                        {item.indicator}
                      </p>
                      <p className="mt-1 text-sm leading-[1.65] text-slate-600 break-words [overflow-wrap:anywhere]">
                        {item.explanation}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm leading-[1.65] text-slate-600">
                  {isNepaliResult
                    ? 'यस सन्देशको पाठमा स्पष्ट ठगीका सङ्केतहरू भेटिएनन्, तर अपरिचित वा अप्रत्याशित सन्देश सधैँ आधिकारिक माध्यमबाट प्रमाणित गर्नुहोस्।'
                    : 'No clear suspicious indicators were spotted in the text alone, though unexpected requests should still be confirmed through official channels.'}
                </p>
              )}
            </div>

            {/* Recommended Actions vs Things to Avoid */}
            <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <h4 className="text-sm font-semibold text-navy-900">
                    {isNepaliResult ? 'अहिले गर्नुपर्ने सुरक्षित कदमहरू' : 'Recommended Actions'}
                  </h4>
                </div>
                <ol className="mt-3 space-y-2.5 text-sm text-slate-700">
                  {result.recommendedActions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-teal-700 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="leading-[1.65] break-words [overflow-wrap:anywhere]">
                        {action}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <Ban className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
                  <h4 className="text-sm font-semibold text-navy-900">
                    {isNepaliResult ? 'गर्न नहुने कुराहरू' : 'Things to Avoid'}
                  </h4>
                </div>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                  {result.thingsToAvoid.map((avoid, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-700"
                        aria-hidden="true"
                      />
                      <span className="leading-[1.65] break-words [overflow-wrap:anywhere]">
                        {avoid}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Uncertainty Notice */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-[1.6] text-slate-700">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-navy-900">
                    {isNepaliResult ? 'अनिश्चितता र सीमाको सूचना: ' : 'Uncertainty & Limits: '}
                  </span>
                  <span className="break-words">{result.uncertaintyNote}</span>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      <span>Summary Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Analysis</span>
                    </>
                  )}
                </button>

                {onReportMessage && result.riskLevel !== 'Low' && (
                  <button
                    type="button"
                    onClick={() => onReportMessage(message.trim(), result.source, result.scamType)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-teal-700/30 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100/70 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    <span>Report This Scam</span>
                  </button>
                )}
              </div>

              <span className="text-xs text-slate-500">
                Never share OTPs, MPINs, or passwords to verify any message.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
