import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquareWarning,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  FileWarning,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LearnTopic } from '../types';

export interface StoryScene {
  id: string;
  label: string;
  heading: string;
  caption: string;
  visualType: 'hook' | 'trick' | 'check' | 'safe';
  senderLine: string;
  bubbleText: string;
  highlightToken: string;
  tipNote: string;
}

export interface TopicStory {
  topicId: string;
  title: string;
  durationLabel: string;
  accentClass: string;
  scenes: StoryScene[];
  testUrl: string;
}

export const TOPIC_STORIES: TopicStory[] = [
  {
    topicId: 'phishing',
    title: 'Phishing & Look-Alike Sites',
    durationLabel: '20 sec walkthrough',
    accentClass: 'from-cyan-400 to-teal-400',
    testUrl: 'http://urgent-verify.northbridge-portal.login-update.click/reset?token=demo9284',
    scenes: [
      {
        id: 'hook',
        label: '01. The Hook',
        heading: 'An urgent text arrives at the worst moment',
        caption: 'Scammers aim for panic—like exam deadlines or locked accounts—so you tap before thinking.',
        visualType: 'hook',
        senderLine: 'Campus IT Alert · Unknown Sender',
        bubbleText: 'Final warning! Your student email locks in 30 minutes unless you verify right now.',
        highlightToken: 'locks in 30 minutes',
        tipNote: 'Pressure is the first clue.',
      },
      {
        id: 'trick',
        label: '02. The Trap',
        heading: 'Familiar words hide the real owner',
        caption: 'Trusted names sit at the front of the address, while the actual domain hides at the very end.',
        visualType: 'trick',
        senderLine: 'URL Under the Magnifier',
        bubbleText: 'http://urgent-verify.northbridge-portal.login-update.click/reset',
        highlightToken: 'login-update.click',
        tipNote: 'Always read right before the first "/".',
      },
      {
        id: 'check',
        label: '03. The Check',
        heading: 'SafeClick spots multiple danger signs',
        caption: 'Without opening the site, rule checks catch unencrypted http://, urgent wording, and extra layers.',
        visualType: 'check',
        senderLine: 'SafeClick Verdict · High Risk',
        bubbleText: 'Unencrypted connection · Layered subdomains · Risky ".click" ending',
        highlightToken: 'High Risk',
        tipNote: 'Checking takes seconds and keeps you safe.',
      },
      {
        id: 'safe',
        label: '04. Safe Move',
        heading: 'Go directly to the real website',
        caption: 'Ignore the message link, open a fresh tab, and type your university portal address yourself.',
        visualType: 'safe',
        senderLine: 'Your Winning Habit',
        bubbleText: 'Open official bookmark or call campus IT helpdesk to double-check.',
        highlightToken: 'official bookmark',
        tipNote: 'Pause → Check → Think → Click Safely.',
      },
    ],
  },
  {
    topicId: 'fake-offers',
    title: 'Fake Offers & Group Giveaways',
    durationLabel: '20 sec walkthrough',
    accentClass: 'from-amber-400 to-teal-400',
    testUrl: 'https://bit.ly/free-campus-voucher',
    scenes: [
      {
        id: 'hook',
        label: '01. The Hook',
        heading: 'A generous gift pops up in a trusted chat',
        caption: 'Even loved ones accidentally forward scams when an offer feels exciting and harmless.',
        visualType: 'hook',
        senderLine: 'Family Group Chat · Forwarded many times',
        bubbleText: 'Free ₹5,000 campus voucher today only! Claim fast and forward to 5 groups!',
        highlightToken: 'forward to 5 groups',
        tipNote: 'Forwarded does not mean verified.',
      },
      {
        id: 'trick',
        label: '02. The Trap',
        heading: 'A shortened link hides the destination',
        caption: 'Short links look neat in chats, which makes it impossible to tell where they send you.',
        visualType: 'trick',
        senderLine: 'Hidden Address Preview',
        bubbleText: 'https://bit.ly/free-campus-voucher',
        highlightToken: 'bit.ly',
        tipNote: 'Shorteners mask the real website owner.',
      },
      {
        id: 'check',
        label: '03. The Check',
        heading: 'SafeClick flags hidden link & lure wording',
        caption: 'Combining a shortener with prize language raises a clear amber warning to stop and verify.',
        visualType: 'check',
        senderLine: 'SafeClick Verdict · Suspicious',
        bubbleText: 'Shortened link hides destination · Reward-style phrasing detected',
        highlightToken: 'Suspicious',
        tipNote: 'Confirm before tapping or forwarding.',
      },
      {
        id: 'safe',
        label: '04. Safe Move',
        heading: 'Check the brand’s official page directly',
        caption: 'Real giveaways appear on verified websites—and never ask you to spam five group chats.',
        visualType: 'safe',
        senderLine: 'Your Winning Habit',
        bubbleText: 'Search the official store site and kindly alert your group before others click.',
        highlightToken: 'official store site',
        tipNote: 'Protect yourself and the whole chat.',
      },
    ],
  },
  {
    topicId: 'qr-scams',
    title: 'QR-Code Sticker Scams',
    durationLabel: '20 sec walkthrough',
    accentClass: 'from-cyan-300 to-sky-400',
    testUrl: 'https://campus-offers.xyz/claim?ref=groupchat',
    scenes: [
      {
        id: 'hook',
        label: '01. The Hook',
        heading: 'A sticker covers an ordinary street sign',
        caption: 'QR codes save time, so scammers stick fake ones right on top of parking meters or posters.',
        visualType: 'hook',
        senderLine: 'Public Poster · Quick Pay Notice',
        bubbleText: 'New fee update! Scan now to avoid towing in 15 minutes.',
        highlightToken: 'Scan now',
        tipNote: 'A QR code is just a hidden link.',
      },
      {
        id: 'trick',
        label: '02. The Trap',
        heading: 'Your eyes cannot read the link inside',
        caption: 'Unlike printed addresses, you cannot see an unfamiliar ".xyz" domain until your camera previews it.',
        visualType: 'trick',
        senderLine: 'Camera Link Preview',
        bubbleText: 'https://campus-offers.xyz/claim?ref=groupchat',
        highlightToken: 'campus-offers.xyz',
        tipNote: 'Never rush past the camera preview.',
      },
      {
        id: 'check',
        label: '03. The Check',
        heading: 'SafeClick highlights the unfamiliar ending',
        caption: 'Copying the preview into SafeClick flags less familiar domains and claim-style wording.',
        visualType: 'check',
        senderLine: 'SafeClick Verdict · Suspicious',
        bubbleText: 'Less familiar ".xyz" domain · Urgent/reward wording',
        highlightToken: 'Suspicious',
        tipNote: 'Preview first, open second.',
      },
      {
        id: 'safe',
        label: '04. Safe Move',
        heading: 'Check the sticker edge and ask staff',
        caption: 'Use official city apps, type the printed website yourself, or confirm with someone inside.',
        visualType: 'safe',
        senderLine: 'Your Winning Habit',
        bubbleText: 'Use the official payment app or verify with campus security.',
        highlightToken: 'official payment app',
        tipNote: 'Never enter a PIN to receive money.',
      },
    ],
  },
  {
    topicId: 'attachments',
    title: 'Suspicious Attachments & APKs',
    durationLabel: '20 sec walkthrough',
    accentClass: 'from-rose-400 to-amber-400',
    testUrl: 'https://mybank.example@198.51.100.42/kyc-update.apk',
    scenes: [
      {
        id: 'hook',
        label: '01. The Hook',
        heading: 'A surprise file arrives like a normal invite',
        caption: 'Scammers disguise risky app installers as class notes, receipts, or wedding invitation cards.',
        visualType: 'hook',
        senderLine: 'Unknown Contact · Chat Message',
        bubbleText: 'Please install this quick file to view your updated receipt & invite card.',
        highlightToken: 'install this quick file',
        tipNote: 'Real invitations do not need apps.',
      },
      {
        id: 'trick',
        label: '02. The Trap',
        heading: 'A sneaky "@" hides a raw IP and .apk file',
        caption: 'Browsers ignore everything before "@", redirecting straight to an unnamed server download.',
        visualType: 'trick',
        senderLine: 'Dissected Download Link',
        bubbleText: 'https://mybank.example@198.51.100.42/kyc-update.apk',
        highlightToken: '@198.51.100.42/kyc-update.apk',
        tipNote: 'Unexpected .apk/.exe files are high risk.',
      },
      {
        id: 'check',
        label: '03. The Check',
        heading: 'SafeClick raises a High Risk alert',
        caption: 'The "@" redirect trick, raw IP address, and downloadable app file trigger instant warnings.',
        visualType: 'check',
        senderLine: 'SafeClick Verdict · High Risk',
        bubbleText: 'Misleading "@" symbol · Raw IP host · Risky .apk file',
        highlightToken: 'High Risk',
        tipNote: 'Do not install outside official stores.',
      },
      {
        id: 'safe',
        label: '04. Safe Move',
        heading: 'Confirm with a quick phone call',
        caption: 'Delete surprise app files and call your friend or bank using a trusted saved number.',
        visualType: 'safe',
        senderLine: 'Your Winning Habit',
        bubbleText: 'Call your saved contact directly before opening unexpected files.',
        highlightToken: 'saved contact',
        tipNote: 'When unsure, pause and delete.',
      },
    ],
  },
];

const SCENE_DURATION_MS = 4600;

interface LearnStoryPlayerProps {
  activeTopicId: string;
  onSelectTopicId: (id: string) => void;
  onCompleteTopic: (id: string) => void;
  onInspectUrl: (url: string) => void;
  topics: LearnTopic[];
}

function renderHighlightedText(text: string, token: string, colorClass: string) {
  const index = text.toLowerCase().indexOf(token.toLowerCase());
  if (index === -1) return text;
  const before = text.slice(0, index);
  const match = text.slice(index, index + token.length);
  const after = text.slice(index + token.length);
  return (
    <>
      {before}
      <mark className={`rounded px-1.5 py-0.5 font-semibold ${colorClass}`}>
        {match}
      </mark>
      {after}
    </>
  );
}

export function LearnStoryPlayer({
  activeTopicId,
  onSelectTopicId,
  onCompleteTopic,
  onInspectUrl,
}: LearnStoryPlayerProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);

  const story = TOPIC_STORIES.find((s) => s.topicId === activeTopicId) ?? TOPIC_STORIES[0];
  const scene = story.scenes[sceneIndex];

  // Reset scene when story changes
  useEffect(() => {
    setSceneIndex(0);
    setProgress(0);
  }, [activeTopicId]);

  // Smooth playback timer
  useEffect(() => {
    if (!isPlaying) return;

    const tickMs = 50;
    const step = (tickMs / SCENE_DURATION_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setSceneIndex((idx) => {
            if (idx + 1 < story.scenes.length) {
              return idx + 1;
            }
            onCompleteTopic(story.topicId);
            setIsPlaying(false);
            return idx;
          });
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, story.scenes.length, story.topicId, onCompleteTopic]);

  const jumpToScene = (idx: number) => {
    setSceneIndex(idx);
    setProgress(0);
    if (idx === story.scenes.length - 1) {
      onCompleteTopic(story.topicId);
    }
  };

  const handleTogglePlay = () => {
    if (!isPlaying && sceneIndex === story.scenes.length - 1 && progress >= 95) {
      setSceneIndex(0);
      setProgress(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleReplay = () => {
    setSceneIndex(0);
    setProgress(0);
    setIsPlaying(true);
  };

  const highlightTone =
    scene.visualType === 'hook'
      ? 'bg-amber-400/25 text-amber-100 ring-1 ring-amber-400/50'
      : scene.visualType === 'trick'
        ? 'bg-rose-400/25 text-rose-100 ring-1 ring-rose-400/50'
        : scene.visualType === 'check'
          ? 'bg-cyan-400/25 text-cyan-100 ring-1 ring-cyan-400/50'
          : 'bg-emerald-400/25 text-emerald-100 ring-1 ring-emerald-400/50';

  const stageBorderTone =
    scene.visualType === 'hook'
      ? 'border-amber-400/35'
      : scene.visualType === 'trick'
        ? 'border-rose-400/40'
        : scene.visualType === 'check'
          ? 'border-cyan-400/45'
          : 'border-emerald-400/40';

  const StageIcon =
    scene.visualType === 'hook'
      ? activeTopicId === 'qr-scams'
        ? QrCode
        : activeTopicId === 'attachments'
          ? FileWarning
          : MessageSquareWarning
      : scene.visualType === 'trick'
        ? Eye
        : scene.visualType === 'check'
          ? ShieldAlert
          : ShieldCheck;

  const stageIconColor =
    scene.visualType === 'hook'
      ? 'text-amber-300'
      : scene.visualType === 'trick'
        ? 'text-rose-300'
        : scene.visualType === 'check'
          ? 'text-cyan-300'
          : 'text-emerald-300';

  return (
    <section
      aria-label="Interactive Safety Story Player"
      className="glass-panel mt-8 overflow-hidden rounded-3xl border border-cyan-400/30 shadow-[0_28px_80px_-34px_rgba(34,211,238,0.48)]"
    >
      {/* Top Story Selector Strip */}
      <div className="flex flex-col gap-3 border-b border-cyan-500/15 bg-[#040B16]/65 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-sm">
          <Play className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <span className="font-display font-semibold text-slate-50">Watch how it happens</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-xs text-slate-400">{story.durationLabel}</span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Choose a story">
          {TOPIC_STORIES.map((item) => {
            const active = item.topicId === story.topicId;
            return (
              <button
                key={item.topicId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onSelectTopicId(item.topicId);
                  setIsPlaying(true);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-cyan-400 text-[#04101A]'
                    : 'border border-[#1E3450] bg-[#071324]/80 text-slate-300 hover:border-cyan-400/45 hover:text-slate-100'
                }`}
              >
                {item.topicId === 'phishing'
                  ? 'Phishing'
                  : item.topicId === 'fake-offers'
                    ? 'Fake Offers'
                    : item.topicId === 'qr-scams'
                      ? 'QR Scams'
                      : 'Attachments'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Animated Cinema Stage */}
      <div className="relative grid gap-8 px-6 py-8 md:grid-cols-12 md:items-center md:px-8 md:py-10">
        {/* Ambient stage radial glow matching current beat */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[110px] transition-colors duration-500 ${
            scene.visualType === 'hook'
              ? 'bg-amber-400/18'
              : scene.visualType === 'trick'
                ? 'bg-rose-500/20'
                : scene.visualType === 'check'
                  ? 'bg-cyan-400/22'
                  : 'bg-emerald-400/20'
          }`}
        />

        {/* Left Story Narrative */}
        <div key={`${story.topicId}-${scene.id}-copy`} className="relative z-10 animate-fade-in md:col-span-6">
          <p className="font-mono text-xs font-semibold text-cyan-300">
            {scene.label}
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            <span className="font-sans text-slate-400">{story.title}</span>
          </p>
          <h2 className="mt-2.5 font-display text-2xl font-bold leading-tight text-slate-50 sm:text-3xl">
            {scene.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {scene.caption}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-teal-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{scene.tipNote}</span>
          </p>

          {scene.visualType === 'safe' && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => onInspectUrl(story.testUrl)}
                className="btn-luminous inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#04101A] sm:text-sm"
              >
                <span>Try this link in Link Checker</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Right Visual Phone / Lens Stage */}
        <div className="relative z-10 md:col-span-6">
          <div
            key={`${story.topicId}-${scene.id}-stage`}
            className={`relative overflow-hidden rounded-2xl border bg-[#040B16]/90 p-5 shadow-2xl animate-fade-in sm:p-6 ${stageBorderTone}`}
          >
            {/* Subtle scanning beam on check/trick scenes */}
            {(scene.visualType === 'trick' || scene.visualType === 'check') && (
              <div
                aria-hidden="true"
                className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-cyan-300/20 to-cyan-200/50"
              />
            )}

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <StageIcon className={`h-5 w-5 shrink-0 ${stageIconColor}`} aria-hidden="true" />
                <span className="text-xs font-medium text-slate-300">{scene.senderLine}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {sceneIndex + 1} / {story.scenes.length}
              </span>
            </div>

            <div
              className={`mt-4 rounded-xl border border-white/10 bg-[#0A182B] p-4 leading-relaxed text-slate-100 ${
                scene.visualType === 'trick' ? 'break-all font-mono text-xs sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              {renderHighlightedText(scene.bubbleText, scene.highlightToken, highlightTone)}
            </div>

            {/* Scene status footer inside stage */}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>
                {scene.visualType === 'hook'
                  ? 'Watch closely for urgency'
                  : scene.visualType === 'trick'
                    ? 'Zooming into the hidden clue'
                    : scene.visualType === 'check'
                      ? 'Scanned safely without opening'
                      : 'Safe verification complete'}
              </span>
              {scene.visualType === 'safe' && (
                <span className="font-semibold text-emerald-300">Protected</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Chapter Progress Bar & Playback Controls */}
      <div className="border-t border-cyan-500/15 bg-[#040B16]/75 px-5 py-4 sm:px-6">
        {/* 4 Segmented Chapter Bars */}
        <div className="grid grid-cols-4 gap-2">
          {story.scenes.map((item, idx) => {
            const fillPct = idx < sceneIndex ? 100 : idx === sceneIndex ? progress : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className="group flex flex-col gap-1.5 text-left"
                aria-label={`Jump to ${item.label}`}
              >
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <span
                    className={`block h-full rounded-full bg-gradient-to-r ${story.accentClass} transition-all duration-100`}
                    style={{ width: `${fillPct}%` }}
                  />
                </span>
                <span
                  className={`hidden truncate text-[11px] font-medium transition-colors sm:block ${
                    idx === sceneIndex
                      ? 'text-cyan-200'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Transport Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="btn-luminous inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold text-[#04101A]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {sceneIndex === story.scenes.length - 1 && progress >= 95 ? 'Play Again' : 'Play'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => jumpToScene(Math.max(0, sceneIndex - 1))}
              disabled={sceneIndex === 0}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#244061] bg-[#071324] text-slate-200 transition-colors hover:border-cyan-400/50 disabled:opacity-40"
              aria-label="Previous scene"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => jumpToScene(Math.min(story.scenes.length - 1, sceneIndex + 1))}
              disabled={sceneIndex === story.scenes.length - 1}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#244061] bg-[#071324] text-slate-200 transition-colors hover:border-cyan-400/50 disabled:opacity-40"
              aria-label="Next scene"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#244061] bg-[#071324] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Click any progress bar above to step through the story at your own pace.
          </p>
        </div>
      </div>
    </section>
  );
}
