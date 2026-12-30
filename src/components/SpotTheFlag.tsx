import { CheckCircle2, Eye, RotateCcw, SearchCheck } from 'lucide-react';
import { useState } from 'react';

interface Clue {
  id: string;
  label: string;
  title: string;
  reason: string;
}

const CLUES: Clue[] = [
  {
    id: 'sender',
    label: 'support-alert@campus-verify.click',
    title: 'Suspicious sender domain',
    reason: 'Real schools and banks email from their official domain (like .edu), not an unrelated ".click" address.',
  },
  {
    id: 'urgency',
    label: 'suspended in 45 minutes',
    title: 'High-pressure urgency',
    reason: 'Panic deadlines rush you into tapping before checking whether the message is genuine.',
  },
  {
    id: 'link',
    label: 'http://northbridge-portal.login-check.xyz',
    title: 'Unencrypted look-alike link',
    reason: 'Uses http:// instead of https:// and puts "northbridge-portal" before the real unfamiliar ".xyz" domain.',
  },
  {
    id: 'ask',
    label: 'share your one-time code (OTP)',
    title: 'Asking for your OTP code',
    reason: 'No legitimate university, bank, or support team will ever ask you to send a secret OTP code.',
  },
];

export function SpotTheFlag() {
  const [foundIds, setFoundIds] = useState<string[]>([]);

  const toggleClue = (id: string) => {
    setFoundIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const revealAll = () => {
    setFoundIds(CLUES.map((c) => c.id));
  };

  const reset = () => {
    setFoundIds([]);
  };

  const allFound = foundIds.length === CLUES.length;

  const renderClueButton = (id: string) => {
    const clue = CLUES.find((c) => c.id === id)!;
    const isFound = foundIds.includes(id);

    return (
      <button
        type="button"
        onClick={() => toggleClue(id)}
        className={`inline rounded px-1.5 py-0.5 text-left transition-all duration-150 ${
          isFound
            ? 'bg-rose-500/25 font-semibold text-rose-100 ring-1 ring-rose-400/70'
            : 'bg-cyan-500/10 text-slate-100 underline decoration-cyan-400/60 decoration-dashed underline-offset-4 hover:bg-cyan-500/25'
        }`}
      >
        {clue.label}
      </button>
    );
  };

  return (
    <section className="glass-panel mt-12 rounded-3xl border border-cyan-500/25 p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <SearchCheck className="h-4 w-4" aria-hidden="true" />
            <span>Interactive challenge</span>
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            Spot the 4 hidden red flags
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Tap the suspicious underlined parts inside this fictional email to reveal why each clue
            gives the scam away.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
            {foundIds.length} / {CLUES.length} found
          </span>
          {!allFound ? (
            <button
              type="button"
              onClick={revealAll}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/30 bg-[#071324] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/60"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reveal all</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/30 bg-[#071324] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Interactive Mock Email */}
        <div className="rounded-2xl border border-[#1E3450] bg-[#040B16]/90 p-5 lg:col-span-7 sm:p-6">
          <div className="space-y-2 border-b border-[#1E3450] pb-4 text-xs text-slate-400 sm:text-sm">
            <p>
              <span className="text-slate-500">From:</span> {renderClueButton('sender')}
            </p>
            <p>
              <span className="text-slate-500">Subject:</span>{' '}
              <span className="text-slate-200">Action Required — Student Account Notice</span>
            </p>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200 sm:text-base">
            <p>Dear Student,</p>
            <p>
              Our records show an incomplete login check. Your library and email access will be{' '}
              {renderClueButton('urgency')} unless you confirm your details right away.
            </p>
            <p>
              Open the verification page here:{' '}
              <span className="font-mono text-xs sm:text-sm">{renderClueButton('link')}</span>
            </p>
            <p>
              After signing in, reply to this message and {renderClueButton('ask')} to keep your
              account active.
            </p>
          </div>
        </div>

        {/* Discovered Clues Checklist */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {CLUES.map((clue, i) => {
            const isFound = foundIds.includes(clue.id);
            return (
              <div
                key={clue.id}
                className={`rounded-xl border p-4 transition-all duration-200 ${
                  isFound
                    ? 'border-emerald-400/40 bg-emerald-950/25'
                    : 'border-[#1E3450] bg-[#071324]/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  {isFound ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <span className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                      0{i + 1}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className={`text-sm font-semibold ${isFound ? 'text-emerald-200' : 'text-slate-400'}`}>
                      {isFound ? clue.title : 'Hidden clue — tap the email to uncover'}
                    </h3>
                    {isFound && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        {clue.reason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {allFound && (
            <p className="mt-1 text-xs font-semibold text-emerald-300">
              Nice eye! You uncovered every red flag in this fictional phishing email.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
