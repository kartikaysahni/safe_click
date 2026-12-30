export type NavRoute = 'home' | 'checker' | 'learn' | 'quiz' | 'history';

export type RiskLevel = 'low' | 'suspicious' | 'high';

export type CheckSeverity = 'pass' | 'warning' | 'danger';

export interface RuleCheckResult {
  id: string;
  title: string;
  severity: CheckSeverity;
  points: number;
  summary: string;
  detail: string;
}

export interface UrlAnatomy {
  protocol: string;
  subdomain: string;
  rootDomain: string;
  port: string;
  path: string;
  queryDisplay: string;
  redactedParamCount: number;
  hasHash: boolean;
}

export type SafeBrowsingStatus =
  | 'flagged'
  | 'clear'
  | 'not_configured'
  | 'unavailable'
  | 'skipped';

export interface SafeBrowsingInfo {
  status: SafeBrowsingStatus;
  threatTypes: string[];
  threatLabels: string[];
  note: string;
}

export interface UrlAnalysisResult {
  id: string;
  inputUrl: string;
  sanitizedUrl: string;
  hostname: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  score: number;
  headline: string;
  summary: string;
  reasons: string[];
  checks: RuleCheckResult[];
  recommendations: string[];
  anatomy: UrlAnatomy;
  redactedParams: string[];
  checkedAt: string;
  isProtocolAssumed: boolean;
  safeBrowsing?: SafeBrowsingInfo;
}

export interface HistoryEntry {
  id: string;
  sanitizedUrl: string;
  hostname: string;
  riskLevel: RiskLevel;
  score: number;
  flagCount: number;
  summary: string;
  checkedAt: string;
  isDemo?: boolean;
}

export interface ValidationFailure {
  kind: 'empty' | 'invalid' | 'network' | 'server';
  title: string;
  message: string;
  tip: string;
}

export interface SampleLink {
  id: string;
  label: string;
  url: string;
  expectedRisk: RiskLevel;
  context: string;
}

export interface LearnTopic {
  id: string;
  category: 'phishing' | 'offers' | 'attachments' | 'qr';
  categoryLabel: string;
  title: string;
  subtitle: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  whatItIs: string;
  redFlags: string[];
  fictionalExample: {
    sender: string;
    message: string;
    sampleUrl: string;
  };
  whatToDo: string[];
  relatedSampleUrl: string;
}

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface QuizScenario {
  id: string;
  number: number;
  title: string;
  channel: string;
  sender: string;
  messagePreview: string;
  sampleLink?: string;
  habitStep: 'Pause' | 'Check' | 'Think' | 'Click Safely';
  question: string;
  options: QuizOption[];
  explanation: string;
  takeaway: string;
}
