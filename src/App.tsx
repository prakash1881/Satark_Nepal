/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { IntroScreen } from './components/IntroScreen';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AwarenessPage } from './pages/AwarenessPage';
import {
  CheckBeforeYouTrustPage,
  type TrustSearchDraft,
} from './pages/CheckBeforeYouTrustPage';
import { CommunityTalkPage } from './pages/CommunityTalkPage';
import { GetHelpPage } from './pages/GetHelpPage';
import { HomePage } from './pages/HomePage';
import { ReportScamPage } from './pages/ReportScamPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ScamCheckerPage } from './pages/ScamCheckerPage';
import { communityReportsService } from './data/communityReportsService';
import { communityTalkService } from './data/communityTalkService';
import { SCAM_GUIDES } from './data/nepalScamData';
import type { VictimScenarioId } from './data/victimResponseData';
import type {
  AbuseReason,
  CheckedHistoryItem,
  CheckerDraft,
  CheckerMode,
  CommunityScamReport,
  CommunityTalkDraft,
  CommunityTalkPost,
  InspectorDraft,
  MessageSource,
  ModerationStatus,
  PageRoute,
  ReportFormDraft,
} from './types';

const VALID_PAGES: PageRoute[] = [
  'home',
  'checker',
  'check-trust',
  'awareness',
  'community-talk',
  'report',
  'resources',
  'get-help',
  'about',
];

const VALID_GUIDE_IDS = new Set(SCAM_GUIDES.map((g) => g.id));

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'SATARK Nepal — Stay Alert. Stay Safe.',
  checker: 'Scam Checker — SATARK Nepal',
  'check-trust': 'Check Before You Trust — SATARK Nepal',
  awareness: 'Scam Awareness — SATARK Nepal',
  'community-talk': 'Community Talk — SATARK Nepal',
  report: 'Community Scam Reports — SATARK Nepal',
  resources: 'Safety Resources — SATARK Nepal',
  'get-help': "I've Been Scammed — Get Help — SATARK Nepal",
  about: 'About SATARK — SATARK Nepal',
};

interface RouteSnapshot {
  satarkCursor: number;
  page: PageRoute;
  checkerMode: CheckerMode;
  guideId: string | null;
  communityPostId: string | null;
}

function parseHashRoute(hashRaw: string): Omit<RouteSnapshot, 'satarkCursor'> {
  const cleaned = hashRaw.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { page: 'home', checkerMode: 'message', guideId: null, communityPostId: null };
  }

  if (cleaned === 'checker-lookup') {
    return { page: 'checker', checkerMode: 'lookup', guideId: null, communityPostId: null };
  }

  if (cleaned.startsWith('awareness/')) {
    const candidateGuide = cleaned.slice('awareness/'.length);
    return {
      page: 'awareness',
      checkerMode: 'message',
      guideId: VALID_GUIDE_IDS.has(candidateGuide) ? candidateGuide : null,
      communityPostId: null,
    };
  }

  if (cleaned.startsWith('community-talk/')) {
    const candidatePost = cleaned.slice('community-talk/'.length);
    return {
      page: 'community-talk',
      checkerMode: 'message',
      guideId: null,
      communityPostId: candidatePost || null,
    };
  }

  const pageCandidate = cleaned as PageRoute;
  if (VALID_PAGES.includes(pageCandidate)) {
    return { page: pageCandidate, checkerMode: 'message', guideId: null, communityPostId: null };
  }

  return { page: 'home', checkerMode: 'message', guideId: null, communityPostId: null };
}

function getHashForSnapshot(snap: Omit<RouteSnapshot, 'satarkCursor'>): string {
  if (snap.page === 'home') return '';
  if (snap.page === 'checker' && snap.checkerMode === 'lookup') return '#checker-lookup';
  if (snap.page === 'awareness' && snap.guideId) return `#awareness/${snap.guideId}`;
  if (snap.page === 'community-talk' && snap.communityPostId) {
    return `#community-talk/${snap.communityPostId}`;
  }
  return `#${snap.page}`;
}

function isSameRoute(
  a: Omit<RouteSnapshot, 'satarkCursor'>,
  b: Omit<RouteSnapshot, 'satarkCursor'>
): boolean {
  return (
    a.page === b.page &&
    (a.page !== 'checker' || a.checkerMode === b.checkerMode) &&
    (a.page !== 'awareness' || a.guideId === b.guideId) &&
    (a.page !== 'community-talk' || a.communityPostId === b.communityPostId)
  );
}

function getBackLabel(trail: RouteSnapshot[], cursor: number): string {
  if (cursor <= 0) return 'Back to Home';
  const prev = trail[cursor - 1];
  if (!prev) return 'Back to Home';

  switch (prev.page) {
    case 'home':
      return 'Back to Home';
    case 'checker':
      return prev.checkerMode === 'lookup'
        ? 'Back to Number / Link'
        : 'Back to Scam Checker';
    case 'check-trust':
      return 'Back to Check Before You Trust';
    case 'awareness':
      return prev.guideId ? 'Back to Scam Guide' : 'Back to Scam Awareness';
    case 'community-talk':
      return prev.communityPostId ? 'Back to Discussion' : 'Back to Community Talk';
    case 'report':
      return 'Back to Scam Reports';
    case 'resources':
      return 'Back to Safety Resources';
    case 'get-help':
      return 'Back to Get Help';
    case 'about':
      return 'Back to About';
    default:
      return 'Back to Home';
  }
}

export default function App() {
  const initialParsedRef = useRef<Omit<RouteSnapshot, 'satarkCursor'> | null>(null);
  if (!initialParsedRef.current) {
    initialParsedRef.current = parseHashRoute(window.location.hash);
  }
  const initialRoute = initialParsedRef.current;

  const [showIntro, setShowIntro] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [checkerMode, setCheckerMode] = useState<CheckerMode>(initialRoute.checkerMode);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(initialRoute.guideId);
  const [selectedCommunityPostId, setSelectedCommunityPostId] = useState<string | null>(
    initialRoute.communityPostId
  );

  const [historyTrail, setHistoryTrail] = useState<RouteSnapshot[]>([
    {
      satarkCursor: 0,
      page: initialRoute.page,
      checkerMode: initialRoute.checkerMode,
      guideId: initialRoute.guideId,
      communityPostId: initialRoute.communityPostId,
    },
  ]);
  const [historyCursor, setHistoryCursor] = useState<number>(0);

  const historyTrailRef = useRef(historyTrail);
  historyTrailRef.current = historyTrail;
  const historyCursorRef = useRef(historyCursor);
  historyCursorRef.current = historyCursor;

  // Lifted form drafts so user input and results persist across section navigation & browser Back/Forward.
  const [checkerDraft, setCheckerDraft] = useState<CheckerDraft>({
    message: '',
    source: 'SMS',
    language: 'English',
    result: null,
  });

  const [inspectorDraft, setInspectorDraft] = useState<InspectorDraft>({
    inspectType: 'link',
    targetInput: '',
    contextInput: '',
    language: 'English',
    aiResult: null,
  });

  const [trustSearchDraft, setTrustSearchDraft] = useState<TrustSearchDraft>({
    targetType: 'all',
    query: '',
    response: null,
  });

  const [reportDraft, setReportDraft] = useState<ReportFormDraft>({
    activeTab: 'feed',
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

  const [communityTalkPosts, setCommunityTalkPosts] = useState<CommunityTalkPost[]>(() =>
    communityTalkService.loadDemoPosts()
  );

  const [communityTalkDraft, setCommunityTalkDraft] = useState<CommunityTalkDraft>({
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

  const [reportPrefill, setReportPrefill] = useState<{
    message: string;
    source: MessageSource;
    category: string;
    nonce: number;
  }>({ message: '', source: 'SMS', category: '', nonce: 0 });

  const [checkHistory, setCheckHistory] = useState<CheckedHistoryItem[]>([]);
  const [communityReports, setCommunityReports] = useState<CommunityScamReport[]>([]);

  // Lifted Get Help progress state
  const [helpScenarioId, setHelpScenarioId] = useState<VictimScenarioId>('transferred-money');
  const [helpCompletedStepIds, setHelpCompletedStepIds] = useState<string[]>([]);

  const mainRef = useRef<HTMLElement>(null);

  // Save Community Talk demo posts locally whenever they change in Demo Mode
  useEffect(() => {
    communityTalkService.saveDemoPosts(communityTalkPosts);
  }, [communityTalkPosts]);

  // Attach initial state snapshot and support browser Back / Forward via popstate without full reload.
  useEffect(() => {
    const initialSnap: RouteSnapshot = {
      satarkCursor: 0,
      page: initialRoute.page,
      checkerMode: initialRoute.checkerMode,
      guideId: initialRoute.guideId,
      communityPostId: initialRoute.communityPostId,
    };
    const initialHash = getHashForSnapshot(initialSnap);
    window.history.replaceState(initialSnap, '', initialHash || window.location.pathname);

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as Partial<RouteSnapshot> | null;
      setShowIntro(false);

      if (state && typeof state.satarkCursor === 'number' && state.page) {
        const nextPage = VALID_PAGES.includes(state.page) ? state.page : 'home';
        const nextMode: CheckerMode = state.checkerMode === 'lookup' ? 'lookup' : 'message';
        const nextGuide =
          nextPage === 'awareness' && state.guideId && VALID_GUIDE_IDS.has(state.guideId)
            ? state.guideId
            : null;
        const nextCommunityPost =
          nextPage === 'community-talk' && typeof state.communityPostId === 'string'
            ? state.communityPostId
            : null;

        setCurrentPage(nextPage);
        setCheckerMode(nextMode);
        setSelectedGuideId(nextGuide);
        setSelectedCommunityPostId(nextCommunityPost);
        setHistoryCursor(Math.max(0, state.satarkCursor));

        setHistoryTrail((prev) => {
          const copy = [...prev];
          copy[state.satarkCursor!] = {
            satarkCursor: state.satarkCursor!,
            page: nextPage,
            checkerMode: nextMode,
            guideId: nextGuide,
            communityPostId: nextCommunityPost,
          };
          return copy;
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const parsed = parseHashRoute(window.location.hash);
      setCurrentPage(parsed.page);
      setCheckerMode(parsed.checkerMode);
      setSelectedGuideId(parsed.guideId);
      setSelectedCommunityPostId(parsed.communityPostId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showIntro) {
      document.title = 'Welcome to SATARK Nepal — Stay Alert. Stay Safe.';
      return;
    }
    if (currentPage === 'awareness' && selectedGuideId) {
      const guide = SCAM_GUIDES.find((g) => g.id === selectedGuideId);
      if (guide) {
        document.title = `${guide.title} — SATARK Nepal`;
        return;
      }
    }
    if (currentPage === 'community-talk' && selectedCommunityPostId) {
      const post = communityTalkPosts.find((p) => p.id === selectedCommunityPostId);
      if (post) {
        document.title = `${post.title} — Community Talk — SATARK Nepal`;
        return;
      }
    }
    if (currentPage === 'checker' && checkerMode === 'lookup') {
      document.title = 'Check Number or Link — SATARK Nepal';
      return;
    }
    document.title = PAGE_TITLES[currentPage];
  }, [
    currentPage,
    checkerMode,
    selectedGuideId,
    selectedCommunityPostId,
    communityTalkPosts,
    showIntro,
  ]);

  const navigate = (
    page: PageRoute,
    options?: {
      preserveGuide?: boolean;
      guideId?: string | null;
      communityPostId?: string | null;
      nextCheckerMode?: CheckerMode;
    }
  ) => {
    setShowIntro(false);
    const nextMode =
      page === 'checker' ? (options?.nextCheckerMode ?? checkerMode) : 'message';
    const nextGuide =
      page === 'awareness'
        ? options?.guideId !== undefined
          ? options.guideId
          : options?.preserveGuide
            ? selectedGuideId
            : null
        : null;
    const nextCommunityPost =
      page === 'community-talk'
        ? options?.communityPostId !== undefined
          ? options.communityPostId
          : null
        : null;

    if (page === 'community-talk' && options?.communityPostId === undefined) {
      setCommunityTalkDraft((prev) => ({ ...prev, viewMode: 'feed' }));
    }

    const currentSnapshot: Omit<RouteSnapshot, 'satarkCursor'> = {
      page: currentPage,
      checkerMode,
      guideId: currentPage === 'awareness' ? selectedGuideId : null,
      communityPostId: currentPage === 'community-talk' ? selectedCommunityPostId : null,
    };
    const nextTarget: Omit<RouteSnapshot, 'satarkCursor'> = {
      page,
      checkerMode: nextMode,
      guideId: nextGuide,
      communityPostId: nextCommunityPost,
    };

    if (!isSameRoute(currentSnapshot, nextTarget)) {
      const curIdx = historyCursorRef.current;
      const baseTrail = historyTrailRef.current.slice(0, curIdx + 1);
      const nextIdx = baseTrail.length;
      const nextSnap: RouteSnapshot = {
        satarkCursor: nextIdx,
        ...nextTarget,
      };
      const updatedTrail = [...baseTrail, nextSnap].slice(-30);
      const adjustedCursor = updatedTrail.length - 1;
      const normalizedSnap = { ...nextSnap, satarkCursor: adjustedCursor };
      updatedTrail[adjustedCursor] = normalizedSnap;

      setHistoryTrail(updatedTrail);
      setHistoryCursor(adjustedCursor);

      const targetHash = getHashForSnapshot(normalizedSnap);
      window.history.pushState(normalizedSnap, '', targetHash || window.location.pathname);
    }

    setCheckerMode(nextMode);
    setSelectedGuideId(nextGuide);
    setSelectedCommunityPostId(nextCommunityPost);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setShowIntro(false);
    const curIdx = historyCursorRef.current;
    const browserCursor = (window.history.state as Partial<RouteSnapshot> | null)?.satarkCursor;

    if (curIdx > 0 && browserCursor === curIdx) {
      window.history.back();
      return;
    }

    if (curIdx > 0) {
      const targetIdx = curIdx - 1;
      const target = historyTrailRef.current[targetIdx];
      if (target) {
        setHistoryCursor(targetIdx);
        setCheckerMode(target.checkerMode);
        setSelectedGuideId(target.guideId);
        setSelectedCommunityPostId(target.communityPostId);
        setCurrentPage(target.page);
        const targetHash = getHashForSnapshot(target);
        window.history.replaceState(target, '', targetHash || window.location.pathname);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    if (currentPage === 'community-talk' && selectedCommunityPostId) {
      navigate('community-talk', { communityPostId: null });
      return;
    }

    if (currentPage !== 'home') {
      navigate('home');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenCheckerMode = (mode: CheckerMode) => {
    navigate('checker', { nextCheckerMode: mode });
  };

  const handleEmergencyHelp = () => {
    navigate('get-help');
  };

  const handleAnalysisComplete = (item: CheckedHistoryItem) => {
    setCheckHistory((prev) => [item, ...prev].slice(0, 8));
  };

  const handleTestInChecker = (message: string, source: MessageSource) => {
    setCheckerDraft((prev) => ({
      ...prev,
      message,
      source,
      result: null,
    }));
    navigate('checker', { nextCheckerMode: 'message' });
  };

  const handleInspectContactOrUrl = (defangedOrRaw: string) => {
    const cleaned = defangedOrRaw
      .replace(/^hxxps:\/\//i, 'https://')
      .replace(/^hxxp:\/\//i, 'http://')
      .replace(/\[\.\]/g, '.')
      .replace(/\s*\((?:Demo placeholder|Placeholder)\)\s*$/i, '')
      .trim();
    const digitsOnly = cleaned.replace(/[\s+()-]/g, '');
    const isPhone = /^\d{7,15}$/.test(digitsOnly) && !cleaned.includes('.');
    setInspectorDraft((prev) => ({
      ...prev,
      inspectType: isPhone ? 'phone' : 'link',
      targetInput: cleaned,
      aiResult: null,
    }));
    navigate('checker', { nextCheckerMode: 'lookup' });
  };

  // Community Talk Handlers (Demo Mode)
  const handleSelectCommunityPost = (postId: string | null) => {
    navigate('community-talk', { communityPostId: postId });
  };

  const handleCreateCommunityTalkPost = (post: CommunityTalkPost) => {
    setCommunityTalkPosts((prev) => [post, ...prev]);
  };

  const handleToggleCommunityHelpful = (postId: string) => {
    setCommunityTalkPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextMarked = !post.markedHelpfulBySession;
        return {
          ...post,
          markedHelpfulBySession: nextMarked,
          helpfulCount: Math.max(0, post.helpfulCount + (nextMarked ? 1 : -1)),
        };
      })
    );
  };

  const handleAddCommunityTalkComment = (
    postId: string,
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ) => {
    const comment = communityTalkService.createComment(text, kind);
    setCommunityTalkPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p))
    );
  };

  const handleAddCommunityTalkReply = (postId: string, commentId: string, text: string) => {
    const reply = communityTalkService.createReply(text);
    setCommunityTalkPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) =>
            c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c
          ),
        };
      })
    );
  };

  const handleFlagCommunityTalkItem = (
    target: {
      type: 'post' | 'comment' | 'reply';
      postId: string;
      commentId?: string;
      replyId?: string;
    },
    reason: AbuseReason,
    details?: string
  ) => {
    const flag = communityTalkService.createAbuseFlag(reason, details);
    const hideImmediately =
      reason === 'sensitive-personal-info' || reason === 'harassment-or-spam';

    setCommunityTalkPosts((prev) =>
      prev.map((post) => {
        if (post.id !== target.postId) return post;
        if (target.type === 'post') {
          return {
            ...post,
            moderationStatus: hideImmediately ? 'hidden' : 'flagged',
            moderationReason: hideImmediately
              ? 'Hidden automatically after being flagged for privacy or harassment review.'
              : post.moderationReason,
            flags: [...post.flags, flag],
          };
        }
        if (target.type === 'comment' && target.commentId) {
          return {
            ...post,
            comments: post.comments.map((c) =>
              c.id === target.commentId
                ? {
                    ...c,
                    moderationStatus: hideImmediately ? 'hidden' : 'flagged',
                    flags: [...c.flags, flag],
                  }
                : c
            ),
          };
        }
        if (target.type === 'reply' && target.commentId && target.replyId) {
          return {
            ...post,
            comments: post.comments.map((c) =>
              c.id === target.commentId
                ? {
                    ...c,
                    replies: c.replies.map((r) =>
                      r.id === target.replyId
                        ? {
                            ...r,
                            moderationStatus: hideImmediately ? 'hidden' : 'flagged',
                            flags: [...r.flags, flag],
                          }
                        : r
                    ),
                  }
                : c
            ),
          };
        }
        return post;
      })
    );
  };

  const handleRemoveCommunityTalkPost = (postId: string) => {
    setCommunityTalkPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleRestoreCommunityTalkPost = (postId: string) => {
    setCommunityTalkPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, moderationStatus: 'visible', moderationReason: undefined } : p
      )
    );
  };

  const handleRemoveCommunityTalkComment = (postId: string, commentId: string) => {
    setCommunityTalkPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
          : p
      )
    );
  };

  const handleRemoveCommunityTalkReply = (
    postId: string,
    commentId: string,
    replyId: string
  ) => {
    setCommunityTalkPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: p.comments.map((c) =>
                c.id === commentId
                  ? { ...c, replies: c.replies.filter((r) => r.id !== replyId) }
                  : c
              ),
            }
          : p
      )
    );
  };

  const handleResetCommunityTalkDemo = () => {
    const fresh = communityTalkService.resetDemoPosts();
    setCommunityTalkPosts(fresh);
  };

  // Existing Community Scam Reports Handlers
  const handleReportMessage = (message: string, source: MessageSource, scamType: string) => {
    setReportPrefill({ message, source, category: scamType, nonce: Date.now() });
    navigate('report');
  };

  const handleAddCommunityReport = (report: CommunityScamReport) => {
    setCommunityReports((prev) => [report, ...prev]);
  };

  const handleRemoveCommunityReport = (reportId: string) => {
    setCommunityReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleAddReportComment = (
    reportId: string,
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ) => {
    const newComment = communityReportsService.createCommentRecord(text, kind);
    setCommunityReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, comments: [...r.comments, newComment] } : r))
    );
  };

  const handleFlagCommunityReport = (reportId: string, reason: AbuseReason, details?: string) => {
    const flag = communityReportsService.createAbuseFlag(reason, details);
    setCommunityReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const hideImmediately = reason === 'sensitive-personal-info';
        return {
          ...r,
          moderationStatus: hideImmediately
            ? 'hidden'
            : r.moderationStatus === 'hidden'
              ? 'hidden'
              : 'flagged',
          moderationReason: hideImmediately
            ? 'Hidden automatically after being flagged for potential sensitive personal information.'
            : r.moderationReason,
          flags: [...r.flags, flag],
        };
      })
    );
  };

  const handleFlagReportComment = (
    reportId: string,
    commentId: string,
    reason: AbuseReason,
    details?: string
  ) => {
    const flag = communityReportsService.createAbuseFlag(reason, details);
    setCommunityReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          comments: r.comments.map((c) => {
            if (c.id !== commentId) return c;
            const hideImmediately = reason === 'sensitive-personal-info';
            return {
              ...c,
              moderationStatus: hideImmediately
                ? 'hidden'
                : c.moderationStatus === 'hidden'
                  ? 'hidden'
                  : 'flagged',
              flags: [...c.flags, flag],
            };
          }),
        };
      })
    );
  };

  const handleModerateCommunityReport = (
    reportId: string,
    status: ModerationStatus,
    reason?: string
  ) => {
    setCommunityReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              moderationStatus: status,
              moderationReason: status === 'hidden' ? reason : undefined,
            }
          : r
      )
    );
  };

  const handleModerateReportComment = (
    reportId: string,
    commentId: string,
    status: ModerationStatus
  ) => {
    setCommunityReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              comments: r.comments.map((c) =>
                c.id === commentId ? { ...c, moderationStatus: status } : c
              ),
            }
          : r
      )
    );
  };

  const handleRemoveReportComment = (reportId: string, commentId: string) => {
    setCommunityReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, comments: r.comments.filter((c) => c.id !== commentId) }
          : r
      )
    );
  };

  const handleOpenGuide = (guideId: string) => {
    navigate('awareness', { guideId });
  };

  const handleSelectGuide = (guideId: string | null) => {
    navigate('awareness', { guideId });
  };

  const handleLoadHistoryItem = (item: CheckedHistoryItem) => {
    setCheckerDraft({
      message: item.fullMessage,
      source: item.source,
      language: item.language,
      result: item.result,
    });
    if (checkerMode !== 'message') {
      navigate('checker', { nextCheckerMode: 'message' });
    }
  };

  const handleToggleHelpStep = (stepId: string) => {
    setHelpCompletedStepIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleResetHelpSteps = (stepIds: string[]) => {
    setHelpCompletedStepIds((prev) => prev.filter((id) => !stepIds.includes(id)));
  };

  const handleShowIntroAgain = () => {
    setShowIntro(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backLabel = getBackLabel(historyTrail, historyCursor);

  if (showIntro) {
    return (
      <IntroScreen
        onEnterApp={() => navigate('home')}
        onEmergencyHelp={() => navigate('get-help')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>

      <Navbar
        currentPage={currentPage}
        checkerMode={checkerMode}
        onNavigate={(page) => navigate(page)}
        onOpenCheckerMode={handleOpenCheckerMode}
        onEmergencyHelp={handleEmergencyHelp}
      />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {currentPage === 'home' && (
          <HomePage
            checkerDraft={checkerDraft}
            onCheckerDraftChange={setCheckerDraft}
            onNavigate={(page) => navigate(page)}
            onOpenCheckerMode={handleOpenCheckerMode}
            onAnalysisComplete={handleAnalysisComplete}
            onReportMessage={handleReportMessage}
            onOpenGuide={handleOpenGuide}
          />
        )}

        {currentPage === 'checker' && (
          <ScamCheckerPage
            activeMode={checkerMode}
            onChangeMode={handleOpenCheckerMode}
            checkerDraft={checkerDraft}
            onCheckerDraftChange={setCheckerDraft}
            inspectorDraft={inspectorDraft}
            onInspectorDraftChange={setInspectorDraft}
            history={checkHistory}
            onAnalysisComplete={handleAnalysisComplete}
            onClearHistory={() => setCheckHistory([])}
            onLoadHistoryItem={handleLoadHistoryItem}
            onReportMessage={handleReportMessage}
            onNavigate={(page) => navigate(page)}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}

        {currentPage === 'check-trust' && (
          <CheckBeforeYouTrustPage
            draft={trustSearchDraft}
            onDraftChange={setTrustSearchDraft}
            onNavigate={(page) => navigate(page)}
            onOpenCheckerMode={handleOpenCheckerMode}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}

        {currentPage === 'awareness' && (
          <AwarenessPage
            selectedGuideId={selectedGuideId}
            onSelectGuide={handleSelectGuide}
            onTestInChecker={handleTestInChecker}
            onNavigate={(page) => navigate(page)}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}

        {currentPage === 'community-talk' && (
          <CommunityTalkPage
            posts={communityTalkPosts}
            selectedPostId={selectedCommunityPostId}
            draft={communityTalkDraft}
            onDraftChange={setCommunityTalkDraft}
            onSelectPost={handleSelectCommunityPost}
            onCreatePost={handleCreateCommunityTalkPost}
            onToggleHelpful={handleToggleCommunityHelpful}
            onAddComment={handleAddCommunityTalkComment}
            onAddReply={handleAddCommunityTalkReply}
            onFlagItem={handleFlagCommunityTalkItem}
            onRemovePost={handleRemoveCommunityTalkPost}
            onRestorePost={handleRestoreCommunityTalkPost}
            onRemoveComment={handleRemoveCommunityTalkComment}
            onRemoveReply={handleRemoveCommunityTalkReply}
            onResetDemoData={handleResetCommunityTalkDemo}
            onInspectContactOrUrl={handleInspectContactOrUrl}
            onNavigate={(page) => navigate(page)}
            onOpenCheckerMode={handleOpenCheckerMode}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}

        {currentPage === 'report' && (
          <ReportScamPage
            initialMessage={reportPrefill.message}
            initialChannel={reportPrefill.source}
            initialCategory={reportPrefill.category}
            initialPrefillNonce={reportPrefill.nonce}
            draft={reportDraft}
            onDraftChange={setReportDraft}
            onNavigate={(page) => navigate(page)}
            backLabel={backLabel}
            onBack={handleBack}
            reports={communityReports}
            onAddReport={handleAddCommunityReport}
            onRemoveReport={handleRemoveCommunityReport}
            onAddComment={handleAddReportComment}
            onFlagReport={handleFlagCommunityReport}
            onFlagComment={handleFlagReportComment}
            onModerateReport={handleModerateCommunityReport}
            onModerateComment={handleModerateReportComment}
            onRemoveComment={handleRemoveReportComment}
          />
        )}

        {currentPage === 'resources' && (
          <ResourcesPage
            onNavigate={(page) => navigate(page)}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}

        {currentPage === 'get-help' && (
          <GetHelpPage
            onNavigate={(page) => navigate(page)}
            backLabel={backLabel}
            onBack={handleBack}
            selectedScenarioId={helpScenarioId}
            onSelectScenario={setHelpScenarioId}
            completedStepIds={helpCompletedStepIds}
            onToggleStep={handleToggleHelpStep}
            onResetSteps={handleResetHelpSteps}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onNavigate={(page) => navigate(page)}
            onShowIntro={handleShowIntroAgain}
            backLabel={backLabel}
            onBack={handleBack}
          />
        )}
      </main>

      <Footer
        onNavigate={(page) => navigate(page)}
        onShowIntro={handleShowIntroAgain}
      />
    </div>
  );
}
