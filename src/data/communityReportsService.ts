import type {
  AbuseReason,
  CommunityAbuseFlag,
  CommunityComment,
  CommunityScamReport,
  RedactedScreenshotAttachment,
  ReportChannel,
} from '../types';

export const REPORT_CHANNELS: ReportChannel[] = [
  'SMS',
  'WhatsApp',
  'Facebook',
  'Instagram',
  'Telegram',
  'Phone Call',
  'Email',
  'Online job offer',
  'Other',
];

export const ABUSE_REASON_OPTIONS: { id: AbuseReason; label: string; description: string }[] = [
  {
    id: 'sensitive-personal-info',
    label: 'Contains OTPs, passwords, banking details, or private personal info',
    description:
      'Exposes credentials, citizenship/passport numbers, private home addresses, or personally identifying data.',
  },
  {
    id: 'misleading-or-defamation',
    label: 'Misleading claim or unverified personal accusation',
    description:
      'Targets a private individual with unproven accusations or fabricated claims.',
  },
  {
    id: 'harassment-or-spam',
    label: 'Harassment, threats, or spam',
    description: 'Encourages harassment, vigilante contact, or repetitive promotional spam.',
  },
  {
    id: 'recovery-scam-promotion',
    label: 'Fake recovery agent or secondary scam',
    description:
      'Claims someone can recover lost funds or hack accounts for an advance fee.',
  },
];

export const HELPFUL_SAFETY_COMMENT_TEMPLATES: string[] = [
  'Never share an OTP, MPIN, ATM PIN, or password—even if the sender already knows your name.',
  'Always verify alerts by opening your official banking or wallet app directly instead of tapping chat links.',
  'Save full-screen screenshots and transaction IDs before blocking the sender.',
  'Beware of anyone offering paid "fund recovery" services—these are secondary scams.',
];

export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024; // 2 MB strict limit
export const ALLOWED_SCREENSHOT_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export interface SensitiveCheckResult {
  hasSensitiveRisk: boolean;
  warnings: string[];
}

/**
 * Scans user-authored report descriptions, titles, and comments for patterns
 * resembling OTPs, passwords, MPINs, banking credentials, citizenship numbers,
 * or private home addresses so sensitive details are never published.
 */
export function detectSensitiveInfo(text: string): SensitiveCheckResult {
  const warnings: string[] = [];
  const trimmed = text.trim();
  if (!trimmed) return { hasSensitiveRisk: false, warnings: [] };

  if (/\b(?:otp|one[- ]time[- ]password|verification code)\s*(?:is|:|=|-)?\s*\d{4,8}\b/i.test(trimmed)) {
    warnings.push('Possible OTP or verification code detected. Remove all OTP digits before posting.');
  }

  if (
    /\b(?:password|passcode|mpin|tpin|atm pin|pin code|cvv|cvc)\s*(?:is|:|=|-)?\s*[A-Za-z0-9!@#$%^&*_-]{3,}\b/i.test(
      trimmed
    )
  ) {
    warnings.push('Possible password, MPIN, PIN, or CVV detected. Never share login or card secrets.');
  }

  if (
    /\b(?:citizenship|nagarikta|national id|passport)\s*(?:(?:no\.?|number|id)\s*)?(?:is|:|=|-)?\s*[A-Za-z0-9/-]{5,}\b/i.test(
      trimmed
    )
  ) {
    warnings.push('Possible citizenship, national ID, or passport number detected. Please redact document numbers.');
  }

  if (/\b(?:\d[ -]?){13,19}\b/.test(trimmed)) {
    warnings.push(
      'A long 13–19 digit number (such as a card or bank account number) was detected. Mask account or card digits (e.g., XXXX1234).'
    );
  }

  if (
    /\b(?:account\s*(?:no\.?|number)|a\/c\s*(?:no\.?)?)\s*(?:is|:|=|-)?\s*\d{8,20}\b/i.test(trimmed)
  ) {
    warnings.push('Possible bank account number detected. Mask account digits before submitting.');
  }

  if (
    /\b(?:ward\s*no\.?\s*\d{1,2}|tole|house\s*no\.?|street\s*address|ghar\s*no\.?)\b/i.test(
      trimmed
    )
  ) {
    warnings.push(
      'Possible private street or home address reference detected. Keep location general (e.g., city or district only).'
    );
  }

  return {
    hasSensitiveRisk: warnings.length > 0,
    warnings,
  };
}

/**
 * Defensive public-display sanitizer: masks any residual sensitive credential or
 * numeric identifier patterns before rendering community text.
 */
export function redactSensitiveText(text: string): string {
  return text
    .replace(
      /\b(otp|one[- ]time[- ]password|verification code)\s*(is|:|=|-)?\s*\d{4,8}\b/gi,
      '$1 [REDACTED]'
    )
    .replace(
      /\b(password|passcode|mpin|tpin|atm pin|cvv|cvc)\s*(is|:|=|-)?\s*[^\s,;]{3,}/gi,
      '$1 [REDACTED]'
    )
    .replace(
      /\b(citizenship|nagarikta|national id|passport)\s*(?:(?:no\.?|number|id)\s*)?(?:is|:|=|-)?\s*[A-Za-z0-9/-]{5,}/gi,
      '$1 [REDACTED]'
    )
    .replace(
      /\b(account\s*(?:no\.?|number)|a\/c\s*(?:no\.?)?)\s*(?:is|:|=|-)?\s*\d{8,20}\b/gi,
      '$1 [REDACTED]'
    )
    .replace(/\b(?:\d[ -]?){13,19}\b/g, '[REDACTED NUMBER]');
}

export interface ScreenshotValidationResult {
  valid: boolean;
  error?: string;
}

export function validateScreenshotFile(file: File): ScreenshotValidationResult {
  if (file.type.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm|3gp|m4v)$/i.test(file.name)) {
    return {
      valid: false,
      error:
        'Video uploads are intentionally disabled until secure file storage, file-size enforcement, moderation, and access controls are implemented.',
    };
  }

  if (!ALLOWED_SCREENSHOT_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Only PNG, JPG/JPEG, or WebP image screenshots are accepted.',
    };
  }

  if (file.size > MAX_SCREENSHOT_BYTES) {
    return {
      valid: false,
      error: 'Screenshot exceeds the 2 MB maximum size. Please compress or crop the image first.',
    };
  }

  return { valid: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to load the selected screenshot file.'));
    reader.readAsDataURL(file);
  });
}

export function getCategorySafetyGuidance(scamCategory: string, approxAmountLostNpr?: string): string[] {
  const hasLoss = Boolean(approxAmountLostNpr && Number(approxAmountLostNpr.replace(/,/g, '')) > 0);
  const steps: string[] = [];

  if (hasLoss) {
    steps.push(
      'Contact your bank or digital wallet provider immediately using their official app or card number to flag the transaction.'
    );
  }

  steps.push(
    'Keep unedited original screenshots, sender handles, phone numbers, and transaction IDs stored privately for official reporting.'
  );

  if (scamCategory.toLowerCase().includes('banking') || scamCategory.toLowerCase().includes('phish')) {
    steps.push(
      'Change your mobile banking password, MPIN, and email password if you clicked a link or entered any credentials.'
    );
  } else if (scamCategory.toLowerCase().includes('social')) {
    steps.push(
      'Warn close contacts through a phone call and turn on Two-Factor Authentication (2FA) on your social and email accounts.'
    );
  } else if (scamCategory.toLowerCase().includes('employment')) {
    steps.push(
      'Do not send additional visa, medical, or ticket fees, and verify recruiters through official government channels.'
    );
  } else {
    steps.push(
      'Block the sender on the platform and ignore any third parties offering paid "fund recovery" services.'
    );
  }

  return steps;
}

/**
 * Future-ready Community Reports service boundary.
 * Intentionally returns zero fake users or synthetic reports when no persistent
 * database is configured. All writes operate strictly in the current browser session
 * until an authenticated, moderated persistent database + object store is connected.
 */
export const communityReportsService = {
  isPersistentStorageConfigured: false as const,

  async listSessionReports(current: CommunityScamReport[]): Promise<CommunityScamReport[]> {
    return current;
  },

  createReportRecord(params: {
    referenceId: string;
    submittedAt: string;
    title: string;
    scamCategory: string;
    channel: ReportChannel;
    incidentDescription: string;
    approxAmountLostNpr?: string;
    incidentDate?: string;
    guidanceSteps: string[];
    formattedSummary: string;
    screenshot?: RedactedScreenshotAttachment;
  }): CommunityScamReport {
    return {
      id: `rep-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      referenceId: params.referenceId,
      title: redactSensitiveText(params.title.trim()),
      scamCategory: params.scamCategory,
      channel: params.channel,
      incidentDescription: redactSensitiveText(params.incidentDescription.trim()),
      approxAmountLostNpr: params.approxAmountLostNpr || undefined,
      incidentDate: params.incidentDate || undefined,
      createdAt: params.submittedAt,
      verificationLabel: 'Unverified community report',
      savedToDatabase: false,
      moderationStatus: 'visible',
      screenshot: params.screenshot,
      comments: [],
      flags: [],
      guidanceSteps: params.guidanceSteps,
      formattedSummary: redactSensitiveText(params.formattedSummary),
    };
  },

  createCommentRecord(
    text: string,
    kind: 'safety-suggestion' | 'community-observation'
  ): CommunityComment {
    return {
      id: `cmt-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      kind,
      text: redactSensitiveText(text.trim()),
      createdAt: new Date().toISOString(),
      unverifiedLabel: 'Unverified community comment',
      moderationStatus: 'visible',
      flags: [],
    };
  },

  createAbuseFlag(reason: AbuseReason, details?: string): CommunityAbuseFlag {
    const meta = ABUSE_REASON_OPTIONS.find((item) => item.id === reason);
    return {
      id: `flg-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      reason,
      reasonLabel: meta?.label ?? 'Policy or accuracy concern',
      details: details?.trim() ? redactSensitiveText(details.trim()) : undefined,
      flaggedAt: new Date().toISOString(),
    };
  },
};
