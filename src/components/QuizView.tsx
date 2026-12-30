import { ArrowRight, CheckCircle2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import { QUIZ_SCENARIOS } from '../data/content';
import { loadBestQuizScore, saveBestQuizScore } from '../utils/storage';

interface QuizViewProps {
  onGoToChecker: () => void;
}

export function QuizView({ onGoToChecker }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(() => loadBestQuizScore());

  const total = QUIZ_SCENARIOS.length;
  const scenario = QUIZ_SCENARIOS[currentIndex];
  const chosenOptionId = selectedAnswers[scenario.id];
  const isAnswered = Boolean(chosenOptionId);
  const chosenOption = scenario.options.find((o) => o.id === chosenOptionId);
  const isCorrect = Boolean(chosenOption?.isCorrect);

  const score = QUIZ_SCENARIOS.reduce((sum, item) => {
    const picked = selectedAnswers[item.id];
    const match = item.options.find((o) => o.id === picked);
    return sum + (match?.isCorrect ? 1 : 0);
  }, 0);

  const handleSelectOption = (optionId: string) => {
    if (isAnswered) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [scenario.id]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const savedBest = saveBestQuizScore(score);
      setBestScore(savedBest);
      setFinished(true);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  if (finished) {
    const message =
      score === total
        ? 'Excellent judgment! You spotted every warning sign and practiced smart verification.'
        : score >= 3
          ? 'Strong instincts! Review the scenarios you missed below to sharpen your habit even further.'
          : 'Great practice! Take a quick peek at the explanations below and try again whenever you like.';

    return (
      <div className="mx-auto max-w-4xl px-4 py-10 animate-fade-in sm:px-6 lg:px-8 lg:py-12">
        <section className="glass-panel rounded-2xl border border-cyan-400/35 p-6 shadow-[0_28px_70px_-30px_rgba(34,211,238,0.45)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-cyan-300">Quiz complete</p>
              <h1 className="mt-1 font-display text-3xl font-bold text-slate-50 sm:text-5xl">
                You scored{' '}
                <span className="text-cyan-gradient font-mono tabular-nums">
                  {score} / {total}
                </span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {message}
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <div className="relative inline-flex h-16 w-16 items-center justify-center">
                {score >= 4 && (
                  <div
                    aria-hidden="true"
                    className="animate-ring-burst absolute inset-0 rounded-2xl border-2 border-teal-400/70"
                  />
                )}
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/50 bg-teal-950/60">
                  <ShieldCheck className="h-8 w-8 text-teal-300" aria-hidden="true" />
                </div>
              </div>
              {bestScore !== null && (
                <p className="mt-2 text-xs text-slate-400 tabular-nums">
                  Best local score: {bestScore} / {total}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-cyan-500/15 pt-5">
            <button
              type="button"
              onClick={handleRetake}
              className="btn-luminous inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#04101A]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={onGoToChecker}
              className="inline-flex items-center gap-2 rounded-xl border border-[#244061] bg-[#07111F] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-[#12233A]"
            >
              <span>Practice in Link Checker</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Scenario Review */}
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold text-slate-50">
            Scenario review
          </h2>
          <div className="mt-4 divide-y divide-[#1E3450] rounded-2xl border border-[#1E3450] bg-[#0D1B2E]">
            {QUIZ_SCENARIOS.map((item) => {
              const picked = selectedAnswers[item.id];
              const right = item.options.find((o) => o.isCorrect);
              const passed = picked === right?.id;
              return (
                <div key={item.id} className="p-5">
                  <div className="flex items-start gap-3">
                    {passed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400 tabular-nums">
                        Scenario {item.number} · {item.habitStep} ·{' '}
                        <span className={passed ? 'text-emerald-300' : 'text-rose-300'}>
                          {passed ? 'Safe choice' : 'Needs another look'}
                        </span>
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {item.takeaway}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 animate-fade-in sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-5xl">
            <span className="text-cyan-gradient">Practice Quiz</span>
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Five realistic, fictional everyday scenarios. Pick the safest response and get instant
            feedback.
          </p>
        </div>

        <p className="shrink-0 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
          Scenario {currentIndex + 1} of {total}
        </p>
      </div>

      {/* Glowing Progress Bar */}
      <div
        className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[#0F1F33]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={currentIndex + (isAnswered ? 1 : 0)}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.65)] transition-all duration-300"
          style={{ width: `${((currentIndex + (isAnswered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      {/* Active Scenario Card */}
      <section className="glass-panel mt-8 rounded-2xl border border-cyan-500/25 p-6 shadow-[0_24px_60px_-30px_rgba(34,211,238,0.35)] sm:p-8">
        <p className="text-xs font-medium text-cyan-300">
          {scenario.channel}
          <span aria-hidden="true" className="mx-2 text-slate-600">
            ·
          </span>
          <span className="text-slate-400">From: {scenario.sender}</span>
          <span aria-hidden="true" className="mx-2 text-slate-600">
            ·
          </span>
          <span className="text-teal-300">Habit focus: {scenario.habitStep}</span>
        </p>

        <h2 className="mt-2 font-display text-2xl font-bold text-slate-50">
          {scenario.title}
        </h2>

        {/* Non-clickable message preview */}
        <div className="mt-5 rounded-xl border border-[#1E3450] bg-[#07111F] p-4 sm:p-5">
          <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
            “{scenario.messagePreview}”
          </p>
          {scenario.sampleLink && (
            <div className="mt-3 border-t border-[#1E3450] pt-3">
              <p className="text-xs text-slate-400">Link included (plain text, not clickable):</p>
              <p className="mt-1 break-all font-mono text-xs text-amber-200 sm:text-sm">
                {scenario.sampleLink}
              </p>
            </div>
          )}
        </div>

        {/* Question & Options */}
        <fieldset className="mt-6">
          <legend className="text-base font-semibold text-slate-100">
            {scenario.question}
          </legend>

          <div className="mt-4 space-y-3">
            {scenario.options.map((option) => {
              const selected = chosenOptionId === option.id;
              let stateClasses =
                'border-[#244061] bg-[#0A1626] text-slate-200 hover:border-cyan-400/60 hover:bg-[#102238]';

              if (isAnswered) {
                if (option.isCorrect) {
                  stateClasses = 'border-emerald-500/60 bg-emerald-950/50 text-emerald-100';
                } else if (selected && !option.isCorrect) {
                  stateClasses = 'border-rose-500/60 bg-rose-950/50 text-rose-100';
                } else {
                  stateClasses = 'border-[#1E3450] bg-[#081322] text-slate-400 opacity-75';
                }
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(option.id)}
                  className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors duration-150 ${stateClasses} ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="mt-0.5 shrink-0 font-mono text-xs uppercase text-slate-400">
                    {option.id}.
                  </span>
                  <span className="flex-1">{option.label}</span>
                  {isAnswered && option.isCorrect && (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  )}
                  {isAnswered && selected && !option.isCorrect && (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Immediate Feedback Panel */}
        {isAnswered && (
          <div
            role="status"
            className={`mt-6 rounded-xl border p-5 animate-fade-in ${
              isCorrect
                ? 'border-emerald-500/35 bg-emerald-950/40'
                : 'border-amber-500/35 bg-amber-950/35'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              )}
              <div className="flex-1">
                <p
                  className={`text-sm font-semibold ${
                    isCorrect ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {isCorrect ? 'Smart call!' : 'Not quite — here is what to notice'}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {scenario.explanation}
                </p>
                <p className="mt-2 text-xs font-medium text-cyan-300">
                  Takeaway: {scenario.takeaway}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-[#04101A] transition-colors hover:bg-cyan-300"
              >
                <span>{currentIndex + 1 < total ? 'Next Scenario' : 'See Final Score'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
