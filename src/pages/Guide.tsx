import React, { useEffect, useMemo, useState } from "react";
import { InkProvider, InkNav, InkFooter } from "../styles/ink";
import { useTranslation } from "react-i18next";
import "../styles/ink.css";

/* ============================================================
   高性价比人生指南 — 静态专栏 /guide
   数据: public/data/guide.json (from HowToLiveBetter, Unlicense)
   ============================================================ */

type Entry = { n: string; t: string; p: string; c: string; g: string; m: string; w: string; gain: string };
type Section = { key: string; label: string; desc: string; entries: Entry[] };
type GuideData = { source: string; builtAt: string; total: number; elite: number; sections: Section[] };

const GRADE_COLOR: Record<string, string> = {
  A: "var(--cinnabar)",
  B: "var(--gold)",
  C: "var(--ink-faint)",
};

const EntryCard: React.FC<{ e: Entry }> = ({ e }) => (
  <div className="g-entry">
    <div className="g-entry-head">
      <span className="g-entry-no">{e.n}</span>
      <span className="g-entry-title">{e.t}</span>
      <span className="g-grade" style={{ color: GRADE_COLOR[e.g] || "var(--ink-faint)", borderColor: GRADE_COLOR[e.g] || "var(--line)" }}>
        {e.g || "?"}
      </span>
    </div>
    {e.p && <p className="g-plain">{e.p}</p>}
    {e.c && <p className="g-cost">成本 · {e.c}</p>}
    <div className="g-tags">
      <span className={e.m === "0" ? "g-tag hot" : "g-tag"}>钱 {e.m || "—"}</span>
      {e.w && e.w !== "否" && <span className="g-tag">毅力 {e.w}</span>}
      <span className={`g-tag ${e.gain === "大" ? "hot" : ""}`}>收益 {e.gain || "—"}</span>
    </div>
  </div>
);

const GuideInner: React.FC = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith("en");
  const [data, setData] = useState<GuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [money, setMoney] = useState<"all" | "0">("all");
  const [grade, setGrade] = useState<"all" | "A">("all");
  const [gain, setGain] = useState<"all" | "大">("all");

  useEffect(() => {
    let alive = true;
    fetch("/data/guide.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(String(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = q.trim().toLowerCase();
    return data.sections
      .map((s) => ({
        ...s,
        entries: s.entries.filter((e) => {
          if (money !== "all" && e.m !== "0") return false;
          if (grade !== "all" && e.g !== "A") return false;
          if (gain !== "all" && e.gain !== "大") return false;
          if (query) {
            const hay = (e.t + " " + e.p + " " + e.c).toLowerCase();
            if (!hay.includes(query)) return false;
          }
          return true;
        }),
      }))
      .filter((s) => s.entries.length > 0);
  }, [data, q, money, grade, gain]);

  const shownTotal = filtered.reduce((s, x) => s + x.entries.length, 0);

  const Chip: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode }> = ({ on, onClick, children }) => (
    <button type="button" className={`ink-chip${on ? " on" : ""}`} onClick={onClick}>
      {children}
    </button>
  );

  return (
    <div className="min-h-screen" data-page="Guide">
      <InkNav active="guide" />
      <main className="ink-page-wrap" style={{ paddingBottom: 60 }}>
        <div className="ink-kicker">{isEn ? "Life Guide · Column" : "生 活 指 南 · 专 栏"}</div>
        <h1 className="ink-art-title">{isEn ? "The High-ROI Life Guide" : "高性价比人生指南"}</h1>
        <p className="ink-blog-lead">
          {isEn
            ? "614 evidence-graded recommendations — what to do with the least money, time, and willpower for the biggest returns on lifespan, money, and freedom. Distilled column from HowToLiveBetter (Unlicense)."
            : "614 条循证建议，按性价比排序：用最少的钱、时间和毅力，换回最多的寿命、金钱和人身自由。提炼自 HowToLiveBetter（Unlicense 公有领域），证据等级 A=随机试验/权威统计，B=观察性研究，C=专家意见。"}
        </p>

        {loading && <div className="g-loading">{isEn ? "Loading…" : "加载中…"}</div>}
        {error && <div className="g-loading" style={{ color: "var(--cinnabar)" }}>{error}</div>}

        {data && (
          <>
            {/* stats */}
            <div className="ink-astats">
              <div className="ink-astat">
                <div className="v">{data.total}</div>
                <div className="l">{isEn ? "recommendations" : "条建议"}</div>
              </div>
              <div className="ink-astat">
                <div className="v">{data.elite}</div>
                <div className="l">{isEn ? "zero/low-cost × big gain × A-grade" : "零低成本×大收益×A 级"}</div>
              </div>
              <div className="ink-astat">
                <div className="v">{data.sections.length}</div>
                <div className="l">{isEn ? "chapters" : "个章节"}</div>
              </div>
              <div className="ink-astat">
                <div className="v" style={{ fontSize: 18, lineHeight: "2.2" }}>
                  {isEn ? "A 414 · B 151 · C 49" : "A 414 · B 151 · C 49"}
                </div>
                <div className="l">{isEn ? "evidence grades" : "证据等级分布"}</div>
              </div>
            </div>

            {/* source note */}
            <p className="g-source">
              {isEn ? "Source: " : "来源："}
              <a href="https://eternity4719.github.io/HowToLiveBetter/" target="_blank" rel="noreferrer">
                HowToLiveBetter
              </a>{" "}
              ({isEn ? "public domain" : "Unlicense 公有领域"}) ·{" "}
              <a href="https://github.com/eternity4719/HowToLiveBetter" target="_blank" rel="noreferrer">GitHub ↗</a>
              {" · "}
              {isEn ? "Each entry cites journal papers or official documents — check the source site for full citations." : "每条建议附期刊论文/官方文件原始出处，完整引用请到源站检索。"}
            </p>

            {/* filters */}
            <div className="ink-fbar">
              <Chip on={money === "all"} onClick={() => setMoney("all")}>{isEn ? "Any cost" : "不限成本"}</Chip>
              <Chip on={money === "0"} onClick={() => setMoney(money === "0" ? "all" : "0")}>
                {isEn ? "💰 Zero cost" : "💰 零成本"}
              </Chip>
              <Chip on={grade === "A"} onClick={() => setGrade(grade === "A" ? "all" : "A")}>
                {isEn ? "🔬 A-grade evidence" : "🔬 证据 A 级"}
              </Chip>
              <Chip on={gain === "大"} onClick={() => setGain(gain === "大" ? "all" : "大")}>
                {isEn ? "📈 Big gain" : "📈 收益大"}
              </Chip>
              <input
                className="ink-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={isEn ? "Search…" : "搜索标题/内容…"}
              />
              <span className="ink-fcount">
                {isEn ? `${shownTotal} entries` : `${shownTotal} 条`}
              </span>
            </div>

            {/* sections */}
            {filtered.map((s) => (
              <div key={s.key} className="g-sec">
                <div className="ink-yr-head">
                  <span className="yy">{s.label}</span>
                  <span className="yc">{s.entries.length}{isEn ? " entries" : " 条"}</span>
                  <span className="yl" />
                </div>
                <p className="g-sec-desc">{s.desc}</p>
                <div className="g-grid">
                  {s.entries.map((e) => (
                    <EntryCard key={e.n} e={e} />
                  ))}
                </div>
              </div>
            ))}
            {data && shownTotal === 0 && (
              <div className="ink-empty">
                <span className="zi">空</span>
                {isEn ? "No matching entries" : "没有匹配的建议"}
              </div>
            )}
          </>
        )}
      </main>
      <InkFooter />
    </div>
  );
};

export default function Guide() {
  return (
    <InkProvider>
      <GuideInner />
    </InkProvider>
  );
}
