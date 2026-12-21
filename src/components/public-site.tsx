"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Eye,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Monitor,
  MonitorSmartphone,
  Package,
  Send,
  Smartphone,
  Star,
  Target,
  Truck,
  X,
  Menu,
  Sparkles,
} from "lucide-react";

function BrandMark({ logoUrl, location }: { logoUrl: string; location: "nav" | "footer" }) {
  const [failedUrl, setFailedUrl] = useState("");
  return <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--strong)] font-display text-[11px] font-bold text-white ${location === "nav" ? "h-10 w-10 md:h-11 md:w-11" : "h-12 w-12"}`}>
    {logoUrl && failedUrl !== logoUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt="" className="h-full w-full scale-110 object-contain" onError={() => setFailedUrl(logoUrl)} />
    ) : "YK"}
  </span>;
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import type { Category, Lang, Project, Settings, Theme } from "@/lib/data";
import { T, categoryLabel, igLink, waLink } from "@/lib/data";
import { DesktopMockup, MobileMockup, StorefrontPreview } from "./mockup";
import { AboutSection } from "./about";
import { ThemeToggle } from "./theme-toggle";

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  onToggleTheme: () => void;
  categories: Category[];
  projects: Project[];
  settings: Settings;
  onOpenAdmin: () => void;
}

export function PublicSite({ lang, setLang, theme, onToggleTheme, categories, projects, settings, onOpenAdmin }: Props) {
  const t = T[lang];
  const isRtl = lang === "ar";
  const [activeCat, setActiveCat] = useState<string>("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [desktopFit, setDesktopFit] = useState<"contain" | "scroll">("contain");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState({ name: "", brand: "", categoryId: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const published = useMemo(
    () => projects.filter((p) => p.published).sort((a, b) => a.order - b.order),
    [projects]
  );

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: published.length };
    for (const c of categories) m[c.id] = published.filter((p) => p.categoryId === c.id).length;
    return m;
  }, [categories, published]);

  const visible = useMemo(
    () => (activeCat === "all" ? published : published.filter((p) => p.categoryId === activeCat)),
    [activeCat, published]
  );

  const catById = (id: string) => categories.find((c) => c.id === id);
  const heroTitle = lang === "en" ? settings.heroTitleEn : lang === "ar" ? settings.heroTitleAr : settings.heroTitleFr;
  const heroSub = lang === "en" ? settings.heroSubEn : lang === "ar" ? settings.heroSubAr : settings.heroSubFr;

  const scrollTo = (id: string) => {
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openDetails = (project: Project) => {
    setPreviewMode("desktop");
    setDesktopFit("contain");
    setSelected(project);
  };

  const openSimilar = (p: Project) => {
    const cat = catById(p.categoryId);
    setForm((f) => ({
      ...f,
      brand: f.brand || p.name,
      categoryId: p.categoryId,
      message: f.message || `Je veux une boutique similaire à « ${p.name} ».`,
    }));
    setSelected(null);
    scrollTo("contact");
    void cat;
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    window.open(waFormUrl, "_blank", "noopener,noreferrer");
  };

  const formCategory = catById(form.categoryId);
  const formCatLabel = formCategory ? categoryLabel(formCategory, lang) : "";
  const waFormUrl = waLink(settings.whatsapp, [
    t.waHello,
    `${t.fName}: ${form.name}`,
    `${t.fBrand}: ${form.brand}`,
    `${t.fCategory}: ${formCatLabel || "—"}`,
    `${t.fPhone}: ${form.phone}`,
    form.message ? `${t.fMessage}: ${form.message}` : "",
  ].filter(Boolean).join("\n"));

  const navLinks = [
    { label: t.navAbout, id: "about" },
    { label: t.navShowcase, id: "showcase" },
    { label: t.navCategories, id: "showcase" },
    { label: t.navIncluded, id: "included" },
    { label: t.navContact, id: "contact" },
  ];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[var(--canvas)] text-[color:var(--text)]">
      {/* ---------- Navbar ---------- */}
      <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex shrink-0 items-center gap-2">
            <BrandMark logoUrl={settings.logoUrl} location="nav" />
            <span className="hidden max-w-[95px] truncate font-display text-[13px] font-semibold tracking-tight min-[360px]:block sm:max-w-[150px] sm:text-[15px]">{settings.studioName}</span>
          </button>

          <nav className="hidden items-center gap-5 lg:flex">
            {navLinks.map((l) => (
              <button
                key={l.label}
                onClick={() => scrollTo(l.id)}
                className="text-[13px] font-medium text-[color:var(--muted)] transition hover:text-[color:var(--text)]"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <div className="flex items-center rounded-full border border-[color:var(--line)] bg-[var(--canvas)] p-0.5" dir="ltr">
              {(["fr", "ar", "en"] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase transition ${
                    lang === l ? "bg-[var(--pill-bg)] text-[color:var(--pill-text)]" : "text-[color:var(--muted)] hover:text-[color:var(--text)]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} />
            <a
              href={waLink(settings.whatsapp, t.waHello)}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2 text-[12px] font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)] sm:flex"
            >
              {t.startStore}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={() => setMobileMenu((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--line)] lg:hidden"
              aria-label={t.menu}
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="animate-fade-in border-t border-[color:var(--line)] bg-[var(--surface)] px-4 py-3 lg:hidden">
            <div className="grid gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.label}
                  onClick={() => scrollTo(l.id)}
                  className="rounded-lg px-3 py-2.5 text-start text-sm font-medium text-[color:var(--text)] hover:bg-[var(--surface-muted)]"
                >
                  {l.label}
                </button>
              ))}
              <a
                href={waLink(settings.whatsapp, t.waHello)}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[color:var(--on-accent)]"
              >
                {t.startStore}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="hero-atmosphere mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            <Sparkles className="h-3 w-3 text-[color:var(--accent)]" />
            {t.heroBadge}
          </span>
          <h1 className="animate-fade-up mt-5 font-display text-[34px] leading-[1.12] font-bold tracking-tight text-balance sm:text-5xl" style={{ animationDelay: "60ms" }}>
            {heroTitle}
          </h1>
          <p className="animate-fade-up mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[color:var(--muted)] sm:text-base" style={{ animationDelay: "120ms" }}>
            {heroSub}
          </p>
          <div className="animate-fade-up mt-7 flex flex-col justify-center gap-3 sm:flex-row" style={{ animationDelay: "180ms" }}>
            <button
              onClick={() => scrollTo("showcase")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]"
            >
              <Eye className="h-4 w-4" />
              {t.ctaView}
            </button>
            <a
              href={waLink(settings.whatsapp, t.waHello)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
            >
              <MessageCircle className="h-4 w-4" />
              {t.ctaLaunch}
            </a>
          </div>
        </div>

        {/* Trust strip */}
        <div className="animate-fade-up mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-4" style={{ animationDelay: "240ms" }}>
          {[
            { icon: MapPin, title: t.trust1t, desc: t.trust1d },
            { icon: Smartphone, title: t.trust2t, desc: t.trust2d },
            { icon: MonitorSmartphone, title: t.trust3t, desc: t.trust3d },
            { icon: LayoutDashboard, title: t.trust4t, desc: t.trust4d },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--success-bg)] text-[color:var(--accent)]">
                <item.icon className="h-4.5 w-4.5" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold leading-tight">{item.title}</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-[color:var(--muted)]">{item.desc}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <AboutSection settings={settings} lang={lang} onSeeWork={() => scrollTo("showcase")} />

      {/* ---------- Showcase ---------- */}
      <section id="showcase" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.showcaseTitle}</h2>
            <p className="mt-1.5 max-w-xl text-sm text-[color:var(--muted)]">{t.showcaseSub}</p>
          </div>
          <span className="rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium text-[color:var(--muted)]">
            {t.projectsCount(visible.length)}
          </span>
        </div>

        {/* Filter pills */}
        <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button
            onClick={() => setActiveCat("all")}
            aria-pressed={activeCat === "all"}
            className={`pill-active flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold ${
              activeCat === "all"
                ? "border-[color:var(--pill-bg)] bg-[var(--pill-bg)] text-[color:var(--pill-text)]"
                : "border-[color:var(--line)] bg-[var(--surface)] text-[color:var(--muted)] hover:border-[color:var(--text)] hover:text-[color:var(--text)]"
            }`}
          >
            {t.all}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${activeCat === "all" ? "bg-[var(--pill-count)] text-[color:var(--pill-text)]" : "bg-[var(--surface-muted)] text-[color:var(--muted)]"}`}>
              {counts.all ?? 0}
            </span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              aria-pressed={activeCat === c.id}
              className={`pill-active flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold ${
                activeCat === c.id
                  ? "border-[color:var(--pill-bg)] bg-[var(--pill-bg)] text-[color:var(--pill-text)]"
                  : "border-[color:var(--line)] bg-[var(--surface)] text-[color:var(--muted)] hover:border-[color:var(--text)] hover:text-[color:var(--text)]"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
              {categoryLabel(c, lang)}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${activeCat === c.id ? "bg-[var(--pill-count)] text-[color:var(--pill-text)]" : "bg-[var(--surface-muted)] text-[color:var(--muted)]"}`}>
                {counts[c.id] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {visible.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[color:var(--line)] bg-[var(--surface)] p-10 text-center text-sm text-[color:var(--muted)]">
            {t.emptyState}
          </div>
        ) : (
          <div key={activeCat} className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {visible.map((p, i) => {
              const cat = catById(p.categoryId);
              const color = cat?.color ?? "#111827";
              return (
                <article
                  key={p.id}
                  className="card-lift animate-fade-up flex flex-col overflow-hidden rounded-2xl border border-[color:var(--line)] bg-[var(--surface)]"
                  style={{ animationDelay: `${Math.min(i * 60, 300)}ms` }}
                >
                  <button type="button" className="relative block w-full cursor-pointer text-start" onClick={() => openDetails(p)} aria-label={`${t.details}: ${p.name}`}>
                    <StorefrontPreview project={p} color={color} />
                    {p.featured && (
                      <span className="absolute start-3 top-10 flex items-center gap-1 rounded-full bg-[var(--strong)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {t.featured}
                      </span>
                    )}
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="category-badge rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide"
                        style={{ "--category-color": color } as CSSProperties}
                      >
                        {cat ? categoryLabel(cat, lang) : "—"}
                      </span>
                      {p.liveUrl && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-[color:var(--accent)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                          Live
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 font-display text-[16px] font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[color:var(--muted)]">{p.shortDesc}</p>
                    {p.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="rounded-full border border-[color:var(--line)] bg-[var(--canvas)] px-2 py-0.5 text-[10px] font-medium text-[color:var(--muted)]">
                            {tag}
                          </span>
                        ))}
                        {p.tags.length > 4 && (
                          <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[color:var(--muted)]">
                            +{p.tags.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-4 flex gap-2 pt-1">
                      {p.liveUrl ? (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2.5 text-[12px] font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {t.livePreview}
                        </a>
                      ) : (
                        <button
                          onClick={() => openDetails(p)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--strong)] px-3 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[var(--strong-hover)]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t.livePreview}
                        </button>
                      )}
                      <button
                        onClick={() => openDetails(p)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[12px] font-semibold text-[color:var(--text)] transition hover:border-[color:var(--text)]"
                      >
                        {t.details}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ---------- What's Included ---------- */}
      <section id="included" className="scroll-mt-20 border-y border-[color:var(--line)] bg-[var(--surface)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.includedTitle}</h2>
            <p className="mt-2 text-sm text-[color:var(--muted)]">{t.includedSub}</p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MonitorSmartphone, title: t.inc1t, desc: t.inc1d },
              { icon: Truck, title: t.inc2t, desc: t.inc2d },
              { icon: LayoutDashboard, title: t.inc3t, desc: t.inc3d },
              { icon: Target, title: t.inc4t, desc: t.inc4d },
            ].map((c, i) => (
              <div
                key={c.title}
                className="animate-fade-up rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-5 transition hover:border-[color:var(--accent)] hover:bg-[var(--surface-hover)]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--strong)] text-white">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[14px] font-semibold leading-snug">{c.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[color:var(--muted)]">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[color:var(--line)] bg-[var(--strong)] text-white">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t.contactTitle}</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">{t.contactSub}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={waLink(settings.whatsapp, t.waHello)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.whatsappBtn}
                </a>
                <a
                  href={igLink(settings.instagram)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/60"
                >
                  <InstagramIcon className="h-4 w-4" />
                  @{settings.instagram.replace(/^@/, "")}
                </a>
              </div>
              <div className="mt-8 space-y-2 text-[13px] text-white/60">
                <p className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#34D399]" /> 58 Wilayas — COD
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#34D399]" /> Yalidine · Maystro · DHD
                </p>
                <p className="flex items-center gap-2">
                  <Send className="h-4 w-4 text-[#34D399]" /> {settings.email}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--surface)] p-5 text-[color:var(--text)] sm:p-6">
              {sent ? (
                <div className="animate-pop-in flex h-full min-h-72 flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-bg)] text-[color:var(--accent)]">
                    <Check className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold">{t.successTitle}</h3>
                  <p className="mt-2 max-w-xs text-sm text-[color:var(--muted)]">{t.successDesc}</p>
                  <a
                    href={waFormUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t.successWa}
                  </a>
                  <button onClick={() => { setSent(false); setForm({ name: "", brand: "", categoryId: "", phone: "", message: "" }); }} className="mt-3 text-[12px] font-medium text-[color:var(--muted)] underline underline-offset-4 hover:text-[color:var(--text)]">
                    {t.newRequest}
                  </button>
                </div>
              ) : (
                <form onSubmit={submitForm}>
                  <h3 className="font-display text-lg font-bold">{t.formTitle}</h3>
                  <div className="mt-4 grid gap-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={t.fName}
                        aria-label={t.fName}
                        className="w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm placeholder:text-[color:var(--dim)]"
                      />
                      <input
                        required
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                        placeholder={t.fBrand}
                        aria-label={t.fBrand}
                        className="w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm placeholder:text-[color:var(--dim)]"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        required
                        value={form.categoryId}
                        aria-label={t.fCategory}
                        onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                        className="w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm text-[color:var(--text)]"
                      >
                        <option value="">{t.fCategory}…</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {categoryLabel(c, lang)}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder={t.fPhone}
                        aria-label={t.fPhone}
                        className="w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm placeholder:text-[color:var(--dim)]"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={t.fMessage}
                      aria-label={t.fMessage}
                      className="w-full resize-none rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm placeholder:text-[color:var(--dim)]"
                    />
                    <button
                      type="submit"
                      className="flex items-center justify-center gap-2 rounded-full bg-[var(--strong)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--strong-hover)]"
                    >
                      <Send className="h-4 w-4" />
                      {t.fSubmit}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-[color:var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-[12px] text-[color:var(--muted)] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <BrandMark logoUrl={settings.logoUrl} location="footer" />
            <span>© {new Date().getFullYear()} {settings.studioName} — {t.footerRights}</span>
          </div>
          <div className="flex items-center gap-4">
            <a href={igLink(settings.instagram)} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-[color:var(--text)]">
              <InstagramIcon className="h-3.5 w-3.5" /> Instagram
            </a>
            <button onClick={onOpenAdmin} className="text-[color:var(--dim)] transition hover:text-[color:var(--text)]">
              {t.admin}
            </button>
          </div>
        </div>
      </footer>

      {/* ---------- Details Modal ---------- */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="animate-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="animate-slide-up relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-[var(--surface)] shadow-2xl sm:rounded-3xl">
            <div className="border-b border-[color:var(--line)] bg-[var(--canvas)] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div role="group" aria-label={t.previewDevice} className="inline-flex min-w-0 items-center gap-1 rounded-full border border-[color:var(--line)] bg-[var(--surface)] p-1">
                  <button type="button" onClick={() => setPreviewMode("desktop")} aria-pressed={previewMode === "desktop"} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold transition ${previewMode === "desktop" ? "bg-[var(--pill-bg)] text-[color:var(--pill-text)]" : "text-[color:var(--muted)] hover:text-[color:var(--text)]"}`}>
                    <Monitor className="h-3.5 w-3.5" /> {t.previewDesktop}
                  </button>
                  <button type="button" onClick={() => setPreviewMode("mobile")} aria-pressed={previewMode === "mobile"} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold transition ${previewMode === "mobile" ? "bg-[var(--pill-bg)] text-[color:var(--pill-text)]" : "text-[color:var(--muted)] hover:text-[color:var(--text)]"}`}>
                    <Smartphone className="h-3.5 w-3.5" /> {t.previewMobile}
                  </button>
                </div>
                <button onClick={() => setSelected(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)] bg-[var(--surface)] text-[color:var(--text)] transition hover:bg-[var(--surface-hover)]" aria-label={t.close}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              {previewMode === "desktop" ? (
                <>
                  <div role="group" aria-label={lang === "fr" ? "Ajustement de l’image" : lang === "ar" ? "ملاءمة الصورة" : "Image fit"} className="mb-3 inline-flex gap-1 rounded-full border border-[color:var(--line)] bg-[var(--surface)] p-1">
                    {(["contain", "scroll"] as const).map((fit) => (
                      <button key={fit} type="button" onClick={() => setDesktopFit(fit)} aria-pressed={desktopFit === fit} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${desktopFit === fit ? "bg-[var(--pill-bg)] text-[color:var(--pill-text)]" : "text-[color:var(--muted)] hover:text-[color:var(--text)]"}`}>
                        {fit === "contain" ? (lang === "fr" ? "Ajuster" : lang === "ar" ? "احتواء" : "Contain") : (lang === "fr" ? "Défiler" : lang === "ar" ? "تمرير" : "Scroll")}
                      </button>
                    ))}
                  </div>
                  <DesktopMockup project={selected} color={catById(selected.categoryId)?.color ?? "#111827"} fit={desktopFit} />
                </>
              ) : (
                <div className="flex justify-center py-1"><MobileMockup project={selected} color={catById(selected.categoryId)?.color ?? "#111827"} className="max-w-[145px] sm:max-w-[165px]" /></div>
              )}
            </div>
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="category-badge rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide"
                  style={{ "--category-color": catById(selected.categoryId)?.color ?? "#111827" } as CSSProperties}
                >
                  {catById(selected.categoryId) ? categoryLabel(catById(selected.categoryId)!, lang) : "—"}
                </span>
                {selected.featured && <span className="inline-flex items-center gap-1 rounded-full bg-[var(--strong)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{t.featured}</span>}
                {selected.tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-[color:var(--line)] bg-[var(--canvas)] px-2.5 py-1 text-[10px] font-medium text-[color:var(--muted)]">
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight">{selected.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--muted)]">{selected.fullDetails || selected.shortDesc}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)]">{t.keyFeatures}</p>
                  <ul className="mt-2 space-y-1.5">
                    {selected.tags.map((tag) => (
                      <li key={tag} className="flex items-center gap-2 text-[13px] font-medium">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[color:var(--accent)]" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)]">{t.courier}</p>
                  <p className="mt-2 flex items-start gap-2 text-[13px] font-medium leading-relaxed">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--accent)]" />
                    {selected.courier || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                {selected.liveUrl ? (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--strong)] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--strong-hover)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {t.visitSite}
                  </a>
                ) : (
                  <span className="flex flex-1 items-center justify-center rounded-full border border-dashed border-[color:var(--line)] px-4 py-3.5 text-center text-[12px] text-[color:var(--muted)]">
                    {t.noLive}
                  </span>
                )}
                <a
                  href={waLink(settings.whatsapp, t.waSimilar(selected.name))}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3.5 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.similarBtn}
                </a>
              </div>
              <button onClick={() => openSimilar(selected)} className="mt-3 w-full text-center text-[12px] font-medium text-[color:var(--muted)] underline underline-offset-4 hover:text-[color:var(--text)]">
                {t.similarBtn} →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
