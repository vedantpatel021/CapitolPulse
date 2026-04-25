"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { STATES } from "@/lib/states";
import { billLabel } from "@/lib/format";

type SavedBill = {
  id: string;
  congress: number;
  type: string;
  number: string;
  title: string;
};

type ChatMsg = { role: "user" | "assistant"; content: string };

type SearchHit = {
  id: string;
  congress: number;
  type: string;
  number: string;
  title: string;
  latestAction?: string;
  latestActionDate?: string;
};

const STORAGE_BILLS = "capitolpulse:watchlist";
const STORAGE_LOC = "capitolpulse:location";
const STORAGE_CHAT = "capitolpulse:chat";

const STARTER_PROMPTS = [
  "Find recent bills about student loans",
  "Explain the bills on my watchlist",
  "Who represents me and where do they stand?",
];

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

const subscribeNoop = () => () => {};

export default function FloatingChatbot() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "bills">("chat");

  const [watchlist, setWatchlist] = useState<SavedBill[]>(() =>
    readLS<SavedBill[]>(STORAGE_BILLS, [])
  );
  const initialLoc = () =>
    readLS<{ state?: string; district?: string }>(STORAGE_LOC, {});
  const [stateCode, setStateCode] = useState(() => initialLoc().state ?? "");
  const [district, setDistrict] = useState<string>(
    () => initialLoc().district ?? ""
  );

  const [messages, setMessages] = useState<ChatMsg[]>(() =>
    readLS<ChatMsg[]>(STORAGE_CHAT, [])
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const [searchQ, setSearchQ] = useState("");
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_BILLS, JSON.stringify(watchlist));
  }, [watchlist, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(
      STORAGE_LOC,
      JSON.stringify({ state: stateCode, district })
    );
  }, [stateCode, district, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_CHAT, JSON.stringify(messages));
  }, [messages, mounted]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  function addBill(b: SearchHit | SavedBill) {
    setWatchlist((cur) => {
      if (cur.some((x) => x.id === b.id)) return cur;
      return [
        ...cur,
        {
          id: b.id,
          congress: b.congress,
          type: b.type,
          number: b.number,
          title: b.title,
        },
      ];
    });
  }

  function removeBill(id: string) {
    setWatchlist((cur) => cur.filter((b) => b.id !== id));
  }

  async function runSearch(q: string) {
    setSearching(true);
    try {
      const res = await fetch(`/api/bill-search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSearchHits(Array.isArray(data.bills) ? data.bills : []);
    } catch {
      setSearchHits([]);
    } finally {
      setSearching(false);
    }
  }

  async function send(content: string) {
    const text = content.trim();
    if (!text || sending) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setDraft("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          watchlist,
          state: stateCode || undefined,
          district: district ? Number(district) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages([
          ...next,
          {
            role: "assistant",
            content: `Error: ${data.error ?? "request failed"}`,
          },
        ]);
      } else {
        setMessages([
          ...next,
          { role: "assistant", content: data.text || "(no response)" },
        ]);
      }
    } catch (e) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: `Network error: ${e instanceof Error ? e.message : String(e)}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function clearChat() {
    setMessages([]);
  }

  if (!mounted) return null;

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Capitol Pulse assistant"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-xl ring-4 ring-violet-100 transition hover:scale-105 hover:shadow-2xl"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-6 w-6"
          >
            <path d="M12 2C6.48 2 2 6.04 2 11c0 2.7 1.36 5.13 3.55 6.78L4 22l4.79-1.66c1.01.27 2.09.41 3.21.41 5.52 0 10-4.04 10-9S17.52 2 12 2z" />
          </svg>
          {watchlist.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white ring-2 ring-white">
              {watchlist.length}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[34rem] w-[24rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-white">
            <div>
              <div className="text-sm font-bold">Capitol Pulse Assistant</div>
              <div className="text-[11px] opacity-80">
                Track bills · think through your vote
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-md p-1 text-white/90 hover:bg-white/15"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>

          <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold">
            <button
              onClick={() => setTab("chat")}
              className={`flex-1 px-3 py-2 ${
                tab === "chat"
                  ? "bg-white text-violet-700"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setTab("bills")}
              className={`flex-1 px-3 py-2 ${
                tab === "bills"
                  ? "bg-white text-violet-700"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              My Bills ({watchlist.length})
            </button>
          </div>

          {tab === "chat" && (
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-600">
                  <label className="font-medium">State</label>
                  <select
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs"
                  >
                    <option value="">—</option>
                    {STATES.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                  <label className="font-medium">Dist</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="—"
                    className="w-12 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs"
                  />
                  <button
                    onClick={clearChat}
                    className="ml-auto text-[11px] text-slate-500 hover:text-rose-600"
                  >
                    Clear chat
                  </button>
                </div>
              </div>

              <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto p-3"
              >
                {messages.length === 0 && (
                  <div className="space-y-2">
                    <div className="rounded-lg bg-violet-50 p-3 text-sm text-violet-900">
                      Hi! I can help you understand bills in Congress, track
                      ones you care about, and think through who to vote for.
                      Try one of these:
                    </div>
                    {STARTER_PROMPTS.map((p) => (
                      <button
                        key={p}
                        onClick={() => send(p)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 hover:border-violet-300 hover:bg-violet-50"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-500">
                      <span className="inline-flex gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
                className="flex gap-2 border-t border-slate-200 p-3"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about a bill, an issue, your reps…"
                  disabled={sending}
                  className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="rounded-md bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:bg-slate-300"
                >
                  Send
                </button>
              </form>
            </div>
          )}

          {tab === "bills" && (
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="border-b border-slate-100 p-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runSearch(searchQ);
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder="Search bills (e.g. 'climate')"
                    className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                  <button
                    type="submit"
                    disabled={searching}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:bg-slate-400"
                  >
                    {searching ? "…" : "Find"}
                  </button>
                </form>
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                {searchHits.length > 0 && (
                  <div className="mb-3">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Search results
                    </div>
                    <div className="space-y-1.5">
                      {searchHits.map((b) => {
                        const already = watchlist.some((w) => w.id === b.id);
                        return (
                          <div
                            key={b.id}
                            className="flex items-start gap-2 rounded-md border border-slate-200 bg-white p-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-mono text-[10px] font-semibold text-slate-500">
                                {billLabel(b.type, b.number)}
                              </div>
                              <div className="line-clamp-2 text-xs text-slate-800">
                                {b.title}
                              </div>
                            </div>
                            <button
                              onClick={() => addBill(b)}
                              disabled={already}
                              className={`shrink-0 rounded px-2 py-1 text-[10px] font-semibold ${
                                already
                                  ? "bg-slate-100 text-slate-400"
                                  : "bg-violet-600 text-white hover:bg-violet-700"
                              }`}
                            >
                              {already ? "Added" : "+ Add"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Your watchlist
                </div>
                {watchlist.length === 0 ? (
                  <div className="rounded-md border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                    No bills saved yet. Search above or ask the chat to find
                    bills on issues you care about.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {watchlist.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-start gap-2 rounded-md border border-slate-200 bg-white p-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[10px] font-semibold text-violet-600">
                            {billLabel(b.type, b.number)}
                          </div>
                          <div className="line-clamp-2 text-xs text-slate-800">
                            {b.title}
                          </div>
                        </div>
                        <button
                          onClick={() => removeBill(b.id)}
                          className="shrink-0 rounded px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        setTab("chat");
                        send(
                          "Based on the bills on my watchlist, what issues do I seem to care about, and how should I think about who to vote for?"
                        );
                      }}
                      className="mt-3 w-full rounded-md bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                    >
                      Help me think about my vote →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
