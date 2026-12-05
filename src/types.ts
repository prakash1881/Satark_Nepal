export type PageRoute =
  | 'home'
  | 'checker'
  | 'check-trust'
  | 'awareness'
  | 'community-talk'
  | 'report'
  | 'resources'
  | 'get-help'
  | 'about';

export type CheckerMode = 'message' | 'lookup';

export type MessageSource =
  | 'SMS'
  | 'WhatsApp'
  | 'Facebook'
  | 'Instagram'
  | 'Email'
  | 'Online job offer'
  | 'Other';

export type AnalysisLanguage = 'English' | 'Nepali';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface SuspiciousIndicator {
  indicator: string;
  explanation: string;
}

export interface ScamAnalysisResult {
  riskLevel: RiskLevel;
  scamType: string;
  shortSummary: string;
  suspiciousIndicators: SuspiciousIndicator[];
  recommendedActions: string[];
  thingsToAvoid: string[];
  uncertaintyNote: string;
  language: AnalysisLanguage;
  source: MessageSource;
  analyzedAt: string;
}

export interface CheckedHistoryItem {
  id: string;
  source: MessageSource;
  language: AnalysisLanguage;
  messagePreview: string;
  fullMessage: string;
  result: ScamAnalysisResult;
}

export type ScamGuideCategory =
  | 'All'
  | 'Employment & Jobs'
  | 'Online Shopping'
  | 'Banking & Phishing'
  | 'Social Media'
  | 'Investments & Giveaways';

export interface ScamGuide {
  id: string;
  title: string;
  category: Exclude<ScamGuideCategory, 'All'>;
  channels: string;
  shortSummary: string;
  howItWorks: string[];
  warningSigns: string[];
  exampleMessage: string;
  exampleSource: MessageSource;
  exampleContext: string;
  protectionSteps: string[];
}

export interface ScamReportPayload {
  scamCategory: string;
  channel: MessageSource;
  incidentDescription: string;
  approxAmountLostNpr?: string;
  incidentDate?: string;
}

export interface ScamReportReceipt {
  demoMode: true;
  savedToDatabase: false;
  referenceId: string;
  submittedAt: string;
  scamCategory: string;
  channel: string;
  incidentDate?: string;
  approxAmountLostNpr?: string;
  guidanceSteps: string[];
  formattedSummary: string;
}

export type ReportChannel = MessageSource | 'Telegram' | 'Phone Call';

export type ModerationStatus = 'visible' | 'flagged' | 'hidden';

export type AbuseReason =
  | 'sensitive-personal-info'
  | 'misleading-or-defamation'
  | 'harassment-or-spam'
  | 'recovery-scam-promotion';

export interface CommunityAbuseFlag {
  id: string;
  reason: AbuseReason;
  reasonLabel: string;
  details?: string;
  flaggedAt: string;
}

export interface CommunityComment {
  id: string;
  kind: 'safety-suggestion' | 'community-observation';
  text: string;
  createdAt: string;
  unverifiedLabel: 'Unverified community comment';
  moderationStatus: ModerationStatus;
  flags: CommunityAbuseFlag[];
}

export interface RedactedScreenshotAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewDataUrl: string;
  redactionConfirmedAt: string;
}

export interface CommunityScamReport {
  id: string;
  referenceId: string;
  title: string;
  scamCategory: string;
  channel: ReportChannel;
  incidentDescription: string;
  approxAmountLostNpr?: string;
  incidentDate?: string;
  createdAt: string;
  verificationLabel: 'Unverified community report';
  savedToDatabase: false;
  moderationStatus: ModerationStatus;
  moderationReason?: string;
  screenshot?: RedactedScreenshotAttachment;
  comments: CommunityComment[];
  flags: CommunityAbuseFlag[];
  guidanceSteps: string[];
  formattedSummary: string;
}

export interface CheckerDraft {
  message: string;
  source: MessageSource;
  language: AnalysisLanguage;
  result: ScamAnalysisResult | null;
}

export interface InspectorDraft {
  inspectType: 'link' | 'phone';
  targetInput: string;
  contextInput: string;
  language: AnalysisLanguage;
  aiResult: ScamAnalysisResult | null;
}

export interface ReportFormDraft {
  activeTab: 'feed' | 'submit' | 'moderation';
  reportTitle: string;
  scamCategory: string;
  channel: string;
  incidentDescription: string;
  approxAmountLostNpr: string;
  incidentDate: string;
  privacyConfirmed: boolean;
  redactionChecked: boolean;
  screenshot: RedactedScreenshotAttachment | null;
}

export type CommunityTalkCategory =
  | 'Job and foreign employment scams'
  | 'Online shopping scams'
  | 'Banking and payment scams'
  | 'Social media impersonation'
  | 'Investment and giveaway scams'
  | 'Other suspicious activity';

export type CommunityTalkPlatform =
  | 'SMS'
  | 'WhatsApp'
  | 'Facebook'
  | 'Instagram'
  | 'Telegram'
  | 'Phone Call'
  | 'Email'
  | 'Website / Browser'
  | 'Online job offer'
  | 'Other';

export interface CommunityTalkReply {
  id: string;
  text: string;
  authorLabel: string;
  isDemoSample: boolean;
  createdAt: string;
  moderationStatus: ModerationStatus;
  flags: CommunityAbuseFlag[];
}

export interface CommunityTalkComment {
  id: string;
  kind: 'safety-suggestion' | 'community-observation';
  text: string;
  authorLabel: string;
  isDemoSample: boolean;
  createdAt: string;
  unverifiedLabel: 'Unverified community comment' | 'Sample demo comment';
  moderationStatus: ModerationStatus;
  flags: CommunityAbuseFlag[];
  replies: CommunityTalkReply[];
}

export interface CommunityTalkPost {
  id: string;
  title: string;
  description: string;
  category: CommunityTalkCategory;
  platform: CommunityTalkPlatform;
  suspiciousContactOrUrl?: string;
  createdAt: string;
  isDemoSample: boolean;
  authorLabel: string;
  verificationLabel: 'Community report — Unverified' | 'Sample Demo Post — Unverified Pattern';
  helpfulCount: number;
  markedHelpfulBySession: boolean;
  screenshot?: RedactedScreenshotAttachment;
  comments: CommunityTalkComment[];
  moderationStatus: ModerationStatus;
  moderationReason?: string;
  flags: CommunityAbuseFlag[];
}

export interface CommunityTalkDraft {
  viewMode: 'feed' | 'create' | 'preview';
  title: string;
  description: string;
  category: CommunityTalkCategory | '';
  platform: CommunityTalkPlatform | '';
  suspiciousContactOrUrl: string;
  redactionChecked: boolean;
  guidelineConfirmed: boolean;
  screenshot: RedactedScreenshotAttachment | null;
}
