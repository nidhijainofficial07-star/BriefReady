import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleAlert,
  Clipboard,
  Clock3,
  Copy,
  FileCheck2,
  FileText,
  Lightbulb,
  LoaderCircle,
  MessageSquareText,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  GraduationCap,
  ShoppingBag,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  analyseRequest,
  generateBrief,
  generateBriefWithAI,
  samples,
  type Analysis,
  type Requirement,
} from "./analysis";

import { useBriefStore } from "./store";
const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  } catch {
    toast.error("Could not copy. Please select and copy the text manually.");
  }
}
function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
function AnalysisInput({ full = false }: { full?: boolean }) {
  const [text, setText] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const { save } = useBriefStore();
  const navigate = useNavigate();
  async function run() {
    if (!text.trim()) {
      setError("Paste a project request before analysing.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const a = await analyseRequest(text);
      save(a);
      await navigate({ to: "/analysis" });
    } catch {
      setError("The demo analysis could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className={`panel ${full ? "p-7" : "p-6"}`}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="text-primary">
          <MessageSquareText size={19} />
        </span>
        <h2 className="section-heading">What does your client need?</h2>
        <span className="ml-auto rounded bg-secondary px-2 py-1 text-[10px] font-medium text-primary">
          Demo analysis
        </span>
      </div>
      <p className="mb-4 text-xs text-muted-foreground">
        Every great project starts with a clear understanding.
      </p>
      <label htmlFor="project-request" className="sr-only">
        Project request
      </label>
      <Textarea
        id="project-request"
        className={`input-workspace ${full ? "min-h-[260px]" : ""}`}
        value={text}
        disabled={loading}
        placeholder="Paste your project request here... e.g. Build a modern website for my business as soon as possible."
        onChange={(e) => {
          setText(e.target.value);
          setError("");
        }}
      />
      <div className="mt-3 flex items-center justify-between gap-4">
        <span className="text-[11px] text-muted-foreground">
          {text.length.toLocaleString()} characters
        </span>
        {text && (
          <Button variant="ghost" size="sm" disabled={loading} onClick={() => setText("")}>
            Clear
          </Button>
        )}
        <Button disabled={loading} onClick={run} className="ml-auto h-10 px-4">
          {loading ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
          <span>{loading ? "Analysing request…" : "Analyse Requirements"}</span>
          {!loading && <ArrowRight />}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {loading && (
        <p role="status" className="mt-4 text-xs text-primary">
          Reviewing the request and matching demo requirements…
        </p>
      )}
      <div className="mt-5 border-t pt-4">
        <p className="mb-3 text-[11px] text-muted-foreground">
          Need a starting point? Try an example
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {samples.map((s, i) => {
            const Icon = [Store, ShoppingBag, GraduationCap][i] ?? FileText;
            return (
              <Button
                key={s.kind}
                variant="ghost"
                className="sample-button"
                disabled={loading}
                onClick={() => {
                  setText(s.text);
                  setError("");
                }}
              >
                <Icon className="text-muted-foreground" />
                <span>{s.short}</span>
                <ChevronRight className="ml-auto" />
              </Button>
            );
          })}
        </div>
      </div>
      <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted-foreground">
        <ShieldCheck size={12} className="mt-0.5 shrink-0" />
        {full
          ? "BriefReady helps organise requirements, but always review the results before sharing them with your client."
          : "Your request stays in this browser. No real AI service is connected."}
      </p>
    </section>
  );
}
function HowSteps({ expanded = false }: { expanded?: boolean }) {
  const steps = [
    {
      title: "Paste your request",
      description: "Start with the message your client sent you.",
      icon: Clipboard,
    },
    {
      title: "Find the gaps",
      description: "Separate what’s clear, unclear, and missing.",
      icon: Search,
    },
    {
      title: "Build a better brief",
      description: "Turn clarity into a structured project plan.",
      icon: FileCheck2,
    },
  ];
  return (
    <section className={expanded ? "" : "panel p-6"}>
      <h2 className="section-heading">A clearer start, in 3 steps</h2>
      <p className="mt-2 text-xs text-muted-foreground">Less guesswork. More confidence.</p>
      <div className={expanded ? "mt-8 grid gap-5 md:grid-cols-3" : "mt-6 space-y-5"}>
        {steps.map((s, i) => (
          <div key={s.title} className={`flex gap-3 ${expanded ? "panel p-6" : ""}`}>
            <span className="step-number">{i + 1}</span>
            <div>
              <h3 className="text-xs font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {s.description}
              </p>
            </div>
          </div>
        ))}
      </div>
      {!expanded && (
        <Button asChild variant="link" size="sm" className="mt-5 h-auto px-0 text-xs">
          <Link to="/how-it-works">
            Learn more about BriefReady <ArrowRight />
          </Link>
        </Button>
      )}
    </section>
  );
}
function RecentTable({ items }: { items: Analysis[] }) {
  const { select } = useBriefStore();
  return (
    <div className="table-wrap">
      <table className="brief-table">
        <thead>
          <tr>
            <th>Project name</th>
            <th>Analysed on</th>
            <th>Confirmed</th>
            <th>Unclear</th>
            <th>Missing</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((a, i) => (
            <tr key={a.id}>
              <td>
                <Link
                  to="/analysis"
                  onClick={() => select(a.id)}
                  className="flex items-center gap-3 font-semibold"
                >
                  <span className="flex size-8 items-center justify-center rounded-md bg-secondary/60 text-primary">
                    {i === 0 ? (
                      <Store size={16} />
                    ) : i === 1 ? (
                      <ShoppingBag size={16} />
                    ) : (
                      <GraduationCap size={16} />
                    )}
                  </span>
                  {a.title}
                </Link>
              </td>
              <td className="text-muted-foreground">{dateLabel(a.date)}</td>
              <td>
                <span className="status-confirmed rounded px-2 py-1 text-[11px]">
                  {a.confirmed.length} confirmed
                </span>
              </td>
              <td>
                <span className="status-unclear rounded px-2 py-1 text-[11px]">
                  {a.unclear.length} unclear
                </span>
              </td>
              <td>
                <span className="status-missing rounded px-2 py-1 text-[11px]">
                  {a.missing.length} missing
                </span>
              </td>
              <td>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/analysis" onClick={() => select(a.id)}>
                    View <ArrowRight />
                  </Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-paper back" />
      <div className="art-paper">
        <span className="mb-4 flex items-center gap-2 text-primary">
          <FileCheck2 size={19} />
          <span className="text-[10px] font-bold">PROJECT BRIEF</span>
        </span>
        <div className="art-line w-3/4" />
        <div className="art-line" />
        <div className="art-line w-4/5" />
        <div className="mt-5 flex gap-2">
          <CheckCircle2 size={13} className="text-success" />
          <div className="art-line w-4/5" />
        </div>
        <div className="mt-2 flex gap-2">
          <CheckCircle2 size={13} className="text-success" />
          <div className="art-line w-3/5" />
        </div>
      </div>
      <span className="art-tag bottom-2 -left-3">
        <CheckCircle2 size={15} className="text-success" />
        Clarity, delivered.
      </span>
      <span className="art-tag -right-1 top-12 text-primary">
        <Sparkles size={15} />
        From idea to brief
      </span>
    </div>
  );
}
export function Dashboard() {
  const { analyses, profile } = useBriefStore();
  const stats = [
    {
      label: "Total analyses",
      value: analyses.length,
      icon: FileText,
      style: "bg-secondary text-primary",
    },
    {
      label: "Briefs generated",
      value: analyses.filter((a) => a.brief).length,
      icon: FileCheck2,
      style: "status-confirmed",
    },
    {
      label: "Clarifications resolved",
      value: analyses.reduce((n, a) => n + a.questions.filter((q) => q.resolved).length, 0),
      icon: CheckCheck,
      style: "status-unclear",
    },
  ];
  return (
    <>
      <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="text-warning">☀</span> Welcome back, {profile.name.split(" ")[0]}
        <span className="ml-auto hidden text-[11px] sm:block">
          A fresh perspective for your next project.
        </span>
      </div>
      <section className="welcome-band">
        <p className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[1.4px] text-primary">
          <Sparkles size={13} /> A little clarity. A better project.
        </p>
        <h1>
          Turn unclear ideas into
          <br className="hidden lg:block" /> clear project plans.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Transform vague client requests into clear requirements,
          <br className="hidden xl:block" /> thoughtful questions, and briefs you can build on.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild className="h-10">
            <Link to="/new-analysis">
              <Sparkles />
              Analyse Requirements
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10 bg-card/70">
            <Link to="/how-it-works">
              See How It Works <ChevronRight />
            </Link>
          </Button>
        </div>
        <HeroArt />
      </section>
      <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="panel flex items-center gap-4 p-5">
            <div className={`stat-icon ${s.style}`}>
              <s.icon size={19} />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-2xl font-semibold">{s.value.toString().padStart(2, "0")}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_275px]">
        <AnalysisInput />
        <HowSteps />
      </div>
      <section className="panel mt-7 overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-6">
          <div>
            <h2 className="section-heading">Recent analyses</h2>
            <p className="mt-1 text-xs text-muted-foreground">Pick up where you left off.</p>
          </div>
          <Button asChild variant="link" size="sm">
            <Link to="/briefs">
              View all briefs <ArrowRight />
            </Link>
          </Button>
        </div>
        <RecentTable items={analyses.slice(0, 3)} />
      </section>
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={12} /> Built for clarity. Designed for confidence.
        </span>
        <span>BriefReady · Clarify requirements. Build with confidence.</span>
      </footer>
    </>
  );
}
export function NewAnalysis() {
  return (
    <>
      <Heading
        title="New Requirement Analysis"
        description="Start with your client’s words. Find the details that need a conversation."
      />
      <div className="mx-auto max-w-4xl">
        <AnalysisInput full />
        <div className="mt-5 flex gap-3 rounded-md bg-secondary/50 p-5">
          <Lightbulb size={20} className="shrink-0 text-primary" />
          <div>
            <h3 className="text-sm font-semibold">The original wording matters</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Include the complete request, even if it feels vague. Confirmed details are supported
              by your client’s own words.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
function EmptyAnalysis() {
  return (
    <div className="py-20 text-center">
      <FileText className="mx-auto mb-5 text-primary" />
      <h1 className="text-xl font-bold">No analysis selected</h1>
      <p className="my-4 text-muted-foreground">
        Start with a request to create your first analysis.
      </p>
      <Button asChild>
        <Link to="/new-analysis">
          <Plus />
          New Analysis
        </Link>
      </Button>
    </div>
  );
}
function RequirementSection({
  title,
  items,
  category,
}: {
  title: string;
  items: Requirement[];
  category: "confirmed" | "unclear" | "missing";
}) {
  const [open, setOpen] = useState(true);
  const Icon =
    category === "confirmed" ? CheckCircle2 : category === "unclear" ? CircleAlert : Circle;
  return (
    <section className="detail-section">
      <Button
        variant="ghost"
        className="h-auto w-full justify-between px-0 hover:bg-transparent"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5">
          <span className={`status-${category} rounded-md p-1.5`}>
            <Icon size={16} />
          </span>
          {title}
          <span className="text-xs text-muted-foreground">({items.length})</span>
        </span>
        <ChevronDown className={open ? "" : "-rotate-90"} />
      </Button>
      {open && (
        <div className="mt-4 space-y-5">
          {items.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No items identified by this demo. Review the original request.
            </p>
          )}
          {items.map((r) => (
            <div key={r.title}>
              <h3 className="text-sm font-semibold">{r.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.explanation}</p>
              {r.quote && <blockquote className="evidence">“{r.quote}”</blockquote>}
              {r.question && category === "unclear" && (
                <p className="mt-3 rounded bg-secondary/50 p-3 text-xs text-primary">
                  Ask: {r.question}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function AnalysisPage() {
  const { current: a, save } = useBriefStore();
  const navigate = useNavigate();
  const [briefLoading, setBriefLoading] = useState(false);

  async function handleGenerateBrief() {
    if (!a || briefLoading) return;

    setBriefLoading(true);

    try {
      const brief = await generateBriefWithAI(a);
      save({ ...a, brief });
      toast.success("AI project brief generated successfully!");
      await navigate({ to: "/project-brief" });
    } catch (error) {
      console.error("Brief generation failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not generate the project brief. Please try again.",
      );
    } finally {
      setBriefLoading(false);
    }
  }

  if (!a) return <EmptyAnalysis />;
  const resolved = a.questions.filter((q) => q.resolved).length;
  const update = (id: string, fields: Partial<Analysis["questions"][number]>) =>
    save({ ...a, questions: a.questions.map((q) => (q.id === id ? { ...q, ...fields } : q)) });
  return (
    <>
      <Heading
        title={a.title}
        description={`Analysed ${dateLabel(a.date)} · Demo analysis — review before sharing`}
      >
        <Button onClick={handleGenerateBrief} disabled={briefLoading}>
  {briefLoading ? (
    <LoaderCircle className="animate-spin" />
  ) : (
    <FileCheck2 />
  )}
  {briefLoading ? "Generating Brief..." : "Generate Project Brief"}
  {!briefLoading && <ArrowRight />}
</Button>
      </Heading>
      <div className="grid items-start gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <section className="panel p-6 lg:sticky lg:top-6">
          <h2 className="section-heading flex items-center gap-2">
            <Clipboard size={18} className="text-primary" />
            Original Request
          </h2>
          <blockquote className="mt-5 whitespace-pre-wrap rounded-md bg-background p-5 text-sm leading-8">
            {a.request}
          </blockquote>
          <p className="mt-4 flex gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={14} />
            Preserved exactly as submitted.
          </p>
          <Button className="mt-4" variant="outline" size="sm" onClick={() => void copy(a.request)}>
            <Copy />
            Copy request
          </Button>
          <div className="mt-6 border-t pt-5 text-xs leading-relaxed text-muted-foreground">
            Missing details are discussion points, not automatically mandatory requirements. Online
            ordering is not in scope unless your client confirms it.
          </div>
        </section>
        <section className="panel p-6">
          <h2 className="section-heading">Analysis overview</h2>
          <div className="my-5 grid grid-cols-3 gap-3">
            {[
              {
                title: "Confirmed",
                count: a.confirmed.length,
                style: "confirmed",
                icon: CheckCircle2,
              },
              { title: "Unclear", count: a.unclear.length, style: "unclear", icon: CircleAlert },
              { title: "Missing", count: a.missing.length, style: "missing", icon: Circle },
            ].map((s) => (
              <div key={s.title} className={`status-${s.style} rounded-md p-3 sm:p-4`}>
                <s.icon size={17} />
                <p className="mt-2 text-2xl font-bold">{s.count}</p>
                <p className="mt-1 text-xs">{s.title}</p>
              </div>
            ))}
          </div>
          <RequirementSection
            title="Confirmed Requirements"
            category="confirmed"
            items={a.confirmed}
          />
          <RequirementSection title="Unclear Requirements" category="unclear" items={a.unclear} />
          <RequirementSection title="Missing Information" category="missing" items={a.missing} />
        </section>
      </div>
      <section className="panel mt-6 p-6">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <h2 className="section-heading flex items-center gap-2">
              <MessageSquareText size={19} className="text-primary" />
              Questions to Ask Your Client
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Demo-suggested questions · {resolved} of {a.questions.length} resolved
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void copy(a.questions.map((q) => q.text).join("\n"))}
          >
            <Copy />
            Copy All Questions
          </Button>
        </div>
        <progress
          className="my-5 h-1.5 w-full accent-primary"
          max={Math.max(1, a.questions.length)}
          value={resolved}
          aria-label="Questions resolved"
        />
        {a.questions.map((q) => (
          <div key={q.id} className="border-t py-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={q.resolved}
                className="mt-1 size-4 accent-primary"
                aria-label={`Resolve: ${q.text}`}
                onChange={(e) => update(q.id, { resolved: e.target.checked })}
              />
              <div className="flex-1">
                <label
                  htmlFor={`answer-${q.id}`}
                  className={`text-sm font-medium ${q.resolved ? "text-muted-foreground" : ""}`}
                >
                  {q.text}
                </label>
                <Input
                  id={`answer-${q.id}`}
                  className="mt-3 bg-background"
                  value={q.answer}
                  onChange={(e) => update(q.id, { answer: e.target.value })}
                  placeholder="Client’s answer (optional)"
                />
              </div>
              <span
                className={`mt-1 rounded px-2 py-1 text-[10px] ${q.priority === "High" ? "status-missing" : "status-unclear"}`}
              >
                {q.priority}
              </span>
              <Button
                variant="ghost"
                size="icon"
                title="Copy question"
                aria-label={`Copy: ${q.text}`}
                onClick={() => void copy(q.text)}
              >
                <Copy />
              </Button>
            </div>
          </div>
        ))}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
          <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
            Unanswered details remain “To be confirmed”, even when a question is marked resolved.
          </p>
          <Button onClick={handleGenerateBrief} disabled={briefLoading}>
  {briefLoading ? (
    <LoaderCircle className="animate-spin" />
  ) : (
    <WandSparkles />
  )}
  {briefLoading ? "Generating Brief..." : "Generate Project Brief"}
  {!briefLoading && <ArrowRight />}
</Button>
        </div>
      </section>
    </>
  );
}
export function ProjectBrief() {
  const { current: a, save } = useBriefStore();
  const [saved, setSaved] = useState(false);
  if (!a) return <EmptyAnalysis />;
  const text = a.brief || generateBrief(a);
  return (
    <>
      <div className="no-print">
        <Heading title="Your project brief" description={`${a.title} · Editable draft`}>
          <Button asChild variant="outline">
            <Link to="/analysis">
              <ArrowRight className="rotate-180" />
              Back to analysis
            </Link>
          </Button>
        </Heading>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={16} />
            Only confirmed details are definite. Review before sharing.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => void copy(text)}>
              <Copy />
              Copy brief
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <ArrowDownToLine />
              Print / save PDF
            </Button>
            <Button
              onClick={() => {
                save({ ...a, brief: text });
                setSaved(true);
                toast.success("Brief saved in this browser");
              }}
            >
              {saved ? <Check /> : <FileCheck2 />}
              {saved ? "Saved" : "Save brief"}
            </Button>
          </div>
        </div>
      </div>
      <section className="panel mx-auto max-w-4xl">
        <Textarea
          aria-label="Editable project brief"
          className="brief-editor"
          value={text}
          onChange={(e) => {
            save({ ...a, brief: e.target.value });
            setSaved(false);
          }}
        />
        <pre className="print-brief hidden">{text}</pre>
      </section>
    </>
  );
}
export function MyBriefs() {
  const { analyses, select } = useBriefStore();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [sort, setSort] = useState("newest");
  const items = analyses
    .filter(
      (a) =>
        a.title.toLowerCase().includes(search.toLowerCase()) &&
        (filter === "all" || (filter === "drafts" ? Boolean(a.brief) : !a.brief)),
    )
    .sort((a, b) =>
      sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    );
  return (
    <>
      <Heading title="My Briefs" description="Your projects, with a little more clarity.">
        <Button asChild>
          <Link to="/new-analysis">
            <Plus />
            New Analysis
          </Link>
        </Button>
      </Heading>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
          <Input
            className="h-10 bg-card pl-10"
            aria-label="Search briefs"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter project status"
          className="rounded-md border bg-card px-3 text-xs"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="drafts">Brief generated</option>
          <option value="analyses">Awaiting brief</option>
        </select>
        <select
          aria-label="Sort by date"
          className="rounded-md border bg-card px-3 text-xs"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((a) => (
          <article className="panel p-6" key={a.id}>
            <div className="mb-5 flex justify-between">
              <span className="stat-icon bg-secondary text-primary">
                <FileText size={20} />
              </span>
              <span className="h-fit rounded bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                {a.brief ? "Brief generated" : "Awaiting brief"}
              </span>
            </div>
            <h2 className="text-base font-bold">{a.title}</h2>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock3 size={12} />
              {dateLabel(a.date)}
            </p>
            <p className="mt-5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {a.request}
            </p>
            <p className="mt-5 text-xs text-warning">
              {a.questions.filter((q) => !q.resolved || !q.answer.trim()).length} pending
              clarifications
            </p>
            <div className="mt-5 flex gap-2 border-t pt-4">
              <Button asChild variant="outline" className="flex-1" size="sm">
                <Link to="/analysis" onClick={() => select(a.id)}>
                  View analysis
                  <ArrowRight />
                </Link>
              </Button>
              {a.brief && (
                <Button asChild size="sm">
                  <Link to="/project-brief" onClick={() => select(a.id)}>
                    Edit brief
                  </Link>
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="py-20 text-center">
          <Search className="mx-auto text-muted-foreground" />
          <h2 className="mt-5 text-lg font-semibold">No projects found</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try a different search or status.</p>
          <Button
            className="mt-5"
            variant="outline"
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
      <p className="mt-6 text-xs text-muted-foreground">
        Demo workspace · Your projects are saved only in this browser.
      </p>
    </>
  );
}
export function HowItWorks() {
  return (
    <>
      <Heading
        title="From request to ready"
        description="Clarify requirements. Build with confidence."
      />
      <HowSteps expanded />
      <section className="mt-10 max-w-3xl">
        <h2 className="section-heading">Clarity without assumptions</h2>
        <div className="mt-5 space-y-5">
          {[
            {
              title: "Facts stay facts",
              desc: "Confirmed requirements include supporting words from the original request.",
            },
            {
              title: "Uncertainty stays visible",
              desc: "Vague language and relevant missing details become questions for your client, not invented scope.",
            },
            {
              title: "Your brief, your final say",
              desc: "Edit every part of the generated draft. Client responses are kept separate from original confirmed requirements.",
            },
          ].map((s) => (
            <div key={s.title} className="flex gap-3">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-success" />
              <div>
                <h3 className="text-sm font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-7 rounded-md bg-secondary/60 p-5 text-sm leading-relaxed text-primary">
          This is a frontend demonstration with rule-based sample analysis, not a connected AI
          service. Results should always be reviewed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/new-analysis">
            <Sparkles />
            Start an analysis
            <ArrowRight />
          </Link>
        </Button>
      </section>
    </>
  );
}
export function SettingsPage() {
  const { profile, setProfile } = useBriefStore();
  const [name, setName] = useState(profile.name),
    [email, setEmail] = useState(profile.email);
  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
  }, [profile.name, profile.email]);
  return (
    <>
      <Heading title="Settings" description="Make this workspace your own." />
      <div className="max-w-3xl">
        <form
          className="panel p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setProfile({ ...profile, name: name.trim(), email });
            toast.success("Profile saved in this browser");
          }}
        >
          <h2 className="section-heading">Profile information</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Demo profile · no account or login is connected.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-medium">
              Full name
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2"
              />
            </label>
            <label className="text-xs font-medium">
              Email address
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2"
              />
            </label>
          </div>
          <Button type="submit" className="mt-6" disabled={!name.trim()}>
            <Check />
            Save changes
          </Button>
        </form>
        <section className="panel mt-6 p-6">
          <h2 className="section-heading">Appearance preferences</h2>
          <label className="mt-5 flex items-center justify-between gap-4">
            <span>
              <span className="text-sm font-medium">Compact workspace</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Less space between rows and sections.
              </span>
            </span>
            <input
              type="checkbox"
              aria-label="Compact workspace"
              className="size-4 accent-primary"
              checked={profile.compact}
              onChange={(e) => setProfile({ ...profile, compact: e.target.checked })}
            />
          </label>
        </section>
        <section className="mt-7">
          <h2 className="section-heading">Help & support</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Explore the workflow and learn how to review your project requirements.
          </p>
          <Button asChild variant="link" className="mt-2 px-0">
            <Link to="/how-it-works">
              Visit How It Works
              <ArrowRight />
            </Link>
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            Your demo data is stored locally. Clearing browser data removes saved projects and
            profile changes.
          </p>
        </section>
      </div>
    </>
  );
}
