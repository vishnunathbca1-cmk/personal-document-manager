import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  FolderTree,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Tags,
  Trash2,
  UploadCloud,
  UserCheck,
  FileSearch,
} from "lucide-react";
import { MarketingHeader } from "@/components/landing/marketing-header";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { getSupabaseUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";

const features = [
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "Files live in a private bucket, behind per-user access rules. Nobody else can see — or even guess — your document URLs.",
  },
  {
    icon: FolderTree,
    title: "Folders that scale",
    description:
      "Build a structure that mirrors your life with folders and nested subfolders, then move and rename files in a click.",
  },
  {
    icon: Search,
    title: "Find it in seconds",
    description:
      "Search by filename, filter by category or file type, and jump straight to the document you need.",
  },
  {
    icon: Eye,
    title: "Preview without downloading",
    description:
      "Open PDFs, images and text files right in the dashboard with secure, short-lived preview links.",
  },
  {
    icon: Tags,
    title: "Categories & tags",
    description:
      "Sort documents into Personal, Education, Financial, Identity, Medical and Other — then tag them for instant recall.",
  },
  {
    icon: Trash2,
    title: "A safety net called Trash",
    description:
      "Deleted a file by mistake? Restore it from Trash, or remove it permanently when you're ready.",
  },
];

const securityPoints = [
  { icon: Lock, text: "Private storage bucket with row-level security" },
  { icon: UserCheck, text: "Every request is scoped to your account" },
  { icon: ShieldCheck, text: "Short-lived signed URLs for preview and download" },
  { icon: FileSearch, text: "File type and size validation on every upload" },
];

export default async function LandingPage() {
  let isAuthenticated = false;
  try {
    const user = await getSupabaseUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader isAuthenticated={isAuthenticated} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-hero-glow pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="pointer-events-none absolute inset-0 bg-grid-slate bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
          <div className="container relative">
            <div className="mx-auto max-w-3xl text-center">
              <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3.5 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Your documents, finally in one place
              </div>
              <h1 className="animate-fade-up animation-delay-100 mt-6 font-display text-[2.6rem] font-extrabold leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.2rem]">
                Every document in your life.
                <br />
                <span className="text-gradient">One secure vault.</span>
              </h1>
              <p className="animate-fade-up animation-delay-200 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Upload, organize and find passports, certificates, bills and records in seconds.
                DocuVault keeps your personal files private, tidy and always within reach.
              </p>
              <div className="animate-fade-up animation-delay-300 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" variant="gradient" className="h-12 w-full px-7 text-[15px] sm:w-auto">
                  <Link href={isAuthenticated ? "/dashboard" : "/register"}>
                    {isAuthenticated ? "Open your vault" : "Create your free vault"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 w-full px-7 text-[15px] sm:w-auto">
                  <Link href="#features">See how it works</Link>
                </Button>
              </div>
              <div className="animate-fade-up animation-delay-500 mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> 1 GB free storage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Private by default
                </span>
              </div>
            </div>

            <div className="mt-14 animate-fade-up animation-delay-300 sm:mt-20">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-y border-border/60 bg-muted/25 py-20 sm:py-28">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Everything you need</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                A calmer way to manage the paperwork of life
              </h2>
              <p className="mt-4 text-muted-foreground">
                No more digging through email attachments or mystery folders on your desktop.
                Built for the documents that actually matter.
              </p>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lift"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/12 to-primary/5 text-primary ring-1 ring-inset ring-primary/10 transition-colors group-hover:from-primary group-hover:to-blue-600 group-hover:text-white">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="py-20 sm:py-28">
          <div className="container">
            <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Organized by default</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Six categories. Zero clutter.
                </h2>
                <p className="mt-4 max-w-lg leading-relaxed text-muted-foreground">
                  Every document gets a home the moment it lands in your vault. Browse by category
                  to see exactly what you have, what&apos;s recent and where everything belongs.
                </p>
                <div className="mt-8 space-y-3">
                  {[
                    "Colour-coded category cards with live document counts",
                    "Filter the full library by category and file type",
                    "Custom tags for the way you think about your files",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Check className="h-3 w-3" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
                <Button asChild className="mt-8" variant="outline">
                  <Link href={isAuthenticated ? "/dashboard/categories" : "/register"}>
                    Browse your categories <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {CATEGORIES.map((category, index) => (
                  <div
                    key={category.value}
                    className={`relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br ${category.tint} p-5 shadow-soft transition-transform duration-300 hover:-translate-y-0.5 ${
                      index === 0 ? "sm:translate-y-5" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${category.bubble}`}>
                        <category.icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-border/60 bg-background/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur">
                        Private
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-sm font-semibold">{category.label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{category.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section id="security" className="relative overflow-hidden border-y border-border/60 bg-slate-950 py-20 text-white sm:py-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10rem,rgb(99_102_241_/_0.35),transparent_70%)]" />
          <div className="pointer-events-none absolute inset-0 bg-grid-slate bg-[size:48px_48px] opacity-20 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]" />
          <div className="container relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-indigo-200">
                <Lock className="h-3.5 w-3.5" /> Security is the product
              </div>
              <h2 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Your documents are nobody else&apos;s business.
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
                DocuVault treats your identity papers, medical records and financial documents the
                way they deserve: with strict access control and private storage from day one.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {securityPoints.map((point) => (
                  <div
                    key={point.text}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-sm"
                  >
                    <point.icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                    <span className="text-[13px] leading-snug text-slate-200">{point.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute inset-6 rounded-full bg-indigo-500/30 blur-3xl" />
              <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-900/40 ring-1 ring-white/20">
                  <ShieldCheck className="h-8 w-8 text-white" />
                </div>
                <h3 className="mt-6 text-center font-display text-lg font-semibold">Vault locked</h3>
                <p className="mt-1.5 text-center text-sm text-slate-300">
                  Files are accessible only with your authenticated session.
                </p>
                <div className="mt-6 space-y-2.5">
                  {[
                    ["Access control", "Per-user"],
                    ["Storage", "Private bucket"],
                    ["Download links", "Expire automatically"],
                    ["Upload validation", "On every file"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/30 px-3 py-2 text-xs"
                    >
                      <span className="text-slate-400">{label}</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-20 sm:py-28">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Up and running in minutes</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Three steps to a tidy life
              </h2>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
              {[
                {
                  icon: UploadCloud,
                  step: "01",
                  title: "Create your vault",
                  text: "Sign up with your email and get 1 GB of private storage, instantly.",
                },
                {
                  icon: FolderTree,
                  step: "02",
                  title: "Upload and organize",
                  text: "Drop in PDFs, DOCX, images or notes. File them into folders and categories.",
                },
                {
                  icon: Eye,
                  step: "03",
                  title: "Find and access",
                  text: "Search, preview or download any document in seconds — from any device.",
                },
              ].map((step) => (
                <div key={step.step} className="relative rounded-2xl border border-border/70 bg-card p-7 shadow-soft">
                  <span className="absolute right-6 top-6 font-display text-3xl font-extrabold text-muted-foreground/15">
                    {step.step}
                  </span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-20 sm:pb-28">
          <div className="container">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-blue-600 px-6 py-14 text-center text-white shadow-glow sm:px-16 sm:py-20">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_20rem_at_50%_0%,rgb(255_255_255_/_0.18),transparent_70%)]" />
              <h2 className="relative font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to put your documents in order?
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-indigo-100">
                Join DocuVault today and give every important file a safe, permanent home.
              </p>
              <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 w-full bg-white px-8 text-[15px] text-indigo-700 hover:bg-indigo-50 sm:w-auto">
                  <Link href={isAuthenticated ? "/dashboard" : "/register"}>
                    {isAuthenticated ? "Go to dashboard" : "Get started for free"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 w-full border-white/30 bg-transparent px-8 text-[15px] text-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  <Link href="/login">I already have an account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 bg-muted/20">
        <div className="container flex flex-col gap-8 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground">
              A private, personal document vault for the important things in life.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <Link href="#features" className="hover:text-foreground">Features</Link>
            <Link href="#security" className="hover:text-foreground">Security</Link>
            <Link href="/login" className="hover:text-foreground">Sign in</Link>
            <Link href="/register" className="hover:text-foreground">Get started</Link>
          </div>
        </div>
        <div className="border-t border-border/60">
          <div className="container flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} DocuVault. All rights reserved.</p>
            <p className="inline-flex items-center gap-1.5">
              <Lock className="h-3 w-3" /> Built with privacy in mind
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
