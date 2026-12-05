import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Info,
  Link2,
  Loader2,
  Phone,
  RotateCcw,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AnalysisLanguage, InspectorDraft, RiskLevel, ScamAnalysisResult } from '../types';

type InspectType = 'link' | 'phone';

interface InspectionFinding {
  severity: 'warning' | 'caution' | 'info';
  title: string;
  detail: string;
}

interface LocalInspectionReport {
  type: InspectType;
  normalizedTarget: string;
  summaryTitle: string;
  overallLevel: 'Warning' | 'Caution' | 'Informational';
  findings: InspectionFinding[];
  nextSteps: string[];
}

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'goo.gl',
  'is.gd',
  'ow.ly',
  'tiny.cc',
]);

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'work',
  'icu',
  'vip',
  'buzz',
  'rest',
]);

const NEPAL_BRAND_KEYWORDS = [
  'esewa',
  'khalti',
  'imepay',
  'prabhupay',
  'connectips',
  'nabil',
  'nicasia',
  'globalime',
  'siddhartha',
  'sanima',
  'kumari',
  'machhapuchhre',
  'everestbank',
  'rastriya',
  'ncell',
  'ntc',
  'nepaltelecom',
];

function inspectUrlString(rawInput: string): LocalInspectionReport | { error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { error: 'Please paste or enter a web link (URL) to inspect.' };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return {
      type: 'link',
      normalizedTarget: trimmed,
      summaryTitle: 'Unsafe Script Link Detected',
      overallLevel: 'Warning',
      findings: [
        {
          severity: 'warning',
          title: 'Executable script scheme',
          detail:
            'This text starts with a browser script scheme rather than a normal web address and should never be opened.',
        },
      ],
      nextSteps: [
        'Do not tap or paste this link into your browser address bar.',
        'Delete or ignore the message and block the sender.',
      ],
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      error: 'That does not look like a valid web link. Example: https://example.com/login',
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      error: 'Please enter a full domain or web address (for example, example.com).',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const tld = host.split('.').pop() || '';
  const findings: InspectionFinding[] = [];

  if (/^http:\/\//i.test(trimmed)) {
    findings.push({
      severity: 'caution',
      title: 'Unencrypted HTTP link',
      detail:
        'The link explicitly uses http:// instead of https://. Legitimate banks and wallets enforce encrypted HTTPS connections.',
    });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    findings.push({
      severity: 'warning',
      title: 'Raw IP address instead of a domain name',
      detail:
        'Legitimate Nepali services rarely ask users to log in via a numeric IP address.',
    });
  }

  if (trimmed.includes('@') && candidate.indexOf('@') < candidate.indexOf(host)) {
    findings.push({
      severity: 'warning',
      title: 'Contains @ symbol before the host',
      detail:
        'Links containing "@" can disguise the real destination server after the @ sign.',
    });
  }

  if (host.includes('xn--')) {
    findings.push({
      severity: 'warning',
      title: 'Punycode (lookalike character) domain',
      detail:
        'Domains starting with "xn--" can use non-Latin lookalike characters to imitate trusted brands.',
    });
  }

  if (URL_SHORTENERS.has(host)) {
    findings.push({
      severity: 'caution',
      title: 'Shortened link hides real destination',
      detail:
        'URL shorteners conceal the actual website domain. Avoid logging into financial accounts through shortened links.',
    });
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    findings.push({
      severity: 'caution',
      title: `Uncommon domain ending (.${tld})`,
      detail:
        'Low-cost or uncommon domain endings are frequently used for temporary phishing pages.',
    });
  }

  const matchedBrands = NEPAL_BRAND_KEYWORDS.filter((kw) => host.includes(kw));
  if (matchedBrands.length > 0) {
    const looksLikeHyphenatedLookalike = host.includes('-') || host.split('.').length > 3;
    findings.push({
      severity: looksLikeHyphenatedLookalike ? 'warning' : 'caution',
      title: `References familiar service name (${matchedBrands.join(', ')})`,
      detail: looksLikeHyphenatedLookalike
        ? 'The domain includes a familiar brand name alongside extra words, hyphens, or subdomains—a common lookalike phishing pattern.'
        : 'Confirm inside your official installed app or typed bookmark that this exact domain belongs to the genuine organization.',
    });
  }

  if (/kyc|verify|update|login|secure|bonus|prize|claim/i.test(parsed.pathname + parsed.hostname)) {
    findings.push({
      severity: 'caution',
      title: 'Account verification or reward wording in URL',
      detail:
        'Words like "kyc", "verify", "login", or "prize" in unfamiliar links often lead to credential harvesting pages.',
    });
  }

  if (findings.length === 0) {
    findings.push({
      severity: 'info',
      title: 'No obvious structural red flags in the link text',
      detail:
        'The web address format looks standard, though structural inspection alone cannot verify who owns the site or whether its content is safe.',
    });
  }

  const hasWarning = findings.some((f) => f.severity === 'warning');
  const hasCaution = findings.some((f) => f.severity === 'caution');

  return {
    type: 'link',
    normalizedTarget: `${host}${parsed.pathname !== '/' ? parsed.pathname : ''}`,
    summaryTitle: hasWarning
      ? 'High Caution: Suspicious URL Patterns Detected'
      : hasCaution
        ? 'Caution: Verify Domain Carefully Before Opening'
        : 'No Structural Red Flags Found (Verify Manually)',
    overallLevel: hasWarning ? 'Warning' : hasCaution ? 'Caution' : 'Informational',
    findings,
    nextSteps: [
      'Do not tap unexpected links to check your bank, digital wallet, or social media account.',
      'Open your official app directly or type the official web address yourself instead.',
      'If you received this link with an urgent message, run an AI Risk Assessment below with the message context.',
    ],
  };
}

function inspectPhoneString(rawInput: string): LocalInspectionReport | { error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { error: 'Please enter a phone number to inspect.' };
  }

  const cleaned = trimmed.replace(/[\s\-().]/g, '');
  if (!/^\+?\d{4,16}$/.test(cleaned)) {
    return {
      error: 'Please enter digits only (optional leading +), between 4 and 16 digits.',
    };
  }

  const findings: InspectionFinding[] = [];
  let localDigits = cleaned;
  let countryLabel = 'Unspecified country code';

  if (cleaned.startsWith('+977') || (cleaned.startsWith('977') && cleaned.length >= 11)) {
    localDigits = cleaned.startsWith('+977') ? cleaned.slice(4) : cleaned.slice(3);
    countryLabel = 'Nepal (+977)';
  } else if (cleaned.startsWith('+') && !cleaned.startsWith('+977')) {
    const codeMatch = cleaned.match(/^\+(\d{1,3})/);
    countryLabel = codeMatch ? `International (+${codeMatch[1]})` : 'International';
    findings.push({
      severity: 'caution',
      title: `Non-Nepal international prefix (${countryLabel})`,
      detail:
        'Be especially careful if an unfamiliar international number claims to be a Nepali bank, digital wallet, telecom offer, or local government office.',
    });
  }

  if (countryLabel === 'Nepal (+977)' || !cleaned.startsWith('+')) {
    const normalizedLocal = localDigits.startsWith('0') ? localDigits.slice(1) : localDigits;

    if (/^(98|97|96)\d{8}$/.test(normalizedLocal)) {
      findings.push({
        severity: 'info',
        title: 'Matches standard 10-digit Nepal mobile format',
        detail:
          'Format matches a regular Nepali mobile number (98x / 97x / 96x). Note that scammers frequently message from ordinary mobile SIMs, and genuine banks rarely ask for sensitive actions from a personal mobile number.',
      });
    } else if (/^1\d{7}$/.test(normalizedLocal)) {
      findings.push({
        severity: 'info',
        title: 'Matches Kathmandu Valley landline format (01-xxxxxxx)',
        detail:
          'If someone claims to call from a bank or office, hang up and confirm using the official number printed on your debit card or inside your official app.',
      });
    } else if (/^\d{4,5}$/.test(cleaned)) {
      findings.push({
        severity: 'info',
        title: 'Short service code format',
        detail:
          'Short numeric codes can be used for automated alerts, though spoofed caller IDs or messages can imitate known names. Never call back an unfamiliar number to share an OTP or PIN.',
      });
    } else if (!cleaned.startsWith('+')) {
      findings.push({
        severity: 'caution',
        title: 'Unusual length or non-standard Nepal format',
        detail:
          'This number does not match standard 10-digit Nepali mobile or 01 landline formatting.',
      });
    }
  }

  findings.push({
    severity: 'info',
    title: 'Why number lookup has limits',
    detail:
      'SATARK Nepal checks formatting locally and does not search telecom subscriber records or external scam directories. Caller IDs can also be spoofed.',
  });

  const hasCaution = findings.some((f) => f.severity === 'caution');

  return {
    type: 'phone',
    normalizedTarget: trimmed,
    summaryTitle: hasCaution
      ? 'Caution: Review Prefix & Context Carefully'
      : 'Format Checked — Verify Caller Identity Independently',
    overallLevel: hasCaution ? 'Caution' : 'Informational',
    findings,
    nextSteps: [
      'Never share an OTP, MPIN, ATM PIN, or password over a phone call or messaging app.',
      'If a caller claims to be a friend needing urgent money, hang up and call your friend on their saved number.',
      'If they claimed to be a bank, wallet, or recruiter, add what they asked for below and run an AI Risk Assessment.',
    ],
  };
}

function getAiRiskStyle(level: RiskLevel) {
  switch (level) {
    case 'High':
      return 'border-red-200 bg-red-50/70 text-red-900';
    case 'Medium':
      return 'border-amber-200 bg-amber-50/70 text-amber-950';
    default:
      return 'border-teal-200 bg-teal-50/80 text-teal-950';
  }
}

interface PhoneLinkInspectorProps {
  draft?: InspectorDraft;
  onDraftChange?: (next: InspectorDraft) => void;
}

export function PhoneLinkInspector({ draft, onDraftChange }: PhoneLinkInspectorProps = {}) {
  const [localInspectType, setLocalInspectType] = useState<InspectType>('link');
  const [localTargetInput, setLocalTargetInput] = useState('');
  const [localContextInput, setLocalContextInput] = useState('');
  const [localLanguage, setLocalLanguage] = useState<AnalysisLanguage>('English');
  const [localAiResult, setLocalAiResult] = useState<ScamAnalysisResult | null>(null);

  const [inputError, setInputError] = useState<string | null>(null);
  const [localReport, setLocalReport] = useState<LocalInspectionReport | null>(() => {
    if (!draft?.targetInput.trim()) return null;
    const outcome =
      draft.inspectType === 'link'
        ? inspectUrlString(draft.targetInput)
        : inspectPhoneString(draft.targetInput);
    return 'error' in outcome ? null : outcome;
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const inspectType = draft ? draft.inspectType : localInspectType;
  const targetInput = draft ? draft.targetInput : localTargetInput;
  const contextInput = draft ? draft.contextInput : localContextInput;
  const language = draft ? draft.language : localLanguage;
  const aiResult = draft ? draft.aiResult : localAiResult;

  const updateDraft = (patch: Partial<InspectorDraft>) => {
    if (draft && onDraftChange) {
      onDraftChange({ ...draft, ...patch });
    } else {
      if (patch.inspectType !== undefined) setLocalInspectType(patch.inspectType);
      if (patch.targetInput !== undefined) setLocalTargetInput(patch.targetInput);
      if (patch.contextInput !== undefined) setLocalContextInput(patch.contextInput);
      if (patch.language !== undefined) setLocalLanguage(patch.language);
      if ('aiResult' in patch) setLocalAiResult(patch.aiResult ?? null);
    }
  };

  const abortRef = useRef<AbortController | null>(null);

  const handleInspectLocal = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);
    setAiError(null);
    updateDraft({ aiResult: null });

    const outcome =
      inspectType === 'link' ? inspectUrlString(targetInput) : inspectPhoneString(targetInput);

    if ('error' in outcome) {
      setLocalReport(null);
      setInputError(outcome.error);
      return;
    }

    setLocalReport(outcome);
  };

  const handleRunAiContextCheck = async () => {
    const trimmedTarget = targetInput.trim();
    if (!trimmedTarget) {
      setInputError(
        inspectType === 'link'
          ? 'Please enter a web link first.'
          : 'Please enter a phone number first.'
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAiLoading(true);
    setAiError(null);
    updateDraft({ aiResult: null });

    const combinedText = [
      inspectType === 'link'
        ? `Suspicious link received: ${trimmedTarget}`
        : `Suspicious phone number: ${trimmedTarget}`,
      contextInput.trim()
        ? `Context shared by user: ${contextInput.trim()}`
        : 'No additional message context provided; evaluate risks based on the target string alone and explain what cannot be confirmed.',
    ].join('\n');

    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch('/api/check-scam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: combinedText,
          source: 'Other',
          language,
        }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
      } catch {
        throw new Error('Unexpected response format from the server. Please try again.');
      }

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to run AI assessment right now. Please try again.'
        );
      }

      updateDraft({ aiResult: data as unknown as ScamAnalysisResult });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setAiError('The AI assessment timed out. Please try again.');
      } else {
        setAiError(
          err instanceof Error
            ? err.message
            : 'A network error occurred while running AI assessment.'
        );
      }
    } finally {
      clearTimeout(timeoutId);
      abortRef.current = null;
      setAiLoading(false);
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    updateDraft({ targetInput: '', contextInput: '', aiResult: null });
    setInputError(null);
    setLocalReport(null);
    setAiError(null);
    setAiLoading(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">Phone Number &amp; Link Inspector</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
              Inspect web link patterns or Nepal phone number formatting safely without opening
              anything.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Local pattern check · Links are never opened
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {/* Honest Disclosure */}
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
          <span>
            <strong className="text-navy-900">Scope notice:</strong> This tool checks URL structure,
            lookalike brand patterns, and Nepal number formatting locally (plus optional Gemini AI
            context analysis). It does <strong>not</strong> search external telecom subscriber
            registries or live blocklists.
          </span>
        </div>

        <form onSubmit={handleInspectLocal} noValidate>
          {/* Mode selector: Web Link vs Phone Number */}
          <div className="mb-4">
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              What do you want to inspect?
            </span>
            <div
              className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 sm:max-w-sm"
              role="group"
              aria-label="Inspection target type"
            >
              <button
                type="button"
                aria-pressed={inspectType === 'link'}
                onClick={() => {
                  updateDraft({ inspectType: 'link', aiResult: null });
                  setInputError(null);
                  setLocalReport(null);
                  setAiError(null);
                }}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                  inspectType === 'link'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Link2 className="h-4 w-4" aria-hidden="true" />
                <span>Web Link (URL)</span>
              </button>
              <button
                type="button"
                aria-pressed={inspectType === 'phone'}
                onClick={() => {
                  updateDraft({ inspectType: 'phone', aiResult: null });
                  setInputError(null);
                  setLocalReport(null);
                  setAiError(null);
                }}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                  inspectType === 'phone'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Phone Number</span>
              </button>
            </div>
          </div>

          {/* Target Input */}
          <div>
            <label
              htmlFor="lookup-target-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              {inspectType === 'link' ? 'Suspicious web link (URL)' : 'Phone number'}
            </label>
            <input
              id="lookup-target-input"
              type="text"
              value={targetInput}
              onChange={(e) => {
                updateDraft({ targetInput: e.target.value });
                if (inputError) setInputError(null);
              }}
              placeholder={
                inspectType === 'link'
                  ? 'e.g., http://esewa-kyc-update.xyz/verify'
                  : 'e.g., +977 980XXXXXXX or +44...'
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          {/* Sample buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 mr-1">Try an example:</span>
            {inspectType === 'link' ? (
              <button
                type="button"
                onClick={() => {
                  updateDraft({
                    targetInput: 'http://esewa-kyc-verify-np.xyz/login',
                    contextInput: 'SMS claiming my digital wallet KYC expired and asking for MPIN.',
                  });
                  setInputError(null);
                }}
                className="min-h-[36px] rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-700/40 hover:bg-teal-50 cursor-pointer"
              >
                Sample lookalike link
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  updateDraft({
                    targetInput: '+44 7700 900123',
                    contextInput: 'WhatsApp call claiming I won a Dashain cash prize.',
                  });
                  setInputError(null);
                }}
                className="min-h-[36px] rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-700/40 hover:bg-teal-50 cursor-pointer"
              >
                Sample international prize call
              </button>
            )}
          </div>

          {/* Optional context for Gemini */}
          <div className="mt-4">
            <label
              htmlFor="lookup-context-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              What did they say or ask for? (Optional, used if you run AI assessment)
            </label>
            <input
              id="lookup-context-input"
              type="text"
              maxLength={400}
              value={contextInput}
              onChange={(e) => updateDraft({ contextInput: e.target.value })}
              placeholder="e.g., Claimed to be bank support asking to verify OTP or pay a visa fee"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 whitespace-nowrap cursor-pointer"
            >
              <SearchCheck className="h-4 w-4" aria-hidden="true" />
              <span>{inspectType === 'link' ? 'Inspect Link' : 'Inspect Number'}</span>
            </button>

            {(targetInput || localReport || aiResult) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </form>

        {/* Validation Error */}
        {inputError && (
          <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50/80 p-4 text-sm text-red-900">
            {inputError}
          </div>
        )}

        {/* Local Structural Report */}
        {localReport && (
          <div className="mt-6 space-y-5 border-t border-slate-200 pt-6">
            <div
              className={`rounded-xl border p-5 ${
                localReport.overallLevel === 'Warning'
                  ? 'border-red-200 bg-red-50/70'
                  : localReport.overallLevel === 'Caution'
                    ? 'border-amber-200 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-start gap-3">
                {localReport.overallLevel === 'Warning' ? (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                ) : localReport.overallLevel === 'Caution' ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-600 break-words [overflow-wrap:anywhere]">
                    {localReport.normalizedTarget}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-navy-900">
                    {localReport.summaryTitle}
                  </h3>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-navy-900">Pattern &amp; Structure Checks</h4>
              <ul className="mt-3 divide-y divide-slate-200/80">
                {localReport.findings.map((finding, idx) => (
                  <li key={idx} className="py-3 first:pt-1 last:pb-0">
                    <p className="text-sm font-semibold text-navy-900">{finding.title}</p>
                    <p className="mt-1 text-sm leading-[1.65] text-slate-600">{finding.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h4 className="text-sm font-semibold text-navy-900">Practical Next Steps</h4>
              <ol className="mt-3 space-y-2 text-sm text-slate-700">
                {localReport.nextSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-teal-700 tabular-nums shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="leading-[1.65]">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Optional AI Context Risk Assessment */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-navy-900">
                    Want an AI risk explanation too?
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Send this {inspectType === 'link' ? 'link' : 'number'} and your optional context
                    to our Gemini AI Scam Checker in English or Nepali.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label="AI output language"
                    value={language}
                    disabled={aiLoading}
                    onChange={(e) => updateDraft({ language: e.target.value as AnalysisLanguage })}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="English">English</option>
                    <option value="Nepali">नेपाली (Nepali)</option>
                  </select>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleRunAiContextCheck}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <span>Run AI Assessment</span>
                    )}
                  </button>
                </div>
              </div>

              {aiError && (
                <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  {aiError}
                </div>
              )}

              {aiResult && (
                <div className={`mt-4 rounded-lg border p-4 ${getAiRiskStyle(aiResult.riskLevel)}`}>
                  <p className="text-xs font-semibold">
                    {aiResult.riskLevel} Risk · {aiResult.scamType}
                  </p>
                  <p className="mt-1.5 text-sm leading-[1.65] text-slate-800 break-words">
                    {aiResult.shortSummary}
                  </p>
                  {aiResult.recommendedActions.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs leading-relaxed text-slate-700">
                      {aiResult.recommendedActions.map((act, i) => (
                        <li key={i}>• {act}</li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-3 text-xs text-slate-600">{aiResult.uncertaintyNote}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
