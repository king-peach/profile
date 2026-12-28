import type React from "react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Layers, Maximize2, X } from "lucide-react";
import { useDesignSystem } from "../../design/DesignSystemContext";
import type { ProjectItem } from "../../design/usePortfolioData";

/* ============================================================
   ResilientImage — never renders a broken image box
   ============================================================ */
interface ResilientImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  title?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  fallbackSrc,
  alt,
  className = "",
  title,
}) => {
  const [activeSrc, setActiveSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-[#15161A] p-6 text-center text-[#A7A6A0] ${className}`}
      >
        <Layers className="h-7 w-7 text-[#72726C]" />
        <span className="max-w-[260px] text-xs font-medium">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      className={className}
      onError={() => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
          setActiveSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
};

/* ============================================================
   ArchitectureLightbox — fullscreen obsidian diagram inspector
   ============================================================ */
export const ArchitectureLightbox: React.FC<{
  project: ProjectItem | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  const { isEn } = useDesignSystem();

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.dialog
          open
          aria-modal="true"
          aria-label={project.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/82 p-4 sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/14 bg-[#101114] text-[#F4F3EF] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-bold text-[#F4F3EF]">{project.name}</h3>
                <p className="mt-0.5 truncate font-mono-num text-xs text-[#A7A6A0]">
                  {project.role}
                  {project.metrics.length > 0 ? ` · ${project.metrics.join(" · ")}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isEn ? "Close architecture preview" : "关闭架构图预览"}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#F4F3EF] transition-colors hover:border-[#FF5A2C] hover:bg-[#FF5A2C] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-[#0A0B0D] p-4 sm:p-6">
              <ResilientImage
                src={project.image}
                fallbackSrc={project.coverFallback}
                alt={project.name}
                title={project.name}
                className="mx-auto max-h-[72vh] w-auto rounded-lg object-contain"
              />
            </div>
          </motion.div>
        </motion.dialog>
      )}
    </AnimatePresence>
  );
};

/* ============================================================
   ProjectDetailDrawer — Neo-Swiss slide-over case study panel
   ============================================================ */
export const ProjectDetailDrawer: React.FC<{
  project: ProjectItem | null;
  onClose: () => void;
  onZoomImage: (p: ProjectItem) => void;
}> = ({ project, onClose, onZoomImage }) => {
  const { isEn } = useDesignSystem();

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.dialog
          open
          aria-modal="true"
          aria-label={project.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[65] m-0 flex h-full max-h-none w-full max-w-none justify-end border-0 bg-black/55 p-0 text-inherit"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-black/12 bg-[#F4F3EF] text-[#111110] shadow-2xl dark:border-white/12 dark:bg-[#0B0B0C] dark:text-[#F4F3EF]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-black/10 bg-[#F4F3EF]/95 px-6 py-4 dark:border-white/10 dark:bg-[#0B0B0C]/95">
              <span className="font-mono-num text-xs font-medium text-[#FF4D1C] dark:text-[#FF5A2C]">
                {isEn ? "Case Study" : "项目深潜"}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={isEn ? "Close drawer" : "关闭详情"}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-black/12 text-[#111110] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C] dark:border-white/14 dark:text-[#F4F3EF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-8 p-6 sm:p-8">
              <div>
                <p className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">{project.role}</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl text-balance-title">
                  {project.name}
                </h2>
                {project.metrics.length > 0 && (
                  <p className="mt-3 font-mono-num text-xs text-[#555550] dark:text-[#A7A6A0]">
                    {project.metrics.join("  ·  ")}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onZoomImage(project)}
                className="group relative block w-full overflow-hidden rounded-xl border border-black/12 bg-[#101114] text-left dark:border-white/14"
              >
                <ResilientImage
                  src={project.image}
                  fallbackSrc={project.coverFallback}
                  alt={project.name}
                  title={project.name}
                  className="aspect-[16/10] w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/80 px-3 py-1.5 text-xs font-medium text-[#F4F3EF]">
                  <Maximize2 className="h-3.5 w-3.5" />
                  {isEn ? "Inspect Architecture" : "放大查看架构图"}
                </span>
              </button>

              <div className="border-t border-black/10 pt-6 dark:border-white/10">
                <h3 className="text-sm font-semibold">{isEn ? "Overview" : "项目背景与方案"}</h3>
                <p className="mt-2.5 text-sm leading-7 text-[#555550] dark:text-[#A7A6A0]">
                  {project.description}
                </p>
              </div>

              <div className="border-t border-black/10 pt-6 dark:border-white/10">
                <h3 className="text-sm font-semibold">{isEn ? "Engineering Highlights" : "核心工程亮点"}</h3>
                <ul className="mt-3 divide-y divide-black/8 dark:divide-white/8">
                  {project.highlights.map((h, i) => (
                    <li
                      key={h}
                      className="flex items-start gap-4 py-3 text-sm leading-6 text-[#555550] dark:text-[#A7A6A0]"
                    >
                      <span className="font-mono-num text-xs font-medium text-[#FF4D1C] dark:text-[#FF5A2C] pt-1">
                        0{i + 1}
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-black/10 pt-6 dark:border-white/10">
                <div className="text-xs font-medium text-[#7E7E78] dark:text-[#72726C]">
                  {isEn ? "Technology Stack" : "核心技术栈"}
                </div>
                <p className="mt-2 font-mono-num text-sm text-[#111110] dark:text-[#F4F3EF]">
                  {project.tools.join(" · ")}
                </p>
              </div>

              {project.link && (
                <div className="pt-2">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#111110] px-5 py-2.5 text-sm font-medium text-[#F4F3EF] transition-colors hover:bg-[#FF4D1C] dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
                  >
                    <span>{isEn ? "View on Upwork" : "在 Upwork 查看案例"}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.dialog>
      )}
    </AnimatePresence>
  );
};
