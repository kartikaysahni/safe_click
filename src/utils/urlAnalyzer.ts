import type {
  RuleCheckResult,
  RiskLevel,
  UrlAnalysisResult,
  UrlAnatomy,
  ValidationFailure,
} from '../types.ts';

const MAX_URL_LENGTH = 2048;

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'rb.gy',
  'shorturl.at',
  'cutt.ly',
  'rebrand.ly',
  'buff.ly',
  'tiny.cc',
  's.id',
  'lnkd.in',
  'v.gd',
  'short.io',
  'bl.ink',
]);

const RISKY_TLDS = new Set([
  'zip',
  'mov',
  'xyz',
  'top',
  'click',
  'work',
  'gq',
  'ml',
  'cf',
  'tk',
  'ga',
  'rest',
  'icu',
  'buzz',
  'cam',
  'loan',
  'win',
  'quest',
  'support',
  'monster',
  'hair',
  'cyou',
]);

const URGENT_OR_LURE_KEYWORDS = [
  'urgent',
  'verify',
  'suspend',
  'suspended',
  'locked',
  'claim',
  'prize',
  'winner',
  'free-gift',
  'giveaway',
  'bonus',
  'refund',
  'otp',
  'kyc',
  'reset-password',
  'login-update',
  'security-alert',
  'confirm-account',
  'voucher',
  'scholarship-claim',
  'limited-offer',
  'act-now',
  'bank-alert',
  'wallet',
  'expire',
];

const RISKY_EXTENSIONS = [
  '.apk',
  '.exe',
  '.scr',
  '.bat',
  '.cmd',
  '.msi',
  '.vbs',
  '.js',
  '.jar',
  '.iso',
  '.dmg',
  '.docm',
  '.xlsm',
  '.zip',
  '.rar',
  '.7z',
];

const SENSITIVE_PARAM_KEYS = new Set([
  'token',
  'access_token',
  'refresh_token',
  'id_token',
  'password',
  'pass',
  'pwd',
  'secret',
  'key',
  'api_key',
  'apikey',
  'auth',
  'session',
  'sessionid',
  'sid',
  'otp',
  'code',
  'pin',
  'email',
  'user',
  'username',
  'account',
  'acct',
  'card',
  'cc',
  'cvv',
  'ssn',
  'sig',
  'signature',
  'phone',
  'mobile',
]);

const SECOND_LEVEL_PUBLIC_SUFFIXES = new Set([
  'co.uk',
  'org.uk',
  'ac.uk',
  'gov.uk',
  'co.in',
  'edu.in',
  'org.in',
  'gov.in',
  'com.au',
  'edu.au',
  'org.au',
  'co.nz',
  'co.jp',
  'com.br',
]);

const COMMON_IMPERSONATED_BRANDS = [
  'paypal',
  'google',
  'microsoft',
  'apple',
  'amazon',
  'netflix',
  'instagram',
  'whatsapp',
  'facebook',
  'linkedin',
  'northbridge',
  'mybank',
  'bank',
  'campus',
  'university',
  'portal',
  'dhl',
  'fedex',
  'ups',
];

const DANGEROUS_SCHEMES = ['javascript:', 'data:', 'vbscript:', 'file:'];

export function getRiskLabel(level: RiskLevel): string {
  switch (level) {
    case 'low':
      return 'No warning signs found';
    case 'suspicious':
      return 'Suspicious';
    case 'high':
      return 'High Risk';
  }
}

function isIpv4(hostname: string): boolean {
  const parts = hostname.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d+$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function isIpv6(hostname: string): boolean {
  return hostname.startsWith('[') && hostname.endsWith(']') && hostname.includes(':');
}

function splitHostname(hostname: string): { subdomain: string; rootDomain: string; tld: string } {
  const cleanHost = hostname.toLowerCase().replace(/\.$/, '');
  if (isIpv4(cleanHost) || isIpv6(cleanHost)) {
    return { subdomain: '', rootDomain: cleanHost, tld: '' };
  }

  const labels = cleanHost.split('.').filter(Boolean);
  if (labels.length <= 2) {
    return {
      subdomain: '',
      rootDomain: cleanHost,
      tld: labels.length === 2 ? labels[1] : '',
    };
  }

  const lastTwo = labels.slice(-2).join('.');
  const rootCount = SECOND_LEVEL_PUBLIC_SUFFIXES.has(lastTwo) ? 3 : 2;
  const rootDomain = labels.slice(-rootCount).join('.');
  const subdomain = labels.slice(0, -rootCount).join('.');
  const tld = labels[labels.length - 1];

  return { subdomain, rootDomain, tld };
}

function detectHomoglyphPattern(hostname: string): string | null {
  const lower = hostname.toLowerCase();
  const substitutionPatterns: Array<{ regex: RegExp; hint: string }> = [
    { regex: /g00gle|go0gle|g0ogle/, hint: 'zero used in place of "o" in google' },
    { regex: /paypa1|payp4l/, hint: 'digit replacing letter in paypal' },
    { regex: /micros0ft|rnicrosoft/, hint: 'substituted characters mimicking microsoft' },
    { regex: /app1e|amaz0n|netf1ix/, hint: 'digit replacing letter in a well-known brand name' },
    { regex: /faceb00k|instagrarn|wh4tsapp/, hint: 'look-alike characters mimicking a social app' },
    { regex: /l0gin|s3cure|ver1fy|acc0unt|b4nk/, hint: 'numbers replacing letters in a security word' },
  ];
  for (const item of substitutionPatterns) {
    if (item.regex.test(lower)) {
      return item.hint;
    }
  }
  return null;
}

export function sanitizeUrlForHistory(parsed: URL): {
  sanitizedUrl: string;
  queryDisplay: string;
  redactedParams: string[];
} {
  const redactedParams: string[] = [];
  const keptParamLabels: string[] = [];

  parsed.searchParams.forEach((_value, key) => {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_PARAM_KEYS.has(lowerKey) || /token|pass|auth|otp|secret|key|mail|card/i.test(lowerKey)) {
      redactedParams.push(key);
    } else {
      keptParamLabels.push(`${key}=[redacted]`);
    }
  });

  const base = `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}${parsed.pathname}`;
  const parts: string[] = [...keptParamLabels];
  if (redactedParams.length > 0) {
    parts.push(...redactedParams.map((key) => `${key}=[removed]`));
  }

  const queryDisplay = parts.length > 0 ? `?${parts.join('&')}` : '';
  const sanitizedUrl = parsed.searchParams.size > 0 ? `${base}${queryDisplay}` : base;

  return {
    sanitizedUrl,
    queryDisplay,
    redactedParams,
  };
}

function buildRecommendations(riskLevel: RiskLevel, checks: RuleCheckResult[]): string[] {
  const ids = new Set(checks.filter((c) => c.severity !== 'pass').map((c) => c.id));
  const tips: string[] = [];

  if (riskLevel === 'high') {
    tips.push('Do not click this link, sign in, or download anything from it right now.');
    tips.push('Verify the message directly by calling the person or organization using an official number you already trust.');
    tips.push('Open a new browser tab and type the official website address yourself instead of using the link.');
  } else if (riskLevel === 'suspicious') {
    tips.push('Pause before clicking and confirm who actually sent this link, even if it was forwarded by a friend or family group.');
    tips.push('Look up the official website directly in your browser or search engine to check if the offer or alert is real.');
  } else {
    tips.push('No warning signs were found in these basic checks, but still double-check the sender before entering any personal details.');
    tips.push('Only type passwords or one-time codes (OTPs) on official websites you recognize and navigated to yourself.');
  }

  if (ids.has('shortener')) {
    tips.push('Ask the sender what the full destination address is before opening a shortened link.');
  }
  if (ids.has('attachment')) {
    tips.push('Never install unexpected apps (.apk, .exe) or macro documents sent through chats or emails.');
  }
  if (ids.has('urgent-words')) {
    tips.push('Treat urgent threats or countdown deadlines ("act now", "account suspended") as a cue to slow down and verify.');
  }
  if (ids.has('at-trick') || ids.has('excessive-subdomains')) {
    tips.push('Read the real root domain sitting right before the first "/" — words earlier in the link can be misleading.');
  }
  if (ids.has('http')) {
    tips.push('Avoid entering passwords, bank details, or personal information on unencrypted http:// pages.');
  }
  if (riskLevel === 'high') {
    tips.push('If you already clicked a similar link and shared a password or OTP, change your password right away and contact your bank or campus IT helpdesk.');
  }

  return tips.slice(0, 5);
}

export function buildSafetyAdviceText(result: UrlAnalysisResult): string {
  const verdictLabel = getRiskLabel(result.riskLevel);

  const flaggedLines = result.checks
    .filter((c) => c.severity !== 'pass')
    .map((c) => `- ${c.title}: ${c.summary}`);

  const safeBrowsingLine = result.safeBrowsing
    ? result.safeBrowsing.status === 'flagged'
      ? `Google Safe Browsing: Listed (${result.safeBrowsing.threatLabels.join(', ')})`
      : result.safeBrowsing.status === 'clear'
        ? 'Google Safe Browsing: Not listed at the time of this check (does not guarantee trustworthiness)'
        : `Google Safe Browsing: ${result.safeBrowsing.note}`
    : null;

  const lines = [
    `SafeClick Check Summary — ${verdictLabel}`,
    `Checked Address (privacy-redacted): ${result.sanitizedUrl}`,
    `Real Root Domain: ${result.anatomy.rootDomain || result.hostname}`,
    ...(safeBrowsingLine ? [safeBrowsingLine] : []),
    '',
    flaggedLines.length > 0 ? 'Warning Signs Found:' : 'Check Notes:',
    ...(flaggedLines.length > 0
      ? flaggedLines
      : ['- No warning signs found by basic offline rule checks.']),
    '',
    'Recommended Next Steps:',
    ...result.recommendations.map((tip, idx) => `${idx + 1}. ${tip}`),
    '',
    'Reminder: Pause -> Check -> Think -> Verify First.',
    'Note: SafeClick results are rule-based estimates and cannot guarantee a link is trustworthy.',
  ];

  return lines.join('\n');
}

export type AnalyzeOutcome =
  | { ok: true; result: UrlAnalysisResult }
  | { ok: false; error: ValidationFailure };

export function analyzeUrl(rawInput: string): AnalyzeOutcome {
  if (typeof rawInput !== 'string') {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: 'Invalid request format',
        message: 'Submit a single web address as text.',
        tip: 'Example format: https://library.northbridge.edu/study-rooms',
      },
    };
  }

  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: {
        kind: 'empty',
        title: 'Paste a link to inspect',
        message: 'Enter or paste a web address above and SafeClick will review it without opening it.',
        tip: 'You can also pick one of the fictional demo examples below to see how the checker works.',
      },
    };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: 'That web address is too long to inspect',
        message: `Please enter a web address shorter than ${MAX_URL_LENGTH} characters.`,
        tip: 'Copy only the link itself rather than the entire message or document.',
      },
    };
  }

  const lowerTrimmed = trimmed.toLowerCase();

  // Check dangerous executable schemes immediately before URL parsing
  const matchedDangerousScheme = DANGEROUS_SCHEMES.find((scheme) => lowerTrimmed.startsWith(scheme));
  if (matchedDangerousScheme) {
    const schemeName = matchedDangerousScheme.replace(':', '');
    const dangerousCheck: RuleCheckResult = {
      id: 'dangerous-scheme',
      title: `Non-web "${schemeName}:" link type`,
      severity: 'danger',
      points: 80,
      summary: `This link uses "${matchedDangerousScheme}" instead of a normal web address (https://).`,
      detail: 'Links starting with javascript:, data:, vbscript:, or file: can run hidden commands or open fake pages directly in a browser.',
    };

    return {
      ok: true,
      result: {
        id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        inputUrl: trimmed,
        sanitizedUrl: `${schemeName}:[content hidden for privacy]`,
        hostname: `${schemeName} scheme`,
        riskLevel: 'high',
        riskLabel: getRiskLabel('high'),
        score: 80,
        headline: 'High Risk — Do not open this link',
        summary: 'This is not a standard website address and uses a link format often abused to run unwanted scripts.',
        reasons: [`${dangerousCheck.title}: ${dangerousCheck.summary}`],
        checks: [dangerousCheck],
        recommendations: buildRecommendations('high', [dangerousCheck]),
        anatomy: {
          protocol: matchedDangerousScheme,
          subdomain: '',
          rootDomain: 'Non-web link',
          port: '',
          path: '',
          queryDisplay: '',
          redactedParamCount: 0,
          hasHash: false,
        },
        redactedParams: [],
        checkedAt: new Date().toISOString(),
        isProtocolAssumed: false,
      },
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: 'This does not look like a single web address',
        message: 'Web links should not contain spaces. Copy only the link itself rather than the entire text message.',
        tip: 'Example format: https://library.northbridge.edu/study-rooms',
      },
    };
  }

  let candidate = trimmed;
  let isProtocolAssumed = false;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
    isProtocolAssumed = true;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: 'Could not read that web address format',
        message: 'Check for typos, extra punctuation, or missing slashes before trying again.',
        tip: 'Example format: https://portal.civichealth.org/appointments',
      },
    };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: `Unsupported link type (${parsed.protocol})`,
        message: 'SafeClick checks standard web links that start with https:// or http://.',
        tip: 'If you copied an email address or app link, inspect the sender carefully before responding.',
      },
    };
  }

  const host = parsed.hostname.toLowerCase();
  const hasDot = host.includes('.');
  const validIp = isIpv4(host) || isIpv6(host);

  if (!host || (!hasDot && !validIp) || host.startsWith('.') || host.endsWith('.')) {
    return {
      ok: false,
      error: {
        kind: 'invalid',
        title: 'Missing a valid domain ending',
        message: 'A web address needs a domain name like example.org or school.edu.',
        tip: 'Make sure the full address was copied, such as https://example.org/info',
      },
    };
  }

  const checks: RuleCheckResult[] = [];
  const { subdomain, rootDomain, tld } = splitHostname(host);
  const fullLower = trimmed.toLowerCase();
  const pathLower = decodeSafe(parsed.pathname).toLowerCase();
  const hostAndPathLower = `${host}${pathLower}`;

  // 1. Embedded @ symbol trick (userinfo inside URL)
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    checks.push({
      id: 'at-trick',
      title: 'Misleading "@" symbol in web address',
      severity: 'danger',
      points: 45,
      summary: 'Browsers ignore everything before "@", so the real destination is after it.',
      detail: `Even if another site name appears earlier, this link actually points to "${host}".`,
    });
  }

  // 2. IP address instead of domain name
  if (validIp) {
    checks.push({
      id: 'ip-host',
      title: 'Uses raw numbers (IP address) instead of a domain name',
      severity: 'danger',
      points: 40,
      summary: 'Trusted schools, banks, and shops almost always use a recognizable domain name.',
      detail: `This address connects directly to "${host}", which hides who owns the website.`,
    });
  }

  // 3. Punycode / look-alike international characters
  if (host.includes('xn--') || /[^\x00-\x7F]/.test(trimmed.split('/')[2] || host)) {
    checks.push({
      id: 'punycode',
      title: 'Look-alike or hidden encoded characters',
      severity: 'danger',
      points: 45,
      summary: 'This domain contains special characters that can imitate familiar letters.',
      detail: 'Scammers sometimes swap normal letters with look-alike symbols (encoded as "xn--") to impersonate trusted websites.',
    });
  }

  // 4. Homoglyph substitution detection
  const homoglyphHint = detectHomoglyphPattern(host);
  if (homoglyphHint) {
    checks.push({
      id: 'homoglyph',
      title: 'Possible look-alike spelling detected',
      severity: 'danger',
      points: 40,
      summary: `The website name may swap letters and numbers (${homoglyphHint}).`,
      detail: 'Carefully compare every letter in the root domain against the real website address you know.',
    });
  }

  // 5. Known URL shortener
  if (SHORTENER_DOMAINS.has(host) || SHORTENER_DOMAINS.has(rootDomain)) {
    checks.push({
      id: 'shortener',
      title: 'Shortened link hides the real destination',
      severity: 'warning',
      points: 25,
      summary: `Uses "${rootDomain}", so you cannot see where the link leads before clicking.`,
      detail: 'Short links are common in forwarded messages and group chats, making it easy to disguise misleading pages.',
    });
  }

  // 6. Unencrypted HTTP (no HTTPS)
  if (parsed.protocol === 'http:') {
    checks.push({
      id: 'http',
      title: 'No HTTPS encryption (uses http://)',
      severity: 'warning',
      points: 20,
      summary: 'Information sent over http:// is not encrypted like https://.',
      detail: 'Never enter passwords, bank details, or personal forms on an unencrypted website.',
    });
  } else {
    checks.push({
      id: 'https',
      title: 'Uses HTTPS encryption (https://)',
      severity: 'pass',
      points: 0,
      summary: 'The link starts with https://, which encrypts data in transit.',
      detail: 'Remember: https:// alone does NOT prove a site is trustworthy — deceptive sites can use HTTPS too.',
    });
  }

  // 7. Risky top-level domain
  if (tld && RISKY_TLDS.has(tld)) {
    checks.push({
      id: 'risky-tld',
      title: `Less familiar domain ending (.${tld})`,
      severity: 'warning',
      points: 20,
      summary: `Websites ending in ".${tld}" are frequently used for short-lived scam or promo pages.`,
      detail: 'Take extra care if the link arrived unexpectedly or through a forwarded message.',
    });
  }

  // 8. Excessive subdomains
  const subdomainParts = subdomain ? subdomain.split('.').filter(Boolean) : [];
  if (subdomainParts.length >= 3) {
    checks.push({
      id: 'excessive-subdomains',
      title: 'Many layers before the real website name',
      severity: 'danger',
      points: 30,
      summary: `There are ${subdomainParts.length} extra prefixes before "${rootDomain}".`,
      detail: 'Long chains of dots can push the real website name out of view on phone screens so a fake site looks official.',
    });
  } else if (subdomainParts.length === 2) {
    checks.push({
      id: 'multi-subdomains',
      title: 'Multiple prefixes before the root domain',
      severity: 'warning',
      points: 10,
      summary: `Always read the real owner at the end: "${rootDomain}".`,
      detail: 'Everything before the root domain can be freely created by the owner of that site.',
    });
  }

  // 9. Misleading brand keyword in subdomain or hyphenated root
  const brandInSubdomain = COMMON_IMPERSONATED_BRANDS.find(
    (brand) => subdomain.includes(brand) && !rootDomain.startsWith(`${brand}.`)
  );
  const hyphenCountInHost = (host.match(/-/g) || []).length;
  if (brandInSubdomain) {
    checks.push({
      id: 'brand-subdomain',
      title: `Familiar name "${brandInSubdomain}" placed outside the real domain`,
      severity: 'danger',
      points: 30,
      summary: `The word "${brandInSubdomain}" appears in the prefix, not as the main owner "${rootDomain}".`,
      detail: 'Look-alike sites often put trusted words early in the link to trick hurried readers.',
    });
  } else if (hyphenCountInHost >= 3) {
    checks.push({
      id: 'many-hyphens',
      title: 'Unusually heavy use of hyphens in domain',
      severity: 'warning',
      points: 15,
      summary: `The website address contains ${hyphenCountInHost} hyphens ("-").`,
      detail: 'Official organizations usually have short, clean domain names rather than hyphenated phrases.',
    });
  }

  // 10. Urgent or lure keywords
  const matchedKeywords = URGENT_OR_LURE_KEYWORDS.filter((kw) => hostAndPathLower.includes(kw));
  if (matchedKeywords.length > 0) {
    const shownKeywords = matchedKeywords.slice(0, 3).map((k) => `"${k}"`).join(', ');
    checks.push({
      id: 'urgent-words',
      title: 'Urgent or reward-style wording in the link',
      severity: matchedKeywords.length >= 2 ? 'danger' : 'warning',
      points: matchedKeywords.length >= 2 ? 25 : 15,
      summary: `Contains words often used to pressure quick clicks: ${shownKeywords}.`,
      detail: 'Scam messages frequently create excitement or fear so people click before pausing to verify.',
    });
  }

  // 11. Risky attachment extension
  const matchedExtension = RISKY_EXTENSIONS.find((ext) => pathLower.endsWith(ext) || pathLower.includes(`${ext}?`));
  if (matchedExtension) {
    checks.push({
      id: 'attachment',
      title: `Links directly to a downloadable file (${matchedExtension})`,
      severity: ['.apk', '.exe', '.scr', '.bat', '.cmd', '.msi', '.vbs', '.js', '.docm', '.xlsm'].includes(matchedExtension)
        ? 'danger'
        : 'warning',
      points: ['.apk', '.exe', '.scr', '.bat', '.cmd', '.msi', '.vbs', '.js', '.docm', '.xlsm'].includes(matchedExtension)
        ? 35
        : 18,
      summary: `This address appears to download a "${matchedExtension}" file.`,
      detail: 'Unexpected downloads, especially mobile app files (.apk) or macro documents, can install harmful software.',
    });
  }

  // 12. Non-standard port
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    checks.push({
      id: 'port',
      title: `Uses unusual port number (:${parsed.port})`,
      severity: 'warning',
      points: 18,
      summary: 'Ordinary public websites rarely include a custom port number in the address.',
      detail: 'Custom ports sometimes point to temporary or unverified servers.',
    });
  }

  // 13. Obfuscation / excessive percent-encoding / unusually long URL
  const encodedMatches = fullLower.match(/%[0-9a-f]{2}/g) || [];
  if (encodedMatches.length >= 4) {
    checks.push({
      id: 'encoding',
      title: 'Heavy special-character encoding',
      severity: 'warning',
      points: 12,
      summary: `Contains ${encodedMatches.length} encoded sequences (such as %20 or %2F) that make the link harder to read.`,
      detail: 'Hidden encoding is sometimes used to disguise where a link redirects.',
    });
  }

  if (trimmed.length >= 120) {
    checks.push({
      id: 'long-url',
      title: 'Unusually long web address',
      severity: 'warning',
      points: 8,
      summary: `At ${trimmed.length} characters, this link is harder to inspect on a phone.`,
      detail: 'Long links can hide the true destination or track sensitive details in extra parameters.',
    });
  }

  // Sanitize URL before building history-safe result
  const { sanitizedUrl, queryDisplay, redactedParams } = sanitizeUrlForHistory(parsed);

  if (redactedParams.length > 0) {
    checks.push({
      id: 'sensitive-params',
      title: 'Sensitive parameters detected and removed from history',
      severity: 'pass',
      points: 0,
      summary: `SafeClick hid ${redactedParams.length} sensitive parameter${redactedParams.length > 1 ? 's' : ''} (${redactedParams.slice(0, 3).join(', ')}).`,
      detail: 'Never share links that contain tokens, passwords, OTP codes, or email details inside the web address.',
    });
  }

  const totalScore = Math.min(
    100,
    checks.reduce((sum, item) => sum + item.points, 0)
  );

  let riskLevel: RiskLevel = 'low';
  let headline = 'No warning signs found — still verify the sender';
  let summary =
    'No warning signs were found in this basic offline rule check. Always verify the sender and open official sites directly if a request is unexpected.';

  if (totalScore >= 50) {
    riskLevel = 'high';
    headline = 'High Risk — Pause and avoid clicking';
    summary =
      'Multiple strong warning signs were detected, such as deceptive domain tricks, unencrypted links, or risky download patterns.';
  } else if (totalScore >= 20) {
    riskLevel = 'suspicious';
    headline = 'Suspicious — Check before you open';
    summary =
      'This link has warning signs worth inspecting closely, like a hidden destination, unfamiliar ending, or urgent wording.';
  } else if (checks.filter((c) => c.severity !== 'pass').length === 0) {
    checks.push({
      id: 'clean-structure',
      title: 'Clear, readable domain structure',
      severity: 'pass',
      points: 0,
      summary: `No warning signs found in "${rootDomain}" during basic structure checks.`,
      detail: 'Even clean-looking links can belong to unfamiliar websites, so verify the sender when unexpected.',
    });
  }

  // Sort checks so dangers appear first, then warnings, then positive checks
  const severityOrder = { danger: 0, warning: 1, pass: 2 };
  const sortedChecks = [...checks].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const warningReasons = sortedChecks
    .filter((c) => c.severity !== 'pass')
    .map((c) => `${c.title}: ${c.summary}`);

  const reasons =
    warningReasons.length > 0
      ? warningReasons
      : ['No warning signs found by basic offline rule checks.'];

  const anatomy: UrlAnatomy = {
    protocol: `${parsed.protocol}//`,
    subdomain,
    rootDomain,
    port: parsed.port ? `:${parsed.port}` : '',
    path: parsed.pathname === '/' ? '' : parsed.pathname,
    queryDisplay,
    redactedParamCount: parsed.searchParams.size,
    hasHash: Boolean(parsed.hash),
  };

  return {
    ok: true,
    result: {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      inputUrl: trimmed,
      sanitizedUrl,
      hostname: host,
      riskLevel,
      riskLabel: getRiskLabel(riskLevel),
      score: totalScore,
      headline,
      summary,
      reasons,
      checks: sortedChecks,
      recommendations: buildRecommendations(riskLevel, sortedChecks),
      anatomy,
      redactedParams,
      checkedAt: new Date().toISOString(),
      isProtocolAssumed,
    },
  };
}

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
