import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Send, Square, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { retrieve, type Retrieved } from "../../lib/askInk";
import { useDesignSystem } from "../../design/DesignSystemContext";

type Phase = "idle" | "retrieving" | "waiting" | "streaming";
type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Retrieved[];
  error?: boolean;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const SUGGESTIONS_ZH = [
  "王涛擅长什么？",
  "讲讲 ForgeC 与 Long CoT 两个 AI 落地项目",
  "有怎样的 7 年前端架构与工程化经验？",
  "如何联系他？",
];

const SUGGESTIONS_EN = [
  "What is Eric good at?",
  "Tell me about ForgeC and Long CoT",
  "Frontend architecture & engineering background?",
  "How to get in touch?",
];

function systemPrompt(isEn: boolean, sources: Retrieved[]): string {
  const ctx = sources
    .map((s, i) => `[${i + 1}] ${s.title}${s.published ? "" : "（草稿）"}\n${s.text}`)
    .join("\n\n");
  return isEn
    ? `You are Eric Wang's portfolio assistant. Answer STRICTLY from the context below about Eric (王涛). If the answer is not in the context, say you don't know and suggest the contact email wtiroo@163.com. Keep it concise (under 150 words), cite sources like [1]. Never invent facts.\n\nContext:\n${ctx}`
    : `你是王涛 (Eric Wang) 作品集的 AI 助手。仅根据下面的上下文回答关于王涛的问题；上下文没有的信息就直说不知道，并提示可发邮件 wtiroo@163.com 联系本人。回答简洁（150 字内），引用来源用 [1] 格式。禁止编造。\n\n上下文：\n${ctx}`;
}

export const ModernAsk: React.FC = () => {
  const { isEn, askOpen, setAskOpen, pendingAskQuery, consumePendingAskQuery } =
    useDesignSystem();

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastQuestion = useRef<string>("");
  const msgsRef = useRef<Msg[]>(msgs);
  msgsRef.current = msgs;

  const busy = phase !== "idle";
  const suggestions = isEn ? SUGGESTIONS_EN : SUGGESTIONS_ZH;
  const loadingLabel =
    phase === "retrieving"
      ? isEn
        ? "Searching portfolio & posts..."
        : "正在检索项目与技术文章..."
      : isEn
        ? "Generating response..."
        : "正在生成回复...";

  const scrollKey = `${msgs.length}-${msgs[msgs.length - 1]?.content.length || 0}-${phase}-${askOpen}`;
  useEffect(() => {
    if (scrollKey && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [scrollKey]);

  useEffect(() => {
    if (askOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [askOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && askOpen) setAskOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [askOpen, setAskOpen]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const patchLast = useCallback((patch: Partial<Msg>) => {
    setMsgs((m) => {
      if (m.length === 0) return m;
      const copy = m.slice();
      copy[copy.length - 1] = { ...copy[copy.length - 1], ...patch };
      return copy;
    });
  }, []);

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || phase !== "idle") return;
      lastQuestion.current = q;
      setInput("");
      const historySnapshot = msgsRef.current.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      setMsgs((m) => [...m, { id: makeId(), role: "user", content: q }]);
      setPhase("retrieving");

      try {
        const sources = await retrieve(q, 5);
        if (abortRef.current?.signal.aborted) return;

        setPhase("waiting");
        const ctrl = new AbortController();
        abortRef.current = ctrl;

        const res = await fetch("/api/ai/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            model: "deepseek-ai/DeepSeek-V3",
            stream: true,
            max_tokens: 500,
            temperature: 0.3,
            messages: [
              { role: "system", content: systemPrompt(isEn, sources) },
              ...historySnapshot,
              { role: "user", content: q },
            ],
          }),
        });

        if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        let acc = "";
        let first = true;

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") continue;
            try {
              const delta = JSON.parse(payload).choices?.[0]?.delta?.content;
              if (delta) {
                if (first) {
                  first = false;
                  acc = delta;
                  setPhase("streaming");
                  setMsgs((m) => [
                    ...m,
                    { id: makeId(), role: "assistant", content: delta, sources },
                  ]);
                } else {
                  acc += delta;
                  patchLast({ content: acc });
                }
              }
            } catch {
              /* ignore partial JSON chunk */
            }
          }
        }

        if (first) {
          setMsgs((m) => [
            ...m,
            {
              id: makeId(),
              role: "assistant",
              content: isEn
                ? "(Empty response — please try again.)"
                : "（未收到回复，请重试。）",
              error: true,
            },
          ]);
        }
      } catch (e: unknown) {
        const errName =
          e && typeof e === "object" && "name" in e ? (e as { name: string }).name : "";
        if (errName === "AbortError") {
          setMsgs((m) => {
            const last = m[m.length - 1];
            if (last && last.role === "assistant" && !last.content) {
              return m.slice(0, -1);
            }
            return m;
          });
        } else {
          setMsgs((m) => [
            ...m,
            {
              id: makeId(),
              role: "assistant",
              content: isEn
                ? "Unable to reach the assistant service right now. You can retry or email wtiroo@163.com directly."
                : "暂时无法连接问答服务，可以点击重试，或直接发邮件至 wtiroo@163.com。",
              error: true,
            },
          ]);
        }
      } finally {
        setPhase("idle");
        abortRef.current = null;
        setTimeout(() => inputRef.current?.focus(), 60);
      }
    },
    [isEn, patchLast, phase]
  );

  // Auto-submit query when opened via Hero inline ⌘K bar
  useEffect(() => {
    if (askOpen && pendingAskQuery && phase === "idle") {
      const q = consumePendingAskQuery();
      if (q) {
        void send(q);
      }
    }
  }, [askOpen, pendingAskQuery, phase, consumePendingAskQuery, send]);

  const stop = () => {
    abortRef.current?.abort();
    setPhase("idle");
  };

  return (
    <AnimatePresence>
      {askOpen && (
        <motion.dialog
          open
          aria-modal="true"
          aria-label={isEn ? "Eric AI Command Palette" : "Eric AI 知识检索对话"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setAskOpen(false)}
          className="fixed inset-0 z-[75] m-0 flex h-full max-h-none w-full max-w-none items-start justify-center border-0 bg-black/45 px-4 pt-[8vh] text-inherit sm:pt-[11vh]"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[min(580px,78vh)] w-full max-w-[640px] flex-col overflow-hidden rounded-xl border border-black/15 bg-[#F4F3EF] text-[#111110] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.45)] dark:border-white/14 dark:bg-[#111114] dark:text-[#F4F3EF]"
          >
            {/* Command Palette Header */}
            <div className="flex items-center justify-between gap-4 border-b border-black/10 px-5 py-3.5 dark:border-white/10">
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold tracking-tight">
                  {isEn ? "Ask Eric AI" : "Eric AI 作品集与文章检索"}
                </h2>
                <p className="text-[11px] text-[#7E7E78] dark:text-[#72726C]">
                  {isEn
                    ? "Grounded in real projects, career notes & Notion posts"
                    : "基于真实项目经历与 Notion 技术博客内容检索回答"}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden rounded border border-black/10 px-1.5 py-0.5 font-mono-num text-[10px] text-[#7E7E78] sm:inline dark:border-white/12 dark:text-[#72726C]">
                  ESC
                </span>
                <button
                  type="button"
                  onClick={() => setAskOpen(false)}
                  aria-label={isEn ? "Close assistant" : "关闭对话窗口"}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#555550] transition-colors hover:bg-black/5 hover:text-[#111110] dark:text-[#A7A6A0] dark:hover:bg-white/10 dark:hover:text-[#F4F3EF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div ref={bodyRef} className="flex-1 space-y-4 overflow-y-auto p-5">
              {msgs.length === 0 && (
                <div className="space-y-4">
                  <p className="text-xs leading-6 text-[#555550] dark:text-[#A7A6A0]">
                    {isEn
                      ? "Ask directly about Eric's AI engineering systems, 7-year frontend architecture work, or technical articles:"
                      : "你可以直接了解王涛的 AI 应用落地项目、七年前端架构经验或博客文章细节："}
                  </p>
                  <div className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
                    {suggestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={busy}
                        onClick={() => void send(q)}
                        className="group flex w-full items-center justify-between gap-3 py-3 text-left text-xs font-medium text-[#111110] transition-colors hover:text-[#FF4D1C] dark:text-[#F4F3EF] dark:hover:text-[#FF5A2C]"
                      >
                        <span>{q}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#7E7E78] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FF4D1C]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {msgs.map((m) => {
                const isUser = m.role === "user";
                return (
                  <div key={m.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[88%] rounded-lg px-4 py-3 text-xs leading-6 ${
                        isUser
                          ? "bg-[#111110] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#0B0B0C]"
                          : "border border-black/10 bg-[#FAF9F6] text-[#111110] dark:border-white/10 dark:bg-[#17171B] dark:text-[#E8E7E2]"
                      }`}
                    >
                      {isUser ? (
                        <div className="whitespace-pre-wrap break-words">{m.content}</div>
                      ) : (
                        <div className="prose prose-xs max-w-none break-words dark:prose-invert [&>p]:my-1 [&>ul]:my-1 [&>ul]:list-disc [&>ul]:pl-4 [&>ol]:my-1 [&>ol]:list-decimal [&>ol]:pl-4">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              a: ({ href, children }) => (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#FF4D1C] underline dark:text-[#FF5A2C]"
                                >
                                  {children}
                                </a>
                              ),
                            }}
                          >
                            {m.content}
                          </ReactMarkdown>
                        </div>
                      )}

                      {m.sources && m.sources.length > 0 && phase !== "streaming" && (
                        <div className="mt-3 space-y-1 border-t border-black/10 pt-2 font-mono-num text-[11px] text-[#7E7E78] dark:border-white/10 dark:text-[#72726C]">
                          {m.sources.slice(0, 3).map((s, j) => (
                            <div key={`${m.id}-src-${s.title}`} className="truncate">
                              [{j + 1}] {s.title}
                            </div>
                          ))}
                        </div>
                      )}

                      {m.error && (
                        <button
                          type="button"
                          onClick={() => {
                            const q = lastQuestion.current;
                            setMsgs((prev) => (prev.length >= 2 ? prev.slice(0, -2) : []));
                            void send(q);
                          }}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF4D1C] hover:underline dark:text-[#FF5A2C]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>{isEn ? "Retry" : "重试"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {(phase === "retrieving" || phase === "waiting") && (
                <div className="flex justify-start">
                  <div className="rounded-lg border border-black/10 bg-[#FAF9F6] px-4 py-2.5 font-mono-num text-xs text-[#7E7E78] dark:border-white/10 dark:bg-[#17171B] dark:text-[#A7A6A0]">
                    {loadingLabel}
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex items-center gap-2 border-t border-black/10 bg-[#FAF9F6] p-3 dark:border-white/10 dark:bg-[#141418]"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={busy}
                placeholder={
                  isEn
                    ? "Ask about ForgeC, Long CoT, frontend architecture..."
                    : "输入你想了解的问题..."
                }
                className="h-10 flex-1 rounded-md border border-black/12 bg-transparent px-3.5 text-xs text-[#111110] outline-none transition-colors placeholder:text-[#7E7E78] focus:border-[#111110] dark:border-white/14 dark:text-[#F4F3EF] dark:placeholder:text-[#72726C] dark:focus:border-[#F4F3EF]"
              />
              {busy ? (
                <button
                  type="button"
                  onClick={stop}
                  aria-label={isEn ? "Stop generating" : "停止生成"}
                  className="flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-[#FF4D1C] px-3.5 text-xs font-medium text-[#FF4D1C] transition-colors hover:bg-[#FF4D1C] hover:text-white"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>{isEn ? "Stop" : "停止"}</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label={isEn ? "Send question" : "发送问题"}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#111110] text-[#F4F3EF] transition-colors hover:bg-[#FF4D1C] disabled:opacity-35 dark:bg-[#F4F3EF] dark:text-[#0B0B0C] dark:hover:bg-[#FF5A2C] dark:hover:text-white"
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </form>
          </motion.div>
        </motion.dialog>
      )}
    </AnimatePresence>
  );
};

export default ModernAsk;
