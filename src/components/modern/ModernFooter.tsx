import type React from "react";
import { useDesignSystem } from "../../design/DesignSystemContext";
import { navigateSpa, usePortfolioData } from "../../design/usePortfolioData";

export const ModernFooter: React.FC = () => {
  const { isEn, buildHref } = useDesignSystem();
  const data = usePortfolioData();

  return (
    <footer className="border-t border-black/10 pb-24 pt-10 dark:border-white/10">
      <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center sm:px-10">
        <div className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
          {isEn
            ? "© 2026 Eric Wang · AI Application Engineer · Changsha"
            : "© 2026 王涛 · AI 应用开发工程师 · 中国长沙"}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#555550] dark:text-[#A7A6A0]">
          <a
            href={buildHref("/articles")}
            onClick={(e) => {
              e.preventDefault();
              navigateSpa(buildHref("/articles"));
            }}
            className="whitespace-nowrap transition-colors hover:text-[#111110] dark:hover:text-[#F4F3EF]"
          >
            {isEn ? "Writing" : "技术文章"}
          </a>
          <a
            href={buildHref("/guide")}
            onClick={(e) => {
              e.preventDefault();
              navigateSpa(buildHref("/guide"));
            }}
            className="whitespace-nowrap transition-colors hover:text-[#111110] dark:hover:text-[#F4F3EF]"
          >
            {isEn ? "Guide" : "指南"}
          </a>
          <a
            href={data.resumeUrl}
            download
            className="whitespace-nowrap transition-colors hover:text-[#111110] dark:hover:text-[#F4F3EF]"
          >
            {isEn ? "Resume" : "下载简历"}
          </a>
          <a
            href={data.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap transition-colors hover:text-[#111110] dark:hover:text-[#F4F3EF]"
          >
            GitHub
          </a>
          <a
            href={data.yuqueUrl}
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap transition-colors hover:text-[#111110] dark:hover:text-[#F4F3EF]"
          >
            {isEn ? "Yuque" : "语雀"}
          </a>
        </div>
      </div>
    </footer>
  );
};
