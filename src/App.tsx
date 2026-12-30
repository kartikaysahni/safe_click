import { useEffect, useRef, useState } from 'react';
import { CyberCanvas } from './components/CyberCanvas';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { LinkCheckerView } from './components/LinkCheckerView';
import { Navbar } from './components/Navbar';
import { QuizView } from './components/QuizView';
import { SafeClickLogo } from './components/SafeClickLogo';
import type { HistoryEntry, NavRoute, UrlAnalysisResult, ValidationFailure } from './types';
import { clearStoredHistory, loadHistory, saveHistory } from './utils/storage';

const MIN_SCAN_MS = 620;
const REQUEST_TIMEOUT_MS = 8000;

export default function App() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>('home');
  const [checkerInput, setCheckerInput] = useState('');
  const [analysis, setAnalysis] = useState<UrlAnalysisResult | null>(null);
  const [validationError, setValidationError] = useState<ValidationFailure | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanTargetUrl, setScanTargetUrl] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [focusSignal, setFocusSignal] = useState(0);
  const activeRequestRef = useRef<AbortController | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const navigate = (route: NavRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickCheck = () => {
    setActiveRoute('checker');
    setFocusSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runLinkCheck = async (rawUrl: string) => {
    // Cancel any previous in-flight check
    activeRequestRef.current?.abort();
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    setCheckerInput(rawUrl);
    setValidationError(null);

    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setIsScanning(false);
      setAnalysis(null);
      setValidationError({
        kind: 'empty',
        title: 'Paste a link to inspect',
        message: 'Enter or paste a web address above and SafeClick will review it without opening it.',
        tip: 'You can also pick one of the fictional demo examples below to see how the checker works.',
      });
      return;
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const startedAt = Date.now();

    setAnalysis(null);
    setScanTargetUrl(trimmed.split('?')[0] + (trimmed.includes('?') ? '?[redacted]' : ''));
    setIsScanning(true);

    try {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl }),
        signal: controller.signal,
      });

      const payload = await response.json().catch(() => null);
      if (activeRequestRef.current !== controller) return;

      const elapsed = Date.now() - startedAt;
      const waitMs = Math.max(0, MIN_SCAN_MS - elapsed);

      scanTimerRef.current = window.setTimeout(() => {
        if (activeRequestRef.current !== controller) return;
        setIsScanning(false);

        if (!response.ok) {
          const apiError = payload?.error;
          setAnalysis(null);
          setValidationError({
            kind: apiError?.kind || (response.status >= 500 ? 'server' : 'invalid'),
            title: apiError?.title || 'Could not check that link',
            message:
              apiError?.message ||
              'The backend checker could not process that request right now.',
            tip: apiError?.tip || 'Please check the link format or try again.',
          });
          return;
        }

        const result = payload as UrlAnalysisResult;
        setValidationError(null);
        setAnalysis(result);

        const flagCount = result.checks.filter((c) => c.severity !== 'pass').length;
        const newEntry: HistoryEntry = {
          id: result.id,
          sanitizedUrl: result.sanitizedUrl,
          hostname: result.hostname,
          riskLevel: result.riskLevel,
          score: result.score,
          flagCount,
          summary: result.summary,
          checkedAt: result.checkedAt,
        };

        setHistory((prev) => {
          const deduped = prev.filter((item) => item.sanitizedUrl !== newEntry.sanitizedUrl);
          const updated = [newEntry, ...deduped].slice(0, 30);
          saveHistory(updated);
          return updated;
        });
      }, waitMs);
    } catch (err) {
      if (activeRequestRef.current !== controller) return;
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setIsScanning(false);
      setAnalysis(null);
      setValidationError({
        kind: 'network',
        title: isTimeout ? 'Check timed out' : 'Could not reach the SafeClick server',
        message: isTimeout
          ? 'The backend checker took too long to respond.'
          : 'Make sure the SafeClick server is running and try your check again.',
        tip: 'Your link was not opened. Click Try Again to retry.',
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmitFromOutside = (url: string) => {
    navigate('checker');
    void runLinkCheck(url);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistory(updated);
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    clearStoredHistory();
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#040B16] text-[#F1F5F9]">
      <CyberCanvas />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeRoute={activeRoute}
          onNavigate={navigate}
          onQuickCheck={handleQuickCheck}
        />

        <main className="flex-1">
          {activeRoute === 'home' && (
            <HomeView onSubmitLink={handleSubmitFromOutside} onNavigate={navigate} />
          )}

          {activeRoute === 'checker' && (
            <LinkCheckerView
              inputValue={checkerInput}
              onInputChange={(val) => {
                setCheckerInput(val);
                if (!val.trim()) {
                  setValidationError(null);
                }
              }}
              onRunCheck={runLinkCheck}
              analysis={analysis}
              validationError={validationError}
              isScanning={isScanning}
              scanTargetUrl={scanTargetUrl}
              autoFocusSignal={focusSignal}
            />
          )}

          {activeRoute === 'learn' && (
            <LearnView onTrySampleUrl={handleSubmitFromOutside} />
          )}

          {activeRoute === 'quiz' && (
            <QuizView onGoToChecker={handleQuickCheck} />
          )}

          {activeRoute === 'history' && (
            <HistoryView
              entries={history}
              onRecheck={handleSubmitFromOutside}
              onDeleteOne={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
              onGoToChecker={handleQuickCheck}
            />
          )}
        </main>

        <footer className="border-t border-cyan-500/15 bg-[#040B16]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <SafeClickLogo size={22} />
              <span className="font-display text-sm font-semibold text-slate-200">SafeClick</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>Detect. Think. Stay Safe.</span>
            </div>

            <p className="max-w-lg leading-relaxed sm:text-right">
              Educational prototype using transparent server-side rule checks. Results are estimates
              only and cannot guarantee a link is trustworthy. Aligned with SDG 4 &amp; SDG 16.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
