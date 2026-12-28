import type React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Command, Moon, Sun } from "lucide-react";
import { useDesignSystem } from "../../design/DesignSystemContext";
import { SWISS_EASE } from "./MotionPrimitives";

const SPRING_TAP = { type: "spring" as const, stiffness: 420, damping: 24 };

export const FloatingDock: React.FC = () => {
  const { isDark, toggleTheme, isEn, toggleLang, openAskWithQuery } = useDesignSystem();

  return (
    <motion.nav
      aria-label={isEn ? "Quick site controls" : "快捷工具栏"}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25, ease: SWISS_EASE }}
      className="fixed bottom-4 left-1/2 z-40 flex h-11 -translate-x-1/2 items-center gap-1 rounded-full border border-black/12 bg-[#FAF9F6]/95 px-2 shadow-[0_12px_34px_-12px_rgba(17,17,16,0.22)] transition-colors duration-200 dark:border-white/14 dark:bg-[#141418]/95 dark:shadow-[0_14px_38px_-12px_rgba(0,0,0,0.75)]"
    >
      {/* Theme Toggle with crisp spring icon rotation */}
      <motion.button
        type="button"
        onClick={toggleTheme}
        whileHover={{ y: -1.5, scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        transition={SPRING_TAP}
        aria-label={
          isDark
            ? isEn
              ? "Switch to light mode"
              : "切换浅色模式"
            : isEn
              ? "Switch to dark mode"
              : "切换深色模式"
        }
        title={isDark ? (isEn ? "Light mode" : "浅色模式") : isEn ? "Dark mode" : "深色模式"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#555550] transition-colors duration-150 hover:bg-black/[0.06] hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:text-[#A7A6A0] dark:hover:bg-white/[0.08] dark:hover:text-[#F4F3EF]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "sun" : "moon"}
            initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16, ease: SWISS_EASE }}
            className="inline-flex items-center justify-center"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      {/* Language Toggle */}
      <motion.button
        type="button"
        onClick={toggleLang}
        whileHover={{ y: -1.5, scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        transition={SPRING_TAP}
        aria-label={isEn ? "Switch language to Chinese" : "切换为英文"}
        className="inline-flex h-8 items-center justify-center rounded-full px-2.5 font-mono-num text-[11px] font-medium text-[#555550] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-black/[0.06] hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:text-[#A7A6A0] dark:hover:bg-white/[0.08] dark:hover:text-[#F4F3EF]"
      >
        中 / EN
      </motion.button>

      <span className="mx-0.5 h-4 w-px bg-black/10 dark:bg-white/12" aria-hidden="true" />

      {/* Cmd+K AI Assistant Trigger */}
      <motion.button
        type="button"
        onClick={() => openAskWithQuery()}
        whileHover={{ y: -1.5, scale: 1.03 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_TAP}
        aria-label={isEn ? "Open Eric AI assistant (Cmd+K)" : "打开 Eric AI 问答助手 (⌘K)"}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#111110] px-3 text-[11px] font-medium text-[#F4F3EF] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#FF4D1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
      >
        <Command className="h-3 w-3" />
        <span className="font-mono-num">K</span>
        <span className="hidden sm:inline">{isEn ? "Ask AI" : "问 AI"}</span>
      </motion.button>

      {/* Scroll to Top */}
      <motion.button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        whileHover={{ y: -2, scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        transition={SPRING_TAP}
        aria-label={isEn ? "Back to top" : "回到顶部"}
        title={isEn ? "Back to top" : "回到顶部"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#555550] transition-colors duration-150 hover:bg-black/[0.06] hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] dark:text-[#A7A6A0] dark:hover:bg-white/[0.08] dark:hover:text-[#F4F3EF]"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </motion.button>
    </motion.nav>
  );
};
