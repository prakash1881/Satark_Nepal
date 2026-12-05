import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CornerDownRight,
  Eye,
  FilePlus2,
  Flag,
  Home,
  Image as ImageIcon,
  Info,
  LifeBuoy,
  Lock,
  MessageSquare,
  MessageSquarePlus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  ABUSE_REASON_OPTIONS,
  HELPFUL_SAFETY_COMMENT_TEMPLATES,
  readFileAsDataUrl,
  validateScreenshotFile,
} from '../data/communityReportsService';
import {
  checkCommunityContentSafety,
  COMMUNITY_TALK_CATEGORIES,
  COMMUNITY_TALK_PLATFORMS,
  communityTalkService,
  defangUntrustedContactOrUrl,
} from '../data/communityTalkService';
import type {
  AbuseReason,
  CheckerMode,
  CommunityTalkCategory,
  CommunityTalkDraft,
  CommunityTalkPlatform,
  CommunityTalkPost,
  PageRoute,
  RedactedScreenshotAttachment,
} from '../types';

type SortOrder = 'latest' | 'most-discussed';

interface CommunityTalkPageProps {
  posts: CommunityTalkPost[];
  selectedPostId: string | null;
  draft: CommunityTalkDraft;
  onDraftChange: (next: CommunityTalkDraft) => void;
  onSelectPost: (postId: string | null) => void;
  onCreatePost: (post: CommunityTalkPost) => void;
  onToggleHelpful: (postId: string) => void;
  onAddComment: (
    postId: string,
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ) => void;
  onAddReply: (postId: string, commentId: string, text: string) => void;
  onFlagItem: (
    target: {
      type: 'post' | 'comment' | 'reply';
      postId: string;
      commentId?: string;
      replyId?: string;
    },
    reason: AbuseReason,
    details?: string
  ) => void;
  onRemovePost: (postId: string) => void;
  onRestorePost: (postId: string) => void;
  onRemoveComment: (postId: string, commentId: string) => void;
  onRemoveReply: (postId: string, commentId: string, replyId: string) => void;
  onResetDemoData: () => void;
  onInspectContactOrUrl: (value: string) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenCheckerMode: (mode: CheckerMode) => void;
  backLabel: string;
  onBack: () => void;
}

interface CreateFormErrors {
  title?: string;
  description?: string;
  category?: string;
  platform?: string;
  suspiciousContactOrUrl?: string;
  screenshot?: string;
  guidelineConfirmed?: string;
}

function formatReadableDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function countAllRepliesAndComments(post: CommunityTalkPost): number {
  const visibleComments = post.comments.filter((c) => c.moderationStatus !== 'hidden');
  return visibleComments.reduce(
    (sum, c) => sum + 1 + c.replies.filter((r) => r.moderationStatus !== 'hidden').length,
    0
  );
}

export function CommunityTalkPage({
  posts,
  selectedPostId,
  draft,
  onDraftChange,
  onSelectPost,
  onCreatePost,
  onToggleHelpful,
  onAddComment,
  onAddReply,
  onFlagItem,
  onRemovePost,
  onRestorePost,
  onRemoveComment,
  onRemoveReply,
  onResetDemoData,
  onInspectContactOrUrl,
  onNavigate,
  onOpenCheckerMode,
  backLabel,
  onBack,
}: CommunityTalkPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CommunityTalkCategory>('All');
  const [selectedPlatform, setSelectedPlatform] = useState<'All' | CommunityTalkPlatform>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('latest');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create form local UI state
  const [formErrors, setFormErrors] = useState<CreateFormErrors>({});
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Detail discussion composer state
  const [commentText, setCommentText] = useState('');
  const [commentKind, setCommentKind] = useState<'safety-suggestion' | 'community-observation'>(
    'safety-suggestion'
  );
  const [commentError, setCommentError] = useState<string | null>(null);

  const [replyTargetCommentId, setReplyTargetCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  // Abuse / report modal state
  const [flagTarget, setFlagTarget] = useState<{
    type: 'post' | 'comment' | 'reply';
    postId: string;
    commentId?: string;
    replyId?: string;
  } | null>(null);
  const [flagReason, setFlagReason] = useState<AbuseReason>('misleading-or-defamation');
  const [flagDetails, setFlagDetails] = useState('');
  const [confirmRemovePostId, setConfirmRemovePostId] = useState<string | null>(null);

  const selectedPost = useMemo(
    () => (selectedPostId ? posts.find((p) => p.id === selectedPostId) ?? null : null),
    [posts, selectedPostId]
  );

  const hiddenPosts = useMemo(
    () => posts.filter((p) => p.moderationStatus === 'hidden'),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const visible = posts.filter((post) => {
      if (post.moderationStatus === 'hidden') return false;
      if (selectedCategory !== 'All' && post.category !== selectedCategory) return false;
      if (selectedPlatform !== 'All' && post.platform !== selectedPlatform) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.platform.toLowerCase().includes(q) ||
        (post.suspiciousContactOrUrl ?? '').toLowerCase().includes(q)
      );
    });

    return [...visible].sort((a, b) => {
      if (sortBy === 'most-discussed') {
        const diff = countAllRepliesAndComments(b) - countAllRepliesAndComments(a);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [posts, searchQuery, selectedCategory, selectedPlatform, sortBy]);

  const liveCreateSafety = useMemo(
    () =>
      checkCommunityContentSafety(
        `${draft.title}\n${draft.description}\n${draft.suspiciousContactOrUrl}`
      ),
    [draft.title, draft.description, draft.suspiciousContactOrUrl]
  );

  const updateDraft = (patch: Partial<CommunityTalkDraft>) => {
    onDraftChange({ ...draft, ...patch });
  };

  const handleCopyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleScreenshotSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setScreenshotError(null);
    if (!file) return;

    const validation = validateScreenshotFile(file);
    if (!validation.valid) {
      setScreenshotError(validation.error ?? 'Unsupported attachment.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const previewDataUrl = await readFileAsDataUrl(file);
      const attachment: RedactedScreenshotAttachment = {
        id: `ct-img-${Date.now()}`,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        previewDataUrl,
        redactionConfirmedAt: new Date().toISOString(),
      };
      updateDraft({ screenshot: attachment });
      setFormErrors((prev) => ({ ...prev, screenshot: undefined }));
    } catch (err: unknown) {
      setScreenshotError(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const validateCreateForm = (): CreateFormErrors => {
    const errs: CreateFormErrors = {};
    const titleTrim = draft.title.trim();
    const descTrim = draft.description.trim();

    if (!titleTrim || titleTrim.length < 8) {
      errs.title = 'Please enter a clear post title (at least 8 characters).';
    } else if (titleTrim.length > 140) {
      errs.title = 'Post title must be 140 characters or fewer.';
    } else {
      const titleSafety = checkCommunityContentSafety(titleTrim);
      if (!titleSafety.allowed) errs.title = titleSafety.warnings[0];
    }

    if (!draft.category) {
      errs.category = 'Please choose a scam category.';
    }

    if (!draft.platform) {
      errs.platform = 'Please select the platform or channel involved.';
    }

    if (!descTrim || descTrim.length < 20) {
      errs.description = 'Please describe what happened in at least 20 characters.';
    } else if (descTrim.length > 3000) {
      errs.description = 'Description must be 3,000 characters or fewer.';
    } else {
      const descSafety = checkCommunityContentSafety(descTrim);
      if (!descSafety.allowed) errs.description = descSafety.warnings[0];
    }

    if (draft.suspiciousContactOrUrl.trim()) {
      const contactSafety = checkCommunityContentSafety(draft.suspiciousContactOrUrl);
      if (!contactSafety.allowed) {
        errs.suspiciousContactOrUrl = contactSafety.warnings[0];
      }
    }

    if (draft.screenshot && !draft.redactionChecked) {
      errs.screenshot =
        'Confirm that you have redacted all OTPs, passwords, bank digits, citizenship numbers, and private addresses from your screenshot.';
    }

    if (!draft.guidelineConfirmed) {
      errs.guidelineConfirmed =
        'Please confirm that your post follows Community Talk safety, anti-harassment, and privacy guidelines.';
    }

    return errs;
  };

  const handleGoToPreview = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateCreateForm();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    updateDraft({ viewMode: 'preview' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishPost = () => {
    const errs = validateCreateForm();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0 || !draft.category || !draft.platform) {
      updateDraft({ viewMode: 'create' });
      return;
    }

    const newPost = communityTalkService.createPost({
      title: draft.title,
      description: draft.description,
      category: draft.category,
      platform: draft.platform,
      suspiciousContactOrUrl: draft.suspiciousContactOrUrl || undefined,
      screenshot: draft.screenshot ?? undefined,
    });

    onCreatePost(newPost);
    onDraftChange({
      viewMode: 'feed',
      title: '',
      description: '',
      category: '',
      platform: '',
      suspiciousContactOrUrl: '',
      redactionChecked: false,
      guidelineConfirmed: false,
      screenshot: null,
    });
    setFormErrors({});
    setScreenshotError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setStatusMessage(
      'Post added in DEMO MODE (saved only in this browser session — not published to a database).'
    );
    onSelectPost(newPost.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || trimmed.length < 8) {
      setCommentError('Please enter at least 8 characters for your comment or suggestion.');
      return;
    }
    const safety = checkCommunityContentSafety(trimmed);
    if (!safety.allowed) {
      setCommentError(safety.warnings[0]);
      return;
    }
    onAddComment(postId, trimmed, commentKind);
    setCommentText('');
    setCommentError(null);
    setStatusMessage('Comment added to this discussion (Demo Mode).');
  };

  const handleSubmitReply = (e: React.FormEvent, postId: string, commentId: string) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || trimmed.length < 5) {
      setReplyError('Please enter at least 5 characters for your reply.');
      return;
    }
    const safety = checkCommunityContentSafety(trimmed);
    if (!safety.allowed) {
      setReplyError(safety.warnings[0]);
      return;
    }
    onAddReply(postId, commentId, trimmed);
    setReplyText('');
    setReplyError(null);
    setReplyTargetCommentId(null);
    setStatusMessage('Reply added (Demo Mode).');
  };

  const handleSubmitFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagTarget) return;
    onFlagItem(flagTarget, flagReason, flagDetails.trim() || undefined);
    setStatusMessage(
      flagReason === 'sensitive-personal-info' || flagReason === 'harassment-or-spam'
        ? 'Content flagged and hidden immediately pending moderation review.'
        : 'Content flagged for moderation review.'
    );
    if (flagTarget.type === 'post' && selectedPostId === flagTarget.postId) {
      onSelectPost(null);
    }
    setFlagTarget(null);
    setFlagDetails('');
  };

  // Top sub-bar shared across every Community Talk screen (Back + Home + Emergency Help)
  const renderTopNavBar = (currentBackLabel: string, onBackClick: () => void, subtitle: string) => (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 pb-3.5">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onBackClick}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900/50 hover:bg-slate-50 active:bg-slate-100 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{currentBackLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:border-navy-900/40 hover:bg-white hover:text-navy-900 active:bg-slate-100 whitespace-nowrap cursor-pointer"
        >
          <Home className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
          <span>Home</span>
        </button>

        <span className="text-xs font-medium text-slate-500 truncate">{subtitle}</span>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('get-help')}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100/80 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <LifeBuoy className="h-3.5 w-3.5 text-amber-800 shrink-0" aria-hidden="true" />
        <span>Emergency Help</span>
      </button>
    </div>
  );

  // Reusable Report / Flag modal panel
  const renderFlagPanel = () =>
    flagTarget && (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="flag-dialog-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/40 p-4"
      >
        <form
          onSubmit={handleSubmitFlag}
          className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="flag-dialog-title" className="text-base font-bold text-navy-900">
                Report inappropriate or misleading content
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Reports exposing private personal info or harassment/doxxing are hidden right away.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFlagTarget(null)}
              aria-label="Close report modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-navy-900">Select reason</legend>
            {ABUSE_REASON_OPTIONS.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-colors ${
                  flagReason === opt.id
                    ? 'border-teal-700 bg-teal-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="flagReason"
                  value={opt.id}
                  checked={flagReason === opt.id}
                  onChange={() => setFlagReason(opt.id)}
                  className="mt-1 h-4 w-4 text-teal-700"
                />
                <div>
                  <p className="text-xs font-semibold text-navy-900">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{opt.description}</p>
                </div>
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="flag-details" className="block text-xs font-semibold text-navy-900">
              Optional details for moderators
            </label>
            <textarea
              id="flag-details"
              rows={2}
              value={flagDetails}
              onChange={(e) => setFlagDetails(e.target.value)}
              placeholder="Explain what should be reviewed (do not repeat sensitive numbers)."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFlagTarget(null)}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-900 cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    );

  // =========================================================================
  // VIEW 1: CREATE POST OR PREVIEW POST
  // =========================================================================
  if (draft.viewMode === 'create' || draft.viewMode === 'preview') {
    const isPreview = draft.viewMode === 'preview';

    return (
      <div className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {renderTopNavBar(
            isPreview ? 'Back to Edit Post' : 'Back to Community Talk',
            () => {
              if (isPreview) {
                updateDraft({ viewMode: 'create' });
              } else {
                updateDraft({ viewMode: 'feed' });
              }
            },
            isPreview ? 'Community Talk · Preview Post' : 'Community Talk · Create a Post'
          )}

          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 text-amber-900 shrink-0" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-amber-950">
                <strong>DEMO MODE — Local Session Only:</strong> No external database is currently
                connected. Posts created here are stored temporarily in this browser for demo
                testing, may disappear if browser data is cleared, and are{' '}
                <strong>not publicly saved</strong>.
              </div>
            </div>
          </div>

          {isPreview ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-teal-700">Step 2 of 2 · Review Preview</p>
                  <h1 className="mt-1 text-2xl font-bold text-navy-900">
                    Preview your Community Talk post
                  </h1>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-950">
                  Community report — Unverified
                </span>
              </div>

              <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-950">
                    Community report — Unverified
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
                    {draft.category}
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
                    Platform: {draft.platform}
                  </span>
                  <span className="text-slate-500">Demo Session Contributor</span>
                </div>

                <h2 className="text-xl font-bold text-navy-900 break-words">{draft.title}</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 break-words">
                  {draft.description}
                </p>

                {draft.suspiciousContactOrUrl.trim() && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <p className="font-semibold text-navy-900">
                      Suspicious Phone Number or Defanged URL (Not Clickable)
                    </p>
                    <p className="mt-1 font-mono text-slate-800 break-all">
                      {defangUntrustedContactOrUrl(draft.suspiciousContactOrUrl)}
                    </p>
                  </div>
                )}

                {draft.screenshot && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-navy-900">
                      Attached Screenshot ({draft.screenshot.fileName})
                    </p>
                    <img
                      src={draft.screenshot.previewDataUrl}
                      alt="Redacted preview attachment"
                      className="mt-2 max-h-72 rounded-lg border border-slate-200 object-contain bg-white"
                    />
                  </div>
                )}
              </article>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => updateDraft({ viewMode: 'create' })}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Post</span>
                </button>

                <button
                  type="button"
                  onClick={handlePublishPost}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 active:bg-navy-950 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Publish to Community Talk (Demo Mode)</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleGoToPreview} noValidate className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-teal-700">Step 1 of 2 · Draft &amp; Redact</p>
                <h1 className="mt-1 text-2xl font-bold text-navy-900">Create a Community Talk Post</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Share what happened to help others recognize suspicious patterns. Never include
                  OTPs, passwords, bank numbers, citizenship numbers, or private addresses.
                </p>
              </div>

              {!liveCreateSafety.allowed && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-900 space-y-1"
                >
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Privacy or Safety Warning Detected</span>
                  </p>
                  {liveCreateSafety.warnings.map((w, idx) => (
                    <p key={idx}>{w}</p>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                {/* Title */}
                <div>
                  <label htmlFor="ct-post-title" className="block text-sm font-semibold text-navy-900">
                    Post Title <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="ct-post-title"
                    type="text"
                    maxLength={140}
                    value={draft.title}
                    onChange={(e) => {
                      updateDraft({ title: e.target.value });
                      setFormErrors((prev) => ({ ...prev, title: undefined }));
                    }}
                    placeholder="e.g., Suspicious Viber message claiming parcel clearance fee"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-xs font-medium text-red-700">{formErrors.title}</p>
                  )}
                </div>

                {/* Category + Platform */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ct-post-category"
                      className="block text-sm font-semibold text-navy-900"
                    >
                      Scam Category <span className="text-red-700">*</span>
                    </label>
                    <select
                      id="ct-post-category"
                      value={draft.category}
                      onChange={(e) => {
                        updateDraft({
                          category: e.target.value as CommunityTalkCategory | '',
                        });
                        setFormErrors((prev) => ({ ...prev, category: undefined }));
                      }}
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    >
                      <option value="">Select category...</option>
                      {COMMUNITY_TALK_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    {formErrors.category && (
                      <p className="mt-1 text-xs font-medium text-red-700">{formErrors.category}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ct-post-platform"
                      className="block text-sm font-semibold text-navy-900"
                    >
                      Platform Involved <span className="text-red-700">*</span>
                    </label>
                    <select
                      id="ct-post-platform"
                      value={draft.platform}
                      onChange={(e) => {
                        updateDraft({
                          platform: e.target.value as CommunityTalkPlatform | '',
                        });
                        setFormErrors((prev) => ({ ...prev, platform: undefined }));
                      }}
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    >
                      <option value="">Select platform...</option>
                      {COMMUNITY_TALK_PLATFORMS.map((plat) => (
                        <option key={plat} value={plat}>
                          {plat}
                        </option>
                      ))}
                    </select>
                    {formErrors.platform && (
                      <p className="mt-1 text-xs font-medium text-red-700">{formErrors.platform}</p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="ct-post-description"
                      className="block text-sm font-semibold text-navy-900"
                    >
                      Describe What Happened <span className="text-red-700">*</span>
                    </label>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {draft.description.length} / 3000
                    </span>
                  </div>
                  <textarea
                    id="ct-post-description"
                    rows={5}
                    maxLength={3000}
                    value={draft.description}
                    onChange={(e) => {
                      updateDraft({ description: e.target.value });
                      setFormErrors((prev) => ({ ...prev, description: undefined }));
                    }}
                    placeholder="Explain how the contact started, what the message claimed, and any warning signs others should watch for. Do not write your OTP, PIN, password, or personal ID numbers."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {formErrors.description}
                    </p>
                  )}
                </div>

                {/* Optional Suspicious Phone or URL */}
                <div>
                  <label
                    htmlFor="ct-post-contact"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    Suspicious Phone Number or Link (Optional)
                  </label>
                  <input
                    id="ct-post-contact"
                    type="text"
                    value={draft.suspiciousContactOrUrl}
                    onChange={(e) => {
                      updateDraft({ suspiciousContactOrUrl: e.target.value });
                      setFormErrors((prev) => ({ ...prev, suspiciousContactOrUrl: undefined }));
                    }}
                    placeholder="e.g., +977 98XXXXXXXX or suspicious-example.com (displayed non-clickable)"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Links are automatically neutralized (defanged) and never clickable so visitors do
                    not open malicious sites by accident.
                  </p>
                  {formErrors.suspiciousContactOrUrl && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {formErrors.suspiciousContactOrUrl}
                    </p>
                  )}
                </div>

                {/* Optional Screenshot Upload + Redaction Warning */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-navy-900 flex items-center gap-1.5">
                        <ImageIcon className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                        <span>Attach Screenshot or Photo (Optional, Demo Only)</span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        <strong>Redact before uploading:</strong> Crop or blur OTPs, passwords,
                        banking details, citizenship numbers, private addresses, and personal
                        identities before attaching. PNG, JPG, or WebP up to 2 MB.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleScreenshotSelected}
                      className="sr-only"
                      id="ct-screenshot-upload"
                    />
                    <label
                      htmlFor="ct-screenshot-upload"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      <span>{draft.screenshot ? 'Replace Screenshot' : 'Choose Screenshot'}</span>
                    </label>

                    {draft.screenshot && (
                      <button
                        type="button"
                        onClick={() => {
                          updateDraft({ screenshot: null, redactionChecked: false });
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}

                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Video className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Video uploads planned for future release (currently disabled)</span>
                    </span>
                  </div>

                  {screenshotError && (
                    <p className="text-xs font-medium text-red-700">{screenshotError}</p>
                  )}

                  {draft.screenshot && (
                    <div className="space-y-2.5 pt-1">
                      <img
                        src={draft.screenshot.previewDataUrl}
                        alt="Uploaded screenshot preview"
                        className="max-h-56 rounded-lg border border-slate-200 bg-white object-contain"
                      />
                      <label className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.redactionChecked}
                          onChange={(e) => {
                            updateDraft({ redactionChecked: e.target.checked });
                            setFormErrors((prev) => ({ ...prev, screenshot: undefined }));
                          }}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
                        />
                        <span>
                          I confirm that I have blacked out or cropped any OTPs, passwords, bank
                          details, citizenship numbers, and private addresses in this image.
                        </span>
                      </label>
                    </div>
                  )}

                  {formErrors.screenshot && (
                    <p className="text-xs font-medium text-red-700">{formErrors.screenshot}</p>
                  )}
                </div>

                {/* Community Guidelines Confirmation */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.guidelineConfirmed}
                      onChange={(e) => {
                        updateDraft({ guidelineConfirmed: e.target.checked });
                        setFormErrors((prev) => ({ ...prev, guidelineConfirmed: undefined }));
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
                    />
                    <span>
                      I understand my post will be labelled{' '}
                      <strong>Community report — Unverified</strong>, does not contain private
                      personal info or threats/doxxing, and is stored only in{' '}
                      <strong>Demo Mode</strong> in this browser.
                    </span>
                  </label>
                  {formErrors.guidelineConfirmed && (
                    <p className="mt-1.5 text-xs font-medium text-red-700">
                      {formErrors.guidelineConfirmed}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => updateDraft({ viewMode: 'feed' })}
                    className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 active:bg-navy-950 cursor-pointer"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Preview Post</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: OPEN POST DETAIL + COMMENTS & REPLIES
  // =========================================================================
  if (selectedPost) {
    const visibleComments = selectedPost.comments.filter((c) => c.moderationStatus !== 'hidden');
    const totalDiscussionCount = countAllRepliesAndComments(selectedPost);

    return (
      <div className="bg-white">
        {renderFlagPanel()}
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {renderTopNavBar(
            'Back to Community',
            () => {
              if (backLabel === 'Back to Community Talk') {
                onBack();
              } else {
                onSelectPost(null);
              }
            },
            `Discussion · ${selectedPost.category}`
          )}

          {/* Pinned Safety Reminder */}
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-navy-900/15 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-800">
            <ShieldAlert className="mt-0.5 h-4 w-4 text-navy-900 shrink-0" aria-hidden="true" />
            <p>
              <strong className="text-navy-900">Safety Reminder:</strong> Community reports are
              user-submitted experiences. They are not official verification. Check information
              independently before acting.
            </p>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs font-medium text-teal-950"
            >
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                aria-label="Dismiss notice"
                className="text-teal-800 hover:text-navy-900 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
            {/* Badges & Meta */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-md border px-2.5 py-0.5 font-semibold ${
                    selectedPost.isDemoSample
                      ? 'border-slate-300 bg-slate-100 text-slate-800'
                      : 'border-amber-300 bg-amber-50 text-amber-950'
                  }`}
                >
                  {selectedPost.verificationLabel}
                </span>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
                  {selectedPost.category}
                </span>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
                  Source: {selectedPost.platform}
                </span>
              </div>

              <span className="text-xs text-slate-500">
                {selectedPost.authorLabel} · {formatReadableDate(selectedPost.createdAt)}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-navy-900 break-words">
              {selectedPost.title}
            </h1>

            <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-xs text-amber-950">
              <strong>Verification Status:</strong>{' '}
              {selectedPost.isDemoSample
                ? 'Sample demonstration content showing a common pattern—not a report from a real user.'
                : 'Community report — Unverified. User-submitted experience only; not official verification.'}
            </div>

            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-slate-700 break-words">
              {selectedPost.description}
            </p>

            {/* Defanged Suspicious Contact or URL */}
            {selectedPost.suspiciousContactOrUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-navy-900">
                    Reported Phone Number or Defanged Link (Auto-opening disabled)
                  </p>
                  <p className="mt-1 font-mono text-xs sm:text-sm text-slate-800 break-all">
                    {selectedPost.suspiciousContactOrUrl}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        selectedPost.suspiciousContactOrUrl ?? '',
                        `post-copy-${selectedPost.id}`
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === `post-copy-${selectedPost.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onInspectContactOrUrl(selectedPost.suspiciousContactOrUrl ?? '')
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                  >
                    <span>Inspect safely</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Attached Redacted Screenshot */}
            {selectedPost.screenshot && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-navy-900">
                  Attached Redacted Screenshot ({selectedPost.screenshot.fileName})
                </p>
                <img
                  src={selectedPost.screenshot.previewDataUrl}
                  alt="Community post redacted attachment"
                  className="mt-2 max-h-80 rounded-lg border border-slate-200 bg-white object-contain"
                />
              </div>
            )}

            {/* Action Bar: Helpful, Report, Remove */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleHelpful(selectedPost.id)}
                  aria-pressed={selectedPost.markedHelpfulBySession}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedPost.markedHelpfulBySession
                      ? 'border-teal-700 bg-teal-50 text-teal-900'
                      : 'border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Helpful ({selectedPost.helpfulCount})</span>
                </button>

                <span className="inline-flex items-center gap-1.5 px-2 text-xs text-slate-600 tabular-nums">
                  <MessageSquare className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>{totalDiscussionCount} comments &amp; replies</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFlagTarget({ type: 'post', postId: selectedPost.id })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-800 cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Report Post</span>
                </button>

                {confirmRemovePostId === selectedPost.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onRemovePost(selectedPost.id);
                        setConfirmRemovePostId(null);
                        onSelectPost(null);
                        setStatusMessage('Post removed from this demo session.');
                      }}
                      className="inline-flex min-h-[36px] items-center rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900 cursor-pointer"
                    >
                      Confirm Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemovePostId(null)}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRemovePostId(selectedPost.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* Comments & Replies Section */}
          <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Comments &amp; Safety Suggestions ({totalDiscussionCount})
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Share practical verification tips or ask follow-up safety questions. Keep all
                comments respectful and free of personal information.
              </p>
            </div>

            {/* Add Comment Composer */}
            <form
              onSubmit={(e) => handleSubmitComment(e, selectedPost.id)}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="ct-new-comment" className="text-xs font-semibold text-navy-900">
                  Add a Comment or Safety Tip
                </label>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setCommentKind('safety-suggestion')}
                    className={`rounded-md border px-2.5 py-1 font-medium cursor-pointer ${
                      commentKind === 'safety-suggestion'
                        ? 'border-teal-700 bg-teal-50 text-teal-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Safety suggestion
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommentKind('community-observation')}
                    className={`rounded-md border px-2.5 py-1 font-medium cursor-pointer ${
                      commentKind === 'community-observation'
                        ? 'border-navy-900 bg-slate-100 text-navy-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Discussion comment
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {HELPFUL_SAFETY_COMMENT_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setCommentText(tpl);
                      setCommentKind('safety-suggestion');
                      setCommentError(null);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-medium text-slate-700 hover:border-teal-700/50 hover:bg-teal-50/40 cursor-pointer"
                  >
                    + Quick tip {i + 1}
                  </button>
                ))}
              </div>

              <textarea
                id="ct-new-comment"
                rows={3}
                maxLength={600}
                value={commentText}
                onChange={(e) => {
                  setCommentText(e.target.value);
                  setCommentError(null);
                }}
                placeholder="Write a helpful suggestion or observation..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              {commentError && <p className="text-xs font-medium text-red-700">{commentError}</p>}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Post Comment (Demo)</span>
                </button>
              </div>
            </form>

            {/* Thread List */}
            {visibleComments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600">
                No comments yet. Be the first to share a helpful safety tip.
              </div>
            ) : (
              <div className="space-y-3">
                {visibleComments.map((comment) => {
                  const visibleReplies = comment.replies.filter(
                    (r) => r.moderationStatus !== 'hidden'
                  );
                  const isReplying = replyTargetCommentId === comment.id;

                  return (
                    <div
                      key={comment.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 font-semibold ${
                              comment.kind === 'safety-suggestion'
                                ? 'bg-teal-50 text-teal-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {comment.kind === 'safety-suggestion'
                              ? 'Safety Suggestion'
                              : 'Discussion Comment'}
                          </span>
                          <span className="text-slate-500">{comment.unverifiedLabel}</span>
                        </div>
                        <span className="text-slate-500">
                          {comment.authorLabel} · {formatReadableDate(comment.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-800 break-words">
                        {comment.text}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTargetCommentId(isReplying ? null : comment.id);
                            setReplyText('');
                            setReplyError(null);
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline cursor-pointer"
                        >
                          <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isReplying ? 'Cancel reply' : 'Reply'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setFlagTarget({
                              type: 'comment',
                              postId: selectedPost.id,
                              commentId: comment.id,
                            })
                          }
                          className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-red-700 cursor-pointer"
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          <span>Report</span>
                        </button>

                        {!comment.isDemoSample && (
                          <button
                            type="button"
                            onClick={() => onRemoveComment(selectedPost.id, comment.id)}
                            className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      {/* Inline Reply Composer */}
                      {isReplying && (
                        <form
                          onSubmit={(e) => handleSubmitReply(e, selectedPost.id, comment.id)}
                          className="ml-4 border-l-2 border-teal-200 pl-3.5 space-y-2"
                        >
                          <label
                            htmlFor={`reply-${comment.id}`}
                            className="block text-xs font-semibold text-navy-900"
                          >
                            Reply to comment
                          </label>
                          <textarea
                            id={`reply-${comment.id}`}
                            rows={2}
                            maxLength={400}
                            value={replyText}
                            onChange={(e) => {
                              setReplyText(e.target.value);
                              setReplyError(null);
                            }}
                            placeholder="Write a concise reply..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                          />
                          {replyError && (
                            <p className="text-xs font-medium text-red-700">{replyError}</p>
                          )}
                          <div className="flex justify-end gap-2">
                            <button
                              type="submit"
                              className="inline-flex min-h-[34px] items-center rounded-lg bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                            >
                              Send Reply
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Nested Replies */}
                      {visibleReplies.length > 0 && (
                        <div className="ml-4 space-y-2 border-l-2 border-slate-200 pl-3.5">
                          {visibleReplies.map((reply) => (
                            <div
                              key={reply.id}
                              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                <span className="font-semibold text-navy-900">
                                  {reply.authorLabel}
                                </span>
                                <span>{formatReadableDate(reply.createdAt)}</span>
                              </div>
                              <p className="text-xs leading-relaxed text-slate-700 break-words">
                                {reply.text}
                              </p>
                              <div className="flex items-center gap-3 text-[11px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFlagTarget({
                                      type: 'reply',
                                      postId: selectedPost.id,
                                      commentId: comment.id,
                                      replyId: reply.id,
                                    })
                                  }
                                  className="text-slate-500 hover:text-red-700 cursor-pointer"
                                >
                                  Report
                                </button>
                                {!reply.isDemoSample && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRemoveReply(selectedPost.id, comment.id, reply.id)
                                    }
                                    className="text-slate-500 hover:text-red-700 cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: COMPACT 3-COLUMN DESKTOP-FIRST COMMUNITY TALK DISCUSSION BOARD
  // =========================================================================
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'All' || selectedPlatform !== 'All';

  return (
    <div className="bg-slate-50/40">
      {renderFlagPanel()}
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {renderTopNavBar(backLabel, onBack, 'Community Talk')}

        {/* Compact Header Bar + Create Post Action */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700">
              <span>SATARK Nepal</span>
              <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
                DEMO MODE · Local Session Only
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Community Talk
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Learn from experiences. Share warnings. Help others stay safe.
            </p>
          </div>

          <button
            type="button"
            onClick={() => updateDraft({ viewMode: 'create' })}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800 active:bg-navy-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Create Post</span>
          </button>
        </div>

        {/* Pinned Safety Reminder */}
        <div
          role="note"
          aria-label="Pinned safety reminder"
          className="mt-3 flex flex-col gap-2 rounded-xl border border-navy-900/15 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 text-navy-900 shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-navy-900">
              Community reports are user-submitted experiences. They are not official verification.
              Check information independently before acting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              setStatusMessage('Demonstration content reset.');
            }}
            className="inline-flex min-h-[32px] items-center gap-1 self-start sm:self-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Demo</span>
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50/90 px-4 py-2 text-xs font-medium text-teal-950"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss status notice"
              className="text-teal-800 hover:text-navy-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 3-Column Compact Desktop-First Layout: Left Filters (3) | Center Feed (6) | Right Stay Safe (3) */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN (3 cols): Compact Category & Source Filters */}
          <aside className="lg:col-span-3 space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Categories
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setSelectedPlatform('All');
                    }}
                    className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div
                className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1"
                role="group"
                aria-label="Filter Community Talk by scam category"
              >
                <button
                  type="button"
                  aria-pressed={selectedCategory === 'All'}
                  onClick={() => setSelectedCategory('All')}
                  className={`min-h-[34px] rounded-lg px-3 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 lg:border-transparent bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  All Categories
                </button>
                {COMMUNITY_TALK_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[34px] rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-navy-900 font-semibold text-white'
                          : 'border border-slate-200 lg:border-transparent bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-200 pt-3">
                <label
                  htmlFor="ct-source-filter"
                  className="block text-xs font-bold uppercase tracking-wider text-navy-900"
                >
                  Source / Platform
                </label>
                <select
                  id="ct-source-filter"
                  value={selectedPlatform}
                  onChange={(e) =>
                    setSelectedPlatform(e.target.value as 'All' | CommunityTalkPlatform)
                  }
                  className="mt-1.5 min-h-[36px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  <option value="All">All Sources</option>
                  {COMMUNITY_TALK_PLATFORMS.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Demo Mode Transparency Note */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
              <strong>Demo Mode Storage:</strong> Posts and comments are saved temporarily in this
              browser only—not publicly saved to a server database. Demonstration threads are
              marked explicitly.
            </div>
          </aside>

          {/* CENTER COLUMN (6 cols): Search, Sort & Main Discussion Feed */}
          <div className="lg:col-span-6 space-y-4">
            {/* Search & Sort Controls Near Top */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phone numbers, links, categories, keywords..."
                  aria-label="Search Community Talk posts"
                  className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-8 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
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

              <div
                className="inline-grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 shrink-0"
                role="group"
                aria-label="Sort discussions"
              >
                <button
                  type="button"
                  aria-pressed={sortBy === 'latest'}
                  onClick={() => setSortBy('latest')}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    sortBy === 'latest'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Latest
                </button>
                <button
                  type="button"
                  aria-pressed={sortBy === 'most-discussed'}
                  onClick={() => setSortBy('most-discussed')}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    sortBy === 'most-discussed'
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Most Discussed
                </button>
              </div>
            </div>

            {/* Post Cards Feed */}
            {filteredPosts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-7 text-center">
                <MessageSquare className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
                <h2 className="mt-2.5 text-base font-semibold text-navy-900">
                  No matching discussions found
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Clear your filters or create a post to share an unverified warning.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setSelectedPlatform('All');
                    }}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDraft({ viewMode: 'create' })}
                    className="inline-flex min-h-[36px] items-center rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                  >
                    Create Post
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map((post) => {
                  const commentCount = countAllRepliesAndComments(post);
                  return (
                    <article
                      key={post.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                    >
                      {/* Verification Status + Category + Source + Date */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded border px-2 py-0.5 font-semibold ${
                              post.isDemoSample
                                ? 'border-slate-300 bg-slate-100 text-slate-800'
                                : 'border-amber-300 bg-amber-50 text-amber-950'
                            }`}
                          >
                            {post.verificationLabel}
                          </span>
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                            {post.category}
                          </span>
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                            Source: {post.platform}
                          </span>
                        </div>
                        <time dateTime={post.createdAt} className="text-slate-500">
                          {formatReadableDate(post.createdAt)}
                        </time>
                      </div>

                      {/* Card Body + Optional Redacted Screenshot Thumbnail */}
                      <div className="mt-2.5 flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectPost(post.id)}
                          className="min-w-0 flex-1 text-left group cursor-pointer"
                        >
                          <h2 className="text-base font-bold text-navy-900 group-hover:text-teal-700 transition-colors break-words">
                            {post.title}
                          </h2>
                          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-2 break-words">
                            {post.description}
                          </p>
                        </button>

                        {post.screenshot && (
                          <button
                            type="button"
                            onClick={() => onSelectPost(post.id)}
                            aria-label={`View redacted screenshot on post: ${post.title}`}
                            className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 cursor-pointer hover:border-teal-700/60"
                          >
                            <img
                              src={post.screenshot.previewDataUrl}
                              alt={`Redacted screenshot thumbnail for ${post.title}`}
                              className="h-16 w-20 object-cover"
                            />
                          </button>
                        )}
                      </div>

                      {post.suspiciousContactOrUrl && (
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                          <span className="font-mono text-slate-700 break-all">
                            {post.suspiciousContactOrUrl}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onInspectContactOrUrl(post.suspiciousContactOrUrl ?? '')
                            }
                            className="font-semibold text-teal-700 hover:underline whitespace-nowrap cursor-pointer"
                          >
                            Inspect safely →
                          </button>
                        </div>
                      )}

                      {/* Card Footer: Comment Count, Helpful Count, Report/Remove */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectPost(post.id)}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-navy-900 hover:bg-slate-200/70 cursor-pointer tabular-nums"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                            <span>
                              {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleHelpful(post.id)}
                            aria-pressed={post.markedHelpfulBySession}
                            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold transition-colors cursor-pointer tabular-nums ${
                              post.markedHelpfulBySession
                                ? 'border-teal-700 bg-teal-50 text-teal-900'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Helpful ({post.helpfulCount})</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setFlagTarget({ type: 'post', postId: post.id })}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 py-1 text-slate-500 hover:bg-red-50 hover:text-red-800 cursor-pointer"
                          >
                            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Report</span>
                          </button>

                          {!post.isDemoSample && (
                            <button
                              type="button"
                              onClick={() => {
                                onRemovePost(post.id);
                                setStatusMessage('Post removed from this demo session.');
                              }}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 py-1 text-slate-500 hover:bg-red-50 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Hidden / Moderation Review Section */}
            {hiddenPosts.length > 0 && (
              <details className="rounded-xl border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer list-none text-xs font-semibold text-navy-900">
                  Hidden / Flagged Posts ({hiddenPosts.length}) — Moderation Review
                </summary>
                <div className="mt-3 space-y-2">
                  {hiddenPosts.map((hp) => (
                    <div
                      key={hp.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-navy-900 truncate">{hp.title}</p>
                        <p className="text-slate-500">
                          {hp.moderationReason ?? 'Hidden following community report.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRestorePost(hp.id)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemovePost(hp.id)}
                          className="rounded-md bg-red-800 px-2.5 py-1 font-semibold text-white hover:bg-red-900 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          {/* RIGHT COLUMN (3 cols): Small "Stay Safe" Guidance Panel */}
          <aside className="lg:col-span-3 space-y-4">
            <section className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-bold text-navy-900">Stay Safe</h2>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-700">
                <li>
                  • Never share OTPs, MPINs, passwords, bank numbers, citizenship IDs, or home
                  addresses.
                </li>
                <li>
                  • Open official bank or wallet apps directly rather than tapping links from SMS or
                  chat.
                </li>
                <li>
                  • Ignore anyone claiming they can recover stolen money for an advance fee.
                </li>
                <li>• Untrusted links are neutralized here so they cannot open automatically.</li>
              </ul>

              <div className="border-t border-teal-200/70 pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => onOpenCheckerMode('message')}
                  className="flex min-h-[36px] w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  <span>Check Message with AI</span>
                  <ArrowRight className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('get-help')}
                  className="flex min-h-[36px] w-full items-center justify-between rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-amber-100/70 cursor-pointer"
                >
                  <span>I&apos;ve Been Scammed</span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-800" aria-hidden="true" />
                </button>
              </div>
            </section>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[11px] leading-relaxed text-slate-600 space-y-1.5">
              <p className="font-semibold text-navy-900 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Moderation &amp; Media</span>
              </p>
              <p>
                No harassment, threats, or personal attacks. Redacted image uploads work in demo
                mode; video uploads remain a planned future feature.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
