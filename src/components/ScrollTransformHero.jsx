import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileWarning,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Zap,
} from "lucide-react";
import { CALENDLY_URL } from "../config/software.js";
import { SiteLink } from "../site/router.jsx";

const clamp01 = (v) => Math.min(1, Math.max(0, v));
/** Smooth 0→1 ramp between two progress points. */
const ramp = (p, from, to) => {
  const t = clamp01((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

const PILLARS = [
  [ShieldCheck, "Trusted Hiring"],
  [Zap, "Smarter Workflow"],
  [TrendingUp, "Greater Productivity"],
];

/** Before-state "friction" cues: [Icon, label, tone, desktop position, drift delay] */
const FRICTION = [
  [AlertCircle, "DBS check overdue", "red", "sth-cue--f1", "0s"],
  [FileWarning, "Missing reference", "amber", "sth-cue--f2", "-2.2s"],
  [AlertCircle, "Compliance gap", "amber", "sth-cue--f3", "-4.1s"],
];

/** After-state "relief" badges: [Icon, label, desktop position] */
const RELIEF = [
  [CheckCircle2, "All checks verified", "sth-cue--r1"],
  [UserCheck, "Ready to Hire", "sth-cue--r2"],
];

/**
 * Scroll-driven "stressed → happy" hero.
 * A tall track pins a full-screen stage; scroll progress (0→1) crossfades the
 * stressed scene into the happy SafeHyre scene and swaps the narrative copy.
 */
export default function ScrollTransformHero() {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [manualHappy, setManualHappy] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stage = el.firstElementChild;
      const stageHeight = stage ? stage.offsetHeight : window.innerHeight;
      const navOffset = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
      const distance = rect.height - stageHeight;
      const next = distance > 0 ? clamp01((navOffset - rect.top) / distance) : 0;
      setProgress((prev) => (Math.abs(prev - next) > 0.001 ? next : prev));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  const p = reducedMotion ? (manualHappy ? 1 : 0) : progress;

  const scrollToProgress = useCallback(
    (target) => {
      if (reducedMotion) {
        setManualHappy(target >= 0.5);
        return;
      }
      const el = trackRef.current;
      if (!el) return;
      const top = window.scrollY + el.getBoundingClientRect().top;
      const stageHeight = el.firstElementChild ? el.firstElementChild.offsetHeight : window.innerHeight;
      const distance = el.offsetHeight - stageHeight;
      window.scrollTo({ top: top + distance * target, behavior: "smooth" });
    },
    [reducedMotion],
  );

  const exploreNext = useCallback(() => {
    const target = document.getElementById("home-intro");
    if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  // Happy scene reveal: opacity plus a soft circular wipe from the person outward.
  const reveal = ramp(p, 0.08, 0.92);
  // Copy: Before is fully gone by 0.46, After only starts at 0.52 → never overlap.
  const beforeOpacity = 1 - ramp(p, 0.26, 0.46);
  const afterOpacity = ramp(p, 0.52, 0.74);
  const frictionOpacity = 1 - ramp(p, 0.12, 0.42);
  const reliefOpacity = ramp(p, 0.62, 0.9);
  const isAfter = p >= 0.5;
  const beforeActive = beforeOpacity > 0.5;
  const afterActive = afterOpacity > 0.5;

  return (
    <section
      ref={trackRef}
      aria-label="From hiring stress to SafeHyre"
      className={`sth-track relative ${reducedMotion ? "" : "sth-track--pinned"}`}
    >
      <div className="sth-stage sticky top-0 overflow-hidden bg-[#0B1F35]">
        {/* Base layer: stressed */}
        <img
          src="/hero/hero-stressed.webp"
          alt="A hiring manager looking stressed at a desk buried in stacks of paperwork"
          className="absolute inset-0 h-full w-full object-cover sth-img sth-img--stressed"
          style={{ transform: `scale(${1 + p * 0.04})` }}
          decoding="async"
          fetchPriority="high"
        />

        {/* Top layer: happy, revealed by scroll */}
        <img
          src="/hero/hero-happy.webp"
          alt="The same manager relaxed and smiling, leaning back at a clean desk with a SafeHyre mug"
          className="absolute inset-0 h-full w-full object-cover sth-img sth-img--happy"
          style={{
            opacity: reveal,
            transform: `scale(${1.04 - reveal * 0.04})`,
            clipPath: `circle(${reveal * 150}% at 72% 45%)`,
          }}
          decoding="async"
        />

        {/* Directional editorial scrims: dark only on the text side */}
        <div
          className="sth-scrim sth-scrim--before pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ opacity: 1 - reveal }}
        />
        <div
          className="sth-scrim sth-scrim--after pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ opacity: reveal }}
        />

        {/* Luminous aura + light sweep blooming into the SafeHyre state */}
        <div
          className="sth-aura pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ opacity: reveal, transform: `scale(${0.85 + reveal * 0.15})` }}
        />
        <div
          className="sth-sweep pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            opacity: Math.sin(Math.PI * clamp01((p - 0.15) / 0.75)) * 0.9,
            transform: `translateX(${-60 + p * 120}%) skewX(-14deg)`,
          }}
        />
        {/* Soft vignette at the very bottom so the progress pill reads */}
        <div className="sth-bottom-fade pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true" />

        {/* Floating storytelling cues (decorative) */}
        <div className="sth-cues pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
          {FRICTION.map(([Icon, label, tone, pos, delay], i) => (
            <div
              key={label}
              className={`sth-cue sth-cue--friction sth-cue--${tone} ${pos} ${i === 2 ? "sth-cue--desktop-only" : ""}`}
              style={{
                opacity: frictionOpacity * 0.92,
                transform: `translateY(${(1 - frictionOpacity) * -26}px) scale(${0.94 + frictionOpacity * 0.06})`,
              }}
            >
              <span className="sth-cue-float" style={{ animationDelay: delay }}>
                <Icon size={14} />
                {label}
              </span>
            </div>
          ))}
          {RELIEF.map(([Icon, label, pos]) => (
            <div
              key={label}
              className={`sth-cue sth-cue--relief ${pos}`}
              style={{
                opacity: reliefOpacity,
                transform: `translateY(${(1 - reliefOpacity) * 22}px) scale(${0.94 + reliefOpacity * 0.06})`,
              }}
            >
              <span className="sth-cue-float">
                <Icon size={15} />
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Narrative overlays */}
        <div className="sth-narrative relative z-10 mx-auto flex h-full max-w-7xl items-end px-6 pb-28 pt-8 md:items-center md:pb-20">
          <div className="relative w-full md:max-w-xl lg:max-w-2xl">
            {/* Before */}
            <div
              className="sth-copy"
              style={{
                opacity: beforeOpacity,
                transform: `translateY(${(1 - beforeOpacity) * -18}px)`,
                pointerEvents: beforeActive ? "auto" : "none",
              }}
              aria-hidden={!beforeActive}
            >
              <span className="sth-pill sth-pill--before">
                <span className="sth-dot" /> Before SafeHyre
                <span className="sth-pill-sep" /> Hiring shouldn&apos;t feel like this
              </span>
              <h1 className="sth-title-before font-display mt-5 font-extrabold text-white">
                <span className="md:whitespace-nowrap">Drowning in paperwork,</span>
                <br className="hidden sm:block" />{" "}
                <span className="sth-title-before-accent">chasing every check?</span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#DDE4E8] sm:text-lg">
                Scattered spreadsheets, missing references and endless compliance
                checks. Safer recruitment doesn&apos;t have to be this stressful.
              </p>
              <button
                type="button"
                onClick={() => scrollToProgress(1)}
                className="sth-scroll-cue mt-7"
                tabIndex={beforeActive ? 0 : -1}
              >
                <span className="sth-mouse" aria-hidden="true">
                  <ChevronDown size={16} />
                </span>
                {reducedMotion ? "See the difference with SafeHyre" : "Scroll to enter SafeHyre"}
              </button>
            </div>

            {/* After */}
            <div
              className="sth-copy absolute inset-x-0 bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
              style={{
                opacity: afterOpacity,
                pointerEvents: afterActive ? "auto" : "none",
              }}
              aria-hidden={!afterActive}
            >
              <div style={{ transform: `translateY(${(1 - afterOpacity) * 22}px)` }}>
                <span className="sth-pill sth-pill--after">
                  <Sparkles size={13} /> Your hiring, transformed
                </span>
                <p className="sth-welcome mt-5 font-semibold text-[#EAF8F7]">Welcome to</p>
                <h2 className="sth-wordmark font-display font-extrabold text-white">
                  <span className="sth-wordmark-text">
                    Safe<span className="sth-wordmark-hyre">Hyre</span>
                  </span>
                  <svg
                    className="sth-wordmark-underline"
                    viewBox="0 0 320 26"
                    fill="none"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="sthUnderline" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#2FB2AE" stopOpacity="0" />
                        <stop offset="35%" stopColor="#47BCB8" />
                        <stop offset="75%" stopColor="#78CECB" />
                        <stop offset="100%" stopColor="#78CECB" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M6 18 C 90 4, 220 3, 314 12"
                      stroke="url(#sthUnderline)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </h2>
                <p className="sth-tagline mt-5 font-semibold text-white">
                  Work Smarter. <span className="text-[#78CECB]">Hire Safer.</span>{" "}
                  <span className="sth-tagline-glow">Stress Less.</span>
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={exploreNext}
                    className="sth-cta-primary"
                    tabIndex={afterActive ? 0 : -1}
                  >
                    <span>Explore SafeHyre</span>
                    <ArrowRight size={17} className="sth-cta-arrow" />
                  </button>
                  <a
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sth-cta-secondary"
                    tabIndex={afterActive ? 0 : -1}
                  >
                    <Calendar size={15} /> Book a Demo
                  </a>
                </div>

                <ul className="sth-pillars mt-7">
                  {PILLARS.map(([Icon, label]) => (
                    <li key={label} className="sth-pillar">
                      <span className="sth-pillar-icon">
                        <Icon size={16} />
                      </span>
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Progress control */}
        <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-6 md:bottom-6">
          <div className="sth-progress" role="group" aria-label="Transformation preview">
            <button
              type="button"
              onClick={() => scrollToProgress(0)}
              className={`sth-progress-btn ${!isAfter ? "is-active" : ""}`}
              aria-pressed={!isAfter}
            >
              Before
            </button>
            <div className="sth-progress-bar" aria-hidden="true">
              <div className="sth-progress-fill" style={{ width: `${p * 100}%` }}>
                <span className="sth-progress-knob" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => scrollToProgress(1)}
              className={`sth-progress-btn ${isAfter ? "is-active" : ""}`}
              aria-pressed={isAfter}
            >
              With SafeHyre
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
