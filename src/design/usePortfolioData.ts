import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDesignSystem } from "./DesignSystemContext";

export interface ProofMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceCompany {
  company: string;
  role: string;
  period: string;
  desc: string;
  responsibilities: string[];
  achievements: string[];
  tech: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  shortName: string;
  role: string;
  summary: string;
  description: string;
  highlights: string[];
  metrics: string[];
  tools: string[];
  image: string;
  imageZh?: string;
  coverFallback?: string;
  link?: string;
  linkText?: string;
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface NotionRichText {
  plain_text?: string;
  text?: { content?: string };
}

export interface NotionProperty {
  type: string;
  title?: NotionRichText[];
  rich_text?: NotionRichText[];
  select?: { name?: string; color?: string };
  multi_select?: { name?: string; color?: string }[];
  date?: { start?: string };
  status?: { name?: string };
}

export interface NotionPage {
  object: string;
  id: string;
  url?: string;
  urlSlug?: string;
  created_time?: string;
  last_edited_time?: string;
  properties?: Record<string, NotionProperty>;
  content_markdown?: string;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  tagCode: string | null;
  tagLabel: string;
  date: string;
  year: string;
  timestamp: number;
  wordCount: number;
  published: boolean;
}

export const TAG_LABELS: Record<string, { zh: string; en: string }> = {
  FrontEndEngineering: { zh: "前端工程化", en: "Front-end Engineering" },
  DesignPattern: { zh: "设计模式", en: "Design Patterns" },
  ProblemsReview: { zh: "疑难复盘", en: "Problems Review" },
  Notes: { zh: "随笔", en: "Notes" },
  JavaScript: { zh: "JS 基础", en: "JavaScript" },
};

const TAG_CODE_MAP: Record<string, string> = {
  "Front-end Engineering": "FrontEndEngineering",
  前端工程化: "FrontEndEngineering",
  DesignPattern: "DesignPattern",
  设计模式: "DesignPattern",
  "Problems Review": "ProblemsReview",
  疑难问题复盘: "ProblemsReview",
  Notes: "Notes",
  随笔: "Notes",
  JavaScript: "JavaScript",
  JS基础: "JavaScript",
};

function getPlainText(item: NotionRichText): string {
  return item.plain_text || item.text?.content || "";
}

function extractTitle(p: NotionPage, fallbackMarkdown?: string): string {
  const props = p.properties || {};
  for (const key of Object.keys(props)) {
    const prop = props[key];
    if (prop?.type === "title" && Array.isArray(prop.title) && prop.title.length > 0) {
      const text = prop.title.map(getPlainText).join("");
      if (text) return text;
    }
  }
  if (fallbackMarkdown) {
    const m = fallbackMarkdown.match(/^#{1,2}\s+(.+)$/m);
    if (m) return m[1].trim();
  }
  return "Untitled";
}

function extractTextProp(prop?: NotionProperty): string {
  if (!prop) return "";
  if (prop.type === "rich_text") return prop.rich_text?.map(getPlainText).join("") || "";
  if (prop.type === "title") return prop.title?.map(getPlainText).join("") || "";
  return "";
}

function getEffectiveDate(p: NotionPage): string {
  const props = p.properties || {};
  const dp = props.PublishDate || props.发布日期 || props.日期 || props.Date;
  const raw = (dp?.type === "date" ? dp.date?.start : null) || p.last_edited_time || p.created_time || "";
  return raw;
}

function getTagInfo(p: NotionPage): { code: string | null; label: string } {
  const props = p.properties || {};
  const prop = props.Tags || props.标签 || props.tags;
  if (prop?.type === "select" && prop.select?.name) {
    const label = prop.select.name;
    return { code: TAG_CODE_MAP[label] || label, label };
  }
  if (prop?.type === "multi_select" && prop.multi_select && prop.multi_select.length > 0) {
    const label = prop.multi_select[0].name || "";
    return { code: TAG_CODE_MAP[label] || label || null, label };
  }
  return { code: null, label: "" };
}

function isPublished(p: NotionPage): boolean {
  const st = p.properties?.Published;
  return st?.type === "status" && st.status?.name === "Published";
}

// Module-level cache so switching prototypes or pages is instant
let cachedArticlesPromise: Promise<ArticleSummary[]> | null = null;

function fetchAllArticles(): Promise<ArticleSummary[]> {
  if (cachedArticlesPromise) return cachedArticlesPromise;
  cachedArticlesPromise = (async () => {
    const [listRes, contentRes] = await Promise.all([
      fetch("/data/articles.json"),
      fetch("/data/articles-content.json").catch(() => null),
    ]);
    if (!listRes.ok) {
      throw new Error(`Failed to fetch articles (${listRes.status})`);
    }
    const listJson = await listRes.json();
    const contentMap: Record<string, string> = {};
    if (contentRes?.ok) {
      try {
        const contentJson = await contentRes.json();
        const articlesObj = contentJson.articles || {};
        for (const id of Object.keys(articlesObj)) {
          if (articlesObj[id]?.content_markdown) {
            contentMap[id] = articlesObj[id].content_markdown;
          }
        }
      } catch {
        /* ignore optional content parse failure */
      }
    }

    const pages: NotionPage[] = (listJson.results || []).filter((r: NotionPage) => r.object === "page");
    const parsed: ArticleSummary[] = pages.map((p) => {
      const props = p.properties || {};
      const md = contentMap[p.id] || p.content_markdown || "";
      const title = extractTitle(p, md);
      const slugTitle = extractTextProp(props.slug || props.Slug || props.SLUG);
      const summary = extractTextProp(
        props.summary || props.摘要 || props.Summary || props.描述 || props.Description
      );
      const summaryEn = extractTextProp(props.summaryEn || props.SummaryEn || props.SummaryEN);
      const tagInfo = getTagInfo(p);
      const rawDate = getEffectiveDate(p);
      const date = rawDate ? rawDate.slice(0, 10) : "";
      const timestamp = rawDate ? new Date(rawDate).getTime() || 0 : 0;
      const wordCount = md ? md.replace(/\s/g, "").length : 0;

      return {
        id: p.id,
        slug: p.urlSlug || p.id,
        title,
        titleEn: slugTitle || title,
        summary,
        summaryEn: summaryEn || summary,
        tagCode: tagInfo.code,
        tagLabel: tagInfo.label,
        date,
        year: date ? date.slice(0, 4) : "—",
        timestamp,
        wordCount,
        published: isPublished(p),
      };
    });

    parsed.sort((a, b) => b.timestamp - a.timestamp);
    return parsed;
  })().catch((err) => {
    cachedArticlesPromise = null;
    throw err;
  });

  return cachedArticlesPromise;
}

export function navigateSpa(target: string): void {
  if (typeof (window as unknown as { navigateTo?: (p: string) => void }).navigateTo === "function") {
    (window as unknown as { navigateTo: (p: string) => void }).navigateTo(target);
  } else {
    window.location.href = target;
  }
}

export function useArticlesFeed() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchAllArticles()
      .then((list) => {
        if (!alive) return;
        setArticles(list);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Failed to load articles");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { articles, loading, error };
}

const COVER_FALLBACKS = [
  "/projects/enterprise-ai-training.jpg",
  "/projects/long-cot-annotation.jpg",
  "/projects/forgec.jpg",
];

const SHORT_NAMES_ZH = ["企业级 AI 训练与推理平台", "Long CoT 思维链标注平台", "ForgeC AI 转译引擎"];
const SHORT_NAMES_EN = ["AI Training & Inference Platform", "Long CoT Annotation Platform", "ForgeC AI Transpiler"];

export function usePortfolioData() {
  const { t } = useTranslation();
  const { isEn } = useDesignSystem();

  const proofs = useMemo(() => {
    const raw = t("hero.proofs", { returnObjects: true });
    return Array.isArray(raw) ? (raw as ProofMetric[]) : [];
  }, [t]);

  const experiences = useMemo(() => {
    const raw = t("experience.companies", { returnObjects: true });
    return Array.isArray(raw) ? (raw as ExperienceCompany[]) : [];
  }, [t]);

  const projects = useMemo(() => {
    const raw = t("projects.items", { returnObjects: true });
    if (!Array.isArray(raw)) return [];
    return (raw as Omit<ProjectItem, "id" | "shortName">[]).map((item, idx) => ({
      ...item,
      id: `project-${idx + 1}`,
      shortName: (isEn ? SHORT_NAMES_EN[idx] : SHORT_NAMES_ZH[idx]) || item.name,
      image: isEn ? item.image : item.imageZh || item.image,
      coverFallback: COVER_FALLBACKS[idx],
      metrics: Array.isArray(item.metrics) ? item.metrics : [],
      highlights: Array.isArray(item.highlights) ? item.highlights : [],
      tools: Array.isArray(item.tools) ? item.tools : [],
    }));
  }, [t, isEn]);

  const pillars = useMemo(() => {
    const raw = t("about.cards", { returnObjects: true });
    return Array.isArray(raw) ? (raw as AboutPillar[]) : [];
  }, [t]);

  const aboutFacts = useMemo(() => {
    const raw = t("about.facts", { returnObjects: true });
    return Array.isArray(raw) ? (raw as string[]) : [];
  }, [t]);

  const resumeUrl = isEn ? "/resume/eric-wang-resume-en.md" : "/resume/eric-wang-resume-zh.md";

  const coreSkills = useMemo(
    () =>
      isEn
        ? [
            "AI Agent & Prompt Engineering",
            "LLM Application Delivery",
            "React & TypeScript",
            "Vue 2/3 & Micro-Frontends",
            "Node.js & FastAPI",
            "Docker & Kubernetes",
          ]
        : [
            "AI Agent 与 Prompt 工程",
            "LLM 应用全链路落地",
            "React / TypeScript 架构",
            "Vue 2/3 与微前端治理",
            "Node.js / FastAPI 全栈",
            "Docker / Kubernetes 部署",
          ],
    [isEn]
  );

  return {
    isEn,
    name: isEn ? "Eric Wang" : "王涛",
    roleTitle: isEn ? "AI Application Developer · 7 Yrs Frontend Architecture" : "AI 应用开发工程师 · 7 年前端架构背景",
    location: isEn ? "Changsha, China" : "中国 · 长沙",
    availabilityText: isEn ? "Open to full-time roles & AI delivery projects" : "开放全职机会与 AI 落地合作",
    email: "wtiroo@163.com",
    githubUrl: "https://github.com/king-peach",
    yuqueUrl: "https://www.yuque.com/wpeach",
    avatarUrl: "/avatar01.jpg",
    resumeUrl,
    proofs,
    experiences,
    projects,
    pillars,
    aboutFacts,
    coreSkills,
    aboutLead: t("about.lead"),
    aboutPara1: t("about.para1"),
    aboutPara2: t("about.para2"),
    contactLead: t("contact.lead"),
  };
}
