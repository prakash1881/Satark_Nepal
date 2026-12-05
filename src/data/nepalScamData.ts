import type { MessageSource, ScamGuide } from '../types';

export interface SampleMessagePreset {
  id: string;
  label: string;
  source: MessageSource;
  text: string;
}

export const SAMPLE_MESSAGES: SampleMessagePreset[] = [
  {
    id: 'wallet-kyc',
    label: 'Wallet KYC Alert',
    source: 'SMS',
    text: 'Dear eSewa user, your KYC verification has expired today. Your wallet balance will be frozen in 2 hours. Update immediately at http://esewa-kyc-verify-np.com/login and enter your MPIN & OTP.',
  },
  {
    id: 'ncell-prize',
    label: 'Telecom Lucky Draw',
    source: 'WhatsApp',
    text: 'Congratulations! Your Ncell number was selected in the Dashain Mega Lucky Draw 2026 for NPR 5,00,000 cash prize. Send NPR 2,500 processing tax via Khalti to 980XXXXXXX within 30 minutes to claim.',
  },
  {
    id: 'foreign-job',
    label: 'Overseas Job Offer',
    source: 'Online job offer',
    text: 'Urgent hiring for Hotel & Warehouse staff in Romania & Dubai. Salary 1,40,000 NPR + free food. No interview needed. Send passport photo and NPR 15,000 visa file charge today via IME Pay.',
  },
  {
    id: 'legit-sms',
    label: 'Standard Bank Alert',
    source: 'SMS',
    text: 'Dear Customer, NPR 1,500.00 has been debited from A/C XX4821 on 04-Dec-2026 via ConnectIPS. Available Bal: NPR 24,350.00. If not done by you, call our official hotline 01-5970000.',
  },
];

export const SCAM_GUIDES: ScamGuide[] = [
  {
    id: 'fake-overseas-employment',
    title: 'Fake Overseas Employment and Job Offers',
    category: 'Employment & Jobs',
    channels: 'WhatsApp · Facebook · Online job posts',
    shortSummary:
      'Offers promising high-paying jobs abroad without formal interviews, asking applicants to send passport copies and advance processing fees.',
    howItWorks: [
      'Scammers post attractive overseas vacancies in destinations such as Europe, the Gulf, or East Asia on social media or messaging groups.',
      'Interested applicants are moved to private WhatsApp or Messenger chats and sent lookalike offer letters or visa documents.',
      'The sender asks for upfront payments for "file charges", "medical booking", or "ticket confirmation" to a personal wallet or bank account, then stops replying.',
    ],
    warningSigns: [
      'High salary promises with no formal interview or skill check.',
      'Urgent requests to send money to a personal mobile wallet or individual bank account instead of a registered company.',
      'Refusal to share a physical office address in Nepal or meet in person.',
      'Pressure to pay today before "the last seats close".',
    ],
    exampleMessage:
      'Urgent hiring for Hotel & Warehouse staff in Europe. Salary NPR 1,55,000 + free accommodation. No interview required. Send passport photo and NPR 15,000 visa file fee via wallet to 980XXXXXXX today to lock your seat.',
    exampleSource: 'Online job offer',
    exampleContext: 'Fictional WhatsApp / online job post example',
    protectionSteps: [
      'Never send advance visa, ticket, or registration fees to an individual met only online.',
      'Ask for the recruiting company’s full registered name, physical office location, and written terms before sharing documents.',
      'Check recruitment details independently through official labor authorities or trusted contacts before paying.',
      'Keep copies of all chats and avoid sending identity documents like passports to unverified accounts.',
    ],
  },
  {
    id: 'online-shopping-fraud',
    title: 'Online Shopping Fraud',
    category: 'Online Shopping',
    channels: 'Facebook · Instagram · Online marketplaces',
    shortSummary:
      'Fake online pages offering heavily discounted electronics or clothing for advance payment, or tricking sellers with QR payment requests.',
    howItWorks: [
      'Fraudulent pages run ads or marketplace listings for phones, shoes, or appliances at unusually low prices and ask buyers to pay a full or partial advance before delivery.',
      'After receiving the wallet or bank transfer, the seller either blocks the buyer or delivers an empty or wrong package.',
      'In a reverse variation targeting sellers, a fake buyer sends a QR code claiming you must scan it and enter your MPIN to receive payment—which actually deducts money from your wallet.',
    ],
    warningSigns: [
      'Prices far below normal market rates paired with "limited stock today only" urgency.',
      'Seller refuses Cash on Delivery or in-person inspection and insists on advance transfer.',
      'New social media page with no verifiable physical store address or customer phone support.',
      'A buyer asks you to scan their QR code or enter your MPIN to "accept" money.',
    ],
    exampleMessage:
      'Flash Sale! Brand new smartphone NPR 18,000 only (free delivery inside Kathmandu & Pokhara). Pay 50% booking via wallet now to confirm dispatch—Cash on Delivery unavailable due to high orders.',
    exampleSource: 'Instagram',
    exampleContext: 'Fictional social media store message example',
    protectionSteps: [
      'Prefer Cash on Delivery with inspection or buy from established stores with clear return policies and physical locations.',
      'Never scan a QR code or enter your MPIN/OTP to receive money—QR codes and PINs are only for sending payments.',
      'Check page details, consistent contact numbers, and independent reviews outside the seller’s own posts.',
      'Keep order screenshots and transaction IDs if you make any online purchase.',
    ],
  },
  {
    id: 'fake-banking-phishing',
    title: 'Fake Banking and Phishing Messages',
    category: 'Banking & Phishing',
    channels: 'SMS · Email · Messaging apps',
    shortSummary:
      'Messages pretending to be your bank or digital wallet (such as eSewa, Khalti, or mobile banking) claiming your KYC or account will be blocked.',
    howItWorks: [
      'Attackers send SMS or messages warning that your bank account, ATM card, or digital wallet KYC has expired and will be frozen within hours.',
      'The message includes a lookalike web link that copies the colors and logo of a Nepali bank or digital wallet.',
      'When you enter your phone number, password, MPIN, or OTP on that fake page, the attacker immediately accesses your real account.',
    ],
    warningSigns: [
      'Web links that do not match the official bank or wallet domain (extra hyphens, misspellings, or unfamiliar endings).',
      'Threats that your account or balance will be permanently blocked unless you act immediately.',
      'Requests for your OTP, MPIN, ATM PIN, CVV, or mobile banking password via link, chat, or phone call.',
      'Generic greetings like "Dear Valued User" sent from an ordinary personal mobile number.',
    ],
    exampleMessage:
      'Alert: Your digital wallet KYC is incomplete and your account will be restricted in 2 hours. Update your details immediately at http://wallet-kyc-update-example.com using your MPIN and OTP.',
    exampleSource: 'SMS',
    exampleContext: 'Fictional SMS phishing alert example',
    protectionSteps: [
      'Never tap login links in SMS or chat messages. Open your bank or wallet app directly to check your account status.',
      'Never share your OTP, MPIN, ATM PIN, or password with anyone—legitimate staff do not need these codes to assist you.',
      'If you are unsure about an alert, call the official customer care number printed on your debit card or inside the official app.',
      'If you accidentally entered credentials on a suspicious page, change your PIN/password right away and contact your bank or wallet support.',
    ],
  },
  {
    id: 'social-media-impersonation',
    title: 'Social Media Impersonation',
    category: 'Social Media',
    channels: 'Facebook · Instagram · WhatsApp',
    shortSummary:
      'Someone clones or takes over a friend’s, relative’s, or public figure’s profile and messages you asking for an urgent money transfer.',
    howItWorks: [
      'Scammers copy a person’s profile photo and name to create a lookalike account, or take over a real account using leaked passwords or phishing links.',
      'They message contacts claiming a sudden emergency—such as being stuck in hospital, facing a wallet daily limit, or needing urgent mobile top-up.',
      'They ask you to transfer money to a different wallet number or QR code, promising to pay you back the same evening.',
    ],
    warningSigns: [
      'Urgent request for money over chat accompanied by excuses for why they cannot answer a voice call.',
      'The receiving wallet or bank account name does not match your friend’s real name.',
      'Duplicate friend request from someone you are already connected with.',
      'Unusual tone, grammar, or sudden requests for your phone number and verification codes.',
    ],
    exampleMessage:
      'Sathi urgent kaam paryo, I am at the clinic right now and my wallet limit is full. Please send NPR 8,500 to my colleague’s number 981XXXXXXX, I will return it tonight.',
    exampleSource: 'Facebook',
    exampleContext: 'Fictional Messenger impersonation example',
    protectionSteps: [
      'Always call your friend or family member on their regular phone number to confirm before sending any money.',
      'Never send funds to a third-party wallet or bank account based solely on chat messages.',
      'Never share a 6-digit login code sent to your phone, even if a friend asks for it to "recover their account".',
      'Enable Two-Factor Authentication (2FA) on your own Facebook, Instagram, and email accounts.',
    ],
  },
  {
    id: 'investment-giveaway-scams',
    title: 'Investment and Giveaway Scams',
    category: 'Investments & Giveaways',
    channels: 'WhatsApp · Telegram · Facebook · SMS',
    shortSummary:
      'Schemes promising guaranteed daily profits from liking posts or crypto trading, or claiming you won a cash prize after paying a small fee.',
    howItWorks: [
      'Giveaway scams claim your mobile number won a telecom, festival, or brand cash prize and ask you to pay a "tax" or "processing fee" first to unlock it.',
      'Investment and "online task" scams offer easy daily earnings for liking videos or joining trading groups; they may pay a tiny amount first to build false trust.',
      'Once you deposit larger sums into a "VIP task" or fake trading dashboard, withdrawals are blocked and more deposits are demanded.',
    ],
    warningSigns: [
      'Promises of guaranteed, risk-free, or unusually high daily returns.',
      'Requests to pay a processing fee, tax, or security deposit to claim a prize you never entered to win.',
      'Unsolicited messages from unknown international numbers inviting you to Telegram or WhatsApp earning groups.',
      'Screenshots of big payouts used to pressure you into depositing quickly.',
    ],
    exampleMessage:
      'Congratulations! Your mobile number won NPR 5,00,000 in the Festival Lucky Draw. Send NPR 2,500 clearance fee via digital wallet within 30 minutes to receive your prize.',
    exampleSource: 'WhatsApp',
    exampleContext: 'Fictional giveaway scam message example',
    protectionSteps: [
      'Ignore prize notices for contests you did not knowingly enter, and never pay a fee to collect a reward.',
      'Be skeptical of any online group asking you to deposit your own money to unlock "task commissions" or guaranteed profits.',
      'Block and report unsolicited investment or lucky draw messages.',
      'Discuss unexpected prize or earning offers with a trusted family member before taking any action.',
    ],
  },
];

export const NEPAL_DISTRICTS = [
  'Kathmandu',
  'Lalitpur',
  'Bhaktapur',
  'Kaski (Pokhara)',
  'Morang (Biratnagar)',
  'Sunsari (Dharan / Itahari)',
  'Jhapa',
  'Chitwan',
  'Rupandehi (Butwal / Bhairahawa)',
  'Banke (Nepalgunj)',
  'Kailali (Dhangadhi)',
  'Parsa (Birgunj)',
  'Dhanusha (Janakpur)',
  'Makwanpur (Hetauda)',
  'Kavrepalanchok',
  'Dang',
  'Other District in Nepal',
];

export const SCAM_REPORT_CATEGORIES = [
  'Fake overseas employment and job offers',
  'Online shopping fraud',
  'Fake banking and phishing messages',
  'Social media impersonation',
  'Investment and giveaway scams',
  'Other online scam',
];

export interface SafetyScenarioGuide {
  id: string;
  title: string;
  urgency: string;
  summary: string;
  steps: string[];
  avoid: string;
}

export const SAFETY_SCENARIO_GUIDES: SafetyScenarioGuide[] = [
  {
    id: 'receiving-suspicious-message',
    title: 'Receiving a suspicious message',
    urgency: 'Pause before acting',
    summary:
      'Unexpected SMS, WhatsApp, email, or social media messages often rely on fear or big promises to make you react quickly.',
    steps: [
      'Stop and do not reply, call back numbers inside the message, or click any attached links.',
      'Check the sender carefully—scammers often use personal mobile numbers or lookalike names while claiming to be a bank, wallet, or relative.',
      'If the message claims to be from a service you use, close the message and open the official app directly to check for alerts.',
      'Paste the message text into the SATARK Nepal AI Scam Checker to review common warning signs, then block and report the sender in your messaging app.',
    ],
    avoid: 'Do not share OTPs, MPINs, passwords, or personal documents to "verify" an unexpected message.',
  },
  {
    id: 'clicked-suspicious-link',
    title: 'Accidentally clicking a suspicious link',
    urgency: 'Act promptly',
    summary:
      'Simply tapping a link does not always compromise your device, but entering details or downloading files on that page creates immediate risk.',
    steps: [
      'Close the webpage immediately. Do not enter your phone number, password, MPIN, OTP, or card details.',
      'If you already typed a password or PIN on that page, change it immediately from the official app or website—and change any other accounts that used the same password.',
      'If a file or APK downloaded automatically, do not open or install it; delete it from your Downloads folder.',
      'Review your recent active sessions or connected devices in your email, social media, and digital wallet settings and sign out any unfamiliar devices.',
    ],
    avoid: 'Do not keep the suspicious webpage open or re-enter codes to "cancel" a request.',
  },
  {
    id: 'sent-money-scammer',
    title: 'Sending money to a suspected scammer',
    urgency: 'Time-sensitive action',
    summary:
      'Quickly contacting your payment provider and documenting the transfer improves your chances of limiting further loss.',
    steps: [
      'Contact your bank or digital wallet support immediately using the verified phone number on the back of your card or inside your official app.',
      'Share the transaction ID, exact time, amount, and recipient details so they can advise on freezing cards, restricting transfers, or flagging the account.',
      'If you shared your OTP, MPIN, or mobile banking password during the incident, reset your credentials and ask your bank to temporarily secure your account.',
      'Gather your screenshots and payment receipts and contact local law enforcement or cybercrime authorities using officially verified contact channels.',
    ],
    avoid: 'Do not pay any "recovery agent" or extra fee to get lost money back—those are frequently secondary scams.',
  },
  {
    id: 'lost-account-access',
    title: 'Losing access to an online account',
    urgency: 'Contain and recover',
    summary:
      'If someone takes over your Facebook, Instagram, email, or messaging account, they may try to message your contacts for money.',
    steps: [
      'Use the official app or login page’s "Forgot Password" or account recovery option right away—check your linked email first, as email controls most password resets.',
      'Once inside, change your password to a new, unique password, log out all active sessions, and turn on Two-Factor Authentication (2FA).',
      'Warn close friends and family members via phone call or a separate trusted channel so they ignore any urgent money requests sent from the compromised account.',
      'Ask trusted contacts to report the hijacked or impersonating profile inside the platform’s official reporting menu.',
    ],
    avoid: 'Do not pay anyone online claiming they can "hack back" or recover your account for a fee.',
  },
  {
    id: 'preserving-evidence',
    title: 'Preserving evidence',
    urgency: 'Before blocking or deleting',
    summary:
      'Clear records help your bank, wallet provider, or police understand what happened if you decide to file a formal complaint.',
    steps: [
      'Take clear screenshots of the full conversation, showing the sender’s phone number, username, profile link, and timestamps.',
      'Save transaction receipts, reference numbers, bank statement entries, and recipient wallet or account names.',
      'Write down a brief timeline of what happened (when you were contacted, which platform was used, and what was sent).',
      'Back up screenshots safely in a private folder before blocking the sender or clearing chats.',
    ],
    avoid: 'Do not edit, crop out timestamps/numbers, or delete the original chat history until you have saved clear copies.',
  },
];

export interface SafetyResource {
  id: string;
  organization: string;
  role: string;
  verificationStatus: string;
  howToVerifySafely: string;
  whenToContact: string;
}

export const SAFETY_RESOURCES: SafetyResource[] = [
  {
    id: 'bank-wallet-fraud',
    organization: 'Your Bank or Digital Wallet Support',
    role: 'Account, Card & Transfer Protection',
    verificationStatus: 'Verification required — confirm inside your own app or card',
    howToVerifySafely:
      'Use the official phone number printed on the back of your ATM/debit card, or open the Help / Support section directly inside your installed banking or digital wallet app.',
    whenToContact:
      'Contact immediately if you shared an OTP/PIN, noticed an unauthorized transfer, or sent money to a suspected scammer.',
  },
  {
    id: 'police-cyber-reporting',
    organization: 'Nepal Police / Cybercrime Reporting Authorities',
    role: 'Law Enforcement & Formal Complaints',
    verificationStatus: 'Unverified contact details omitted — verify through official channels',
    howToVerifySafely:
      'Confirm current phone numbers, office locations, or email addresses directly through official Nepal government/police directories or by visiting your nearest District Police Office in person.',
    whenToContact:
      'Contact when filing a formal complaint for financial fraud, account hijacking, extortion, or impersonation after preserving your evidence.',
  },
  {
    id: 'telecom-provider',
    organization: 'Your Mobile Network Operator (NTC / Ncell)',
    role: 'SIM & Suspicious SMS/Call Reporting',
    verificationStatus: 'Verification required — check official operator app or SIM pack',
    howToVerifySafely:
      'Look up customer care options inside your telecom provider’s official mobile app or official website rather than trusting numbers forwarded on social media.',
    whenToContact:
      'Contact if you suspect SIM swap activity, lose mobile network signal unexpectedly, or want to report spam SMS and scam calls.',
  },
  {
    id: 'foreign-employment-authority',
    organization: 'Official Foreign Employment Authorities',
    role: 'Overseas Job & Recruitment Verification',
    verificationStatus: 'Unverified contact details omitted — verify through official channels',
    howToVerifySafely:
      'Verify agency licenses, office addresses, and current contact information directly through official government channels in Nepal before paying fees or submitting passport copies.',
    whenToContact:
      'Consult before sending advance payments or identity documents for any overseas job offer found online.',
  },
];

export const SAFETY_CHECKLIST_ITEMS = [
  {
    id: 'chk-otp',
    title: 'Never share OTP, MPIN, ATM PIN, or CVV',
    detail: 'No genuine bank, wallet, telecom, or police officer will ever ask for these codes.',
  },
  {
    id: 'chk-qr',
    title: 'Remember: QR codes are for paying, not receiving',
    detail: 'Do not scan a buyer’s QR code or enter your PIN to "accept" a marketplace payment.',
  },
  {
    id: 'chk-url',
    title: 'Open financial apps directly instead of SMS links',
    detail: 'Verify KYC alerts, card notices, and offers inside the official mobile app.',
  },
  {
    id: 'chk-2fa',
    title: 'Enable Two-Factor Authentication (2FA) on email and social accounts',
    detail: 'Protects your Facebook, Messenger, and Gmail accounts from hijacking.',
  },
  {
    id: 'chk-call',
    title: 'Voice-verify urgent money requests from friends',
    detail: 'If a friend asks for urgent eSewa or bank transfer on chat, call their phone number first.',
  },
];
