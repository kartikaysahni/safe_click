import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ClipboardPaste,
  EyeOff,
  Info,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { SAMPLE_LINKS } from '../data/content';
import type { UrlAnalysisResult, ValidationFailure } from '../types';
import { handleSpotlightMove } from '../utils/spotlight';
import { buildSafetyAdviceText } from '../utils/urlAnalyzer';
import { getRiskMeta } from './RiskIndicator';

interface LinkCheckerViewProps {
  inputValue: string;
  onInputChange: (val: string) => void;
  onRunCheck: (url: string) => void;
  analysis: UrlAnalysisResult | null;
  validationError: ValidationFailure | null;
  isScanning: boolean;
  scanTargetUrl: string;
  autoFocusSignal: number;
}

type AnatomyPart = 'protocol' | 'subdomain' | 'rootDomain' | 'path' | null;

const SCAN_STEPS = [
  'Reading address format',
  'Checking encryption prefix',
  'Inspecting root domain & tricks',
  'Calculating risk estimate',
];

function RiskScoreGauge({ score, level }: { score: number; level: 'low' | 'suspicious' | 'high' }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(4, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    level === 'low' ? '#34D399' : level === 'suspicious' ? '#FBBF24' : '#F87171';
  const glowColor =
    level === 'low'
      ? 'drop-shadow(0 0 10px rgba(52,211,153,0.45))'
      : level === 'suspicious'
        ? 'drop-shadow(0 0 10px rgba(251,191,36,0.45))'
        : 'drop-shadow(0 0 10px rgba(248,113,113,0.5))';

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            filter: glowColor,
            transition: 'stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-2xl font-bold text-slate-50 tabular-nums leading-none">
          {score}
        </span>
        <span className="mt-1 text-[10px] font-medium text-slate-300 tabular-nums">
          of 100
        </span>
      </div>
    </div>
  );
}

export function LinkCheckerView({
  inputValue,
  onInputChange,
  onRunCheck,
  analysis,
  validationError,
  isScanning,
  scanTargetUrl,
  autoFocusSignal,
}: LinkCheckerViewProps) {
  const [showRuleScore, setShowRuleScore] = useState(false);
  const [copiedAdvice, setCopiedAdvice] = useState(false);
  const [pasteFeedback, setPasteFeedback] = useState('');
  const [activePart, setActivePart] = useState<AnatomyPart>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocusSignal > 0) {
      inputRef.current?.focus();
    }
  }, [autoFocusSignal]);

  useEffect(() => {
    setCopiedAdvice(false);
    setActivePart(null);
  }, [analysis?.id]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRunCheck(inputValue);
  };

  const handlePaste = async () => {
    setPasteFeedback('');
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        setPasteFeedback('Clipboard paste is unavailable here — press Ctrl+V or Cmd+V inside the box.');
        inputRef.current?.focus();
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text) {
        onInputChange(text.trim());
        inputRef.current?.focus();
      } else {
        setPasteFeedback('Your clipboard appears empty.');
      }
    } catch {
      setPasteFeedback('Allow clipboard permission or press Ctrl+V / Cmd+V in the box.');
      inputRef.current?.focus();
    }
  };

  const handleCopyAdvice = async () => {
    if (!analysis) return;
    const adviceText = buildSafetyAdviceText(analysis);
    try {
      await navigator.clipboard.writeText(adviceText);
      setCopiedAdvice(true);
      setTimeout(() => setCopiedAdvice(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = adviceText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedAdvice(true);
        setTimeout(() => setCopiedAdvice(false), 2600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const riskMeta = analysis ? getRiskMeta(analysis.riskLevel) : null;
  const RiskIcon = riskMeta?.Icon ?? ShieldCheck;
  const warningCount = analysis
    ? analysis.checks.filter((c) => c.severity !== 'pass').length
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 animate-fade-in sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          <span className="text-cyan-gradient">Link Checker</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          Paste any link below to dissect its real root domain and inspect warning signs — SafeClick
          never visits or opens submitted links.
        </p>
      </div>

      {/* Glassmorphic Input Workspace */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="glass-panel mt-8 rounded-2xl border border-cyan-500/30 p-5 shadow-[0_24px_60px_-30px_rgba(34,211,238,0.4)] sm:p-6"
      >
        <label htmlFor="checker-url-input" className="mb-2 block text-sm font-medium text-slate-200">
          Web address to inspect
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="checker-url-input"
              type="text"
              value={inputValue}
              onChange={(e) => {
                onInputChange(e.target.value);
                if (pasteFeedback) setPasteFeedback('');
              }}
              placeholder="Paste link safely (for example, https://library.northbridge.edu/study-rooms)"
              spellCheck={false}
              autoComplete="off"
              className="h-12 w-full rounded-xl border border-[#244061] bg-[#040B16]/90 pl-10 pr-10 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-cyan-300 focus:outline-none"
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => {
                  onInputChange('');
                  setPasteFeedback('');
                  inputRef.current?.focus();
                }}
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-[#12233A] hover:text-slate-100"
                aria-label="Clear link input"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePaste}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-500/25 bg-[#071324] px-4 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:bg-[#102238]"
              title="Paste link from clipboard"
            >
              <ClipboardPaste className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Paste</span>
            </button>

            <button
              type="submit"
              disabled={isScanning}
              className="btn-luminous inline-flex h-12 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold text-[#04101A] disabled:opacity-75 sm:flex-none"
            >
              <span>{isScanning ? 'Checking...' : 'Check Link'}</span>
            </button>
          </div>
        </div>

        {pasteFeedback && (
          <p className="mt-2.5 text-xs text-amber-300">{pasteFeedback}</p>
        )}

        {/* Fictional Quick Samples */}
        <div className="mt-5 border-t border-cyan-500/15 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-400">
            Try a fictional demo link
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_LINKS.map((sample) => {
              const riskText =
                sample.expectedRisk === 'low'
                  ? 'No signs'
                  : sample.expectedRisk === 'suspicious'
                    ? 'Suspicious'
                    : 'High';
              const riskColor =
                sample.expectedRisk === 'low'
                  ? 'text-emerald-300'
                  : sample.expectedRisk === 'suspicious'
                    ? 'text-amber-300'
                    : 'text-rose-300';

              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    onInputChange(sample.url);
                    onRunCheck(sample.url);
                  }}
                  title={sample.context}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1E3450] bg-[#040B16]/85 px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:-translate-y-px hover:border-cyan-400/55 hover:bg-[#0D1E35]"
                >
                  <span className="whitespace-nowrap">{sample.label}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className={`whitespace-nowrap ${riskColor}`}>{riskText}</span>
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* Animated Live Inspection Sweep */}
      {isScanning && (
        <section
          aria-live="polite"
          className="glass-panel mt-8 overflow-hidden rounded-2xl border border-cyan-400/45 p-6 shadow-[0_24px_65px_-28px_rgba(34,211,238,0.5)] sm:p-8 animate-fade-in"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-cyan-300">Checking link structure on the server</p>
              <p className="mt-1 break-all font-mono text-xs text-slate-300 sm:text-sm">
                {scanTargetUrl}
              </p>
            </div>
            <div className="relative h-10 w-10 shrink-0">
              <div className="animate-ring-burst absolute inset-0 rounded-full border-2 border-cyan-400" />
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/60 bg-cyan-950/60">
                <Search className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
            <div className="animate-scan-x h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-teal-400" />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SCAN_STEPS.map((label, i) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-cyan-500/20 bg-[#040B16]/70 px-3 py-2 text-xs text-slate-200"
              >
                <span className="font-mono text-cyan-400 tabular-nums">0{i + 1}</span>
                <span className="truncate">{label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Validation Error State */}
      {!isScanning && validationError && !analysis && (
        <section
          role="alert"
          className="mt-8 rounded-2xl border border-amber-500/40 bg-amber-950/35 p-6 backdrop-blur-md sm:p-7 animate-fade-in"
        >
          <div className="flex items-start gap-3.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-semibold text-amber-200">
                {validationError.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {validationError.message}
              </p>
              <p className="mt-3 font-mono text-xs text-slate-300">{validationError.tip}</p>
              {(validationError.kind === 'network' || validationError.kind === 'server') && (
                <button
                  type="button"
                  onClick={() => onRunCheck(inputValue)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-950/60 px-4 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-900/60"
                >
                  <span>Try Again</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Initial Empty State */}
      {!isScanning && !analysis && !validationError && (
        <section className="glass-panel mt-8 rounded-2xl border border-cyan-500/20 p-10 text-center">
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
            <div className="animate-ring-burst absolute inset-0 rounded-2xl border border-cyan-400/40" aria-hidden="true" />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-[#071324]">
              <ShieldCheck className="h-7 w-7 text-teal-300" aria-hidden="true" />
            </div>
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-slate-50">
            Ready to inspect
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
            Paste a link from an email, text message, or group chat above — or pick one of the
            fictional demo links to watch the live domain dissector in action.
          </p>
          <p className="mt-4 text-xs font-medium text-cyan-300">
            Pause → Check → Think → Click Safely
          </p>
        </section>
      )}

      {/* Analysis Result View */}
      {!isScanning && analysis && riskMeta && (
        <div className="mt-8 space-y-6 animate-fade-in">
          {/* Risk Verdict Hero Banner with Radial Gauge */}
          <section className={`rounded-2xl border p-6 backdrop-blur-xl sm:p-7 ${riskMeta.surfaceClass} shadow-2xl`}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <RiskIcon
                  className={`mt-1 h-9 w-9 shrink-0 ${riskMeta.iconClass}`}
                  aria-hidden="true"
                />
                <div>
                  <p className={`text-sm font-semibold ${riskMeta.textClass}`}>
                    {riskMeta.label}
                    <span aria-hidden="true" className="mx-2 opacity-60">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {warningCount === 0
                        ? '0 warning signs'
                        : `${warningCount} warning sign${warningCount > 1 ? 's' : ''}`}
                    </span>
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
                    {analysis.headline}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                    {analysis.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-start sm:flex-col sm:gap-1 sm:self-center">
                <RiskScoreGauge score={analysis.score} level={analysis.riskLevel} />
                <p className="text-xs font-medium text-slate-300 sm:text-center">
                  Estimated risk score
                </p>
              </div>
            </div>

            {/* Checked URL displayed safely as plain non-clickable text */}
            <div className="mt-6 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>Checked address (plain text only — never opened)</span>
                {analysis.isProtocolAssumed && (
                  <span className="text-amber-200">No prefix entered; analyzed as https://</span>
                )}
              </div>
              <p className="mt-1.5 break-all rounded-xl border border-white/10 bg-[#040B16]/75 px-4 py-3 font-mono text-sm text-slate-100">
                {analysis.inputUrl}
              </p>
            </div>

            {/* Honest Estimate Disclaimer + Safe Browsing Lookup Note */}
            <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-200/90">
              {analysis.safeBrowsing && (
                <div className="flex items-start gap-2">
                  {analysis.safeBrowsing.status === 'flagged' ? (
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
                  ) : analysis.safeBrowsing.status === 'clear' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                  )}
                  <p className={analysis.safeBrowsing.status === 'flagged' ? 'font-medium text-rose-200' : ''}>
                    {analysis.safeBrowsing.note}
                  </p>
                </div>
              )}
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                <p>
                  Results combine rule-based warning-sign checks with Google Safe Browsing when
                  available and cannot guarantee that a website is trustworthy. Always verify
                  unexpected requests directly.
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Address Dissector */}
          <section
            onMouseMove={handleSpotlightMove}
            className="spotlight-card rounded-2xl p-6"
          >
            <h3 className="font-display text-xl font-bold text-slate-50">
              Interactive address dissector
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Hover or tap any part below to highlight where it sits — the{' '}
              <strong className="text-cyan-300">real root domain</strong> shows who actually owns
              the website.
            </p>

            {/* Live color-coded assembled URL strip */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#1E3450] bg-[#040B16] px-4 py-3.5 font-mono text-sm leading-relaxed">
              <span
                className={`rounded px-0.5 transition-colors ${
                  activePart === 'protocol'
                    ? 'bg-sky-400/30 text-sky-100'
                    : 'text-slate-400'
                }`}
              >
                {analysis.anatomy.protocol}
              </span>
              {analysis.anatomy.subdomain && (
                <span
                  className={`rounded px-0.5 transition-colors ${
                    activePart === 'subdomain'
                      ? 'bg-amber-400/30 text-amber-100'
                      : 'text-slate-300'
                  }`}
                >
                  {analysis.anatomy.subdomain}.
                </span>
              )}
              <span
                className={`rounded px-1 py-0.5 font-semibold transition-colors ${
                  activePart === 'rootDomain' || activePart === null
                    ? 'bg-cyan-400/25 text-cyan-200 ring-1 ring-cyan-400/50'
                    : 'text-cyan-300'
                }`}
              >
                {analysis.anatomy.rootDomain}
                {analysis.anatomy.port}
              </span>
              {(analysis.anatomy.path || analysis.anatomy.queryDisplay) && (
                <span
                  className={`rounded px-0.5 transition-colors ${
                    activePart === 'path'
                      ? 'bg-teal-400/30 text-teal-100'
                      : 'text-slate-400'
                  }`}
                >
                  {analysis.anatomy.path}
                  {analysis.anatomy.queryDisplay}
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  {
                    id: 'protocol' as const,
                    label: 'Connection',
                    value: analysis.anatomy.protocol,
                    hint:
                      analysis.anatomy.protocol === 'https://'
                        ? 'Encrypted (still verify owner)'
                        : 'Not encrypted',
                  },
                  {
                    id: 'subdomain' as const,
                    label: 'Prefix / Subdomain',
                    value: analysis.anatomy.subdomain || 'None',
                    hint: 'Can be customized freely',
                  },
                  {
                    id: 'rootDomain' as const,
                    label: 'Real root domain',
                    value: `${analysis.anatomy.rootDomain}${analysis.anatomy.port}`,
                    hint: 'Check this name carefully',
                  },
                  {
                    id: 'path' as const,
                    label: 'Page path & details',
                    value: `${analysis.anatomy.path || '/'}${analysis.anatomy.queryDisplay ? ` ${analysis.anatomy.queryDisplay}` : ''}`,
                    hint:
                      analysis.anatomy.redactedParamCount > 0
                        ? `${analysis.anatomy.redactedParamCount} value(s) hidden in history`
                        : 'No extra query details',
                  },
                ]
              ).map((part) => {
                const isRoot = part.id === 'rootDomain';
                const isActive = activePart === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onMouseEnter={() => setActivePart(part.id)}
                    onMouseLeave={() => setActivePart(null)}
                    onFocus={() => setActivePart(part.id)}
                    onBlur={() => setActivePart(null)}
                    onClick={() => setActivePart(isActive ? null : part.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      isRoot
                        ? 'border-cyan-400/55 bg-cyan-950/35'
                        : isActive
                          ? 'border-cyan-400/45 bg-[#0D2138]'
                          : 'border-[#1E3450] bg-[#071324]/80 hover:border-cyan-500/35'
                    }`}
                  >
                    <p className={`text-xs font-medium ${isRoot ? 'text-cyan-300' : 'text-slate-400'}`}>
                      {part.label}
                    </p>
                    <p
                      className={`mt-1 break-all font-mono text-sm font-medium ${
                        isRoot ? 'text-cyan-100' : 'text-slate-100'
                      }`}
                    >
                      {part.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{part.hint}</p>
                  </button>
                );
              })}
            </div>

            {analysis.redactedParams.length > 0 && (
              <div className="mt-4 flex items-start gap-2 border-t border-[#1E3450] pt-3 text-xs text-teal-300">
                <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <p>
                  Privacy safeguard: sensitive parameters ({analysis.redactedParams.join(', ')}) were
                  stripped before saving this check to your local History.
                </p>
              </div>
            )}
          </section>

          {/* Findings & Safety Recommendations Split */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Transparent Rule Findings */}
            <section
              onMouseMove={handleSpotlightMove}
              className="spotlight-card rounded-2xl p-6 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-slate-50">
                  What SafeClick noticed
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRuleScore((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/25 bg-[#040B16]/70 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-slate-100"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showRuleScore ? 'Hide rule points' : 'Show rule points'}</span>
                </button>
              </div>

              <div className="mt-4 divide-y divide-[#1E3450]">
                {analysis.checks.map((check) => {
                  const icon =
                    check.severity === 'danger' ? (
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                    ) : check.severity === 'warning' ? (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    );

                  const severityLabel =
                    check.severity === 'danger'
                      ? 'Strong warning'
                      : check.severity === 'warning'
                        ? 'Caution'
                        : 'Good sign';

                  const severityClass =
                    check.severity === 'danger'
                      ? 'text-rose-300'
                      : check.severity === 'warning'
                        ? 'text-amber-300'
                        : 'text-emerald-300';

                  return (
                    <div key={check.id} className="py-4 first:pt-2 last:pb-1">
                      <div className="flex items-start gap-3">
                        {icon}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-sm font-semibold text-slate-100">
                              {check.title}
                            </h4>
                            <span className={`text-xs font-medium tabular-nums ${severityClass}`}>
                              {severityLabel}
                              {showRuleScore ? ` · +${check.points} pts` : ''}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-slate-300">
                            {check.summary}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {check.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Safety Recommendations */}
            <section
              onMouseMove={handleSpotlightMove}
              className="spotlight-card flex flex-col rounded-2xl p-6 lg:col-span-5"
            >
              <h3 className="font-display text-lg font-semibold text-slate-50">
                What to do next
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Follow these calm, practical steps before deciding.
              </p>

              <ol className="mt-5 flex-1 space-y-3.5">
                {analysis.recommendations.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 border-t border-[#1E3450] pt-4">
                <button
                  type="button"
                  onClick={handleCopyAdvice}
                  className="btn-luminous inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#04101A]"
                >
                  {copiedAdvice ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Copied Safety Advice</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Safety Advice</span>
                    </>
                  )}
                </button>
                <p className="mt-2 text-center text-xs text-slate-400">
                  Great for sharing safely with friends, classmates, or family chats.
                </p>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
