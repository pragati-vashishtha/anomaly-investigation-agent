import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Bot,
  CircleHelp,
  HeartPulse,
  History,
  Leaf,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoGuidelines, suggestedQuestions } from "@/data/agent-screen";
import { exceedsReviewThreshold, postChat } from "@/services/agent-api";
import type {
  Analyte,
  Anomaly,
  ChatMessage,
  GuidelineRegion,
  RelevanceCategory,
} from "@/types/agent-screen";

interface AgentScreenProps {
  analyte: Analyte;
  anomaly: Anomaly;
}

const relevanceVisuals = {
  environmental: {
    icon: Leaf,
    tone: "text-signal-green",
    surface: "bg-signal-green/10",
  },
  "public-health": {
    icon: HeartPulse,
    tone: "text-signal-blue",
    surface: "bg-signal-blue/10",
  },
  security: {
    icon: ShieldCheck,
    tone: "text-signal-violet",
    surface: "bg-signal-violet/10",
  },
} satisfies Record<RelevanceCategory, { icon: typeof Leaf; tone: string; surface: string }>;

const guidelineVisuals = {
  UAE: { tone: "text-signal-green", surface: "bg-signal-green/10" },
  International: { tone: "text-signal-blue", surface: "bg-signal-blue/10" },
} satisfies Record<GuidelineRegion, { tone: string; surface: string }>;

function newMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content };
}

export function AgentScreen({ analyte, anomaly }: AgentScreenProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);
  const [activeSuggestions, setActiveSuggestions] = useState<string[]>([...suggestedQuestions]);

  useEffect(() => {
    const history = historyRef.current;
    if (history) history.scrollTop = history.scrollHeight;
  }, [messages, isTyping]);

  async function sendMessage(value: string) {
    const trimmed = value.trim();
    if (!trimmed || isTyping) return;

    setMessages((current) => [...current, newMessage("user", trimmed)]);
    setMessage("");
    setIsTyping(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 320));
      const response = await postChat({ analyteId: analyte.id, message: trimmed });
      if (response.suggestedQuestions) {
        setActiveSuggestions(response.suggestedQuestions);
      }
      setMessages((current) => [...current, newMessage("assistant", response.reply)]);
    } catch {
      setMessages((current) => [
        ...current,
        newMessage(
          "assistant",
          "The backend could not process your request. Please check your connection and try again.",
        ),
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(message);
  }

  function goBack() {
    if (window.history.length > 1) window.history.back();
  }

  const isFlagged = exceedsReviewThreshold(anomaly);

  return (
    <div className="screen-shell">
      <header className="screen-header">
        <div className="screen-header__inner mx-auto flex w-[min(100%-3rem,92rem)] items-center justify-between gap-5 py-3 max-sm:w-[min(100%-1.5rem,92rem)]">
          <div className="flex items-center gap-4">
            <Button
              className="gap-2 px-2 text-muted-foreground"
              onClick={goBack}
              variant="ghost"
              size="sm"
            >
              <ArrowLeft aria-hidden="true" />
              <span>Back to Risk Map</span>
            </Button>
            <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
            <div className="flex items-center gap-2.5">
              <span
                className="grid size-8 place-items-center rounded-sm bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <Activity className="size-[1.05rem]" />
              </span>
              <div>
                <div className="text-[0.7rem] font-semibold uppercase text-muted-foreground">
                  Vision for Platform
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Environmental signal review
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface-quiet px-3 py-1.5 text-xs font-semibold tracking-wide text-foreground">
              {analyte.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-signal-orange/35 bg-signal-orange/10 px-2.5 py-1.5 text-xs font-medium text-signal-orange">
              <span className="size-1.5 rounded-full bg-signal-orange" aria-hidden="true" />
              Anomaly detected
            </span>
          </div>
        </div>
      </header>

      <main className="screen-main">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-[0.68rem] font-semibold uppercase text-muted-foreground">
              <span>Agent intelligence</span>
              <span aria-hidden="true">/</span>
              <span>Analyte review</span>
            </div>
            <h1 className="text-[1.65rem] font-semibold leading-tight text-foreground">
              {analyte.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{analyte.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              {anomaly.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <History className="size-3.5 text-signal-orange" aria-hidden="true" />
              {anomaly.historicalFlags} historical flags
            </span>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-y border-border py-2 text-[0.68rem] font-medium uppercase text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <CircleHelp className="size-3.5" aria-hidden="true" />
            Simulated demonstration data
          </span>
          <span aria-hidden="true">·</span>
          <span>No live monitoring</span>
          <span aria-hidden="true">·</span>
          <span>Aggregated signal only</span>
        </div>

        <div className="overview-grid">
          <section aria-labelledby="description-title">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 id="description-title" className="text-base font-semibold text-foreground">
                  Analyte description
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Illustrative context for this signal
                </p>
              </div>
              <span className="rounded-sm border border-border px-2 py-1 text-[0.65rem] font-medium uppercase text-muted-foreground">
                Reference view
              </span>
            </div>
            <div className="relevance-grid">
              {analyte.relevance.map((item) => {
                const visual = relevanceVisuals[item.category];
                const Icon = visual.icon;
                return (
                  <article className="relevance-card" key={item.category}>
                    <div className="mb-3 flex items-center gap-2.5">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-sm ${visual.surface} ${visual.tone}`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-sm font-semibold leading-tight text-foreground">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs leading-[1.6] text-muted-foreground">{item.summary}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <aside className="anomaly-panel" aria-labelledby="anomaly-title">
            <div className="anomaly-panel__heading flex items-start justify-between gap-3 px-4 py-3.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-sm bg-signal-orange/15 text-signal-orange">
                  <TriangleAlert className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="anomaly-title" className="text-sm font-semibold text-foreground">
                    Anomaly — why this was flagged
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">Automated threshold review</p>
                </div>
              </div>
              <span className="shrink-0 rounded-sm bg-signal-orange/15 px-2 py-1 text-[0.63rem] font-semibold uppercase tracking-wide text-signal-orange">
                {isFlagged ? "Threshold exceeded" : "Within threshold"}
              </span>
            </div>
            <div className="space-y-4 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-border bg-surface-quiet p-3">
                  <div className="text-[0.65rem] font-medium uppercase text-muted-foreground">
                    Measured value
                  </div>
                  <div className="mt-1.5 text-[1.45rem] font-semibold tabular-nums text-foreground">
                    {anomaly.measuredValue.toFixed(1)}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      {anomaly.unit}
                    </span>
                  </div>
                </div>
                <div className="rounded-sm border border-border bg-surface-quiet p-3">
                  <div className="text-[0.65rem] font-medium uppercase text-muted-foreground">
                    Baseline
                  </div>
                  <div className="mt-1.5 text-[1.45rem] font-semibold tabular-nums text-foreground">
                    {anomaly.baseline.toFixed(1)}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      {anomaly.unit}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-sm border border-border bg-surface-quiet p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Deviation from baseline
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-signal-orange">
                    +{anomaly.deviationPercent.toFixed(1)}%
                  </span>
                </div>
                <div
                  className="meter-track"
                  role="img"
                  aria-label={`${anomaly.deviationPercent.toFixed(1)} percent deviation; threshold ${anomaly.thresholdPercent} percent`}
                >
                  <div className="meter-fill" />
                  <span className="meter-threshold" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[0.65rem] text-muted-foreground">
                  <span>0%</span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="h-2 w-px border-l border-dashed border-foreground"
                      aria-hidden="true"
                    />
                    Review threshold: {anomaly.thresholdPercent}%
                  </span>
                  <span>300%</span>
                </div>
              </div>

              <p className="text-xs leading-[1.65] text-secondary-foreground">
                {anomaly.explanation}
              </p>
              <div className="flex gap-2 rounded-sm border border-primary/20 bg-primary/5 p-3">
                <CircleHelp className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-[0.7rem] leading-[1.55] text-muted-foreground">
                  {anomaly.caveat}
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-6" aria-labelledby="guidelines-title">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 id="guidelines-title" className="text-base font-semibold text-foreground">
                Guideline references
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Illustrative review notes only · not official limits
              </p>
            </div>
            <BookOpen className="mb-1 size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="guidelines-grid">
            {demoGuidelines.map((guideline) => {
              const visual = guidelineVisuals[guideline.region];
              return (
                <article className="guideline-card" key={guideline.region}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid size-8 place-items-center rounded-sm ${visual.surface} ${visual.tone}`}
                      >
                        <BookOpen className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">
                          {guideline.region} guidelines
                        </div>
                        <h3 className="mt-0.5 text-sm font-semibold text-foreground">
                          {guideline.title}
                        </h3>
                      </div>
                    </div>
                    <span className="rounded-sm border border-border px-2 py-1 text-[0.62rem] uppercase tracking-wide text-muted-foreground">
                      Simulated
                    </span>
                  </div>
                  <p className="text-xs leading-[1.6] text-muted-foreground">{guideline.summary}</p>
                  <p className="mt-3 border-t border-border pt-2.5 text-[0.66rem] font-medium text-muted-foreground">
                    {guideline.note}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <section className="chat-dock" aria-labelledby="chat-title">
        <div className="chat-inner">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-sm bg-primary/10 text-primary">
                <Bot className="size-4" aria-hidden="true" />
              </span>
              <div className="flex items-center gap-2">
                <h2 id="chat-title" className="text-sm font-semibold text-foreground">
                  Ask about this signal
                </h2>
                <span className="rounded-sm border border-border px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  Backend connected
                </span>
              </div>
            </div>
            <span className="text-[0.68rem] text-muted-foreground">
              Context: {analyte.name} · aggregated demonstration record
            </span>
          </div>

          <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Suggested questions">
            {activeSuggestions.map((question) => (
              <Button
                className="h-7 rounded-sm border-border bg-surface-quiet px-2.5 text-[0.7rem] font-normal text-secondary-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
                disabled={isTyping}
                key={question}
                onClick={() => void sendMessage(question)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Sparkles className="size-3 text-primary" aria-hidden="true" />
                {question}
              </Button>
            ))}
          </div>

          <div className="chat-history mb-2" aria-live="polite" ref={historyRef}>
            {messages.length === 0 && !isTyping ? (
              <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Ask a question to explore this simulated anomaly record.
              </div>
            ) : (
              <div className="space-y-2 py-1">
                {messages.map((chatMessage) => (
                  <div
                    className={`flex gap-2 text-xs leading-[1.55] ${chatMessage.role === "user" ? "justify-end" : "justify-start"}`}
                    key={chatMessage.id}
                  >
                    {chatMessage.role === "assistant" ? (
                      <span className="mt-0.5 text-primary" aria-hidden="true">
                        <Bot className="size-3.5" />
                      </span>
                    ) : null}
                    <p
                      className={`max-w-[min(46rem,90%)] rounded-sm px-2.5 py-1.5 ${chatMessage.role === "user" ? "bg-secondary text-secondary-foreground" : "border-l-2 border-primary bg-surface-quiet text-foreground"}`}
                    >
                      <span className="sr-only">
                        {chatMessage.role === "user" ? "You: " : "Assistant: "}
                      </span>
                      {chatMessage.content}
                    </p>
                  </div>
                ))}
                {isTyping ? (
                  <div
                    className="flex items-center gap-2 py-1 text-xs text-muted-foreground"
                    role="status"
                  >
                    <span
                      className="size-1.5 animate-pulse rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    Getting response from backend…
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <Input
              aria-label="Ask a question about this signal"
              className="chat-input"
              disabled={isTyping}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask a question about this signal…"
              value={message}
            />
            <Button
              className="h-[2.65rem] min-w-[6.25rem] rounded-sm px-3"
              disabled={isTyping || !message.trim()}
              type="submit"
            >
              <Send className="size-3.5" aria-hidden="true" />
              Send
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
