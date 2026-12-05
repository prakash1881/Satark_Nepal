export type TrustSearchTargetType =
  | 'all'
  | 'phone'
  | 'url'
  | 'social'
  | 'keyword';

export type TrustResultLabel =
  | 'Official warning.'
  | 'Community-reported — unverified.'
  | 'Public reference.'
  | 'No matching reports found.';

export type TrustResultClassification =
  | 'Official warning'
  | 'Community report (demonstration sample)'
  | 'External public reference'
  | 'No matching record';

export interface TrustSearchMatch {
  id: string;
  searchedTerm: string;
  matchedEntry: string;
  targetType: Exclude<TrustSearchTargetType, 'all'>;
  label: TrustResultLabel;
  classification: TrustResultClassification;
  source: string;
  reportDate: string | null;
  summary: string;
  whatItProvesAndDoesNotProve: string;
  isDemonstrationData: boolean;
  externalUrl?: string;
}

export interface TrustSearchResponse {
  query: string;
  targetType: TrustSearchTargetType;
  checkedAt: string;
  isDemonstrationMode: true;
  results: TrustSearchMatch[];
}

export interface TrustSearchPreset {
  id: string;
  label: string;
  targetType: Exclude<TrustSearchTargetType, 'all'>;
  query: string;
}

interface SampleTrustRecord {
  id: string;
  targetType: Exclude<TrustSearchTargetType, 'all'>;
  terms: string[];
  matchedEntry: string;
  label: Exclude<TrustResultLabel, 'No matching reports found.'>;
  classification: Exclude<TrustResultClassification, 'No matching record'>;
  source: string;
  reportDate: string | null;
  summary: string;
  whatItProvesAndDoesNotProve: string;
  isDemonstrationData: boolean;
  externalUrl?: string;
}

/**
 * Fictional, masked demonstration records & official public reference portals.
 * Uses synthetic placeholders (.example domains, masked 9800000xxx sample numbers,
 * and clearly labeled demo handles) so no private personal information is exposed.
 */
const SAMPLE_TRUST_RECORDS: SampleTrustRecord[] = [
  {
    id: 'demo-phone-job-advance',
    targetType: 'phone',
    terms: ['9800000123', '+9779800000123', '980-000-0123'],
    matchedEntry: '+977 980-000-0123 (Demonstration Sample)',
    label: 'Community-reported — unverified.',
    classification: 'Community report (demonstration sample)',
    source: 'SATARK Nepal Demonstration Dataset (Fictional Community Sample)',
    reportDate: '2026-11-18',
    summary:
      'Demonstration sample entry: illustrates a report about an unsolicited WhatsApp message requesting an advance "visa file charge" for an overseas hotel job.',
    whatItProvesAndDoesNotProve:
      'This demonstration sample shows an unverified report pattern only. Even in a live system, an unverified community report does not prove that a phone number is definitely fraudulent or identify who controls the SIM card.',
    isDemonstrationData: true,
  },
  {
    id: 'demo-phone-lottery-fee',
    targetType: 'phone',
    terms: ['9800000456', '+9779800000456', '980-000-0456'],
    matchedEntry: '+977 980-000-0456 (Demonstration Sample)',
    label: 'Community-reported — unverified.',
    classification: 'Community report (demonstration sample)',
    source: 'SATARK Nepal Demonstration Dataset (Fictional Community Sample)',
    reportDate: '2026-11-24',
    summary:
      'Demonstration sample entry: illustrates a report claiming a recipient won a festival lucky draw and asking for NPR 2,500 clearance tax.',
    whatItProvesAndDoesNotProve:
      'Unverified reports highlight patterns to treat with caution, but do not prove the identity of the caller or guarantee fraud on their own. Do not harass or share personal details about any phone number.',
    isDemonstrationData: true,
  },
  {
    id: 'demo-url-wallet-kyc',
    targetType: 'url',
    terms: ['esewa-kyc-verify-np.example', 'http://esewa-kyc-verify-np.example/login', 'kyc-verify-np'],
    matchedEntry: 'esewa-kyc-verify-np.example (Demonstration Sample)',
    label: 'Official warning.',
    classification: 'Official warning',
    source: 'SATARK Nepal Demonstration Official Warning Sample (Simulated Alert)',
    reportDate: '2026-11-29',
    summary:
      'Demonstration sample of an official-style warning: lookalike domain pattern imitating a digital wallet KYC renewal page.',
    whatItProvesAndDoesNotProve:
      'This sample illustrates how an official warning flags a lookalike domain pattern. Always open your real bank or digital wallet app directly instead of tapping links from SMS or chat.',
    isDemonstrationData: true,
  },
  {
    id: 'ref-cyberbureau-portal',
    targetType: 'url',
    terms: ['cyberbureau.nepalpolice.gov.np', 'nepalpolice.gov.np', 'cyber bureau'],
    matchedEntry: 'https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/',
    label: 'Public reference.',
    classification: 'External public reference',
    source: 'Nepal Police Cyber Bureau Public Website',
    reportDate: '2026-12-04',
    summary:
      'Official Nepal Police Cyber Bureau public portal for cybercrime reporting and contact information.',
    whatItProvesAndDoesNotProve:
      'This confirms the public reference address of the Cyber Bureau website provided in SATARK Nepal. It does not evaluate messages received on third-party platforms.',
    isDemonstrationData: false,
    externalUrl: 'https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/',
  },
  {
    id: 'demo-social-flash-deals',
    targetType: 'social',
    terms: ['@nepal_flash_deals_demo', 'nepal flash deals demo', 'kathmandu gadget hub demo'],
    matchedEntry: '@nepal_flash_deals_demo (Demonstration Sample)',
    label: 'Community-reported — unverified.',
    classification: 'Community report (demonstration sample)',
    source: 'SATARK Nepal Demonstration Dataset (Fictional Social Page Sample)',
    reportDate: '2026-11-21',
    summary:
      'Demonstration sample entry: illustrates a social media store page requesting 50% advance wallet transfer while refusing Cash on Delivery.',
    whatItProvesAndDoesNotProve:
      'An unverified community report is not final proof of wrongdoing and may reflect a dispute or an impersonated page name. Always verify seller physical presence and prefer Cash on Delivery with inspection.',
    isDemonstrationData: true,
  },
  {
    id: 'demo-keyword-visa-fee',
    targetType: 'keyword',
    terms: ['visa file charge', 'no interview needed', 'processing tax', 'dashain mega lucky draw'],
    matchedEntry: 'Phrase pattern: "visa file charge" / "no interview needed" (Demonstration Sample)',
    label: 'Official warning.',
    classification: 'Official warning',
    source: 'SATARK Nepal Awareness & Pattern Advisory (Demonstration Sample)',
    reportDate: '2026-12-01',
    summary:
      'Common red-flag phrasing seen in fraudulent overseas employment offers and advance-fee prize messages.',
    whatItProvesAndDoesNotProve:
      'Matching a suspicious keyword does not automatically prove a specific offer is fake, and avoiding these keywords does not make an offer safe. Always verify overseas job offers through official channels before paying fees.',
    isDemonstrationData: true,
  },
  {
    id: 'demo-keyword-qr-receive',
    targetType: 'keyword',
    terms: ['scan qr to receive', 'enter mpin to accept', 'qr refund'],
    matchedEntry: 'Phrase pattern: "scan QR to receive" / "enter MPIN to accept" (Demonstration Sample)',
    label: 'Official warning.',
    classification: 'Official warning',
    source: 'SATARK Nepal Awareness & Pattern Advisory (Demonstration Sample)',
    reportDate: '2026-12-01',
    summary:
      'Known trick targeting online marketplace sellers: QR codes and MPINs are used to send money out of your wallet, never to receive payment.',
    whatItProvesAndDoesNotProve:
      'This advisory explains a well-documented fraud mechanic, though wording alone cannot identify who sent a message. Never scan a QR code or enter an MPIN/OTP to "receive" funds.',
    isDemonstrationData: true,
  },
];

export const TRUST_SEARCH_PRESETS: TrustSearchPreset[] = [
  {
    id: 'preset-phone',
    label: 'Sample phone (9800000123)',
    targetType: 'phone',
    query: '9800000123',
  },
  {
    id: 'preset-url',
    label: 'Sample URL (esewa-kyc-verify-np.example)',
    targetType: 'url',
    query: 'esewa-kyc-verify-np.example',
  },
  {
    id: 'preset-social',
    label: 'Sample page (@nepal_flash_deals_demo)',
    targetType: 'social',
    query: '@nepal_flash_deals_demo',
  },
  {
    id: 'preset-keyword',
    label: 'Phrase ("visa file charge")',
    targetType: 'keyword',
    query: 'visa file charge',
  },
];

function normalizeForMatch(value: string, type: TrustSearchTargetType): string {
  const lowered = value.trim().toLowerCase();
  if (type === 'phone') {
    return lowered.replace(/[\s\-().+]/g, '');
  }
  return lowered.replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

/**
 * Future-ready async search interface.
 * Currently searches clearly labeled demonstration records without querying
 * private accounts or unverified external databases; can be backed by a
 * secure server endpoint / database adapter without changing UI consumers.
 */
export async function searchTrustRecords(
  rawQuery: string,
  targetType: TrustSearchTargetType
): Promise<TrustSearchResponse> {
  const trimmed = rawQuery.trim();
  const checkedAt = new Date().toISOString();
  const normQuery = normalizeForMatch(trimmed, targetType);
  const digitsOnlyQuery = trimmed.replace(/[\s\-().+]/g, '');

  const matches: TrustSearchMatch[] = [];

  for (const record of SAMPLE_TRUST_RECORDS) {
    if (targetType !== 'all' && record.targetType !== targetType) {
      continue;
    }

    const isMatch = record.terms.some((term) => {
      const normTerm = normalizeForMatch(term, record.targetType);
      if (record.targetType === 'phone') {
        return (
          digitsOnlyQuery.length >= 6 &&
          (normTerm.includes(digitsOnlyQuery) || digitsOnlyQuery.includes(normTerm))
        );
      }
      return (
        normTerm.includes(normQuery) ||
        normQuery.includes(normTerm) ||
        record.matchedEntry.toLowerCase().includes(trimmed.toLowerCase())
      );
    });

    if (isMatch) {
      matches.push({
        id: record.id,
        searchedTerm: trimmed,
        matchedEntry: record.matchedEntry,
        targetType: record.targetType,
        label: record.label,
        classification: record.classification,
        source: record.source,
        reportDate: record.reportDate,
        summary: record.summary,
        whatItProvesAndDoesNotProve: record.whatItProvesAndDoesNotProve,
        isDemonstrationData: record.isDemonstrationData,
        externalUrl: record.externalUrl,
      });
    }
  }

  if (matches.length === 0) {
    const inferredType: Exclude<TrustSearchTargetType, 'all'> =
      targetType === 'all' ? 'keyword' : targetType;
    matches.push({
      id: `no-match-${Date.now()}`,
      searchedTerm: trimmed,
      matchedEntry: trimmed,
      targetType: inferredType,
      label: 'No matching reports found.',
      classification: 'No matching record',
      source: 'SATARK Nepal Demonstration Sample Index',
      reportDate: null,
      summary:
        'No matching sample warning or demonstration community report was found for this search.',
      whatItProvesAndDoesNotProve:
        'No matching reports found does NOT prove that a phone number, website, social media page, or offer is safe or legitimate. Scammers frequently switch numbers, links, and page names, and this demonstration index contains sample entries only.',
      isDemonstrationData: true,
    });
  }

  return {
    query: trimmed,
    targetType,
    checkedAt,
    isDemonstrationMode: true,
    results: matches,
  };
}

export function buildPublicWebSearchUrl(query: string, addScamNepalTerms = false): string {
  const clean = query.trim();
  const formatted = addScamNepalTerms ? `"${clean}" scam OR fraud Nepal` : `"${clean}"`;
  return `https://www.google.com/search?q=${encodeURIComponent(formatted)}`;
}
