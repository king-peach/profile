import type React from "react";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, Search } from "lucide-react";
import { ThemeProvider } from "../components/ThemeContext";
import { DesignSystemProvider, useDesignSystem } from "../design/DesignSystemContext";
import {
  navigateSpa,
  TAG_LABELS,
  useArticlesFeed,
  type ArticleSummary,
} from "../design/usePortfolioData";
import { ModernNav } from "../components/modern/ModernNav";
import { ModernFooter } from "../components/modern/ModernFooter";
import { FloatingDock } from "../components/modern/FloatingDock";
import { AnimatedHairline, MaskRevealLine } from "../components/modern/MotionPrimitives";
import ModernAsk from "../components/ask/ModernAsk";

const INITIAL_SHOW = 6;
const EASE = [0.16, 1, 0.3, 1] as const;

const ArticleListInner: React.FC = () => {
  const { isEn, buildHref } = useDesignSystem();
  const { articles, loading, error } = useArticlesFeed();

  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("all");
  const [year, setYear] = useState("all");
  const [pubOnly, setPubOnly] = useState(false);
  const [expandedYears, setExpandedYears] = useState<Record<string, boolean>>({});

  const tagSet = useMemo(() => {
    const set: string[] = ["all"];
    for (const a of articles) {
      if (a.tagCode && !set.includes(a.tagCode)) set.push(a.tagCode);
    }
    return set;
  }, [articles]);

  const yearCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of articles) {
      if (a.year && a.year !== "—") {
        counts[a.year] = (counts[a.year] || 0) + 1;
      }
    }
    return counts;
  }, [articles]);

  const yearSet = useMemo(() => Object.keys(yearCounts).sort(), [yearCounts]);
  const maxYearCount = useMemo(
    () => Math.max(1, ...Object.values(yearCounts)),
    [yearCounts]
  );

  const stats = useMemo(() => {
    const total = articles.length;
    const words = articles.reduce((sum, a) => sum + a.wordCount, 0);
    const dates = articles.map((a) => a.date).filter(Boolean);
    const minYear = dates.length ? dates[dates.length - 1].slice(0, 4) : "—";
    const maxYear = dates.length ? dates[0].slice(0, 4) : "—";
    const span = dates.length ? `${minYear} – ${maxYear}` : "—";
    const published = articles.filter((a) => a.published).length;
    return { total, words, span, published };
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (pubOnly && !a.published) return false;
      if (tag !== "all" && a.tagCode !== tag) return false;
      if (year !== "all" && a.year !== year) return false;
      if (q) {
        const hay = `${a.title} ${a.titleEn} ${a.summary} ${a.summaryEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, query, tag, year, pubOnly]);

  const featured = useMemo(() => {
    const pubs = articles.filter((a) => a.published);
    return { lead: pubs[0], side: pubs.slice(1, 4) };
  }, [articles]);

  const groups = useMemo(() => {
    const map: Record<string, ArticleSummary[]> = {};
    for (const a of filtered) {
      if (!map[a.year]) map[a.year] = [];
      map[a.year].push(a);
    }
    return Object.keys(map)
      .sort()
      .reverse()
      .map((gy) => ({ year: gy, items: map[gy] }));
  }, [filtered]);

  const isDefaultView = tag === "all" && year === "all" && !pubOnly && !query.trim();

  const resetFilters = () => {
    setQuery("");
    setTag("all");
    setYear("all");
    setPubOnly(false);
  };

  const articleHref = (slug: string) => buildHref(`/article/${encodeURIComponent(slug)}`);

  return (
    <div className="swiss-grain min-h-screen overflow-x-clip bg-[#F4F3EF] text-[#111110] transition-colors duration-200 dark:bg-[#0B0B0C] dark:text-[#F4F3EF]">
      <ModernNav active="blog" />

      <main className="swiss-grid-guides">
        {/* Editorial Header */}
        <section className="mx-auto max-w-[1360px] px-6 pb-10 pt-12 sm:px-10 sm:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="max-w-3xl"
          >
            <p className="font-mono-num text-xs text-[#FF4D1C] dark:text-[#FF5A2C]">
              {isEn ? "Writing · Archive" : "技术写作 · 全部档案"}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.5vw,4rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance-title">
              <MaskRevealLine delay={0.05}>
                {isEn ? (
                  <>
                    Engineering Notes &amp;{" "}
                    <span className="font-editorial-serif font-normal">Archive</span>
                    <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                  </>
                ) : (
                  <>
                    技术文章与
                    <span className="font-editorial-serif font-normal">实践复盘</span>
                    <span className="text-[#FF4D1C] dark:text-[#FF5A2C]">.</span>
                  </>
                )}
              </MaskRevealLine>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#555550] sm:text-base dark:text-[#A7A6A0]">
              {isEn
                ? "Notes on AI application engineering, frontend architecture, design patterns, and production troubleshooting — synced from Notion."
                : "记录 AI 应用落地、前端架构演进、设计模式与真实问题复盘——从 2019 年学习笔记延续至今。"}
            </p>
          </motion.div>
        </section>

        {loading && (
          <section className="border-t border-black/10 dark:border-white/10">
            <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-x divide-black/10 px-6 py-8 sm:px-10 lg:grid-cols-4 dark:divide-white/10">
              {["s1", "s2", "s3", "s4"].map((sk) => (
                <div key={sk} className="px-4 py-2">
                  <div className="h-7 w-16 animate-pulse rounded bg-black/8 dark:bg-white/10" />
                  <div className="mt-2 h-3 w-24 animate-pulse rounded bg-black/6 dark:bg-white/8" />
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading && error && (
          <section className="border-t border-black/10 dark:border-white/10">
            <div className="mx-auto max-w-[1360px] px-6 py-16 text-center sm:px-10">
              <p className="text-sm font-medium text-[#FF4D1C] dark:text-[#FF5A2C]">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#111110] px-4 py-2 text-xs font-medium text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#0B0B0C]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isEn ? "Reload" : "重新加载"}</span>
              </button>
            </div>
          </section>
        )}

        {!loading && !error && (
          <>
            {/* Full-Bleed Hairline Stats Strip */}
            <div className="relative">
              <AnimatedHairline />
              <div className="mx-auto grid max-w-[1360px] grid-cols-2 gap-y-6 px-6 py-6 sm:px-10 lg:grid-cols-4 lg:divide-x lg:divide-black/10 dark:lg:divide-white/10">
                {[
                  { value: String(stats.total), label: isEn ? "Total Posts" : "文章总数" },
                  {
                    value: `${(stats.words / 10000).toFixed(1)}w`,
                    label: isEn ? "Characters Written" : "累计字数",
                  },
                  { value: stats.span, label: isEn ? "Time Span" : "写作跨度" },
                  {
                    value: String(stats.published),
                    label: isEn ? "Published Featured" : "已发布精选",
                  },
                ].map((item, idx) => (
                  <div key={item.label} className={idx > 0 ? "lg:pl-8" : ""}>
                    <div className="font-mono-num text-2xl font-bold tracking-tight text-[#111110] sm:text-3xl dark:text-[#F4F3EF]">
                      {item.value}
                    </div>
                    <div className="mt-1 text-xs text-[#555550] dark:text-[#A7A6A0]">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
              <AnimatedHairline delay={0.1} />
            </div>

            {/* Interactive Year Bar Chart + Filters Band */}
            <section className="border-b border-black/10 dark:border-white/10">
              <div className="mx-auto max-w-[1360px] px-6 py-8 sm:px-10">
                {/* Year distribution */}
                <div className="flex flex-wrap items-end justify-between gap-6 border-b border-black/10 pb-6 dark:border-white/10">
                  <div className="flex flex-wrap items-end gap-4 sm:gap-6">
                    {yearSet.map((y) => {
                      const count = yearCounts[y] || 0;
                      const active = year === y;
                      const heightPx = Math.max(10, Math.round((count / maxYearCount) * 52));
                      return (
                        <button
                          key={y}
                          type="button"
                          onClick={() => setYear(active ? "all" : y)}
                          aria-pressed={active}
                          className="group flex flex-col items-center gap-1.5"
                        >
                          <span className="font-mono-num text-[11px] text-[#7E7E78] dark:text-[#72726C]">
                            {count}
                          </span>
                          <motion.span
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.36, ease: EASE }}
                            style={{ height: `${heightPx}px`, transformOrigin: "bottom" }}
                            className={`w-7 rounded-t-sm transition-colors ${
                              active
                                ? "bg-[#FF4D1C] dark:bg-[#FF5A2C]"
                                : "bg-black/18 group-hover:bg-[#111110] dark:bg-white/18 dark:group-hover:bg-[#F4F3EF]"
                            }`}
                          />
                          <span
                            className={`font-mono-num text-xs font-medium ${
                              active
                                ? "text-[#FF4D1C] dark:text-[#FF5A2C]"
                                : "text-[#555550] dark:text-[#A7A6A0]"
                            }`}
                          >
                            {y}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setYear("all")}
                    className={`rounded-md border px-3 py-1.5 font-mono-num text-xs font-medium whitespace-nowrap transition-colors ${
                      year === "all"
                        ? "border-[#111110] bg-[#111110] text-[#F4F3EF] dark:border-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#0B0B0C]"
                        : "border-black/12 text-[#555550] hover:border-[#111110] hover:text-[#111110] dark:border-white/14 dark:text-[#A7A6A0] dark:hover:border-white dark:hover:text-[#F4F3EF]"
                    }`}
                  >
                    {isEn ? `All Years · ${stats.total}` : `全部年份 · ${stats.total}`}
                  </button>
                </div>

                {/* Topic Segmented Tabs + Search Row */}
                <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tagSet.map((code) => {
                      const active = tag === code;
                      const label =
                        code === "all"
                          ? isEn
                            ? "All Topics"
                            : "全部主题"
                          : (isEn ? TAG_LABELS[code]?.en : TAG_LABELS[code]?.zh) || code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setTag(code)}
                          aria-pressed={active}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            active
                              ? "bg-[#FF4D1C] text-white dark:bg-[#FF5A2C]"
                              : "border border-black/10 text-[#555550] hover:border-black/30 hover:text-[#111110] dark:border-white/12 dark:text-[#A7A6A0] dark:hover:border-white/30 dark:hover:text-[#F4F3EF]"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="relative min-w-[220px] flex-1 sm:w-64">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E7E78]" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={
                          isEn ? "Search title or summary..." : "搜索文章标题或摘要..."
                        }
                        className="h-9 w-full rounded-md border border-black/12 bg-transparent pl-9 pr-3 text-xs text-[#111110] outline-none transition-colors placeholder:text-[#7E7E78] focus:border-[#111110] dark:border-white/14 dark:text-[#F4F3EF] dark:placeholder:text-[#72726C] dark:focus:border-[#F4F3EF]"
                      />
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={pubOnly}
                      onClick={() => setPubOnly((v) => !v)}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#555550] whitespace-nowrap dark:text-[#A7A6A0]"
                    >
                      <span
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          pubOnly
                            ? "bg-[#FF4D1C] dark:bg-[#FF5A2C]"
                            : "bg-black/15 dark:bg-white/20"
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                            pubOnly ? "translate-x-4" : "translate-x-1"
                          }`}
                        />
                      </span>
                      <span>{isEn ? "Published only" : "仅看已发布"}</span>
                    </button>

                    <span className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                      {isEn ? `${filtered.length} posts` : `共 ${filtered.length} 篇`}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Editorial Spread (Default Unfiltered View) */}
            {isDefaultView && featured.lead && (
              <section className="border-b border-black/10 dark:border-white/10">
                <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-black/10 px-6 sm:px-10 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-white/10">
                  <a
                    href={articleHref(featured.lead.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateSpa(articleHref(featured.lead.slug));
                    }}
                    className="group flex flex-col justify-between py-10 lg:col-span-7 lg:pr-10"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                        <span className="font-semibold text-[#FF4D1C] dark:text-[#FF5A2C]">
                          {featured.lead.tagLabel || (isEn ? "Featured" : "精选")}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{featured.lead.date}</span>
                        {featured.lead.wordCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {featured.lead.wordCount.toLocaleString()}
                              {isEn ? " chars" : " 字"}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-4 font-display text-2xl font-bold leading-snug tracking-tight transition-colors group-hover:text-[#FF4D1C] sm:text-3xl dark:group-hover:text-[#FF5A2C]">
                        {isEn ? featured.lead.titleEn : featured.lead.title}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-[#555550] dark:text-[#A7A6A0]">
                        {(isEn ? featured.lead.summaryEn : featured.lead.summary) || "—"}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111110] group-hover:text-[#FF4D1C] dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                      <span>{isEn ? "Read article" : "阅读全文"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                  </a>

                  <div className="flex flex-col divide-y divide-black/10 lg:col-span-5 lg:pl-10 dark:divide-white/10">
                    {featured.side.map((art) => (
                      <a
                        key={art.id}
                        href={articleHref(art.slug)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateSpa(articleHref(art.slug));
                        }}
                        className="group flex flex-1 flex-col justify-center py-6 transition-colors"
                      >
                        <div className="font-mono-num text-[11px] text-[#7E7E78] dark:text-[#72726C]">
                          {art.date} · {art.tagLabel || "—"} · {art.wordCount.toLocaleString()}
                          {isEn ? " chars" : " 字"}
                        </div>
                        <div className="mt-1.5 font-display text-sm font-bold leading-snug text-[#111110] transition-colors group-hover:text-[#FF4D1C] sm:text-base dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                          {isEn ? art.titleEn : art.title}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Swiss Ledger Grouped by Year */}
            <section className="mx-auto max-w-[1360px] px-6 py-14 sm:px-10 sm:py-16">
              {groups.length === 0 ? (
                <div className="border-y border-black/10 py-14 text-center dark:border-white/10">
                  <p className="text-sm font-medium text-[#555550] dark:text-[#A7A6A0]">
                    {isEn
                      ? "No articles match your current filters."
                      : "未找到符合当前筛选条件的文章。"}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#111110] px-4 py-2 text-xs font-medium text-[#F4F3EF] hover:bg-[#FF4D1C] dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{isEn ? "Reset Filters" : "重置筛选条件"}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-14">
                  {groups.map(({ year: gy, items }) => {
                    const expanded = expandedYears[gy] ?? false;
                    const shown = expanded ? items : items.slice(0, INITIAL_SHOW);
                    const hidden = items.length - INITIAL_SHOW;

                    return (
                      <div key={gy}>
                        <div className="flex items-baseline gap-3 border-b border-black/15 pb-3 dark:border-white/15">
                          <h2 className="font-mono-num text-2xl font-bold text-[#111110] dark:text-[#F4F3EF]">
                            {gy}
                          </h2>
                          <span className="font-mono-num text-xs text-[#7E7E78] dark:text-[#72726C]">
                            {items.length} {isEn ? "posts" : "篇"}
                          </span>
                        </div>

                        <div className="divide-y divide-black/10 dark:divide-white/10">
                          {shown.map((art) => (
                            <a
                              key={art.id}
                              href={articleHref(art.slug)}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateSpa(articleHref(art.slug));
                              }}
                              className="group grid grid-cols-1 items-baseline gap-2 py-4 transition-colors sm:grid-cols-12"
                            >
                              <span className="font-mono-num text-xs text-[#7E7E78] sm:col-span-2 dark:text-[#72726C]">
                                {art.date || "—"}
                              </span>
                              <span className="font-display text-sm font-semibold text-[#111110] transition-colors group-hover:text-[#FF4D1C] sm:col-span-6 sm:text-[15px] dark:text-[#F4F3EF] dark:group-hover:text-[#FF5A2C]">
                                {isEn ? art.titleEn : art.title}
                              </span>
                              <span className="flex flex-wrap items-center gap-2 font-mono-num text-xs text-[#7E7E78] sm:col-span-4 sm:justify-end dark:text-[#72726C]">
                                <span>{art.tagLabel || (isEn ? "Note" : "笔记")}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {art.wordCount.toLocaleString()}
                                  {isEn ? " chars" : " 字"}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    art.published
                                      ? "font-semibold text-[#FF4D1C] dark:text-[#FF5A2C]"
                                      : ""
                                  }
                                >
                                  {art.published
                                    ? isEn
                                      ? "Published"
                                      : "已发布"
                                    : isEn
                                      ? "Draft"
                                      : "草稿"}
                                </span>
                              </span>
                            </a>
                          ))}
                        </div>

                        {items.length > INITIAL_SHOW && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedYears((prev) => ({ ...prev, [gy]: !prev[gy] }))
                            }
                            className="mt-3 w-full border-t border-black/10 py-3 font-mono-num text-xs font-medium text-[#555550] transition-colors hover:text-[#FF4D1C] dark:border-white/10 dark:text-[#A7A6A0] dark:hover:text-[#FF5A2C]"
                          >
                            {expanded
                              ? isEn
                                ? "Collapse"
                                : "收起"
                              : isEn
                                ? `Show ${hidden} more`
                                : `展开其余 ${hidden} 篇`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <ModernFooter />
      <FloatingDock />
      <ModernAsk />
    </div>
  );
};

export default function ArticleList() {
  return (
    <ThemeProvider>
      <DesignSystemProvider>
        <ArticleListInner />
      </DesignSystemProvider>
    </ThemeProvider>
  );
}
