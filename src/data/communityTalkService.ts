import {
  ABUSE_REASON_OPTIONS,
  detectSensitiveInfo,
  redactSensitiveText,
} from './communityReportsService';
import type {
  AbuseReason,
  CommunityAbuseFlag,
  CommunityTalkCategory,
  CommunityTalkComment,
  CommunityTalkPlatform,
  CommunityTalkPost,
  CommunityTalkReply,
  RedactedScreenshotAttachment,
} from '../types';

export const COMMUNITY_TALK_DEMO_STORAGE_KEY = 'satark_nepal_community_talk_demo_v2';

export const COMMUNITY_TALK_CATEGORIES: CommunityTalkCategory[] = [
  'Job and foreign employment scams',
  'Online shopping scams',
  'Banking and payment scams',
  'Social media impersonation',
  'Investment and giveaway scams',
  'Other suspicious activity',
];

export const COMMUNITY_TALK_PLATFORMS: CommunityTalkPlatform[] = [
  'SMS',
  'WhatsApp',
  'Facebook',
  'Instagram',
  'Telegram',
  'Phone Call',
  'Email',
  'Website / Browser',
  'Online job offer',
  'Other',
];

/**
 * Clearly marked illustrative demonstration threads showing common scam patterns in Nepal.
 * These are NOT real user reports and do not use fake real-user personas.
 */
export const DEMO_SAMPLE_POSTS: CommunityTalkPost[] = [
  {
    id: 'demo-post-kyc-wallet',
    title: 'Sample Pattern: Urgent SMS claiming digital wallet KYC will close in 2 hours',
    description:
      'Illustrative pattern: Users often receive SMS messages warning that a wallet account will be suspended today unless they tap a short or lookalike domain and confirm their MPIN and OTP. Real Nepali banks and wallet providers never ask you to submit MPIN or OTP codes through links sent in SMS or chat.',
    category: 'Banking and payment scams',
    platform: 'SMS',
    suspiciousContactOrUrl: 'hxxps://wallet-kyc-update-demo[.]example',
    createdAt: '2026-03-10T09:15:00.000Z',
    isDemoSample: true,
    authorLabel: 'SATARK Demonstration Content',
    verificationLabel: 'Sample Demo Post — Unverified Pattern',
    helpfulCount: 0,
    markedHelpfulBySession: false,
    moderationStatus: 'visible',
    flags: [],
    comments: [
      {
        id: 'demo-cmt-1',
        kind: 'safety-suggestion',
        text: 'Never tap KYC links inside SMS messages. Open your official wallet or mobile banking app directly to see if any genuine notice exists.',
        authorLabel: 'SATARK Safety Tip (Demo)',
        isDemoSample: true,
        createdAt: '2026-03-10T10:05:00.000Z',
        unverifiedLabel: 'Sample demo comment',
        moderationStatus: 'visible',
        flags: [],
        replies: [
          {
            id: 'demo-rep-1',
            text: 'Also check the domain spelling carefully—scam links often replace letters or add extra words like "-verify-np".',
            authorLabel: 'SATARK Safety Tip (Demo)',
            isDemoSample: true,
            createdAt: '2026-03-10T10:25:00.000Z',
            moderationStatus: 'visible',
            flags: [],
          },
        ],
      },
      {
        id: 'demo-cmt-2',
        kind: 'community-observation',
        text: 'If someone already shared an OTP or MPIN on a lookalike page, call the bank or wallet helpline on the back of your debit card immediately.',
        authorLabel: 'SATARK Safety Tip (Demo)',
        isDemoSample: true,
        createdAt: '2026-03-10T11:10:00.000Z',
        unverifiedLabel: 'Sample demo comment',
        moderationStatus: 'visible',
        flags: [],
        replies: [],
      },
    ],
  },
  {
    id: 'demo-post-foreign-job',
    title: 'Sample Pattern: WhatsApp "guaranteed Europe visa" asking advance processing fee',
    description:
      'Illustrative pattern: Unverified pages promote high-salary factory or warehouse work abroad with "zero interview" and ask applicants to send NPR 15,000 to NPR 40,000 via personal wallet transfer to reserve a seat or medical slot. Always verify recruitment agencies and demand letters through official Government of Nepal Department of Foreign Employment records before paying.',
    category: 'Job and foreign employment scams',
    platform: 'WhatsApp',
    suspiciousContactOrUrl: '+977 980-000-0123 (Demo placeholder)',
    createdAt: '2026-03-08T14:30:00.000Z',
    isDemoSample: true,
    authorLabel: 'SATARK Demonstration Content',
    verificationLabel: 'Sample Demo Post — Unverified Pattern',
    helpfulCount: 0,
    markedHelpfulBySession: false,
    moderationStatus: 'visible',
    flags: [],
    comments: [
      {
        id: 'demo-cmt-3',
        kind: 'safety-suggestion',
        text: 'Never pay visa or documentation fees into a personal mobile wallet before checking official recruitment license details.',
        authorLabel: 'SATARK Safety Tip (Demo)',
        isDemoSample: true,
        createdAt: '2026-03-08T16:00:00.000Z',
        unverifiedLabel: 'Sample demo comment',
        moderationStatus: 'visible',
        flags: [],
        replies: [],
      },
    ],
  },
  {
    id: 'demo-post-shopping-prepay',
    title: 'Sample Pattern: Social media electronics deal requiring full advance QR payment',
    description:
      'Illustrative pattern: Flash-sale pages advertise phones or gadgets far below normal retail prices, request full payment upfront before courier dispatch, and stop replying once money is transferred. Keep screenshots of the ad, profile URL, and transaction receipt.',
    category: 'Online shopping scams',
    platform: 'Facebook',
    suspiciousContactOrUrl: '@nepal_flash_deals_demo (Placeholder)',
    createdAt: '2026-03-05T11:20:00.000Z',
    isDemoSample: true,
    authorLabel: 'SATARK Demonstration Content',
    verificationLabel: 'Sample Demo Post — Unverified Pattern',
    helpfulCount: 0,
    markedHelpfulBySession: false,
    moderationStatus: 'visible',
    flags: [],
    comments: [],
  },
];

export interface ContentSafetyCheck {
  allowed: boolean;
  warnings: string[];
}

const HARASSMENT_OR_DOXXING_PATTERNS: RegExp[] = [
  /\b(?:kill|murder|hunt down|beat up|attack|lynch|burn their house)\b/i,
  /\b(?:doxx|leak their home address|expose their family|harass them at home)\b/i,
];

/**
 * Checks user text for sensitive credentials/PII (OTPs, passwords, bank/card numbers,
 * citizenship numbers, private home addresses) as well as explicit harassment, threats,
 * or doxxing instructions.
 */
export function checkCommunityContentSafety(text: string): ContentSafetyCheck {
  const sensitive = detectSensitiveInfo(text);
  const warnings = [...sensitive.warnings];

  for (const pattern of HARASSMENT_OR_DOXXING_PATTERNS) {
    if (pattern.test(text)) {
      warnings.push(
        'Threats, harassment, personal attacks, or doxxing are not allowed in Community Talk.'
      );
      break;
    }
  }

  return {
    allowed: warnings.length === 0,
    warnings,
  };
}

/**
 * Defangs any pasted URL so it is never rendered or copied as an active clickable link.
 */
export function defangUntrustedContactOrUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const sanitized = redactSensitiveText(trimmed);
  return sanitized
    .replace(/^https?:\/\//i, (m) => (m.toLowerCase().startsWith('https') ? 'hxxps://' : 'hxxp://'))
    .replace(/\.(?=[a-zA-Z0-9-]{2,})/g, '[.]');
}

export const communityTalkService = {
  isPersistentDatabaseConnected: false as const,

  loadDemoPosts(): CommunityTalkPost[] {
    try {
      const raw = localStorage.getItem(COMMUNITY_TALK_DEMO_STORAGE_KEY);
      if (!raw) {
        return DEMO_SAMPLE_POSTS.map((post) => ({
          ...post,
          comments: post.comments.map((c) => ({ ...c, replies: [...c.replies] })),
        }));
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as CommunityTalkPost[];
      }
    } catch {
      // Ignore storage parse failures
    }
    return DEMO_SAMPLE_POSTS;
  },

  saveDemoPosts(posts: CommunityTalkPost[]): void {
    try {
      localStorage.setItem(COMMUNITY_TALK_DEMO_STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore quota/storage errors cleanly
    }
  },

  resetDemoPosts(): CommunityTalkPost[] {
    const fresh = DEMO_SAMPLE_POSTS.map((post) => ({
      ...post,
      comments: post.comments.map((c) => ({ ...c, replies: [...c.replies] })),
    }));
    this.saveDemoPosts(fresh);
    return fresh;
  },

  createPost(params: {
    title: string;
    description: string;
    category: CommunityTalkCategory;
    platform: CommunityTalkPlatform;
    suspiciousContactOrUrl?: string;
    screenshot?: RedactedScreenshotAttachment;
  }): CommunityTalkPost {
    const safeUrl = params.suspiciousContactOrUrl?.trim()
      ? defangUntrustedContactOrUrl(params.suspiciousContactOrUrl)
      : undefined;

    return {
      id: `post-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      title: redactSensitiveText(params.title.trim()),
      description: redactSensitiveText(params.description.trim()),
      category: params.category,
      platform: params.platform,
      suspiciousContactOrUrl: safeUrl,
      createdAt: new Date().toISOString(),
      isDemoSample: false,
      authorLabel: 'Demo Session Contributor',
      verificationLabel: 'Community report — Unverified',
      helpfulCount: 0,
      markedHelpfulBySession: false,
      screenshot: params.screenshot,
      comments: [],
      moderationStatus: 'visible',
      flags: [],
    };
  },

  createComment(
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ): CommunityTalkComment {
    return {
      id: `ct-cmt-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      kind,
      text: redactSensitiveText(text.trim()),
      authorLabel: 'Demo Session Contributor',
      isDemoSample: false,
      createdAt: new Date().toISOString(),
      unverifiedLabel: 'Unverified community comment',
      moderationStatus: 'visible',
      flags: [],
      replies: [],
    };
  },

  createReply(text: string): CommunityTalkReply {
    return {
      id: `ct-rep-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      text: redactSensitiveText(text.trim()),
      authorLabel: 'Demo Session Contributor',
      isDemoSample: false,
      createdAt: new Date().toISOString(),
      moderationStatus: 'visible',
      flags: [],
    };
  },

  createAbuseFlag(reason: AbuseReason, details?: string): CommunityAbuseFlag {
    const meta = ABUSE_REASON_OPTIONS.find((item) => item.id === reason);
    return {
      id: `ct-flg-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      reason,
      reasonLabel: meta?.label ?? 'Policy or accuracy concern',
      details: details?.trim() ? redactSensitiveText(details.trim()) : undefined,
      flaggedAt: new Date().toISOString(),
    };
  },
};
