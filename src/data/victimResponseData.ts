export type VictimScenarioId =
  | 'transferred-money'
  | 'shared-credentials'
  | 'clicked-link'
  | 'hacked-account'
  | 'threats-blackmail'
  | 'something-else';

export type ActionPriority = 'Immediate' | 'Next' | 'Important';

export interface PrioritizedActionStep {
  id: string;
  priority: ActionPriority;
  title: string;
  detail: string;
}

export interface VictimScenarioContent {
  id: VictimScenarioId;
  label: string;
  shortDescription: string;
  urgentBannerTitle: string;
  urgentBannerBody: string;
  steps: PrioritizedActionStep[];
}

export interface OfficialContactEntry {
  id: string;
  organization: string;
  purpose: string;
  displayPhone: string;
  telHref: string;
  note?: string;
}

export interface OfficialPortalLink {
  id: string;
  label: string;
  description: string;
  url: string;
}

export interface VictimResponseLocaleContent {
  locale: 'en' | 'ne';
  eyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  questionHeading: string;
  questionSubheading: string;
  checklistHeading: string;
  checklistSubheading: string;
  recoveryWarningTitle: string;
  recoveryWarningBody: string;
  complaintSectionTitle: string;
  complaintSectionIntro: string;
  complaintSteps: string[];
  contactsSectionTitle: string;
  contactsSectionNote: string;
  contactsLastVerified: string;
  disclaimerTitle: string;
  disclaimerPoints: string[];
  scenarios: VictimScenarioContent[];
  officialContacts: OfficialContactEntry[];
  officialLinks: OfficialPortalLink[];
}

/**
 * Structured by locale so a future Nepali ('ne') translation can be added
 * directly without refactoring component logic.
 */
export const VICTIM_RESPONSE_CONTENT: {
  en: VictimResponseLocaleContent;
  ne?: VictimResponseLocaleContent;
} = {
  en: {
    locale: 'en',
    eyebrow: "I've Been Scammed — Get Help",
    pageTitle: 'Step-by-step response guide for online scams in Nepal',
    pageSubtitle:
      'Select what happened below to see prioritized actions you can take right now—from stopping payments and securing accounts to preserving evidence and contacting Nepal Police Cyber Bureau.',
    questionHeading: 'What happened?',
    questionSubheading:
      'Choose the option that best matches your situation. You can switch options at any time.',
    checklistHeading: 'Prioritized Action Checklist',
    checklistSubheading:
      'Work through these steps from top to bottom and check off each action as you complete it.',
    recoveryWarningTitle: 'Watch out for fake "recovery agents"',
    recoveryWarningBody:
      'No genuine police officer, bank employee, or online investigator will ask you to pay an advance fee, deposit, or commission to "recover" or "unlock" lost money. Anyone promising guaranteed money recovery in exchange for payment is running a secondary scam.',
    complaintSectionTitle: 'How to Contact Nepal Police & Submit a Cybercrime Complaint',
    complaintSectionIntro:
      'If money was taken, an account was compromised, or you are facing threats or impersonation, prepare your preserved evidence before reaching out to authorities.',
    complaintSteps: [
      'Prepare a clear folder with screenshots of the conversation, the sender’s phone number or profile link, suspicious URLs, dates and times, and any bank or wallet transaction references.',
      'For urgent physical danger or immediate police assistance in Nepal, call Nepal Police emergency on 100.',
      'For cybercrime inquiries, guidance, or to check how to file a complaint, call the Nepal Police Cyber Bureau on 01-5319044 or the 24/7 general inquiry number +977 9851286770.',
      'For online financial fraud follow-up with the Cyber Bureau, call 01-5319044 and request extension 108.',
      'You can also submit or review official reporting procedures through the Nepal Police Cyber Bureau online portal, or visit your nearest District Police Office with printed or saved copies of your evidence.',
    ],
    contactsSectionTitle: 'Official Nepal Police & Cyber Bureau Contacts',
    contactsSectionNote:
      'Use only the official numbers and website links below, or verify directly through official Nepal Police channels.',
    contactsLastVerified: 'Last verified: December 4, 2026',
    disclaimerTitle: 'Important Safety & Information Notice',
    disclaimerPoints: [
      'This guide provides general safety information only and is not legal advice.',
      'Neither SATARK Nepal nor any automated tool can guarantee that transferred money can be recovered; financial outcomes depend on bank/wallet procedures and official investigation.',
      'Do not enter or send OTPs, passwords, MPINs, ATM PINs, or citizenship numbers on this site or to anyone offering help online.',
    ],
    officialContacts: [
      {
        id: 'nepal-police-emergency',
        organization: 'Nepal Police Emergency',
        purpose: 'Immediate police emergency assistance',
        displayPhone: '100',
        telHref: 'tel:100',
      },
      {
        id: 'cyber-bureau-24-7',
        organization: 'Nepal Police Cyber Bureau (24/7 General Inquiry)',
        purpose: '24/7 general cybercrime inquiry line',
        displayPhone: '+977 9851286770',
        telHref: 'tel:+9779851286770',
      },
      {
        id: 'cyber-bureau-office',
        organization: 'Nepal Police Cyber Bureau',
        purpose: 'General Cyber Bureau contact',
        displayPhone: '01-5319044',
        telHref: 'tel:015319044',
      },
      {
        id: 'cyber-bureau-financial-fraud',
        organization: 'Online Financial Fraud Follow-up (Cyber Bureau)',
        purpose: 'Follow up on online financial fraud cases',
        displayPhone: '01-5319044 (Ext. 108)',
        telHref: 'tel:015319044',
        note: 'Dial 01-5319044 and ask for or enter extension 108.',
      },
    ],
    officialLinks: [
      {
        id: 'cyber-bureau-report',
        label: 'Nepal Police Cyber Bureau — Report Cyber Crime',
        description: 'Official online cybercrime complaint submission page.',
        url: 'https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/',
      },
      {
        id: 'cyber-bureau-contact',
        label: 'Nepal Police Cyber Bureau — Contact Us',
        description: 'Official Cyber Bureau contact directory and office details.',
        url: 'https://cyberbureau.nepalpolice.gov.np/about-us/contact-us/',
      },
    ],
    scenarios: [
      {
        id: 'transferred-money',
        label: 'I transferred money.',
        shortDescription:
          'You sent money via digital wallet, QR code, mobile banking, or bank transfer to a suspected scammer.',
        urgentBannerTitle: 'Act immediately — contact your bank or digital wallet provider first',
        urgentBannerBody:
          'Stop sending any further money right away. Rapidly alerting your bank or wallet support gives them the earliest chance to review, flag, or restrict activity. Recovery cannot be guaranteed, so beware of anyone charging fees to get funds back.',
        steps: [
          {
            id: 'tm-stop',
            priority: 'Immediate',
            title: 'Stop all further payments and communication',
            detail:
              'Do not send any "tax", "clearance fee", "unlock charge", or follow-up transfer, even if the sender threatens legal action or promises a refund.',
          },
          {
            id: 'tm-bank',
            priority: 'Immediate',
            title: 'Contact your bank or digital wallet provider right away',
            detail:
              'Call the official customer care number printed on the back of your ATM/debit card or inside your official banking/wallet app. Share the transaction ID, exact time, amount, and recipient details so they can advise on freezing cards or flagging the transfer.',
          },
          {
            id: 'tm-secure',
            priority: 'Immediate',
            title: 'Secure your account if any PIN, OTP, or password was shared',
            detail:
              'If you typed or shared your MPIN, mobile banking password, or OTP during the transaction, change those credentials immediately from the official app.',
          },
          {
            id: 'tm-evidence',
            priority: 'Next',
            title: 'Preserve all transaction and chat evidence',
            detail:
              'Take clear screenshots of payment receipts, transaction reference numbers, bank statement entries, chats, phone numbers, URLs, and exact dates/times before blocking or deleting anything.',
          },
          {
            id: 'tm-police',
            priority: 'Next',
            title: 'Report to Nepal Police Cyber Bureau and follow up',
            detail:
              'Submit a cybercrime complaint using the official Cyber Bureau portal or nearest District Police Office, and follow up on online financial fraud via 01-5319044 (extension 108) or +977 9851286770.',
          },
          {
            id: 'tm-recovery-warn',
            priority: 'Important',
            title: 'Reject any "recovery agent" asking for advance fees',
            detail:
              'Ignore social media accounts or callers claiming they can hack back or guarantee recovery of your money for a fee—those are secondary scams.',
          },
        ],
      },
      {
        id: 'shared-credentials',
        label: 'I shared an OTP, password, or personal information.',
        shortDescription:
          'You entered or told someone a one-time password, MPIN, banking login, email password, or identity details.',
        urgentBannerTitle: 'Act immediately — lock down your accounts before unauthorized access occurs',
        urgentBannerBody:
          'If an OTP, PIN, or password was shared, change your credentials directly inside your official bank, wallet, or email app right now and alert your financial provider.',
        steps: [
          {
            id: 'sc-stop',
            priority: 'Immediate',
            title: 'Stop talking to the sender and share nothing further',
            detail:
              'End the call or chat immediately. Do not share a second OTP or verification code to "cancel" a transaction.',
          },
          {
            id: 'sc-passwords',
            priority: 'Immediate',
            title: 'Change affected passwords, MPINs, and PINs immediately',
            detail:
              'Open your official app or website directly (never via a link in SMS/chat). Update your wallet MPIN, mobile banking password, and email password, and enable Two-Factor Authentication (2FA).',
          },
          {
            id: 'sc-bank',
            priority: 'Immediate',
            title: 'Call your bank or wallet provider to monitor or restrict your account',
            detail:
              'Use the verified number on your bank card or inside the official app to ask them to check recent activity, block compromised cards, or temporarily restrict transfers.',
          },
          {
            id: 'sc-evidence',
            priority: 'Next',
            title: 'Save screenshots, phone numbers, links, and dates',
            detail:
              'Capture the caller’s number, SMS/chat messages, any phishing link URLs, and timestamps—plus bank statements if any unauthorized transfer occurred.',
          },
          {
            id: 'sc-police',
            priority: 'Next',
            title: 'Contact Nepal Police Cyber Bureau if unauthorized access or loss occurred',
            detail:
              'Reach out via 01-5319044 (ext. 108 for online financial fraud follow-up) or +977 9851286770, and file an official complaint with your preserved records.',
          },
          {
            id: 'sc-recovery-warn',
            priority: 'Important',
            title: 'Beware of paid account/money recovery offers',
            detail:
              'Never pay third parties online claiming they can wipe leaked data or recover lost funds for an upfront charge.',
          },
        ],
      },
      {
        id: 'clicked-link',
        label: 'I clicked a suspicious link.',
        shortDescription:
          'You tapped an unfamiliar link from SMS, WhatsApp, email, or social media.',
        urgentBannerTitle: 'Close the page right away and check whether you entered details or downloaded a file',
        urgentBannerBody:
          'Merely opening a webpage often creates less risk than typing a password/OTP or installing an unfamiliar app file—take the checks below in order.',
        steps: [
          {
            id: 'cl-close',
            priority: 'Immediate',
            title: 'Close the webpage and stop replying to the sender',
            detail:
              'Exit the browser tab immediately. Do not tap any buttons, pop-ups, or login prompts on that page.',
          },
          {
            id: 'cl-credentials',
            priority: 'Immediate',
            title: 'If you typed any password, MPIN, or OTP, change it right now',
            detail:
              'Update the password or PIN directly inside the official app or website, change any other accounts reusing that password, and contact your bank/wallet support immediately if financial credentials were entered.',
          },
          {
            id: 'cl-downloads',
            priority: 'Immediate',
            title: 'Delete any unexpected downloads and check active sessions',
            detail:
              'If an APK or file downloaded automatically, do not open or install it—delete it from Downloads. Check active logins in your email, social media, and wallet apps and sign out unfamiliar devices.',
          },
          {
            id: 'cl-evidence',
            priority: 'Next',
            title: 'Save the message, sender contact, URL, and date',
            detail:
              'Screenshot the original message showing the sender number or account and copy/screenshot the link text safely before blocking the sender.',
          },
          {
            id: 'cl-police',
            priority: 'Next',
            title: 'Report to Cyber Bureau if financial loss or account takeover happened',
            detail:
              'If money was debited or an account was hijacked after clicking the link, contact your bank/wallet first and submit a complaint to the Nepal Police Cyber Bureau.',
          },
          {
            id: 'cl-recovery-warn',
            priority: 'Important',
            title: 'Ignore fake security cleaners or recovery agents demanding payment',
            detail:
              'Do not install remote-access apps or pay online agents promising to trace or recover funds.',
          },
        ],
      },
      {
        id: 'hacked-account',
        label: 'My social-media or email account was hacked.',
        shortDescription:
          'Someone changed your password, locked you out, or is sending messages from your Facebook, Instagram, WhatsApp, or email.',
        urgentBannerTitle: 'Recover your email first and warn contacts before scammers message them for money',
        urgentBannerBody:
          'Hijackers often message friends and family asking for urgent wallet or bank transfers in your name.',
        steps: [
          {
            id: 'ha-warn',
            priority: 'Immediate',
            title: 'Warn friends and family through a separate channel',
            detail:
              'Call close contacts or post via a trusted family member so people ignore urgent money or code requests coming from the compromised account.',
          },
          {
            id: 'ha-recover',
            priority: 'Immediate',
            title: 'Secure your email and run official account recovery',
            detail:
              'Change your primary email password first if you still have access, then use the platform’s official "Forgot Password" or hacked-account recovery flow. Log out all active devices and enable 2FA.',
          },
          {
            id: 'ha-bank-check',
            priority: 'Next',
            title: 'Check linked financial apps if you reused passwords',
            detail:
              'If your digital wallet, bank, or other accounts shared the same password, change them immediately and contact your bank/wallet provider if you see unfamiliar activity.',
          },
          {
            id: 'ha-evidence',
            priority: 'Next',
            title: 'Preserve account URLs, screenshots, and timestamps',
            detail:
              'Save screenshots of suspicious login alert emails, messages sent by the hijacker, your profile URL, and dates/times when access was lost.',
          },
          {
            id: 'ha-police',
            priority: 'Next',
            title: 'Report account hijacking or fraud to Nepal Police Cyber Bureau',
            detail:
              'Use the official Cyber Bureau reporting page or call 01-5319044 / +977 9851286770—especially if the hijacker is impersonating you to defraud others.',
          },
          {
            id: 'ha-recovery-warn',
            priority: 'Important',
            title: 'Never pay anyone claiming they can "hack back" your account',
            detail:
              'Accounts can only be restored through the official platform’s recovery tools—paid "account recovery hackers" are scams.',
          },
        ],
      },
      {
        id: 'threats-blackmail',
        label: 'I received threats, blackmail, or impersonation.',
        shortDescription:
          'Someone is threatening you, demanding money/extortion, or using a fake profile in your name or photo.',
        urgentBannerTitle: 'Do not pay extortion demands and preserve every threat before blocking',
        urgentBannerBody:
          'Paying blackmail or extortion demands rarely stops the perpetrator and usually leads to repeat demands. Call 100 immediately if you face urgent physical danger.',
        steps: [
          {
            id: 'tb-stop',
            priority: 'Immediate',
            title: 'Stop communicating and do not pay any extortion demand',
            detail:
              'Do not transfer money, send additional photos/information, or negotiate with someone threatening or blackmailing you.',
          },
          {
            id: 'tb-emergency',
            priority: 'Immediate',
            title: 'Call 100 immediately if you face an immediate physical threat',
            detail:
              'If someone threatens physical harm or you feel unsafe right now, contact Nepal Police emergency on 100 or go to your nearest police station.',
          },
          {
            id: 'tb-evidence',
            priority: 'Immediate',
            title: 'Preserve all messages, profile links, phone numbers, and dates',
            detail:
              'Take full uncropped screenshots showing usernames, profile URLs, phone numbers, call logs, threat messages, and timestamps before blocking the account.',
          },
          {
            id: 'tb-secure',
            priority: 'Next',
            title: 'Lock down privacy settings and change account passwords',
            detail:
              'Set social profiles to private, review who can view your contacts/photos, change passwords, and turn on Two-Factor Authentication.',
          },
          {
            id: 'tb-police',
            priority: 'Next',
            title: 'Submit a formal complaint to Nepal Police Cyber Bureau',
            detail:
              'Report extortion, online threats, or impersonation through the Cyber Bureau portal or call +977 9851286770 / 01-5319044, and report the fake/abusive account inside the social platform.',
          },
          {
            id: 'tb-recovery-warn',
            priority: 'Important',
            title: 'Do not pay online "takedown" or "cyber fixer" accounts',
            detail:
              'Only official platforms and police authorities handle abuse and complaints—anyone asking for payment to delete material or trace the culprit is unsafe.',
          },
        ],
      },
      {
        id: 'something-else',
        label: 'Something else.',
        shortDescription:
          'Another suspicious online situation—such as a fake job offer, parcel/customs fee scam, or unfamiliar request.',
        urgentBannerTitle: 'Pause all contact and payments, secure your accounts, and keep full records',
        urgentBannerBody:
          'Even if your situation looks different from the categories above, the same core protection steps help limit damage right away.',
        steps: [
          {
            id: 'se-stop',
            priority: 'Immediate',
            title: 'Stop all payments and end contact with the sender',
            detail:
              'Do not send money, gift cards, recharge pins, passport photos, or verification codes while verifying what happened.',
          },
          {
            id: 'se-bank',
            priority: 'Immediate',
            title: 'Contact your bank or wallet provider if any payment or card detail was involved',
            detail:
              'Use the official phone number on your card or inside your official app to check account status or flag suspicious transfers.',
          },
          {
            id: 'se-secure',
            priority: 'Next',
            title: 'Change any passwords or PINs that may have been exposed',
            detail:
              'Update affected passwords directly inside official apps/sites and turn on Two-Factor Authentication.',
          },
          {
            id: 'se-evidence',
            priority: 'Next',
            title: 'Preserve screenshots, URLs, numbers, transaction IDs, and dates',
            detail:
              'Keep complete copies of conversations, advertisements, payment slips, and sender handles before blocking.',
          },
          {
            id: 'se-police',
            priority: 'Next',
            title: 'Consult Nepal Police Cyber Bureau or file a complaint if needed',
            detail:
              'Call 01-5319044 (ext. 108 for online financial fraud follow-up) or +977 9851286770, or submit details via the official Cyber Bureau reporting page.',
          },
          {
            id: 'se-recovery-warn',
            priority: 'Important',
            title: 'Ignore fake recovery agents requesting upfront fees',
            detail:
              'Never pay any person or agency on social media promising guaranteed recovery of lost money or documents.',
          },
        ],
      },
    ],
  },
};
