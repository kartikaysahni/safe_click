import {
  ArrowUpRight,
  EyeOff,
  History as HistoryIcon,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HistoryEntry, RiskLevel } from '../types';
import { RiskIndicator } from './RiskIndicator';

interface HistoryViewProps {
  entries: HistoryEntry[];
  onRecheck: (url: string) => void;
  onDeleteOne: (id: string) => void;
  onClearAll: () => void;
  onGoToChecker: () => void;
}

type RiskFilter = 'all' | RiskLevel;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function HistoryView({
  entries,
  onRecheck,
  onDeleteOne,
  onClearAll,
  onGoToChecker,
}: HistoryViewProps) {
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (riskFilter !== 'all' && item.riskLevel !== riskFilter) return false;
      if (q && !item.sanitizedUrl.toLowerCase().includes(q) && !item.hostname.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [entries, riskFilter, query]);

  const filterButtons: Array<{ id: RiskFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'low', label: 'No warning signs found' },
    { id: 'suspicious', label: 'Suspicious' },
    { id: 'high', label: 'High Risk' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 animate-fade-in sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-5xl">
            <span className="text-cyan-gradient">Check History</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-slate-300">
            Recent checks saved privately in this browser so you can revisit them anytime.
          </p>
        </div>

        {entries.length > 0 && !confirmClear && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-xl border border-cyan-500/25 bg-[#0A1628]/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-rose-500/50 hover:text-rose-200 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}

        {confirmClear && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs text-slate-300">Clear all entries?</span>
            <button
              type="button"
              onClick={() => {
                onClearAll();
                setConfirmClear(false);
              }}
              className="whitespace-nowrap rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-400"
            >
              Confirm Clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="whitespace-nowrap rounded-lg border border-[#244061] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-[#12233A]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Live Proportional Risk Distribution Bar */}
      {entries.length > 0 && (() => {
        const lowCount = entries.filter((e) => e.riskLevel === 'low').length;
        const suspCount = entries.filter((e) => e.riskLevel === 'suspicious').length;
        const highCount = entries.filter((e) => e.riskLevel === 'high').length;
        const totalCount = entries.length;
        return (
          <div className="glass-panel mt-7 rounded-2xl border border-cyan-500/20 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <p className="font-medium text-slate-200">
                Local check summary ·{' '}
                <span className="font-mono text-cyan-300 tabular-nums">
                  {totalCount} saved
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                <span className="text-emerald-300">{lowCount} No warning signs found</span>
                <span className="text-amber-300">{suspCount} Suspicious</span>
                <span className="text-rose-300">{highCount} High Risk</span>
              </div>
            </div>
            <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900/90" aria-hidden="true">
              {lowCount > 0 && (
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${(lowCount / totalCount) * 100}%` }}
                />
              )}
              {suspCount > 0 && (
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${(suspCount / totalCount) * 100}%` }}
                />
              )}
              {highCount > 0 && (
                <div
                  className="h-full bg-rose-400 transition-all duration-300"
                  style={{ width: `${(highCount / totalCount) * 100}%` }}
                />
              )}
            </div>
          </div>
        );
      })()}

      {/* Privacy Notice */}
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#1E3450] bg-[#071324]/70 px-4 py-3 text-xs leading-relaxed text-slate-300">
        <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
        <p>
          Stored locally only — nothing is uploaded. Sensitive query parameters (such as tokens,
          passwords, OTP codes, or emails) and query values are automatically removed before saving.
        </p>
      </div>

      {/* Empty State */}
      {entries.length === 0 ? (
        <section className="glass-panel mt-8 rounded-2xl border border-cyan-500/20 p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#244061] bg-[#07111F]">
            <HistoryIcon className="h-6 w-6 text-slate-400" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-slate-100">
            No saved checks yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
            Links you inspect in SafeClick will appear here with sensitive parameters stripped out.
          </p>
          <button
            type="button"
            onClick={onGoToChecker}
            className="btn-luminous mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#04101A]"
          >
            <span>Check Your First Link</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      ) : (
        <>
          {/* Filters & Search Toolbar */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter history by risk level"
              className="flex flex-wrap gap-1 rounded-xl border border-[#1E3450] bg-[#0A1626] p-1"
            >
              {filterButtons.map((tab) => {
                const isActive = riskFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setRiskFilter(tab.id)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-400 text-[#04101A]'
                        : 'text-slate-300 hover:bg-[#12233A] hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saved domains..."
                aria-label="Search saved domains"
                className="h-10 w-full rounded-xl border border-[#1E3450] bg-[#0D1B2E] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* List of Entries */}
          {filteredEntries.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#1E3450] bg-[#0D1B2E] p-8 text-center">
              <p className="text-sm text-slate-300">
                No history entries match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRiskFilter('all');
                  setQuery('');
                }}
                className="mt-3 text-sm font-medium text-cyan-300 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#1E3450] bg-[#0D1B2E]">
              <div className="divide-y divide-[#1E3450]">
                {filteredEntries.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#102238] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <RiskIndicator level={item.riskLevel} />
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {item.flagCount === 0
                            ? '0 warnings'
                            : `${item.flagCount} warning${item.flagCount > 1 ? 's' : ''}`}
                        </span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {formatTimestamp(item.checkedAt)}
                        </span>
                        {item.isDemo && (
                          <>
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                            <span className="text-xs text-cyan-300/90">Fictional demo</span>
                          </>
                        )}
                      </div>

                      <p className="mt-2 break-all font-mono text-sm text-slate-100">
                        {item.sanitizedUrl}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {item.summary}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRecheck(item.sanitizedUrl)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#244061] bg-[#07111F] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                      >
                        <span>Re-check</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteOne(item.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-[#244061] hover:bg-[#07111F] hover:text-rose-300"
                        aria-label={`Remove ${item.hostname} from history`}
                        title="Remove entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
