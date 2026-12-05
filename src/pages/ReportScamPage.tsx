import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Image as ImageIcon,
  Info,
  Loader2,
  Lock,
  MessageSquarePlus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ABUSE_REASON_OPTIONS,
  communityReportsService,
  detectSensitiveInfo,
  HELPFUL_SAFETY_COMMENT_TEMPLATES,
  readFileAsDataUrl,
  redactSensitiveText,
  REPORT_CHANNELS,
  validateScreenshotFile,
} from '../data/communityReportsService';
import { SectionBackBar } from '../components/SectionBackBar';
import { SCAM_REPORT_CATEGORIES } from '../data/nepalScamData';
import type {
  AbuseReason,
  CommunityScamReport,
  MessageSource,
  ModerationStatus,
  PageRoute,
  RedactedScreenshotAttachment,
  ReportChannel,
  ReportFormDraft,
} from '../types';

type CommunityTab = 'feed' | 'submit' | 'moderation';

const MAX_DESCRIPTION_CHARS = 3000;
const MAX_TITLE_CHARS = 140;
const MAX_COMMENT_CHARS = 600;

interface ReportScamPageProps {
  initialMessage?: string;
  initialChannel?: MessageSource;
  initialCategory?: string;
  initialPrefillNonce?: number;
  draft: ReportFormDraft;
  onDraftChange: (next: ReportFormDraft) => void;
  onNavigate: (page: PageRoute) => void;
  backLabel: string;
  onBack: () => void;
  reports: CommunityScamReport[];
  onAddReport: (report: CommunityScamReport) => void;
  onRemoveReport: (reportId: string) => void;
  onAddComment: (
    reportId: string,
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ) => void;
  onFlagReport: (reportId: string, reason: AbuseReason, details?: string) => void;
  onFlagComment: (
    reportId: string,
    commentId: string,
    reason: AbuseReason,
    details?: string
  ) => void;
  onModerateReport: (reportId: string, status: ModerationStatus, reason?: string) => void;
  onModerateComment: (reportId: string, commentId: string, status: ModerationStatus) => void;
  onRemoveComment: (reportId: string, commentId: string) => void;
}

interface FieldErrors {
  reportTitle?: string;
  scamCategory?: string;
  channel?: string;
  incidentDescription?: string;
  approxAmountLostNpr?: string;
  incidentDate?: string;
  privacyConfirmed?: string;
  screenshot?: string;
}

function mapSuggestedCategory(suggested: string): string {
  if (!suggested) return '';
  const lower = suggested.toLowerCase();
  if (lower.includes('job') || lower.includes('employ') || lower.includes('visa')) {
    return 'Fake overseas employment and job offers';
  }
  if (lower.includes('shop') || lower.includes('market') || lower.includes('qr')) {
    return 'Online shopping fraud';
  }
  if (
    lower.includes('bank') ||
    lower.includes('wallet') ||
    lower.includes('phish') ||
    lower.includes('otp')
  ) {
    return 'Fake banking and phishing messages';
  }
  if (lower.includes('social') || lower.includes('impersonat') || lower.includes('hijack')) {
    return 'Social media impersonation';
  }
  if (
    lower.includes('invest') ||
    lower.includes('lottery') ||
    lower.includes('giveaway') ||
    lower.includes('task')
  ) {
    return 'Investment and giveaway scams';
  }
  return SCAM_REPORT_CATEGORIES.includes(suggested) ? suggested : '';
}

function formatReadableDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFileSizeKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ReportScamPage({
  initialMessage = '',
  initialChannel = 'SMS',
  initialCategory = '',
  initialPrefillNonce = 0,
  draft,
  onDraftChange,
  onNavigate,
  backLabel,
  onBack,
  reports,
  onAddReport,
  onRemoveReport,
  onAddComment,
  onFlagReport,
  onFlagComment,
  onModerateReport,
  onModerateComment,
  onRemoveComment,
}: ReportScamPageProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const activeTab = draft.activeTab;
  const reportTitle = draft.reportTitle;
  const scamCategory = draft.scamCategory;
  const channel = draft.channel;
  const incidentDescription = draft.incidentDescription;
  const approxAmountLostNpr = draft.approxAmountLostNpr;
  const incidentDate = draft.incidentDate;
  const privacyConfirmed = draft.privacyConfirmed;
  const redactionChecked = draft.redactionChecked;
  const screenshot = draft.screenshot;

  const updateDraft = (patch: Partial<ReportFormDraft>) => {
    onDraftChange({ ...draft, ...patch });
  };

  const setActiveTab = (tab: CommunityTab) => updateDraft({ activeTab: tab });
  const setReportTitle = (val: string) => updateDraft({ reportTitle: val });
  const setScamCategory = (val: string) => updateDraft({ scamCategory: val });
  const setChannel = (val: string) => updateDraft({ channel: val });
  const setIncidentDescription = (val: string) => updateDraft({ incidentDescription: val });
  const setApproxAmountLostNpr = (val: string) => updateDraft({ approxAmountLostNpr: val });
  const setIncidentDate = (val: string) => updateDraft({ incidentDate: val });
  const setPrivacyConfirmed = (val: boolean) => updateDraft({ privacyConfirmed: val });
  const setRedactionChecked = (val: boolean) => updateDraft({ redactionChecked: val });
  const setScreenshot = (val: RedactedScreenshotAttachment | null) =>
    updateDraft({ screenshot: val });

  // Feed Filters
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterChannel, setFilterChannel] = useState<string>('All');

  // Screenshot error
  const [screenshotError, setScreenshotError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [latestCreatedReport, setLatestCreatedReport] = useState<CommunityScamReport | null>(null);

  // Per-report UI state (comments, abuse flag forms, delete confirmations)
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentKinds, setCommentKinds] = useState<
    Record<string, 'safety-suggestion' | 'community-observation'>
  >({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});

  const [flagTarget, setFlagTarget] = useState<{
    type: 'report' | 'comment';
    reportId: string;
    commentId?: string;
  } | null>(null);
  const [flagReason, setFlagReason] = useState<AbuseReason>('sensitive-personal-info');
  const [flagDetails, setFlagDetails] = useState('');
  const [confirmRemoveReportId, setConfirmRemoveReportId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const formErrorRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPrefillNonce > 0 && initialMessage) {
      const mapped = mapSuggestedCategory(initialCategory);
      onDraftChange({
        ...draft,
        activeTab: 'submit',
        incidentDescription: initialMessage,
        channel: initialChannel,
        scamCategory: mapped || draft.scamCategory,
        reportTitle: mapped
          ? `Suspicious ${initialChannel} message — ${mapped}`
          : `Suspicious ${initialChannel} message report`,
      });
      setLatestCreatedReport(null);
      setFieldErrors({});
      setFormError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrefillNonce]);

  // Real-time sensitive-data warnings for title & description
  const liveSensitiveCheck = useMemo(
    () => detectSensitiveInfo(`${reportTitle}\n${incidentDescription}`),
    [reportTitle, incidentDescription]
  );

  const flaggedReportsCount = useMemo(
    () =>
      reports.filter(
        (r) =>
          r.moderationStatus !== 'visible' ||
          r.flags.length > 0 ||
          r.comments.some((c) => c.moderationStatus !== 'visible' || c.flags.length > 0)
      ).length,
    [reports]
  );

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterCategory !== 'All' && r.scamCategory !== filterCategory) return false;
      if (filterChannel !== 'All' && r.channel !== filterChannel) return false;
      return true;
    });
  }, [reports, filterCategory, filterChannel]);

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};
    const title = reportTitle.trim();
    const desc = incidentDescription.trim();
    const amount = approxAmountLostNpr.trim();

    if (!title) {
      errors.reportTitle = 'Please provide a short headline summarizing the experience.';
    } else if (title.length < 8) {
      errors.reportTitle = 'Headline must be at least 8 characters.';
    }

    if (!scamCategory) {
      errors.scamCategory = 'Please select a scam category.';
    }

    if (!channel) {
      errors.channel = 'Please select the platform or communication channel.';
    }

    if (!desc) {
      errors.incidentDescription = 'Please write your scam experience description.';
    } else if (desc.length < 15) {
      errors.incidentDescription =
        'Please write at least 15 characters so others can understand what happened.';
    }

    if (liveSensitiveCheck.hasSensitiveRisk) {
      errors.incidentDescription = liveSensitiveCheck.warnings[0];
    }

    if (amount) {
      const numeric = Number(amount.replace(/,/g, ''));
      if (!Number.isFinite(numeric) || numeric < 0) {
        errors.approxAmountLostNpr =
          'Enter a valid positive amount in NPR, or leave this field blank.';
      }
    }

    if (incidentDate && incidentDate > todayStr) {
      errors.incidentDate = 'Incident date cannot be in the future.';
    }

    if (!privacyConfirmed) {
      errors.privacyConfirmed =
        'Please confirm that your report does not contain OTPs, passwords, banking details, citizenship numbers, or private addresses.';
    }

    return errors;
  };

  const handleScreenshotSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setScreenshotError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!redactionChecked) {
      setScreenshotError(
        'Please confirm that you have redacted all private information before attaching a screenshot.'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const validation = validateScreenshotFile(file);
    if (!validation.valid) {
      setScreenshotError(validation.error ?? 'Invalid file selected.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setScreenshot({
        id: `img-${Date.now()}`,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        previewDataUrl: dataUrl,
        redactionConfirmedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      setScreenshotError(err instanceof Error ? err.message : 'Unable to read screenshot.');
    }
  };

  const handleClearScreenshot = () => {
    setScreenshot(null);
    setScreenshotError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFormError('Please fix the highlighted fields before submitting.');
      requestAnimationFrame(() => formErrorRef.current?.focus());
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTitle: reportTitle.trim(),
          scamCategory,
          channel,
          incidentDescription: incidentDescription.trim(),
          approxAmountLostNpr: approxAmountLostNpr.trim(),
          incidentDate: incidentDate.trim(),
        }),
      });

      const rawBody = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
      } catch {
        throw new Error('Unexpected response from server. Please try again.');
      }

      if (!response.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors as FieldErrors);
        }
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to validate the report. Please review your entries.'
        );
      }

      const createdRecord = communityReportsService.createReportRecord({
        referenceId: String(data.referenceId || `DEMO-${Date.now()}`),
        submittedAt: String(data.submittedAt || new Date().toISOString()),
        title: reportTitle.trim(),
        scamCategory,
        channel: channel as ReportChannel,
        incidentDescription: incidentDescription.trim(),
        approxAmountLostNpr: approxAmountLostNpr.trim() || undefined,
        incidentDate: incidentDate.trim() || undefined,
        guidanceSteps: Array.isArray(data.guidanceSteps)
          ? (data.guidanceSteps as string[])
          : [],
        formattedSummary: String(data.formattedSummary || ''),
        screenshot: screenshot ?? undefined,
      });

      onAddReport(createdRecord);
      setLatestCreatedReport(createdRecord);
      setStatusFeedback('Report added to the current browser session feed as an Unverified community report.');
      requestAnimationFrame(() => receiptRef.current?.focus());
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while preparing your report.';
      setFormError(msg);
      requestAnimationFrame(() => formErrorRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setLatestCreatedReport(null);
    onDraftChange({
      ...draft,
      reportTitle: '',
      scamCategory: '',
      channel: '',
      incidentDescription: '',
      approxAmountLostNpr: '',
      incidentDate: '',
      privacyConfirmed: false,
      redactionChecked: false,
      screenshot: null,
    });
    setScreenshotError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setFieldErrors({});
    setFormError(null);
    setCopiedKey(null);
  };

  const handleCopySummary = async (summaryText: string, key: string) => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      setCopiedKey(null);
    }
  };

  const handlePostComment = (reportId: string) => {
    const draft = (commentDrafts[reportId] ?? '').trim();
    if (!draft || draft.length < 8) {
      setCommentErrors((prev) => ({
        ...prev,
        [reportId]: 'Please enter at least 8 characters for your comment or safety suggestion.',
      }));
      return;
    }

    const sensitive = detectSensitiveInfo(draft);
    if (sensitive.hasSensitiveRisk) {
      setCommentErrors((prev) => ({
        ...prev,
        [reportId]: sensitive.warnings[0],
      }));
      return;
    }

    const kind = commentKinds[reportId] ?? 'safety-suggestion';
    onAddComment(reportId, draft, kind);
    setCommentDrafts((prev) => ({ ...prev, [reportId]: '' }));
    setCommentErrors((prev) => ({ ...prev, [reportId]: '' }));
  };

  const handleSubmitAbuseFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagTarget) return;

    if (flagTarget.type === 'report') {
      onFlagReport(flagTarget.reportId, flagReason, flagDetails.trim() || undefined);
      setStatusFeedback(
        flagReason === 'sensitive-personal-info'
          ? 'Report flagged for private information exposure and automatically hidden pending moderation review.'
          : 'Report flagged for moderation review.'
      );
    } else if (flagTarget.commentId) {
      onFlagComment(
        flagTarget.reportId,
        flagTarget.commentId,
        flagReason,
        flagDetails.trim() || undefined
      );
      setStatusFeedback(
        flagReason === 'sensitive-personal-info'
          ? 'Comment flagged for private information exposure and hidden pending review.'
          : 'Comment flagged for moderation review.'
      );
    }

    setFlagTarget(null);
    setFlagDetails('');
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SectionBackBar
          backLabel={backLabel}
          onBack={onBack}
          sectionTitle="Community Scam Reports"
          onEmergencyHelp={() => onNavigate('get-help')}
          currentPage="report"
        />

        {/* Page Header */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">
            Community Scam Reports · Future-Ready Session Preview
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl [text-wrap:balance]">
            Share experiences, review safety tips, and protect privacy
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Read community-submitted scam reports, share an incident with private information
            redacted, contribute helpful safety suggestions, or flag misleading and abusive content.
          </p>
        </div>

        {/* Honest Storage, Zero Fake Data & Unverified Warning Banner */}
        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-navy-900">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
              <span>
                Session Preview Only — Persistent Database Not Connected · No Fake Reports
              </span>
            </span>
            <span className="text-xs font-medium text-teal-700">Details</span>
          </summary>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700">
            Reports, redacted screenshots, comments, and moderation actions remain strictly in your
            current browser session and are <strong>not saved permanently</strong>. SATARK Nepal
            does not create fake users or fabricated reports, and every user-submitted entry is
            explicitly labeled as an <strong>Unverified community report</strong>.
          </p>
        </details>

        {/* Workspace Tab Navigation */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 sm:grid-cols-3"
            role="tablist"
            aria-label="Community Scam Reports workspace"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'feed'}
              onClick={() => setActiveTab('feed')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'feed'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Read Experiences (<span className="tabular-nums">{reports.length}</span>)
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'submit'}
              onClick={() => setActiveTab('submit')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'submit'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Submit Written Report</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'moderation'}
              onClick={() => setActiveTab('moderation')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'moderation'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Moderation Controls (<span className="tabular-nums">{flaggedReportsCount}</span>)
              </span>
            </button>
          </div>
        </div>

        {statusFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs font-medium text-navy-900"
          >
            <span>{statusFeedback}</span>
            <button
              type="button"
              onClick={() => setStatusFeedback(null)}
              className="text-teal-800 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: READ SCAM EXPERIENCES */}
        {activeTab === 'feed' && (
          <section className="mt-7 space-y-6" aria-label="Community scam experiences">
            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 flex-1 max-w-2xl">
                <div>
                  <label
                    htmlFor="feed-filter-category"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Filter by scam category
                  </label>
                  <select
                    id="feed-filter-category"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="All">All categories</option>
                    {SCAM_REPORT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="feed-filter-channel"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Filter by platform
                  </label>
                  <select
                    id="feed-filter-channel"
                    value={filterChannel}
                    onChange={(e) => setFilterChannel(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="All">All platforms</option>
                    {REPORT_CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('submit')}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                <span>Submit Written Report</span>
              </button>
            </div>

            {reports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-10">
                <ShieldCheck className="mx-auto h-8 w-8 text-teal-700" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-semibold text-navy-900">
                  No community reports submitted yet in this session
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Because persistent database storage is not connected yet, there are no stored
                  community posts to display—and SATARK Nepal never creates fake users or synthetic
                  scam reports. Submit a written report below to preview how experiences, redacted
                  screenshots, safety comments, and moderation controls work.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('submit')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Write a Scam Report</span>
                  </button>
                </div>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-navy-900">
                  No session reports match those filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterCategory('All');
                    setFilterChannel('All');
                  }}
                  className="mt-3 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReports.map((report) => {
                  const isHidden = report.moderationStatus === 'hidden';
                  const isFlagged = report.moderationStatus === 'flagged';

                  if (isHidden) {
                    return (
                      <article
                        key={report.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-xs font-semibold text-slate-700">
                              Unverified community report · Hidden pending moderation review
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {report.moderationReason ||
                                'This post was hidden by moderation or flagged for potentially sensitive information.'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setActiveTab('moderation')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Review in Moderation</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveReport(report.id)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  const safeTitle = redactSensitiveText(report.title);
                  const safeDescription = redactSensitiveText(report.incidentDescription);
                  const commentDraft = commentDrafts[report.id] ?? '';
                  const commentKind = commentKinds[report.id] ?? 'safety-suggestion';
                  const commentErr = commentErrors[report.id];

                  return (
                    <article
                      key={report.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm"
                    >
                      {/* Mandatory Unverified Metadata Line (Zero Pills) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-600">
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{report.verificationLabel}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-navy-900">{report.scamCategory}</span>
                          <span aria-hidden="true">·</span>
                          <span>{report.channel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {formatReadableDate(report.createdAt)}
                          </span>
                        </div>

                        <span className="text-xs font-medium text-slate-500">
                          Session preview · Not saved to DB
                        </span>
                      </div>

                      {isFlagged && (
                        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
                          <strong>Flagged for moderation review</strong> ({report.flags.length}{' '}
                          {report.flags.length === 1 ? 'report' : 'reports'}). Read with caution.
                        </div>
                      )}

                      <h2 className="mt-3 text-lg font-bold text-navy-900 break-words">
                        {safeTitle}
                      </h2>

                      {(report.approxAmountLostNpr || report.incidentDate) && (
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                          {report.incidentDate && (
                            <span>
                              Incident date:{' '}
                              <strong className="font-mono tabular-nums text-slate-800">
                                {report.incidentDate}
                              </strong>
                            </span>
                          )}
                          {report.approxAmountLostNpr && (
                            <span>
                              Approximate loss:{' '}
                              <strong className="font-mono tabular-nums text-slate-800">
                                NPR {report.approxAmountLostNpr}
                              </strong>
                            </span>
                          )}
                        </div>
                      )}

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-[1.65] text-slate-700 break-words [overflow-wrap:anywhere]">
                        {safeDescription}
                      </p>

                      {/* Optional Redacted Screenshot */}
                      {report.screenshot && (
                        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                              <ImageIcon className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                              <span>
                                Attached screenshot (redaction confirmed by submitter · unverified)
                              </span>
                            </span>
                            <span className="font-mono tabular-nums">
                              {report.screenshot.fileName} (
                              {formatFileSizeKb(report.screenshot.sizeBytes)})
                            </span>
                          </div>
                          <img
                            src={report.screenshot.previewDataUrl}
                            alt={`User-submitted screenshot for ${safeTitle}`}
                            className="max-h-80 w-auto rounded border border-slate-200 bg-white object-contain"
                          />
                        </div>
                      )}

                      {/* SATARK System Safety Guidance */}
                      <div className="mt-5 rounded-lg border border-teal-200 bg-teal-50/40 p-4">
                        <p className="text-xs font-semibold text-navy-900">
                          SATARK Safety Suggestions (Automated Guidance — Not a User Comment)
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                          {report.guidanceSteps.map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-mono font-semibold text-teal-700 tabular-nums">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Report Action Bar */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopySummary(report.formattedSummary, `feed-${report.id}`)
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                          >
                            {copiedKey === `feed-${report.id}` ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                                <span>Copied summary</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy private summary</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setFlagTarget({ type: 'report', reportId: report.id });
                              setFlagReason('sensitive-personal-info');
                              setFlagDetails('');
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-950 cursor-pointer"
                          >
                            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Report misleading or abusive content</span>
                          </button>
                        </div>

                        {confirmRemoveReportId === report.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-600">Remove permanently?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveReport(report.id);
                                setConfirmRemoveReportId(null);
                                setStatusFeedback('Report removed from the current session.');
                              }}
                              className="inline-flex min-h-[36px] items-center rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
                            >
                              Confirm remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveReportId(null)}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveReportId(report.id)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove my report</span>
                          </button>
                        )}
                      </div>

                      {/* Inline Abuse Reporting Panel for This Report */}
                      {flagTarget?.type === 'report' && flagTarget.reportId === report.id && (
                        <form
                          onSubmit={handleSubmitAbuseFlag}
                          className="mt-4 rounded-lg border border-amber-200 bg-amber-50/50 p-4 space-y-3"
                        >
                          <p className="text-xs font-semibold text-navy-900">
                            Report misleading, unsafe, or abusive content
                          </p>
                          <div className="space-y-2">
                            {ABUSE_REASON_OPTIONS.map((opt) => (
                              <label
                                key={opt.id}
                                className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name={`flag-reason-${report.id}`}
                                  value={opt.id}
                                  checked={flagReason === opt.id}
                                  onChange={() => setFlagReason(opt.id)}
                                  className="mt-0.5"
                                />
                                <span>
                                  <strong className="block text-navy-900">{opt.label}</strong>
                                  <span className="text-slate-600">{opt.description}</span>
                                </span>
                              </label>
                            ))}
                          </div>
                          <div>
                            <label
                              htmlFor={`flag-details-${report.id}`}
                              className="block text-xs font-medium text-slate-700 mb-1"
                            >
                              Optional details (do not repeat sensitive numbers)
                            </label>
                            <input
                              id={`flag-details-${report.id}`}
                              type="text"
                              maxLength={240}
                              value={flagDetails}
                              onChange={(e) => setFlagDetails(e.target.value)}
                              placeholder="Briefly explain why this needs moderation..."
                              className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="submit"
                              className="inline-flex min-h-[36px] items-center rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                            >
                              Submit Abuse Report
                            </button>
                            <button
                              type="button"
                              onClick={() => setFlagTarget(null)}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Comments & Helpful Safety Suggestions */}
                      <div className="mt-5 border-t border-slate-200 pt-5">
                        <h3 className="text-sm font-semibold text-navy-900">
                          Comments &amp; Helpful Safety Suggestions (
                          <span className="tabular-nums">{report.comments.length}</span>)
                        </h3>

                        {report.comments.length === 0 ? (
                          <p className="mt-1.5 text-xs text-slate-500">
                            No community comments yet. Add a helpful safety reminder below without
                            sharing personal contact details.
                          </p>
                        ) : (
                          <ul className="mt-3 space-y-3">
                            {report.comments.map((comment) => {
                              if (comment.moderationStatus === 'hidden') {
                                return (
                                  <li
                                    key={comment.id}
                                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600"
                                  >
                                    Comment hidden pending moderation review.
                                  </li>
                                );
                              }

                              return (
                                <li
                                  key={comment.id}
                                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex flex-wrap items-center gap-2 text-slate-600">
                                      <span className="font-semibold text-navy-900">
                                        {comment.kind === 'safety-suggestion'
                                          ? 'Helpful safety suggestion'
                                          : 'Community observation'}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>{comment.unverifiedLabel}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono tabular-nums text-slate-500">
                                        {formatReadableDate(comment.createdAt)}
                                      </span>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFlagTarget({
                                          type: 'comment',
                                          reportId: report.id,
                                          commentId: comment.id,
                                        });
                                        setFlagReason('harassment-or-spam');
                                        setFlagDetails('');
                                      }}
                                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
                                    >
                                      <Flag className="h-3 w-3" aria-hidden="true" />
                                      <span>Report</span>
                                    </button>
                                  </div>

                                  {comment.moderationStatus === 'flagged' && (
                                    <p className="mt-1.5 text-xs font-medium text-amber-900">
                                      Flagged for moderation review
                                    </p>
                                  )}

                                  <p className="mt-2 text-xs leading-relaxed text-slate-800 break-words">
                                    {redactSensitiveText(comment.text)}
                                  </p>

                                  {flagTarget?.type === 'comment' &&
                                    flagTarget.reportId === report.id &&
                                    flagTarget.commentId === comment.id && (
                                      <form
                                        onSubmit={handleSubmitAbuseFlag}
                                        className="mt-3 rounded-lg border border-amber-200 bg-white p-3 space-y-2"
                                      >
                                        <p className="text-xs font-semibold text-navy-900">
                                          Flag comment
                                        </p>
                                        <select
                                          value={flagReason}
                                          onChange={(e) =>
                                            setFlagReason(e.target.value as AbuseReason)
                                          }
                                          className="min-h-[36px] w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                                        >
                                          {ABUSE_REASON_OPTIONS.map((opt) => (
                                            <option key={opt.id} value={opt.id}>
                                              {opt.label}
                                            </option>
                                          ))}
                                        </select>
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="submit"
                                            className="rounded bg-navy-900 px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                                          >
                                            Submit Flag
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setFlagTarget(null)}
                                            className="rounded border border-slate-200 px-3 py-1 text-xs text-slate-700 cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </form>
                                    )}
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {/* Add Comment / Safety Suggestion */}
                        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                              htmlFor={`comment-input-${report.id}`}
                              className="text-xs font-semibold text-slate-800"
                            >
                              Add a comment or helpful safety suggestion
                            </label>
                            <select
                              aria-label="Comment type"
                              value={commentKind}
                              onChange={(e) =>
                                setCommentKinds((prev) => ({
                                  ...prev,
                                  [report.id]: e.target.value as
                                    | 'safety-suggestion'
                                    | 'community-observation',
                                }))
                              }
                              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
                            >
                              <option value="safety-suggestion">Helpful safety suggestion</option>
                              <option value="community-observation">Safety observation</option>
                            </select>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {HELPFUL_SAFETY_COMMENT_TEMPLATES.map((tpl, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setCommentDrafts((prev) => ({ ...prev, [report.id]: tpl }));
                                  setCommentErrors((prev) => ({ ...prev, [report.id]: '' }));
                                }}
                                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-700 hover:border-teal-700/40 hover:bg-teal-50 cursor-pointer"
                              >
                                + Tip {idx + 1}
                              </button>
                            ))}
                          </div>

                          <textarea
                            id={`comment-input-${report.id}`}
                            rows={2}
                            maxLength={MAX_COMMENT_CHARS}
                            value={commentDraft}
                            onChange={(e) => {
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [report.id]: e.target.value,
                              }));
                              if (commentErr) {
                                setCommentErrors((prev) => ({ ...prev, [report.id]: '' }));
                              }
                            }}
                            placeholder="Share a respectful prevention tip or observation. Never post personal info, phone numbers, OTPs, or recovery-agent offers."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                          />

                          {commentErr && (
                            <p className="text-xs font-medium text-red-700">{commentErr}</p>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-500">
                              Labeled as unverified community comment
                            </span>
                            <button
                              type="button"
                              onClick={() => handlePostComment(report.id)}
                              className="inline-flex min-h-[36px] items-center rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                            >
                              Post Safety Suggestion
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: SUBMIT WRITTEN REPORT */}
        {activeTab === 'submit' && (
          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              {latestCreatedReport ? (
                <div
                  ref={receiptRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-teal-200 bg-white p-5 sm:p-8 shadow-sm focus:outline-none"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-teal-800">
                        Session Preview Created · Not Saved to a Database · Labeled &ldquo;
                        {latestCreatedReport.verificationLabel}&rdquo;
                      </p>
                      <h2 className="mt-1.5 text-xl font-bold text-navy-900">
                        Your report is ready in the current session
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        Reference{' '}
                        <span className="font-mono font-semibold text-navy-900 tabular-nums">
                          {latestCreatedReport.referenceId}
                        </span>{' '}
                        has been added to <strong>Read Experiences</strong> for this browser session
                        only. Because persistent database storage is not yet active, this entry is
                        not saved permanently.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-slate-700">
                        Private Copyable Summary (Session Output)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySummary(latestCreatedReport.formattedSummary, 'main-receipt')
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                      >
                        {copiedKey === 'main-receipt' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Summary</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-mono text-xs leading-relaxed text-slate-800">
                      {latestCreatedReport.formattedSummary}
                    </pre>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('feed')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>View in Read Experiences</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Submit Another Report</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={submitting}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5"
                >
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-semibold text-navy-900">
                      Submit a Written Scam Report
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      All user reports are labeled <strong>Unverified community report</strong>.
                      Fields marked with <span className="text-red-700 font-semibold">*</span> are
                      required.
                    </p>
                  </div>

                  {/* Strict Privacy & Redaction Guardrail */}
                  <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-slate-800">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-900" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-navy-900">
                        Strict Privacy Rule — Never Share Sensitive Information
                      </p>
                      <p className="mt-1">
                        Never include OTPs, passwords, MPINs, ATM PINs, CVVs, full bank account or
                        card numbers, citizenship/passport numbers, or private home addresses.
                      </p>
                    </div>
                  </div>

                  {formError && (
                    <div
                      ref={formErrorRef}
                      tabIndex={-1}
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/80 p-4 text-sm text-red-900 focus:outline-none"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Headline */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label htmlFor="report-title" className="text-sm font-semibold text-slate-800">
                        Short headline <span className="text-red-700">*</span>
                      </label>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {reportTitle.length} / {MAX_TITLE_CHARS}
                      </span>
                    </div>
                    <input
                      id="report-title"
                      type="text"
                      maxLength={MAX_TITLE_CHARS}
                      value={reportTitle}
                      disabled={submitting}
                      aria-invalid={Boolean(fieldErrors.reportTitle)}
                      onChange={(e) => {
                        setReportTitle(e.target.value);
                        if (fieldErrors.reportTitle) {
                          setFieldErrors((prev) => ({ ...prev, reportTitle: undefined }));
                        }
                      }}
                      placeholder="e.g., Fake digital wallet KYC SMS asking for MPIN"
                      className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
                        fieldErrors.reportTitle
                          ? 'border-red-400 focus:border-red-600 focus:ring-red-600/20'
                          : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                      }`}
                    />
                    {fieldErrors.reportTitle && (
                      <p className="mt-1.5 text-xs font-medium text-red-700">
                        {fieldErrors.reportTitle}
                      </p>
                    )}
                  </div>

                  {/* Category & Platform */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="scam-category"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Scam category <span className="text-red-700">*</span>
                      </label>
                      <select
                        id="scam-category"
                        value={scamCategory}
                        disabled={submitting}
                        aria-invalid={Boolean(fieldErrors.scamCategory)}
                        onChange={(e) => {
                          setScamCategory(e.target.value);
                          if (fieldErrors.scamCategory) {
                            setFieldErrors((prev) => ({ ...prev, scamCategory: undefined }));
                          }
                        }}
                        className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
                          fieldErrors.scamCategory
                            ? 'border-red-400 focus:border-red-600 focus:ring-red-600/20'
                            : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                        }`}
                      >
                        <option value="">Select a scam category...</option>
                        {SCAM_REPORT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.scamCategory && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {fieldErrors.scamCategory}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="scam-channel"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Platform or communication channel <span className="text-red-700">*</span>
                      </label>
                      <select
                        id="scam-channel"
                        value={channel}
                        disabled={submitting}
                        aria-invalid={Boolean(fieldErrors.channel)}
                        onChange={(e) => {
                          setChannel(e.target.value);
                          if (fieldErrors.channel) {
                            setFieldErrors((prev) => ({ ...prev, channel: undefined }));
                          }
                        }}
                        className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
                          fieldErrors.channel
                            ? 'border-red-400 focus:border-red-600 focus:ring-red-600/20'
                            : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                        }`}
                      >
                        <option value="">Select a platform...</option>
                        {REPORT_CHANNELS.map((ch) => (
                          <option key={ch} value={ch}>
                            {ch}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.channel && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {fieldErrors.channel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Written Incident Description */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="incident-description"
                        className="text-sm font-semibold text-slate-800"
                      >
                        Written scam experience <span className="text-red-700">*</span>
                      </label>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {incidentDescription.length} / {MAX_DESCRIPTION_CHARS}
                      </span>
                    </div>
                    <textarea
                      id="incident-description"
                      rows={5}
                      maxLength={MAX_DESCRIPTION_CHARS}
                      value={incidentDescription}
                      disabled={submitting}
                      aria-invalid={Boolean(fieldErrors.incidentDescription)}
                      onChange={(e) => {
                        setIncidentDescription(e.target.value);
                        if (fieldErrors.incidentDescription) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            incidentDescription: undefined,
                          }));
                        }
                      }}
                      placeholder="Explain how the contact started, what story or link was used, and warning signs others should watch out for. Do not paste OTPs, passwords, bank account/card numbers, citizenship numbers, or home addresses."
                      className={`w-full rounded-lg border bg-white px-3.5 py-3 text-sm leading-[1.65] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
                        fieldErrors.incidentDescription
                          ? 'border-red-400 focus:border-red-600 focus:ring-red-600/20'
                          : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                      }`}
                    />
                    {fieldErrors.incidentDescription && (
                      <p className="mt-1.5 text-xs font-medium text-red-700">
                        {fieldErrors.incidentDescription}
                      </p>
                    )}

                    {/* Live Sensitive-Info Warning */}
                    {liveSensitiveCheck.hasSensitiveRisk && (
                      <div
                        role="alert"
                        className="mt-2.5 rounded-lg border border-red-200 bg-red-50/80 p-3 text-xs text-red-900"
                      >
                        <p className="font-semibold">Sensitive information detected:</p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5">
                          {liveSensitiveCheck.warnings.map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Optional Loss & Date */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="approx-amount-lost"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Approximate amount lost in NPR (Optional)
                      </label>
                      <input
                        id="approx-amount-lost"
                        type="text"
                        inputMode="numeric"
                        value={approxAmountLostNpr}
                        disabled={submitting}
                        onChange={(e) => {
                          setApproxAmountLostNpr(e.target.value);
                          if (fieldErrors.approxAmountLostNpr) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              approxAmountLostNpr: undefined,
                            }));
                          }
                        }}
                        placeholder="e.g., 15000 (leave blank if none)"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                      />
                      {fieldErrors.approxAmountLostNpr && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {fieldErrors.approxAmountLostNpr}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="incident-date"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Incident date (Optional)
                      </label>
                      <input
                        id="incident-date"
                        type="date"
                        max={todayStr}
                        value={incidentDate}
                        disabled={submitting}
                        onChange={(e) => {
                          setIncidentDate(e.target.value);
                          if (fieldErrors.incidentDate) {
                            setFieldErrors((prev) => ({ ...prev, incidentDate: undefined }));
                          }
                        }}
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                      />
                      {fieldErrors.incidentDate && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {fieldErrors.incidentDate}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Screenshot Attachment (Gated by Redaction Warning) */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          Optional screenshot attachment (Redaction required first)
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          Before attaching any image, blur or crop out your own phone number,
                          profile photo, bank account/card numbers, QR codes, OTPs, citizenship IDs,
                          and home addresses.
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-700">
                          Images only (PNG, JPG, WebP up to 2 MB). Video uploads are disabled until
                          secure file storage, file-size enforcement, moderation, and access controls
                          are ready.
                        </p>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-white p-3 text-xs text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={redactionChecked}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRedactionChecked(checked);
                          if (!checked) {
                            handleClearScreenshot();
                          }
                        }}
                        className="mt-0.5 h-4 w-4 accent-teal-700"
                      />
                      <span>
                        <strong>Redaction warning acknowledged:</strong> I have blurred or removed
                        all private phone numbers, OTPs, bank credentials, QR codes, and personal
                        addresses from this screenshot.
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        id="redacted-screenshot-input"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={!redactionChecked || submitting}
                        onChange={handleScreenshotSelect}
                        className="sr-only"
                      />
                      <label
                        htmlFor="redacted-screenshot-input"
                        aria-disabled={!redactionChecked}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                          redactionChecked
                            ? 'border-slate-300 bg-white text-navy-900 hover:bg-slate-50 cursor-pointer'
                            : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {screenshot ? 'Replace Redacted Screenshot' : 'Attach Redacted Screenshot'}
                        </span>
                      </label>

                      {!redactionChecked && (
                        <span className="text-xs text-slate-500">
                          Check the redaction confirmation above to unlock screenshot upload.
                        </span>
                      )}
                    </div>

                    {screenshotError && (
                      <p role="alert" className="text-xs font-medium text-red-700">
                        {screenshotError}
                      </p>
                    )}

                    {screenshot && (
                      <div className="rounded-lg border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <span className="font-medium text-navy-900 truncate">
                            {screenshot.fileName} ({formatFileSizeKb(screenshot.sizeBytes)})
                          </span>
                          <button
                            type="button"
                            onClick={handleClearScreenshot}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer shrink-0"
                          >
                            Remove screenshot
                          </button>
                        </div>
                        <img
                          src={screenshot.previewDataUrl}
                          alt="Redacted screenshot preview"
                          className="max-h-56 w-auto rounded border border-slate-200 object-contain"
                        />
                        <p className="mt-2 text-xs text-slate-500">
                          Attached for current session preview only — not uploaded to external
                          storage.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Mandatory Privacy Confirmation */}
                  <div>
                    <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacyConfirmed}
                        onChange={(e) => {
                          setPrivacyConfirmed(e.target.checked);
                          if (fieldErrors.privacyConfirmed) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              privacyConfirmed: undefined,
                            }));
                          }
                        }}
                        className="mt-0.5 h-4 w-4 accent-teal-700 shrink-0"
                      />
                      <span>
                        I confirm this report contains <strong>no OTPs, passwords, banking details,
                        citizenship numbers, or private addresses</strong>, and I understand it is
                        stored in this session only as an{' '}
                        <strong>Unverified community report</strong>.{' '}
                        <span className="text-red-700 font-semibold">*</span>
                      </span>
                    </label>
                    {fieldErrors.privacyConfirmed && (
                      <p className="mt-1.5 text-xs font-medium text-red-700">
                        {fieldErrors.privacyConfirmed}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting || liveSensitiveCheck.hasSensitiveRisk}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Submitting Session Report...</span>
                        </>
                      ) : (
                        <>
                          <FileText className="h-4 w-4" aria-hidden="true" />
                          <span>Submit Unverified Report</span>
                        </>
                      )}
                    </button>

                    <span className="text-xs text-slate-500">
                      Session preview only · Not saved to a persistent database
                    </span>
                  </div>
                </form>
              )}
            </div>

            {/* Sidebar: Privacy Guardrails & Evidence Checklist */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-navy-900">
                  What to share vs. what to redact
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
                  <li>
                    <strong className="text-teal-800">Safe to describe:</strong> How the contact
                    started, misleading links or fake domain patterns, scam tactics used, and
                    general platform.
                  </li>
                  <li>
                    <strong className="text-red-800">Always omit or blur:</strong> OTPs, MPINs,
                    passwords, full bank account/card numbers, citizenship/passport IDs, private
                    home addresses, and personal family photos.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-navy-900">
                  Why reports show &ldquo;Unverified&rdquo;
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Community reports are submitted directly by visitors and are not independently
                  verified by SATARK Nepal or law enforcement. Never harass anyone based on an
                  unverified post.
                </p>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 3: MODERATION CONTROLS */}
        {activeTab === 'moderation' && (
          <section className="mt-7 space-y-6" aria-label="Moderation controls">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <h2 className="text-base font-bold text-navy-900">
                    Moderation &amp; Safety Controls (Session Preview)
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Review flagged community reports or comments, hide posts containing private data
                    or abuse, or permanently remove entries from this session. Independent report
                    verification requires authenticated moderator credentials and cannot be bypassed
                    client-side—every user report retains its{' '}
                    <strong>Unverified community report</strong> label.
                  </p>
                </div>

                <div className="flex items-center gap-5 text-xs shrink-0">
                  <div>
                    <span className="block text-slate-500">Total Reports</span>
                    <span className="font-mono text-base font-bold text-navy-900 tabular-nums">
                      {reports.length}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Flagged / Hidden</span>
                    <span className="font-mono text-base font-bold text-amber-900 tabular-nums">
                      {flaggedReportsCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {reports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-navy-900">
                  No reports or flagged content in the moderation queue yet
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Submit a report in this session to test hiding, restoring, abuse-flag triage, and
                  permanent removal.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <article
                    key={report.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-navy-900 tabular-nums">
                            {report.referenceId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-900">
                            {report.verificationLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">
                            Status: <strong className="capitalize">{report.moderationStatus}</strong>
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold text-navy-900 break-words">
                          {redactSensitiveText(report.title)}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                          {redactSensitiveText(report.incidentDescription)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {report.moderationStatus !== 'visible' && (
                          <button
                            type="button"
                            onClick={() => onModerateReport(report.id, 'visible')}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Keep Visible (Unverified)</span>
                          </button>
                        )}

                        {report.moderationStatus !== 'hidden' && (
                          <button
                            type="button"
                            onClick={() =>
                              onModerateReport(
                                report.id,
                                'hidden',
                                'Hidden by moderation control'
                              )
                            }
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                          >
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hide Report</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onRemoveReport(report.id);
                            setStatusFeedback('Report permanently removed from session.');
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove Permanently</span>
                        </button>
                      </div>
                    </div>

                    {/* Report Flags */}
                    {report.flags.length > 0 && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-xs">
                        <p className="font-semibold text-amber-950">
                          Abuse / Policy Flags ({report.flags.length})
                        </p>
                        <ul className="mt-1.5 space-y-1 text-slate-700">
                          {report.flags.map((flg) => (
                            <li key={flg.id}>
                              <strong>{flg.reasonLabel}</strong>
                              {flg.details ? ` — ${flg.details}` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Comments Moderation */}
                    {report.comments.length > 0 && (
                      <div className="border-t border-slate-200 pt-3">
                        <p className="text-xs font-semibold text-slate-700 mb-2">
                          Comments on this report ({report.comments.length})
                        </p>
                        <ul className="space-y-2">
                          {report.comments.map((cmt) => (
                            <li
                              key={cmt.id}
                              className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-navy-900">
                                  Status: <span className="capitalize">{cmt.moderationStatus}</span>
                                  {cmt.flags.length > 0
                                    ? ` · ${cmt.flags.length} flag(s)`
                                    : ''}
                                </p>
                                <p className="mt-0.5 text-slate-700 truncate">
                                  {redactSensitiveText(cmt.text)}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {cmt.moderationStatus !== 'visible' ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onModerateComment(report.id, cmt.id, 'visible')
                                    }
                                    className="rounded border border-teal-300 bg-white px-2.5 py-1 text-xs font-semibold text-teal-900 cursor-pointer"
                                  >
                                    Restore
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onModerateComment(report.id, cmt.id, 'hidden')
                                    }
                                    className="rounded border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-950 cursor-pointer"
                                  >
                                    Hide
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onRemoveComment(report.id, cmt.id)}
                                  className="rounded border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-800 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
