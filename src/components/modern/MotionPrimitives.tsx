import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";

export const SWISS_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Scrolltide-inspired razor-thin scroll progress hairline anchored cleanly
 * along the bottom edge of the sticky top navigation bar.
 */
export const ScrollProgressHairline: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-[#FF4D1C] dark:bg-[#FF5A2C]"
    />
  );
};

/**
 * Editorial line-mask reveal: slides typography cleanly out of an overflow mask
 * without generic float-fade bounce. Immediately visible under reduced motion.
 */
export const MaskRevealLine: React.FC<{
  children: React.ReactNode;
  delay?: number;
  inView?: boolean;
  className?: string;
}> = ({ children, delay = 0, inView = false, className = "" }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0.001 }}
        animate={inView ? undefined : { y: "0%", opacity: 1 }}
        whileInView={inView ? { y: "0%", opacity: 1 } : undefined}
        viewport={inView ? { once: true, amount: 0.4 } : undefined}
        transition={{ duration: 0.56, delay, ease: SWISS_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
};

/**
 * Self-drawing 1px architectural hairline rule triggered on scroll entry.
 */
export const AnimatedHairline: React.FC<{
  className?: string;
  delay?: number;
}> = ({ className = "", delay = 0 }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div
        aria-hidden="true"
        className={`h-px w-full bg-black/10 dark:bg-white/10 ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.65, delay, ease: SWISS_EASE }}
      style={{ transformOrigin: "0% 50%" }}
      className={`h-px w-full bg-black/10 dark:bg-white/10 ${className}`}
    />
  );
};

/**
 * Tactile tabular number roll-up counter for quantitative proof metrics (7+, 5+, 10+, 100+).
 */
export const CountUpMetric: React.FC<{
  value: string;
  className?: string;
}> = ({ value, className = "" }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced || !inView) {
      setDisplay(value);
      return;
    }

    const match = value.match(/^(\d+)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const target = Number.parseInt(match[1], 10);
    const suffix = match[2] || "";
    const duration = target >= 50 ? 780 : 620;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out for crisp settling
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.max(1, Math.round(target * eased));
      setDisplay(`${current}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, inView, prefersReduced]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};

/**
 * Scrolltide-inspired physical magnetic wrapper: gives primary CTAs subtle
 * spring-damped cursor attraction (±5px max) and crisp press feedback.
 */
export const MagneticWrapper: React.FC<{
  children: React.ReactNode;
  strength?: number;
  className?: string;
}> = ({ children, strength = 0.22, className = "" }) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.4 });

  if (prefersReduced) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-6, Math.min(6, dx)));
    y.set(Math.max(-5, Math.min(5, dy)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.97 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Cursor-tracked subtle specular spotlight frame for the dark obsidian architecture stage.
 * Uses pure GPU opacity/background spotlight overlay without layout thrashing.
 */
export const ObsidianSpotlightFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: xPct, y: yPct, active: true });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Subtle interactive specular glow following pointer across the dark stage */}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(255, 77, 28, 0.14), rgba(255, 255, 255, 0.04) 42%, transparent 72%)`,
          }}
        />
      )}
      {children}
    </div>
  );
};
