import type { HistoryEntry, LearnTopic, QuizScenario, SampleLink } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_safeclick_illustration_1797919260199.jpg';

export const SAMPLE_LINKS: SampleLink[] = [
  {
    id: 'low-library',
    label: 'University Library',
    url: 'https://library.northbridge.edu/study-rooms',
    expectedRisk: 'low',
    context: 'Clean official fictional campus link',
  },
  {
    id: 'suspicious-short',
    label: 'Shortened Chat Link',
    url: 'https://bit.ly/free-campus-voucher',
    expectedRisk: 'suspicious',
    context: 'Forwarded short link hiding its destination',
  },
  {
    id: 'suspicious-offer',
    label: 'Scholarship Promo',
    url: 'https://campus-offers.xyz/claim?ref=groupchat',
    expectedRisk: 'suspicious',
    context: 'Unfamiliar .xyz ending with lure words',
  },
  {
    id: 'high-phish',
    label: 'Urgent Account Alert',
    url: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=demo9284',
    expectedRisk: 'high',
    context: 'Unencrypted, look-alike, urgent wording + sensitive parameter',
  },
  {
    id: 'high-at-apk',
    label: 'Hidden APK Download',
    url: 'https://mybank.example@198.51.100.42/kyc-update.apk',
    expectedRisk: 'high',
    context: 'Uses "@" trick, raw IP address, and risky app file',
  },
];

export const HABIT_STEPS = [
  {
    step: '01',
    title: 'Pause',
    description: 'Stop before tapping—especially when a message sounds urgent, exciting, or unexpected.',
  },
  {
    step: '02',
    title: 'Check',
    description: 'Paste the link into SafeClick or preview the full address to read the real root domain.',
  },
  {
    step: '03',
    title: 'Think',
    description: 'Ask why it was sent, who sent it, and whether it asks for passwords, money, or quick downloads.',
  },
  {
    step: '04',
    title: 'Click Safely',
    description: 'When in doubt, skip the link and visit the official website or contact the sender directly.',
  },
];

export const QUICK_SAFETY_TIPS = [
  {
    id: 'tip-root',
    title: 'Read the real domain name',
    description:
      'Look at the words right before the first single slash (/). Everything earlier in the link can be customized to look familiar.',
  },
  {
    id: 'tip-urgent',
    title: 'Slow down on urgent messages',
    description:
      'Scammers rely on panic like "Account locked in 2 hours" or "Last chance for free tickets" to stop you from double-checking.',
  },
  {
    id: 'tip-forwarded',
    title: 'Forwarded does not mean verified',
    description:
      'A link shared by a friend, classmate, or family group can still be a scam they received without realizing it.',
  },
  {
    id: 'tip-official',
    title: 'Type official websites yourself',
    description:
      'For banking, exam results, scholarships, or deliveries, open a fresh tab and go directly to the official site or app.',
  },
];

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: 'phishing',
    category: 'phishing',
    categoryLabel: 'Phishing & Look-Alikes',
    title: 'Look-alike websites that copy trusted brands',
    subtitle: 'How tiny spelling changes and layered subdomains trick everyday readers.',
    readTime: '3 min read',
    image: '/src/assets/images/learn_phishing_hook_1797919261393.jpg',
    imageAlt: 'Editorial illustration of an envelope beside a magnifying glass inspecting a mismatched padlock',
    whatItIs:
      'Phishing messages imitate your university, bank, courier, or favorite app so you enter your password or one-time code on a fake copycat website.',
    redFlags: [
      'Subtle letter swaps such as "0" instead of "o", "1" instead of "l", or extra hyphens.',
      'A trusted word placed early in the address while the real root domain ends in something unfamiliar.',
      'Threats that your account will be suspended unless you verify right away.',
      'Requests for passwords, card numbers, or OTP codes through an unexpected link.',
    ],
    fictionalExample: {
      sender: 'Campus IT Support (demo-alert@mail-notice.example)',
      message: 'Your student email will be locked tonight. Sign in immediately to keep access.',
      sampleUrl: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=demo9284',
    },
    whatToDo: [
      'Close the message without clicking the button or link.',
      'Open your browser and type your university or bank address directly (or use your saved bookmark).',
      'Ask your real campus IT helpdesk or official customer support if the alert is genuine.',
    ],
    relatedSampleUrl: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=demo9284',
  },
  {
    id: 'fake-offers',
    category: 'offers',
    categoryLabel: 'Fake Offers & Prizes',
    title: 'Too-good-to-be-true giveaways and vouchers',
    subtitle: 'Why forwarded prize links spread fast across student and family group chats.',
    readTime: '2 min read',
    image: '/src/assets/images/learn_fake_offers_1797919263327.jpg',
    imageAlt: 'Editorial illustration of a gift box beside a stopwatch timer and subtle warning triangle',
    whatItIs:
      'Fake offer scams promise free laptops, exam scholarships, festival vouchers, or instant cashbacks—then collect personal data or ask you to forward the link to 10 contacts.',
    redFlags: [
      'Claims that you won a contest, grant, or reward you never entered.',
      'Countdown timers or "only 3 vouchers left" pressure.',
      'Instructions to forward the link to friends or family groups to unlock the prize.',
      'Shortened links hiding where the offer page actually lives.',
    ],
    fictionalExample: {
      sender: 'Forwarded message in Family Group Chat',
      message: 'Congratulations! Our college students get a free ₹5,000 campus voucher today only. Forward to 5 groups after claiming!',
      sampleUrl: 'https://bit.ly/free-campus-voucher',
    },
    whatToDo: [
      'Check the brand or school’s official website or verified social page to see if any offer really exists.',
      'Never share personal IDs, bank info, or OTPs just to "claim" a free reward.',
      'Gently warn your group chat so others pause before tapping or forwarding it further.',
    ],
    relatedSampleUrl: 'https://bit.ly/free-campus-voucher',
  },
  {
    id: 'qr-scams',
    category: 'qr',
    categoryLabel: 'QR-Code Scams',
    title: 'Hidden links behind printed or sent QR codes',
    subtitle: 'A QR code is just a clickable link you cannot read with your eyes.',
    readTime: '2 min read',
    image: '/src/assets/images/learn_qr_attachment_1797919261864.jpg',
    imageAlt: 'Editorial illustration of a QR grid framed inside a teal shield viewfinder alongside a document sheet',
    whatItIs:
      'Scammers paste fake QR stickers over real parking meters, café tables, or posters—or send QR codes claiming you need to scan them to receive a refund or prize.',
    redFlags: [
      'A glossy sticker visibly pasted on top of an existing printed sign or poster.',
      'Someone asking you to scan a QR code and enter your PIN to *receive* money (you never need a PIN to receive funds).',
      'Previewed web address shows a short link, IP address, or unrelated domain name.',
      'An unexpected email or paper note telling you to scan a code to pay an urgent fine.',
    ],
    fictionalExample: {
      sender: 'Sticker on a campus parking meter',
      message: 'Instant fee update — scan now to avoid towing. Ends in 15 minutes.',
      sampleUrl: 'https://campus-offers.xyz/claim?ref=groupchat',
    },
    whatToDo: [
      'Use a camera preview that shows the full link *before* opening it.',
      'Run your finger gently along the edge of public stickers to check if it looks tampered with.',
      'If unsure, ask staff inside the shop, office, or campus security for the official payment method.',
    ],
    relatedSampleUrl: 'https://campus-offers.xyz/claim?ref=groupchat',
  },
  {
    id: 'attachments',
    category: 'attachments',
    categoryLabel: 'Suspicious Attachments',
    title: 'Risky downloads and surprise app files',
    subtitle: 'Spotting harmful files disguised as notes, invoices, or wedding invites.',
    readTime: '3 min read',
    whatItIs:
      'Instead of asking for passwords directly, some scams send files like ".apk", ".exe", ".zip", or macro-enabled documents disguised as class notes, delivery receipts, or event invitations.',
    redFlags: [
      'Receiving an app installer (.apk or .exe) when you expected a photo, PDF, or text invite.',
      'Double file extensions like "invoice.pdf.exe" or "notes_final.docm".',
      'Unexpected files sent from unknown numbers or a friend’s account acting strangely.',
      'Prompts asking you to "Enable Editing" or "Allow installs from unknown sources."',
    ],
    fictionalExample: {
      sender: 'Unknown number (+00 555 0194)',
      message: 'Hey, I shared our wedding invite card and updated bank receipt here—open this app to view it.',
      sampleUrl: 'https://mybank.example@198.51.100.42/kyc-update.apk',
    },
    whatToDo: [
      'Do not download or install unexpected files—especially outside official app stores.',
      'Call the person directly using your saved contact number to ask if they actually sent a file.',
      'Delete the message safely if it feels suspicious or comes from an unverified contact.',
    ],
    relatedSampleUrl: 'https://mybank.example@198.51.100.42/kyc-update.apk',
  },
];

export const QUIZ_SCENARIOS: QuizScenario[] = [
  {
    id: 'q1-scholarship',
    number: 1,
    title: 'The Urgent Scholarship Text',
    channel: 'SMS Message',
    sender: 'Unknown Number',
    messagePreview:
      'Final notice! You were pre-selected for a student grant. Confirm your details within 1 hour or lose your spot.',
    sampleLink: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=demo9284',
    habitStep: 'Check',
    question: 'What is the safest thing to do first?',
    options: [
      { id: 'a', label: 'Click immediately so you do not miss the 1-hour deadline', isCorrect: false },
      { id: 'b', label: 'Pause, ignore the link, and check your official college portal directly', isCorrect: true },
      { id: 'c', label: 'Forward the text to your class group so friends can claim it too', isCorrect: false },
      { id: 'd', label: 'Reply to the text with your student ID and phone number', isCorrect: false },
    ],
    explanation:
      'The link uses unencrypted http://, piles up extra prefixes before the unfamiliar ".click" domain, and creates panic with a 1-hour deadline. Checking your official college website directly removes the risk.',
    takeaway: 'Urgency plus an unfamiliar root domain is a classic phishing combination.',
  },
  {
    id: 'q2-forwarded-voucher',
    number: 2,
    title: 'Forwarded Family Group Voucher',
    channel: 'Chat Group',
    sender: 'Forwarded many times (via Uncle)',
    messagePreview:
      'Big anniversary giveaway! Every family gets a free grocery card today. Tap to spin the wheel and share with 5 groups!',
    sampleLink: 'https://bit.ly/free-campus-voucher',
    habitStep: 'Pause',
    question: 'Your uncle forwarded this link. How should you respond?',
    options: [
      { id: 'a', label: 'Open it safely because a trusted family member shared it', isCorrect: false },
      { id: 'b', label: 'Pause and check the store’s official website directly instead of tapping the short link', isCorrect: true },
      { id: 'c', label: 'Click it, enter your email to see if it works, and share later', isCorrect: false },
    ],
    explanation:
      'Shortened links hide the real destination, and well-meaning relatives often forward fake giveaways without checking first. Legitimate stores announce real offers on their official website or app.',
    takeaway: 'A link forwarded by someone you love is not automatically verified.',
  },
  {
    id: 'q3-at-trick',
    number: 3,
    title: 'The Sneaky "@" Address',
    channel: 'Email Notice',
    sender: 'Account Security Notice',
    messagePreview:
      'We spotted a login attempt on your account. Review your activity right away by downloading the security file below.',
    sampleLink: 'https://mybank.example@198.51.100.42/kyc-update.apk',
    habitStep: 'Think',
    question: 'Where does that web address ACTUALLY send you?',
    options: [
      { id: 'a', label: 'Directly to mybank.example, since it appears first', isCorrect: false },
      { id: 'b', label: 'To a numeric address (198.51.100.42) offering an .apk download', isCorrect: true },
      { id: 'c', label: 'To a verified Google security page because it uses https://', isCorrect: false },
    ],
    explanation:
      'Web browsers ignore everything before the "@" sign in a link. Even though "mybank.example" is visible first, the real destination is the raw IP address 198.51.100.42—and it tries to download an .apk app file.',
    takeaway: 'Always read past "@" symbols and watch out for unexpected .apk downloads.',
  },
  {
    id: 'q4-qr-poster',
    number: 4,
    title: 'The Parking Meter QR Sticker',
    channel: 'Printed Poster',
    sender: 'Public Street Sign',
    messagePreview:
      'A glossy sticker sits slightly crooked over the original parking payment instructions with a QR code saying "New Quick Pay — Scan Now".',
    habitStep: 'Check',
    question: 'Before paying through that QR code, what is your best move?',
    options: [
      { id: 'a', label: 'Scan it and enter your card right away to save time', isCorrect: false },
      { id: 'b', label: 'Check the sticker, inspect any previewed link, and use the official parking app or sign instead', isCorrect: true },
      { id: 'c', label: 'Share a photo of the QR code online asking strangers to test it for you', isCorrect: false },
    ],
    explanation:
      'Scammers frequently place fake QR stickers over real signs to steal card details. Official city parking apps or typing the printed city website manually keeps your payment safe.',
    takeaway: 'Treat QR codes like hidden links—always inspect where they lead before opening.',
  },
  {
    id: 'q5-clean-library',
    number: 5,
    title: 'Checking a Classmate’s Library Link',
    channel: 'Study Group Chat',
    sender: 'Verified Classmate',
    messagePreview:
      'Hey! Here is the room booking page we discussed in class for tomorrow’s presentation prep.',
    sampleLink: 'https://library.northbridge.edu/study-rooms',
    habitStep: 'Click Safely',
    question: 'Which answer shows the healthiest digital safety habit?',
    options: [
      { id: 'a', label: 'Confirm the sender, notice it matches the official northbridge.edu domain with https://, and open it', isCorrect: true },
      { id: 'b', label: 'Assume every link shared in a group chat is automatically a virus and never use the web', isCorrect: false },
      { id: 'c', label: 'Enter your personal bank password on the page if a pop-up asks for it', isCorrect: false },
    ],
    explanation:
      'Digital safety is about smart confidence, not fear. The link matches your real expected context, comes from a known classmate, uses https://, and points to a clean official root domain (northbridge.edu).',
    takeaway: 'Pause → Check → Think → Click Safely helps you spot real threats and trust verified sites with confidence.',
  },
];

export const DEMO_HISTORY_ENTRIES: HistoryEntry[] = [
  {
    id: 'demo-hist-1',
    sanitizedUrl: 'https://library.northbridge.edu/study-rooms',
    hostname: 'library.northbridge.edu',
    riskLevel: 'low',
    score: 0,
    flagCount: 0,
    summary: 'No warning signs found in this fictional campus link with a readable root domain.',
    checkedAt: '2026-12-21T16:40:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-hist-2',
    sanitizedUrl: 'https://bit.ly/free-campus-voucher',
    hostname: 'bit.ly',
    riskLevel: 'suspicious',
    score: 40,
    flagCount: 2,
    summary: 'Shortened link hides destination and includes reward wording.',
    checkedAt: '2026-12-21T18:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-hist-3',
    sanitizedUrl: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=[removed]',
    hostname: 'urgent-verify.northbridge-portal.login-update.click',
    riskLevel: 'high',
    score: 95,
    flagCount: 5,
    summary: 'Unencrypted link with urgent words, risky .click ending, and sensitive parameter removed.',
    checkedAt: '2026-12-21T20:05:00.000Z',
    isDemo: true,
  },
];
