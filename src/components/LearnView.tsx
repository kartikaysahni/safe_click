import { useState } from 'react';
import { LEARN_TOPICS } from '../data/content';
import { LearnStoryPlayer } from './LearnStoryPlayer';
import { SpotTheFlag } from './SpotTheFlag';

interface LearnViewProps {
  onTrySampleUrl: (url: string) => void;
}

export function LearnView({ onTrySampleUrl }: LearnViewProps) {
  const [activeStoryId, setActiveStoryId] = useState<string>('phishing');
  const [watchedIds, setWatchedIds] = useState<string[]>([]);

  const markWatched = (topicId: string) => {
    setWatchedIds((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-fade-in sm:px-6 lg:px-8 lg:py-12">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-5xl">
            <span className="text-cyan-gradient">Learn Centre</span>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Watch quick visual walkthroughs and spot hidden clues inside fake messages to build
            safer everyday habits.
          </p>
        </div>

        <p className="shrink-0 font-mono text-xs font-medium text-teal-300 tabular-nums sm:text-sm">
          {watchedIds.length} / {LEARN_TOPICS.length} stories completed
        </p>
      </div>

      {/* Featured Interactive Animated Story Player */}
      <LearnStoryPlayer
        activeTopicId={activeStoryId}
        onSelectTopicId={setActiveStoryId}
        onCompleteTopic={markWatched}
        onInspectUrl={onTrySampleUrl}
        topics={LEARN_TOPICS}
      />

      {/* Interactive X-Ray Challenge */}
      <SpotTheFlag />
    </div>
  );
}
