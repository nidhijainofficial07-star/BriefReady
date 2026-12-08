import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  ArrowDown,
  Brain,
  SearchCheck,
  History,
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
  UserRound,
  Palette,
  Database,
  Download,
  SlidersHorizontal,
  Info,
  LogOut,
  Upload,
  ScanSearch,
  ClipboardCheck,
  AlertCircle,
  MessageCircleQuestion,
  LifeBuoy,
  BookOpen,
  MessageSquare,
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

export function LandingPage() {
  const features = [
    {
      icon: Brain,
      title: "AI Requirement Analysis",
      description:
        "Understand client requests and extract important project requirements using AI.",
    },
    {
      icon: SearchCheck,
      title: "Identify Missing Details",
      description:
        "Find vague statements, unclear expectations, missing information, and potential risks.",
    },
    {
      icon: FileCheck2,
      title: "Structured Project Briefs",
      description:
        "Turn your analysis into organized project briefs with scope, deliverables, and constraints.",
    },
    {
      icon: History,
      title: "Workspace & History",
      description:
        "Keep your analyses and project briefs organized in your personal workspace.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Public navigation */}
      <header className="sticky top-0 z-50 border-b border-primary/10 bg-background/85 shadow-sm shadow-primary/[0.03] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FileCheck2 size={23} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              BriefReady
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <a href="#features" className="text-sm text-muted-foreground hover:text-primary">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-primary">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-primary/[0.035] via-background to-background">
          <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border bg-primary/5 px-4 py-2 text-xs font-semibold text-primary">
                <Sparkles size={15} />
                AI-POWERED REQUIREMENT CLARITY
              </div>

              <h1 className="text-balance text-4xl font-bold leading-[1.12] tracking-[-0.04em] md:text-6xl">
                From confusing requests to{" "}
                <span className="text-primary">
                  crystal-clear project briefs.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
                Understand client requirements, uncover missing details,
                and create structured project briefs before you start building.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-xl px-6 shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25">
                  <Link to="/register">
                    Get Started
                    <ArrowRight size={17} />
                  </Link>
                </Button>

                <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-primary/20 bg-background/70 px-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5">
                  <Link to="/how-it-works">
                    Explore How It Works
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground">
                <span><CheckCircle2 className="mr-1 inline text-primary" size={14} /> Clear requirements</span>
                <span><CheckCircle2 className="mr-1 inline text-primary" size={14} /> Fewer assumptions</span>
                <span><CheckCircle2 className="mr-1 inline text-primary" size={14} /> Better planning</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-y bg-muted/20 py-20">
          <div className="mx-auto max-w-7xl space-y-10 px-5 md:px-8">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                What BriefReady offers
              </p>
              <h2 className="text-3xl font-bold md:text-4xl">
                Everything you need to start with clarity.
              </h2>
              <p className="text-muted-foreground">
                From the first client message to a well-organized project brief.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <Card key={feature.title} className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                    <CardContent className="space-y-4 p-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon size={23} />
                      </div>
                      <h3 className="font-semibold">{feature.title}</h3>
                      <p className="text-sm leading-7 text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl space-y-10 px-5 py-20 md:px-8">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              Simple process
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
              Three steps. A clearer direction.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              { number: "01", title: "Submit your request", description: "Paste the original message or project requirements from your client." },
              { number: "02", title: "Analyze the details", description: "Discover confirmed requirements, ambiguities, missing information, and potential risks." },
              { number: "03", title: "Create your brief", description: "Generate, review, and edit a structured project brief before development." },
            ].map((step) => (
              <div key={step.number} className="group rounded-2xl border border-primary/10 bg-card p-7 shadow-sm shadow-primary/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/[0.08]">
                <p className="text-4xl font-bold text-primary/30">{step.number}</p>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Trust */}
        <section className="mx-auto max-w-5xl px-5 pb-20 md:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/[0.08] via-primary/[0.04] to-background p-8 text-center shadow-sm shadow-primary/[0.05] md:p-12">
            <ShieldCheck className="mx-auto mb-4 text-primary" size={34} />
            <h2 className="text-2xl font-bold md:text-3xl">
              Clarity without assumptions.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              AI helps organize and interpret requirements, but you stay in
              control. Review suggestions, edit your brief, and verify
              important details with your client.
            </p>
          </div>
        </section>

       {/* Next Step */}
<section className="flex flex-col gap-6 rounded-2xl border border-primary/15 bg-primary/[0.04] p-7 md:flex-row md:items-center md:justify-between md:p-9">
  <div className="space-y-2">
    <div className="flex items-center gap-2 text-sm font-medium text-primary">
      <Sparkles size={16} />
      READY TO TRY IT?
    </div>

    <h2 className="text-2xl font-bold tracking-tight">
      Start with your own project requirements.
    </h2>

    <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
      Put what you've learned into practice. Submit a requirement,
      review the AI analysis, and build your first structured project brief.
    </p>
  </div>

  <Button asChild className="shrink-0 rounded-xl">
    <Link to="/new-analysis">
      Start an analysis
      <ArrowRight className="ml-2 size-4" />
    </Link>
  </Button>
</section>
      </main>

      <footer className="border-t px-5 py-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="font-bold text-foreground">BriefReady</span>
          <span>Clarify requirements. Build with confidence.</span>
          <Link to="/help-support" className="hover:text-primary">
            Help & Support
          </Link>
        </div>
      </footer>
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
        <RecentTable items={analyses} />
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
  
const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Submit your requirements",
    description:
      "Paste your client's original message, project idea, or requirements into the analyser. You don't need to organize the information first.",
    detail: "Your original request is preserved for reference.",
  },
  {
    number: "02",
    icon: ScanSearch,
    title: "Analyse with AI",
    description:
      "BriefReady examines the request and identifies confirmed requirements, unclear statements, missing information, and potential risks.",
    detail: "AI organizes information without treating assumptions as facts.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Review analysis results",
    description:
      "Explore confirmed requirements, unclear details, missing information, and suggested questions for your client.",
    detail: "Every finding helps you understand what is known and what needs attention.",
  },
  {
    number: "04",
    icon: MessageCircleQuestion,
    title: "Resolve clarifications",
    description:
      "Collect answers from your client, record clarification responses, and update the status of pending questions.",
    detail: "Client answers are preserved and used when generating the brief.",
  },
  {
    number: "05",
    icon: FileCheck2,
    title: "Generate your project brief",
    description:
      "Create a structured project brief containing objectives, deliverables, functional requirements, technical details, and pending clarifications.",
    detail: "Review, edit, save, copy, or print your project brief.",
  },
];


  const features = [
    {
      icon: CheckCircle2,
      title: "Confirmed requirements",
      description:
        "Keep explicitly stated requirements connected to evidence from the original request.",
      color: "text-emerald-600 bg-emerald-500/10",
    },
    {
      icon: AlertCircle,
      title: "Ambiguities and missing details",
      description:
        "Identify vague language and information that needs clarification before development.",
      color: "text-amber-600 bg-amber-500/10",
    },
    {
      icon: MessageCircleQuestion,
      title: "Client clarification questions",
      description:
        "Prepare relevant questions to help you understand exactly what the client expects.",
      color: "text-blue-600 bg-blue-500/10",
    },
    {
      icon: FileCheck2,
      title: "Editable project brief",
      description:
        "Organize project scope, deliverables, constraints, and next steps in one structured workspace.",
      color: "text-purple-600 bg-purple-500/10",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-5 py-12 md:px-8 md:py-16">
      
{/* Page Introduction */}
<section className="space-y-4 border-b pb-8">
  <div className="flex items-center gap-2 text-sm font-medium text-primary">
    <Sparkles size={16} />
    <span>BRIEFREADY USER GUIDE</span>
  </div>

  <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
    How BriefReady works
  </h1>

  <p className="max-w-2xl text-base leading-7 text-muted-foreground">
    A step-by-step guide to turning client requests into clear,
    structured project briefs. Learn how to analyse requirements,
    resolve uncertainties, and prepare your project for development.
  </p>

  <div className="flex flex-wrap gap-3 pt-2 text-sm text-muted-foreground">
    <span className="rounded-lg bg-primary/5 px-3 py-2">
      <FileText className="mr-2 inline size-4 text-primary" />
      Requirement analysis
    </span>
    <span className="rounded-lg bg-primary/5 px-3 py-2">
      <MessageCircleQuestion className="mr-2 inline size-4 text-primary" />
      Clarifications
    </span>
    <span className="rounded-lg bg-primary/5 px-3 py-2">
      <FileCheck2 className="mr-2 inline size-4 text-primary" />
      Project briefs
    </span>
  </div>
</section>


      {/* Workflow */}
      <section className="space-y-8">
        <div className="space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Simple workflow
          </p>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            From request to ready, in 3 steps.
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            A clearer process helps you spend less time interpreting
            requirements and more time building the right solution.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <Card key={step.number} className="group relative h-full overflow-hidden rounded-2xl border-primary/10 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="space-y-5 p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon size={23} />
                    </div>
                    <span className="text-4xl font-bold tracking-tight text-primary/15 transition-colors group-hover:text-primary/30">
                      {step.number}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                    <p className="text-sm leading-7 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>

                  <div className="rounded-xl bg-muted/60 p-3 text-xs leading-6 text-muted-foreground">
                    <CheckCircle2 className="mr-1.5 inline h-4 w-4 text-primary" />
                    {step.detail}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

{/* Example Analysis Walkthrough */}
<section className="space-y-7">
  <div className="space-y-3">
    <p className="text-sm font-semibold uppercase tracking-widest text-primary">
      See it in action
    </p>
    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
      What your analysis looks like
    </h2>
    <p className="max-w-2xl leading-7 text-muted-foreground">
      Here's an example of how BriefReady organizes a college event
      management request before development begins.
    </p>
  </div>

  <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-5 py-4">
      <div>
        <p className="text-sm font-semibold">
          College Event Management Platform
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Example analysis results
        </p>
      </div>
      <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        Analysis complete
      </span>
    </div>

    <div className="grid gap-4 p-5 sm:grid-cols-3">
      <div className="rounded-xl bg-emerald-500/10 p-4">
        <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
          06
        </p>
        <p className="mt-1 text-sm font-semibold">Confirmed</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Clearly stated requirements
        </p>
      </div>

      <div className="rounded-xl bg-amber-500/10 p-4">
        <p className="text-3xl font-bold text-amber-700 dark:text-amber-400">
          03
        </p>
        <p className="mt-1 text-sm font-semibold">Unclear</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Details needing clarification
        </p>
      </div>

      <div className="rounded-xl bg-blue-500/10 p-4">
        <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">
          03
        </p>
        <p className="mt-1 text-sm font-semibold">Missing</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Information not provided
        </p>
      </div>
    </div>

    <div className="space-y-4 border-t p-5">
      <div>
        <p className="text-sm font-semibold">Example confirmed requirement</p>
        <div className="mt-2 rounded-xl border p-4">
          <p className="text-sm font-medium">Student Account Management</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Students can create accounts and log in.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <CheckCircle2 size={14} />
            Supported by original request
          </span>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold">Example clarification question</p>
        <div className="mt-2 rounded-xl border p-4">
          <p className="text-sm leading-6">
            What is the estimated peak number of concurrent users during popular events?
          </p>
          <span className="mt-3 inline-flex rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
            Needs client confirmation
          </span>
        </div>
      </div>
    </div>

    <div className="border-t bg-muted/20 px-5 py-4">
      <p className="text-xs leading-6 text-muted-foreground">
        Illustrative example based on a sample request. Actual analysis
        results are generated from the requirements you submit.
      </p>
    </div>
  </div>
</section>


      {/* Features */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Designed for clarity
          </p>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Everything important. Nothing assumed.
          </h2>
          <p className="leading-7 text-muted-foreground">
            BriefReady separates what your client actually said from what
            still needs to be understood.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card key={feature.title} className="transition-shadow hover:shadow-md">
                <CardContent className="flex gap-4 p-6">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${feature.color}`}>
                    <Icon size={22} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="text-sm leading-7 text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>


{/* Clarification Process */}
<section className="space-y-7">
  <div className="space-y-3">
    <p className="text-sm font-semibold uppercase tracking-widest text-primary">
      Close the information gaps
    </p>
    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
      Questions become clearer answers.
    </h2>
    <p className="max-w-2xl leading-7 text-muted-foreground">
      BriefReady helps you follow up on missing information and
      preserve the client's responses in your project workspace.
    </p>
  </div>

  <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Before clarification</span>
        <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
          Pending
        </span>
      </div>
      <div className="mt-5 rounded-xl bg-muted/50 p-4">
        <MessageCircleQuestion className="mb-3 text-primary" size={22} />
        <p className="text-sm font-medium">
          How many students are expected during peak registration?
        </p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          The original request mentions a large number of students,
          but does not provide an estimate.
        </p>
      </div>
    </div>

    <div className="flex justify-center text-primary">
      <ArrowRight size={25} className="hidden md:block" />
      <ArrowDown size={25} className="md:hidden" />
    </div>

    <div className="rounded-2xl border border-emerald-500/20 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">After clarification</span>
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Answer recorded
        </span>
      </div>
      <div className="mt-5 rounded-xl bg-emerald-500/5 p-4">
        <CheckCircle2 className="mb-3 text-emerald-600" size={22} />
        <p className="text-sm font-medium">
          Client's response
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Approximately 2,000 students, with around 500 concurrent users
          during popular registrations.
        </p>
      </div>
    </div>
  </div>

  <p className="text-xs leading-6 text-muted-foreground">
    Example only. Client responses are recorded separately and are
    not automatically treated as verified requirements beyond their
    confirmed scope.
  </p>
</section>



{/* Final Project Brief Preview */}
<section className="space-y-7">
  <div className="space-y-3">
    <p className="text-sm font-semibold uppercase tracking-widest text-primary">
      Your final output
    </p>
    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
      Everything organized in one project brief.
    </h2>
    <p className="max-w-2xl leading-7 text-muted-foreground">
      Once your requirements are reviewed and clarifications are
      recorded, BriefReady brings the information together into
      an editable, structured project document.
    </p>
  </div>

  <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
    <div className="flex items-center justify-between gap-3 border-b bg-muted/30 px-5 py-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileCheck2 size={22} />
        </div>
        <div>
          <p className="font-semibold">Project Brief</p>
          <p className="text-xs text-muted-foreground">
            College Event Management Platform
          </p>
        </div>
      </div>
      <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
        Editable draft
      </span>
    </div>

    <div className="grid gap-0 md:grid-cols-[1fr_1fr]">
      <div className="space-y-5 p-5 md:border-r">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            01 · Project objectives
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Project success measures and objectives documented for review.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            02 · Confirmed deliverables
          </p>
          <div className="mt-3 space-y-2">
            {[
              "Student account management",
              "Event browsing and registration",
              "Admin dashboard",
              "Event notifications",
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-sm">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                {item}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-5 border-t p-5 md:border-t-0">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            03 · Technical requirements
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Details to be confirmed with the client.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            04 · Pending clarifications
          </p>
          <div className="mt-3 rounded-xl bg-amber-500/5 p-3">
            <p className="text-sm font-medium">
              5 questions awaiting answers
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Unanswered details remain visible instead of being
              silently converted into assumptions.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-5 py-4">
      <p className="text-xs text-muted-foreground">
        Review and edit before sharing with your team.
      </p>
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
        <FileCheck2 size={15} />
        Structured project document
      </span>
    </div>
  </div>
</section>

    </div>
  );
}


export function HelpSupportPage() {
  const faqs = [
    {
      question: "How does AI analysis work?",
      answer:
        "BriefReady uses AI to examine your original request and identify confirmed requirements, unclear statements, missing information, and potential risks. Always review the results before using them.",
    },
    {
      question: "Can I edit my generated project brief?",
      answer:
        "Yes! Your generated brief is editable. You can review and modify its sections to make sure they accurately reflect your project.",
    },
    {
      question: "Where are my saved analyses stored?",
      answer:
        "BriefReady currently stores workspace data locally in your browser. Your analyses are available in the same browser profile where you created them.",
    },
    {
      question: "How do I export or restore my backup?",
      answer:
        "Open Settings and go to Data & Storage. Use Export backup to download your workspace as a JSON file. Use Import backup to restore a previously exported file.",
    },
    {
      question: "Can I use BriefReady on another device?",
      answer:
        "Your workspace data is currently stored locally, so it does not automatically sync across devices. Export your backup and import it on another device to transfer your workspace.",
    },
    {
      question: "Are AI-generated requirements always correct?",
      answer:
        "No. AI suggestions can sometimes be incomplete or incorrect. Treat them as assistance, not verified client instructions. Confirm important details with your client.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 md:px-8 md:py-14">
      <section className="rounded-3xl border bg-gradient-to-br from-violet-100 via-background to-purple-50 p-8 dark:from-violet-950/40 dark:via-background dark:to-purple-950/20 md:p-12">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 text-xs font-semibold text-primary">
            <LifeBuoy size={14} />
            BRIEFREADY SUPPORT
          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            How can we help you?
          </h1>

          <p className="text-base leading-7 text-muted-foreground md:text-lg">
            Find answers, understand your workspace, and get help with
            common questions about BriefReady.
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold">Frequently asked questions</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Quick answers to help you get the most out of BriefReady.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              className="group rounded-2xl border bg-card p-5 transition-colors hover:bg-muted/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span className="flex items-center gap-3">
                  <span className="text-sm font-bold text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {faq.question}
                </span>
                <span className="text-xl text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>

              <p className="mt-4 border-t pt-4 text-sm leading-7 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen size={22} />
          </div>
          <h3 className="font-semibold">User Guide</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Learn how to create analyses, understand results, and
            manage your project briefs.
          </p>
          <Link
            to="/how-it-works"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Explore How It Works <ArrowRight size={15} />
          </Link>
        </div>

        <div className="rounded-2xl border p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquare size={22} />
          </div>
          <h3 className="font-semibold">Feedback & Suggestions</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Have an idea to improve BriefReady? We welcome suggestions
            that can make the workspace better.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Feedback submission can be connected in a future update.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border bg-muted/30 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 text-primary" size={22} />
          <div>
            <h3 className="font-semibold">Need to know about your data?</h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Your workspace is local-first. Analyses and profile data
              are stored in your browser. They do not automatically
              synchronize between devices. Remember to export backups
              when needed.
            </p>
            <Link
              to="/settings"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Open Settings <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <div className="pb-4 text-center text-xs text-muted-foreground">
        BriefReady · Clarify requirements. Build with confidence.
      </div>
    </div>
  );
}

export function SettingsPage() {
  const {
  profile,
  setProfile,
  isAuthenticated,
  logout,
  analyses,
  importBackup,
} = useBriefStore();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [compact, setCompact] = useState(profile.compact);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setCompact(profile.compact);
  }, [profile.name, profile.email, profile.compact]);

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfile({ ...profile, name: name.trim(), email, compact });
    toast.success("Settings saved successfully");
  }

  function exportData() {
  const backup = {
    app: "BriefReady",
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    analyses,
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "briefready-backup.json";
  link.click();

  URL.revokeObjectURL(url);
  toast.success("Workspace backup exported!");
}
function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const backup = JSON.parse(String(reader.result));

      if (
        backup.app !== "BriefReady" ||
        backup.version !== 1 ||
        !backup.profile ||
        typeof backup.profile.name !== "string" ||
        typeof backup.profile.email !== "string" ||
        typeof backup.profile.compact !== "boolean" ||
        !Array.isArray(backup.analyses) ||
        !backup.analyses.every(
          (item: unknown) =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as { id?: unknown }).id === "string",
        )
      ) {
        throw new Error("Invalid BriefReady backup file.");
      }

      if (!window.confirm("Import this backup? It will replace the current workspace data.")) {
        return;
      }

      importBackup({
        profile: backup.profile,
        analyses: backup.analyses,
      });

      toast.success("Workspace backup imported!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not import backup.",
      );
    } finally {
      e.target.value = "";
    }
  };

  reader.readAsText(file);
}

  return (
    <>
      <Heading title="Settings" description="Manage your account, workspace, appearance and data." />

      <div className="grid max-w-5xl gap-6">
        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <UserRound className="text-primary" />
            <div>
              <h2 className="section-heading">Account & Profile</h2>
              <p className="text-xs text-muted-foreground">Manage your personal information</p>
            </div>
          </div>
          <form onSubmit={saveProfile} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium">
              Full name
              <Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-2" />
            </label>
            <label className="text-xs font-medium">
              Email address
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-2" />
            </label>
            <p className="text-xs text-muted-foreground sm:col-span-2">
              {isAuthenticated ? "Local account · Stored in this browser." : "Guest workspace · Stored in this browser."}
            </p>
            <div><Button type="submit" disabled={!name.trim()}>Save profile</Button></div>
          </form>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <Palette className="text-primary" />
            <div>
              <h2 className="section-heading">Appearance</h2>
              <p className="text-xs text-muted-foreground">Customize your workspace experience</p>
            </div>
          </div>
          <label className="mt-6 flex items-center justify-between gap-4">
            <span>
              <span className="text-sm font-medium">Compact workspace</span>
              <span className="block text-xs text-muted-foreground">Reduce spacing between sections</span>
            </span>
            <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} className="size-4 accent-primary" />
          </label>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <Database className="text-primary" />
            <div>
              <h2 className="section-heading">Data & Storage</h2>
              <p className="text-xs text-muted-foreground">Keep a portable backup of your workspace</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Export workspace</p>
              <p className="text-xs text-muted-foreground">Download a backup file of your data</p>
            </div>
            <Button type="button" variant="outline" onClick={exportData}>
              <Download /> Export backup
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-secondary">
  <Upload size={16} />
  Import backup
  <input
    type="file"
    accept=".json,application/json"
    className="hidden"
    onChange={handleImportBackup}
  />
</label>
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-primary" />
            <div>
              <h2 className="section-heading">Privacy & Security</h2>
              <p className="text-xs text-muted-foreground">Understand how your information is stored</p>
            </div>
          </div>
          <div className="mt-5 rounded-lg bg-secondary/50 p-4 text-sm">
            Your workspace is stored locally in this browser. It does not automatically sync across devices.
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="text-primary" />
            <div>
              <h2 className="section-heading">Workspace Preferences</h2>
              <p className="text-xs text-muted-foreground">Manage your workspace layout</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Compact workspace preferences are saved with your local profile.
          </p>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-3">
            <Info className="text-primary" />
            <div>
              <h2 className="section-heading">About & Support</h2>
              <p className="text-xs text-muted-foreground">Learn more about BriefReady</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/how-it-works">How It Works <ArrowRight /></Link>
            </Button>
            {isAuthenticated && (
              <Button type="button" variant="outline" onClick={() => {
                logout();
                navigate({ to: "/login" });
              }}>
                <LogOut /> Log out
              </Button>
            )}
          </div>
          <p className="mt-5 text-xs text-muted-foreground">BriefReady · Local-first project requirements assistant.</p>
        </section>
      </div>
    </>
  );
}
