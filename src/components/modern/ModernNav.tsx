import type React from "react";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useDesignSystem } from "../../design/DesignSystemContext";
import { navigateSpa } from "../../design/usePortfolioData";
import { MagneticWrapper, ScrollProgressHairline } from "./MotionPrimitives";

interface ModernNavProps {
  active?: "home" | "works" | "experience" | "blog" | "guide";
}

export const ModernNav: React.FC<ModernNavProps> = ({ active = "home" }) => {
  const { isEn, buildHref } = useDesignSystem();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { key: "works", label: isEn ? "Works" : "项目", href: "/#works", isRoute: false },
    { key: "experience", label: isEn ? "Experience" : "经历", href: "/#experience", isRoute: false },
    { key: "blog", label: isEn ? "Writing" : "文章", href: "/articles", isRoute: true },
    { key: "guide", label: isEn ? "Guide" : "指南", href: "/guide", isRoute: true },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, isRoute: boolean) => {
    setMobileOpen(false);
    if (isRoute) {
      e.preventDefault();
      navigateSpa(buildHref(href));
      return;
    }
    if (href.startsWith("/#")) {
      const targetId = href.slice(2);
      const isHome = window.location.pathname === "/" || window.location.pathname === "";
      if (isHome) {
        e.preventDefault();
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        e.preventDefault();
        navigateSpa(buildHref("/"));
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 120);
      }
    }
  };

  const handlePrimaryCta = () => {
    setMobileOpen(false);
    const isHome = window.location.pathname === "/" || window.location.pathname === "";
    if (isHome) {
      const el = document.getElementById("contact");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigateSpa(buildHref("/"));
      setTimeout(() => {
        const el = document.getElementById("contact");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F4F3EF]/95 transition-colors duration-200 dark:border-white/10 dark:bg-[#0B0B0C]/95">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-8 px-6 sm:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href={buildHref("/")}
          onClick={(e) => {
            e.preventDefault();
            navigateSpa(buildHref("/"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="font-display text-sm font-extrabold tracking-[0.04em] text-[#111110] whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] focus-visible:ring-offset-2 dark:text-[#F4F3EF] rounded"
        >
          {isEn ? "Eric Wang" : "王涛"}
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label={isEn ? "Primary navigation" : "主导航"} className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => {
            const isActive = active === item.key;
            return (
              <a
                key={item.key}
                href={item.isRoute ? buildHref(item.href) : item.href}
                onClick={(e) => handleNavClick(e, item.href, item.isRoute)}
                className={`group relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? "text-[#111110] font-semibold dark:text-[#F4F3EF]"
                    : "text-[#555550] hover:text-[#111110] dark:text-[#A7A6A0] dark:hover:text-[#F4F3EF]"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-[#FF4D1C] transition-transform duration-200 dark:bg-[#FF5A2C] ${
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action with subtle magnetic physics */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticWrapper className="hidden sm:inline-flex">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex items-center justify-center rounded-md border border-[#111110] bg-[#111110] px-4 py-1.5 text-xs font-medium text-[#F4F3EF] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#FF4D1C] hover:bg-[#FF4D1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D1C] focus-visible:ring-offset-2 dark:border-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:border-[#FF5A2C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
            >
              {isEn ? "Get in Touch" : "联系合作"}
            </button>
          </MagneticWrapper>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? (isEn ? "Close menu" : "关闭菜单") : isEn ? "Open menu" : "打开菜单"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-black/15 text-[#111110] md:hidden dark:border-white/15 dark:text-[#F4F3EF]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scrolltide-inspired razor-thin scroll progress indicator */}
      <ScrollProgressHairline />

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-black/10 bg-[#F4F3EF] md:hidden dark:border-white/10 dark:bg-[#0B0B0C]"
          >
            <div className="mx-auto flex max-w-[1360px] flex-col divide-y divide-black/8 px-6 py-2 dark:divide-white/8">
              {navLinks.map((item) => (
                <a
                  key={item.key}
                  href={item.isRoute ? buildHref(item.href) : item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.isRoute)}
                  className="flex min-h-[44px] items-center text-sm font-medium text-[#111110] dark:text-[#F4F3EF]"
                >
                  {item.label}
                </a>
              ))}
              <div className="py-3">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#111110] text-sm font-medium text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#0B0B0C]"
                >
                  {isEn ? "Get in Touch" : "联系合作"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
