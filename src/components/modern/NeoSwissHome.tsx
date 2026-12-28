import type React from "react";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Maximize2,
  RotateCcw,
} from "lucide-react";
import { useDesignSystem } from "../../design/DesignSystemContext";
import {
  navigateSpa,
  useArticlesFeed,
  usePortfolioData,
  type ProjectItem,
} from "../../design/usePortfolioData";
import {
  AnimatedHairline,
  CountUpMetric,
  MagneticWrapper,
  MaskRevealLine,
  ObsidianSpotlightFrame,
  SWISS_EASE,
} from "./MotionPrimitives";
import { TechCoreCanvas } from "./TechCoreCanvas";
import { ResilientImage } from "./ProjectModals";

interface NeoSwissHomeProps {
  onOpenLightbox: (project: ProjectItem) => void;
  onOpenDrawer: (project: ProjectItem) => void;
}

export const NeoSwissHome: React.FC<NeoSwissHomeProps> = ({
  onOpenLightbox,
  onOpenDrawer,
}) => {
  const { isEn, isDark, buildHref, openAskWithQuery } = useDesignSystem();
  const data = usePortfolioData();
  const { articles, loading: articlesLoading, error: articlesError } = useArticlesFeed();
  const prefersReduced = useReducedMotion();

  const [heroQuery, setHeroQuery] = useState("");
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [expandedExpIdx, setExpandedExpIdx] = useState<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const worksSectionRef = useRef<HTMLElement>(null);

  // Scrolltide scroll-linked depth parallax (compositor transform-only)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroVisualY = useTransform(heroScroll, [0, 1], [0, prefersReduced ? 0 : -28]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, prefersReduced ? 0 : 18]);

  const { scrollYProgress: worksScroll } = useScroll({
    target: worksSectionRef,
    offset: ["start end", "end start"],
  });
  const stageParallaxY = useTransform(worksScroll, [0, 1], [prefersReduced ? 0 : 14, prefersReduced ? 0 : -14]);

  const activeProject = data.projects[activeWorkIdx] || data.projects[0];
  const recentArticles = articles.slice(0, 5);

  const handleHeroAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openAskWithQuery(heroQuery);
    setHeroQuery("");
  };

  const handleJumpToProject = (idx: number) => {
    setActiveWorkIdx(idx);
    const el = document.getElementById("works");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${data.email}`;
    }
  };

  const quickIndexLabels = isEn
    ? ["AI Training Platform", "Long CoT", "ForgeC"]
    : ["AI 训练推理平台", "Long CoT 标注平台", "ForgeC 转译引擎"];

  return (
    <main className="swiss-grid-guides">
      {/* ============================================================
          SECTION 1: HERO (Kinetic Masked Typography + 3D AI Neural Astrolabe)
         ============================================================ */}
      <section
        ref={heroSectionRef}
        className="mx-auto max-w-[1360px] px-6 pt-10 sm:px-10 sm:pt-14 lg:pt-16"
      >
        <div className="grid grid-cols-1 items-center gap-8 pb-12 lg:min-h-[calc(100vh-208px)] lg:grid-cols-12 lg:gap-6 lg:pb-14">
          {/* Left Typographic Column with Editorial Line-Mask Reveal */}
          <motion.div style={{ y: heroTextY }} className="lg:col-span-7">
            <h1 className="font-display text-[clamp(2.75rem,5.4vw,5.25rem)] font-extrabold leading-[1.01] tracking-[-0.04em] text-[#111110] dark:text-[#F4F3EF] text-balance-title">
              {isEn ? (
                <>
                  <MaskRevealLine delay={0.04}>Engineering AI</MaskRevealLine>
                  <MaskRevealLine delay={0.11}>
                    into{" "}
                    <span className="font-editorial-serif font-normal tracking-[-0.02em]">
                      Shipped
                    </span>
                  </MaskRevealLine>
                  <MaskRevealLine delay={0.18}>
                    Products
                    <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                  </MaskRevealLine>
                </>
              ) : (
                <>
                  <MaskRevealLine delay={0.04}>用工程化思维</MaskRevealLine>
                  <MaskRevealLine delay={0.11}>让 AI 产品</MaskRevealLine>
                  <MaskRevealLine delay={0.18}>
                    <span className="font-editorial-serif font-normal">真正落地</span>
                    <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                  </MaskRevealLine>
                </>
              )}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.26, ease: SWISS_EASE }}
              className="mt-6 text-base font-medium tracking-tight text-[#555550] sm:text-xl dark:text-[#A7A6A0]"
            >
              {isEn
                ? "AI Application Engineer · 7 Years Frontend Architecture · Changsha"
                : "AI 应用开发工程师 · 7 年前端架构 · 长沙"}
            </motion.p>

            {/* Inline Frosted Command Bar for Eric AI */}
            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.34, ease: SWISS_EASE }}
              onSubmit={handleHeroAskSubmit}
              className="mt-8 flex max-w-[540px] items-center gap-2 rounded-xl border border-black/12 bg-[#FAF9F6]/90 p-1.5 pl-4 shadow-[0_10px_28px_-16px_rgba(17,17,16,0.2)] transition-colors focus-within:border-[#111110]/40 dark:border-white/14 dark:bg-[#141418]/90 dark:focus-within:border-white/35"
            >
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder={
                  isEn
                    ? "Ask Eric AI about ForgeC, Long CoT, or Frontend Architecture..."
                    : "向 Eric AI 提问：ForgeC、Long CoT 平台或 7 年前端架构..."
                }
                aria-label={
                  isEn
                    ? "Ask Eric AI about projects or experience"
                    : "向 Eric AI 提问项目与经历"
                }
                className="h-10 min-w-0 flex-1 bg-transparent text-sm text-[#111110] placeholder:text-[#7E7E78] focus:outline-none dark:text-[#F4F3EF] dark:placeholder:text-[#72726C]"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                aria-label={isEn ? "Open Eric AI (Cmd+K)" : "打开 Eric AI 问答 (⌘K)"}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-[#ECEBE5] px-3 font-mono-num text-xs font-medium text-[#111110] whitespace-nowrap transition-colors duration-150 hover:border-[#FF4D1C] hover:bg-[#FF4D1C] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:border-white/12 dark:bg-[#1E1E24] dark:text-[#F4F3EF] dark:hover:border-[#FF5A2C] dark:hover:bg-[#FF5A2C]"
              >
                {heroQuery.trim() ? (isEn ? "Ask ↵" : "提问 ↵") : "⌘K"}
              </motion.button>
            </motion.form>
          </motion.div>

          {/* Right Interactive 3D AI Neural Astrolabe & Tensor Core */}
          <motion.div
            style={{ y: heroVisualY }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.68, ease: SWISS_EASE, delay: 0.1 }}
            className="flex flex-col items-center justify-center lg:col-span-5"
          >
            <TechCoreCanvas
              isDark={isDark}
              className="h-[320px] w-full sm:h-[400px] lg:h-[470px]"
            />
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          HERO BOTTOM RAZOR-THIN METRICS & QUICK PROJECT INDEX STRIP
         ============================================================ */}
      <div className="relative">
        <AnimatedHairline />
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-6 px-6 py-5 sm:px-10 lg:flex-row lg:items-center">
          {/* 4 Tabular Quantitative Metrics with Roll-Up Counters */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 lg:gap-x-10">
            {data.proofs.map((proof, idx) => (
              <motion.div
                key={proof.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.28 + idx * 0.06, ease: SWISS_EASE }}
                className="min-w-0"
              >
                <div className="flex items-baseline gap-1.5">
                  <CountUpMetric
                    value={proof.value}
                    className="font-mono-num text-xl font-bold tracking-tight text-[#111110] sm:text-2xl dark:text-[#F4F3EF]"
                  />
                </div>
                <div className="mt-0.5 text-xs text-[#555550] dark:text-[#A7A6A0]">
                  {proof.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Interactive 01 / 02 / 03 Quick Jump Index */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.42, ease: SWISS_EASE }}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/8 pt-4 text-xs lg:border-t-0 lg:pt-0 dark:border-white/8"
          >
            {quickIndexLabels.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => handleJumpToProject(idx)}
                className="group inline-flex items-center gap-1.5 text-left whitespace-nowrap transition-colors hover:text-[#FF4D1C] focus-visible:outline-none focus-visible:underline dark:hover:text-[#FF5A2C]"
              >
                <span className="font-mono-num font-semibold text-[#111110] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:text-[#FF4D1C] dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                  0{idx + 1}
                </span>
                <span className="text-[#555550] group-hover:text-[#111110] dark:text-[#A7A6A0] dark:group-hover:text-[#F4F3EF]">
                  {label}
                </span>
                {idx < quickIndexLabels.length - 1 && (
                  <span className="ml-2 text-black/20 dark:text-white/20" aria-hidden="true">
                    ·
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        </div>
        <AnimatedHairline delay={0.1} />
      </div>

      {/* ============================================================
          SECTION 2: SELECTED WORKS (Spring Active Index × Spotlight Stage)
         ============================================================ */}
      <section
        id="works"
        ref={worksSectionRef}
        className="scroll-mt-16 mx-auto max-w-[1360px] px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="flex items-baseline justify-between gap-4 pb-5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111110] sm:text-3xl dark:text-[#F4F3EF]">
            <MaskRevealLine inView>{isEn ? "Selected Works" : "代表项目"}</MaskRevealLine>
          </h2>
          <span className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
            01 — 0{data.projects.length}
          </span>
        </div>
        <AnimatedHairline />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Hairline-separated 01 / 02 / 03 Project Index with Spring Indicator */}
          <div className="divide-y divide-black/10 lg:col-span-6 dark:divide-white/10">
            {data.projects.map((proj, idx) => {
              const isActive = idx === activeWorkIdx;
              const metaLine = [
                ...proj.metrics.slice(0, 2),
                ...proj.tools.slice(0, 4),
              ].join(" · ");

              return (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.44, delay: idx * 0.08, ease: SWISS_EASE }}
                  onMouseEnter={() => setActiveWorkIdx(idx)}
                  className="relative py-7 transition-colors first:pt-8"
                >
                  {/* Spring-gliding vermilion hairline indicator along the active row top */}
                  {isActive && (
                    <motion.span
                      layoutId="active-work-rule"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-x-0 -top-px h-[2px] bg-[#FF4D1C] dark:bg-[#FF5A2C]"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveWorkIdx(idx)}
                    aria-expanded={isActive}
                    className="group flex w-full items-start gap-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] rounded-md"
                  >
                    <motion.span
                      animate={{ x: isActive ? 2 : 0 }}
                      transition={{ duration: 0.2, ease: SWISS_EASE }}
                      className={`font-mono-num text-xl font-medium leading-none pt-1 transition-colors duration-150 sm:text-2xl ${
                        isActive
                          ? "text-[#FF4D1C] dark:text-[#FF5A2C]"
                          : "text-[#7E7E78] group-hover:text-[#111110] dark:text-[#72726C] dark:group-hover:text-[#F4F3EF]"
                      }`}
                    >
                      0{idx + 1}
                    </motion.span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`font-display text-xl font-bold leading-[1.2] tracking-tight transition-colors duration-150 sm:text-[26px] text-balance-title ${
                          isActive
                            ? "text-[#111110] dark:text-[#F4F3EF]"
                            : "text-[#7E7E78] group-hover:text-[#111110] dark:text-[#72726C] dark:group-hover:text-[#F4F3EF]"
                        }`}
                      >
                        {proj.name}
                      </h3>
                      <p
                        className={`mt-2.5 text-xs leading-relaxed transition-colors sm:text-sm ${
                          isActive
                            ? "text-[#555550] dark:text-[#A7A6A0]"
                            : "text-[#7E7E78]/85 dark:text-[#72726C]"
                        }`}
                      >
                        {metaLine}
                      </p>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        key={`${proj.id}-detail`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: SWISS_EASE }}
                        className="mt-4 pl-10 sm:pl-12"
                      >
                        <p className="text-sm leading-relaxed text-[#555550] dark:text-[#A7A6A0]">
                          {proj.summary}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => onOpenDrawer(proj)}
                            className="group/btn inline-flex items-center gap-1 text-[#111110] whitespace-nowrap transition-colors hover:text-[#FF4D1C] dark:text-[#F4F3EF] dark:hover:text-[#FF5A2C]"
                          >
                            <span>{isEn ? "Case Study" : "查看项目详情"}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLightbox(proj)}
                            className="inline-flex items-center gap-1 text-[#555550] whitespace-nowrap transition-colors hover:text-[#111110] dark:text-[#A7A6A0] dark:hover:text-[#F4F3EF]"
                          >
                            <span>{isEn ? "Inspect Architecture" : "放大架构图"}</span>
                            <Maximize2 className="h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Right Column: Scroll-Parallax Obsidian Architecture Stage with Cursor Spotlight */}
          {activeProject && (
            <motion.div
              style={{ y: stageParallaxY }}
              className="lg:sticky lg:top-24 lg:col-span-6 lg:pt-8"
            >
              <ObsidianSpotlightFrame className="rounded-xl border border-black/14 bg-[#101114] shadow-[0_24px_60px_-28px_rgba(17,17,16,0.45)] dark:border-white/14">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(activeProject)}
                  aria-label={
                    isEn
                      ? `Inspect architecture diagram for ${activeProject.name}`
                      : `放大查看 ${activeProject.name} 架构图`
                  }
                  className="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4D1C]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0E11] p-4 sm:p-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeProject.id}
                        initial={{ opacity: 0, y: 8, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.99 }}
                        transition={{ duration: 0.24, ease: SWISS_EASE }}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <ResilientImage
                          src={activeProject.image}
                          fallbackSrc={activeProject.coverFallback}
                          alt={activeProject.name}
                          title={activeProject.name}
                          className="h-full w-full rounded-md object-contain transition-transform duration-300 ease-out group-hover:scale-[1.025]"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Architectural Floating Action Button */}
                    <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-end p-4 sm:p-5">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-white/18 bg-[#18191E]/92 px-3.5 py-2 text-xs font-medium text-[#F4F3EF] shadow-lg transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-[#FF5A2C] group-hover:bg-[#FF5A2C] group-hover:text-white">
                        <span>{isEn ? "Inspect Architecture" : "查看架构图"}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </ObsidianSpotlightFrame>

              {/* Unboxed Caption Bar Underneath Stage */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#555550] dark:text-[#A7A6A0]">
                <span className="font-mono-num">
                  0{activeWorkIdx + 1} · {activeProject.role}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDrawer(activeProject)}
                  className="group inline-flex items-center gap-1 font-medium text-[#111110] whitespace-nowrap transition-colors hover:text-[#FF4D1C] dark:text-[#F4F3EF] dark:hover:text-[#FF5A2C]"
                >
                  <span>{isEn ? "Read full case study" : "阅读完整工程复盘"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ============================================================
          SECTION 3: DUAL-COLUMN SWISS LEDGER (Experience & Writing)
         ============================================================ */}
      <section id="experience" className="scroll-mt-16">
        <AnimatedHairline />
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-black/10 px-6 sm:px-10 lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-white/10">
          {/* Left Ledger: Experience */}
          <div className="py-16 lg:py-20 lg:pr-12">
            <div className="flex items-baseline justify-between gap-4 pb-6">
              <h2 className="font-display text-lg font-bold tracking-tight text-[#111110] dark:text-[#F4F3EF]">
                <MaskRevealLine inView>{isEn ? "Experience" : "工作经历"}</MaskRevealLine>
              </h2>
              <span className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                2018 — 2026
              </span>
            </div>

            <div className="divide-y divide-black/10 border-t border-black/10 dark:divide-white/10 dark:border-white/10">
              {data.experiences.map((exp, idx) => {
                const isExpanded = expandedExpIdx === idx;
                return (
                  <motion.div
                    key={exp.company}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.42, delay: idx * 0.08, ease: SWISS_EASE }}
                    className="py-5"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedExpIdx(isExpanded ? null : idx)}
                      aria-expanded={isExpanded}
                      className="group flex w-full items-baseline justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] rounded"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                        <span className="w-28 shrink-0 font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                          {exp.period}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="font-display text-sm font-semibold text-[#111110] transition-colors group-hover:text-[#FF4D1C] sm:text-[15px] dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                            {exp.company} — {exp.role}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#7E7E78] transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-[#FF4D1C]" : ""
                        }`}
                      />
                    </button>

                    <p className="mt-2 text-xs leading-6 text-[#555550] sm:pl-[136px] dark:text-[#A7A6A0]">
                      {exp.desc}
                    </p>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: SWISS_EASE }}
                          className="mt-4 space-y-4 sm:pl-[136px]"
                        >
                          {exp.achievements.length > 0 && (
                            <ul className="space-y-1.5 text-xs leading-6 text-[#555550] dark:text-[#A7A6A0]">
                              {exp.achievements.map((item) => (
                                <li key={item} className="flex items-start gap-2.5">
                                  <span
                                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FF4D1C]"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {exp.tech.length > 0 && (
                            <p className="font-mono-num text-[11px] text-[#7E7E78] dark:text-[#72726C]">
                              {exp.tech.join(" · ")}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Ledger: Recent Writing */}
          <div id="writing" className="scroll-mt-16 py-16 lg:py-20 lg:pl-12">
            <div className="flex items-baseline justify-between gap-4 pb-6">
              <h2 className="font-display text-lg font-bold tracking-tight text-[#111110] dark:text-[#F4F3EF]">
                <MaskRevealLine inView>{isEn ? "Writing" : "近期写作"}</MaskRevealLine>
              </h2>
              <a
                href={buildHref("/articles")}
                onClick={(e) => {
                  e.preventDefault();
                  navigateSpa(buildHref("/articles"));
                }}
                className="group inline-flex items-center gap-1 text-xs font-medium text-[#555550] whitespace-nowrap transition-colors hover:text-[#FF4D1C] dark:text-[#A7A6A0] dark:hover:text-[#FF5A2C]"
              >
                <span>
                  {isEn
                    ? `All ${articles.length || ""} posts`
                    : `全部 ${articles.length || ""} 篇文章`}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
              </a>
            </div>

            {articlesLoading && (
              <div className="divide-y divide-black/10 border-t border-black/10 dark:divide-white/10 dark:border-white/10">
                {["s1", "s2", "s3", "s4", "s5"].map((k) => (
                  <div key={k} className="flex items-center gap-6 py-4">
                    <div className="h-3.5 w-20 animate-pulse rounded bg-black/8 dark:bg-white/10" />
                    <div className="h-4 flex-1 animate-pulse rounded bg-black/8 dark:bg-white/10" />
                  </div>
                ))}
              </div>
            )}

            {!articlesLoading && articlesError && (
              <div className="border-t border-black/10 py-8 dark:border-white/10">
                <p className="text-xs text-[#555550] dark:text-[#A7A6A0]">{articlesError}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF4D1C] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isEn ? "Reload articles" : "重新加载"}</span>
                </button>
              </div>
            )}

            {!articlesLoading && !articlesError && (
              <div className="divide-y divide-black/10 border-t border-black/10 dark:divide-white/10 dark:border-white/10">
                {recentArticles.map((art, idx) => {
                  const href = buildHref(`/article/${encodeURIComponent(art.slug)}`);
                  return (
                    <motion.a
                      key={art.id}
                      href={href}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.36, delay: idx * 0.05, ease: SWISS_EASE }}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateSpa(href);
                      }}
                      className="group flex items-baseline gap-5 py-4 transition-colors"
                    >
                      <span className="w-24 shrink-0 font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                        {art.date || "—"}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-display text-sm font-medium text-[#111110] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#FF4D1C] sm:text-[15px] dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                        {isEn ? art.titleEn : art.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#7E7E78] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#FF4D1C] dark:text-[#72726C] dark:group-hover:text-[#FF5A2C]" />
                    </motion.a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: ENGINEERING PRINCIPLES & DIRECT CONTACT BAND
         ============================================================ */}
      <section id="about" className="scroll-mt-16">
        <AnimatedHairline />
        <div className="mx-auto max-w-[1360px] px-6 py-16 sm:px-10 sm:py-20">
          {/* 3-Column Hairline Principles with Staggered Reveal */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-black/10 dark:md:divide-white/10">
            {data.pillars.slice(0, 3).map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.44, delay: idx * 0.08, ease: SWISS_EASE }}
                className={`${idx === 0 ? "md:pr-8" : idx === 1 ? "md:px-8" : "md:pl-8"}`}
              >
                <span className="font-mono-num text-xs font-medium text-[#FF4D1C] dark:text-[#FF5A2C]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-[#111110] dark:text-[#F4F3EF]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#555550] dark:text-[#A7A6A0]">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Direct Contact Closing Row */}
          <div id="contact" className="scroll-mt-20 mt-16 pt-14">
            <AnimatedHairline className="mb-14" />
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                  {data.availabilityText}
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#111110] sm:text-4xl dark:text-[#F4F3EF] text-balance-title">
                  <MaskRevealLine inView>
                    {isEn ? (
                      <>
                        Ready to ship{" "}
                        <span className="font-editorial-serif font-normal">reliable</span> AI
                        products
                        <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                      </>
                    ) : (
                      <>
                        期待聊一聊{" "}
                        <span className="font-editorial-serif font-normal">AI 产品落地</span>{" "}
                        与合作
                        <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                      </>
                    )}
                  </MaskRevealLine>
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#555550] dark:text-[#A7A6A0]">
                  {data.contactLead}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticWrapper>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-md bg-[#111110] px-5 py-2.5 text-xs font-medium text-[#F4F3EF] whitespace-nowrap transition-colors duration-150 hover:bg-[#FF4D1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span className="font-mono-num">
                      {copiedEmail
                        ? isEn
                          ? "Copied wtiroo@163.com"
                          : "已复制 wtiroo@163.com"
                        : data.email}
                    </span>
                  </button>
                </MagneticWrapper>

                <MagneticWrapper>
                  <a
                    href={data.resumeUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-md border border-black/15 px-4 py-2.5 text-xs font-medium text-[#111110] whitespace-nowrap transition-colors duration-150 hover:border-[#111110] dark:border-white/15 dark:text-[#F4F3EF] dark:hover:border-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{isEn ? "Download Resume" : "下载简历"}</span>
                  </a>
                </MagneticWrapper>

                <MagneticWrapper>
                  <button
                    type="button"
                    onClick={() => openAskWithQuery()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-4 py-2.5 text-xs font-medium text-[#555550] whitespace-nowrap transition-colors duration-150 hover:border-[#FF4D1C] hover:text-[#FF4D1C] dark:border-white/15 dark:text-[#A7A6A0] dark:hover:border-[#FF5A2C] dark:hover:text-[#FF5A2C]"
                  >
                    <span>{isEn ? "Ask Eric AI" : "问 Eric AI"}</span>
                    <span className="font-mono-num text-[11px] opacity-75">⌘K</span>
                  </button>
                </MagneticWrapper>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
