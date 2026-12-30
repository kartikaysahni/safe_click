import {
  ArrowRight,
  BookOpen,
  HelpCircle,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { FormEvent, MouseEvent, useState } from 'react';
import { HABIT_STEPS, HERO_IMAGE, QUICK_SAFETY_TIPS, SAMPLE_LINKS } from '../data/content';
import type { NavRoute } from '../types';
import { handleSpotlightMove } from '../utils/spotlight';
import { SafeClickLogo } from './SafeClickLogo';

interface HomeViewProps {
  onSubmitLink: (url: string) => void;
  onNavigate: (route: NavRoute) => void;
}

const STEP_EXAMPLES = [
  'Got a text saying your account locks in 1 hour? Stop for five seconds first.',
  'Paste the link into SafeClick so you never have to risk tapping it directly.',
  'Compare the root domain against the real website name you already know.',
  'Only visit banking, exam, or scholarship portals by typing them yourself.',
];

export function HomeView({ onSubmitLink, onNavigate }: HomeViewProps) {
  const [linkInput, setLinkInput] = useState('');
  const [inlineHint, setInlineHint] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!linkInput.trim()) {
      setInlineHint('Paste a web link first, or pick one of the fictional examples below.');
      return;
    }
    setInlineHint('');
    onSubmitLink(linkInput.trim());
  };

  const handleShowcaseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 7 });
  };

  const handleShowcaseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div className="relative animate-fade-in">
      {/* Hero Split Stage */}
      <section className="relative border-b border-cyan-500/15">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Left Hero Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="mb-3 text-sm font-semibold tracking-wide text-cyan-300">
              Detect. Think. Stay Safe.
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-slate-50 sm:text-5xl lg:text-[3.75rem]">
              Pause{' '}
              <span className="text-cyan-gradient">before you click</span>{' '}
              any unfamiliar link.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              SafeClick helps students, families, and everyday internet users spot hidden traps
              in forwarded links and look-alike websites — without ever opening them.
            </p>

            {/* Glassmorphic Command Input */}
            <form onSubmit={handleSubmit} className="mt-8 max-w-2xl" noValidate>
              <label
                htmlFor="home-link-input"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Check a Link
              </label>
              <div className="glass-panel flex flex-col gap-2.5 rounded-2xl border border-cyan-500/30 p-2 shadow-[0_20px_50px_-24px_rgba(34,211,238,0.42)] transition-colors focus-within:border-cyan-300/75 sm:flex-row sm:items-stretch">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400"
                    aria-hidden="true"
                  />
                  <input
                    id="home-link-input"
                    type="text"
                    value={linkInput}
                    onChange={(e) => {
                      setLinkInput(e.target.value);
                      if (inlineHint) setInlineHint('');
                    }}
                    placeholder="Paste a suspicious link here (e.g. https://...)"
                    spellCheck={false}
                    autoComplete="off"
                    className="h-12 w-full rounded-xl bg-transparent pl-10 pr-4 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-luminous inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold text-[#04101A]"
                >
                  <span>Check Link</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {inlineHint && (
                <p className="mt-2.5 text-sm text-amber-300" role="alert">
                  {inlineHint}
                </p>
              )}
              <p className="mt-2.5 text-xs text-slate-400">
                Checked by the SafeClick server using offline rule checks. Submitted links are never opened.
              </p>
            </form>

            {/* Fictional Demo Links */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
              <span>Try a fictional example:</span>
              {SAMPLE_LINKS.slice(0, 3).map((sample, index) => (
                <span key={sample.id} className="inline-flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSubmitLink(sample.url)}
                    className="whitespace-nowrap font-medium text-cyan-300 underline-offset-4 transition-colors hover:text-cyan-200 hover:underline"
                  >
                    {sample.label}
                  </button>
                  {index < 2 && (
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Right Hero Interactive Scan Stage */}
          <div className="flex items-stretch lg:col-span-5">
            <div
              onMouseMove={handleShowcaseMove}
              onMouseLeave={handleShowcaseLeave}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="relative flex min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-cyan-400/30 bg-[#07111F] shadow-[0_30px_80px_-30px_rgba(34,211,238,0.45)]"
            >
              {/* Hero artwork behind subtle depth scrim */}
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Translucent teal shield and magnifying lens calmly inspecting a browser address bar"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0D1B2E]">
                  <SafeClickLogo size={76} />
                </div>
              )}

              {/* Gradient scrim so floating previews stay crisp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040B16]/92 via-[#040B16]/25 to-[#040B16]/55"
              />

              {/* Animated teal viewfinder scan beam */}
              <div
                aria-hidden="true"
                className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-cyan-300/28 to-cyan-200/75"
              >
                <div className="absolute inset-x-0 bottom-0 h-px bg-cyan-200 shadow-[0_0_16px_rgba(103,232,249,0.95)]" />
              </div>

              {/* Viewfinder corner brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-6 w-6 rounded-tl-md border-l-2 border-t-2 border-cyan-300/70" />
              <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-6 w-6 rounded-tr-md border-r-2 border-t-2 border-cyan-300/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 rounded-bl-md border-b-2 border-l-2 border-cyan-300/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 rounded-br-md border-b-2 border-r-2 border-cyan-300/70" />

              {/* Top Interactive Sample Strip */}
              <div className="relative z-10 p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => onSubmitLink(SAMPLE_LINKS[0].url)}
                  className="glass-panel animate-float-gentle flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-400/35 px-3.5 py-2.5 text-left transition-colors hover:border-emerald-300/70"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>No warning signs found · Readable root domain</span>
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-slate-200">
                      library.northbridge.edu/study-rooms
                    </p>
                  </div>
                  <Lock className="h-4 w-4 shrink-0 text-emerald-300/80" aria-hidden="true" />
                </button>
              </div>

              {/* Bottom Interactive Danger Sample Strip */}
              <div className="relative z-10 p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => onSubmitLink(SAMPLE_LINKS[3].url)}
                  className="glass-panel flex w-full items-center justify-between gap-3 rounded-xl border border-rose-400/40 px-3.5 py-2.5 text-left transition-colors hover:border-rose-300/80"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>High Risk · Look-alike + urgent wording</span>
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-slate-200">
                      urgent-verify...login-update.click
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Habit Timeline */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              The everyday habit
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Click any step to see how four calm seconds protect students and families online.
            </p>
          </div>
          <p className="text-sm font-semibold text-cyan-300">
            Pause → Check → Think → Click Safely
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HABIT_STEPS.map((item, idx) => {
            const isSelected = activeStep === idx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                onMouseMove={handleSpotlightMove}
                className={`spotlight-card flex flex-col rounded-2xl p-6 text-left ${
                  isSelected
                    ? 'border-cyan-400/75 shadow-[0_18px_45px_-22px_rgba(34,211,238,0.5)]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                    {item.step}
                  </span>
                  <span
                    className={`h-1.5 w-10 rounded-full transition-colors duration-200 ${
                      isSelected ? 'bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]' : 'bg-slate-700/70'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-slate-50">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active step spotlight note */}
        <div className="glass-panel mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-cyan-500/25 px-6 py-4 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-semibold text-teal-300 tabular-nums">
              {HABIT_STEPS[activeStep].step} · {HABIT_STEPS[activeStep].title}
            </span>
            <p className="text-sm text-slate-100">{STEP_EXAMPLES[activeStep]}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-cyan-300 hover:text-cyan-200"
          >
            <span>Practice it</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Quick Digital Safety Tips + Spotlight Shortcuts */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50">
              Quick digital safety tips
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Plain-language reminders built for busy classrooms, group chats, and homes.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {QUICK_SAFETY_TIPS.map((tip, index) => (
                <article
                  key={tip.id}
                  onMouseMove={handleSpotlightMove}
                  className="spotlight-card rounded-2xl p-5"
                >
                  <span className="font-mono text-xs font-medium text-cyan-300/90 tabular-nums">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-slate-50">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {tip.description}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Practice & Learning Shortcuts */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-50">
              Build your instinct
            </h2>
            <p className="-mt-2 text-sm text-slate-300 sm:text-base">
              Interactive guides and scenarios ready to present in five minutes.
            </p>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              onMouseMove={handleSpotlightMove}
              className="spotlight-card group mt-2 rounded-2xl p-6 text-left"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-50">
                    Learn Centre
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Explore phishing, fake offers, suspicious attachments, and QR-code scams with
                    visual guides and fictional examples.
                  </p>
                </div>
                <BookOpen className="h-6 w-6 shrink-0 text-cyan-300 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-transform duration-150 group-hover:translate-x-1">
                Explore guides
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              onMouseMove={handleSpotlightMove}
              className="spotlight-card group rounded-2xl p-6 text-left"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-50">
                    5-Scenario Practice Quiz
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Test your instincts on urgent SMS alerts, forwarded vouchers, and sneaky QR
                    stickers with immediate feedback.
                  </p>
                </div>
                <HelpCircle className="h-6 w-6 shrink-0 text-teal-300 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-transform duration-150 group-hover:translate-x-1">
                Start quiz
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Community Impact & SDG Alignment */}
      <section className="border-t border-cyan-500/15 bg-[#06101E]/75 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-300">
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Why SafeClick matters</span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
                Closing the verification gap for safer communities
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Everyday link scams succeed because of low awareness, high-pressure urgent
                messages, forwarded links inside trusted chats, and look-alike websites that go
                unchecked.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 md:col-span-7">
              <div
                onMouseMove={handleSpotlightMove}
                className="spotlight-card rounded-2xl p-6"
              >
                <p className="text-xs font-semibold text-cyan-300">SDG 4 · Quality Education</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-slate-50">
                  Practical digital literacy
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Teaches students and families how to read a real web address and recognize warning
                  signs clearly, building lifelong online judgment.
                </p>
              </div>
              <div
                onMouseMove={handleSpotlightMove}
                className="spotlight-card rounded-2xl p-6"
              >
                <p className="text-xs font-semibold text-teal-300">
                  SDG 16 · Peace, Justice &amp; Strong Institutions
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-slate-50">
                  Safer online participation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Reduces everyday online deception and helps people share trustworthy verification
                  habits across classrooms, workplaces, and homes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
