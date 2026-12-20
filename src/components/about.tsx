"use client";

import { useState } from "react";
import { ArrowUpRight, Layers3, MapPin, MessageCircle } from "lucide-react";
import type { Lang, Settings } from "@/lib/data";
import { T, waLink } from "@/lib/data";

export function AboutSection({ settings, lang, onSeeWork }: { settings: Settings; lang: Lang; onSeeWork: () => void }) {
  const t = T[lang];
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const photo = settings.founderPhoto?.trim() || "";
  const hasPhoto = Boolean(photo) && photo !== failedPhoto;
  const headline = lang === "en" ? settings.aboutHeadlineEn : lang === "ar" ? settings.aboutHeadlineAr : settings.aboutHeadlineFr;
  const bio = lang === "en" ? settings.aboutBioEn : lang === "ar" ? settings.aboutBioAr : settings.aboutBioFr;

  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 overflow-hidden border-y border-[color:var(--line)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14 lg:gap-20 lg:py-24">
        <div className="relative mx-auto w-full max-w-[410px] md:mx-0">
          <div className="founder-glow relative aspect-[4/4.65] overflow-hidden rounded-2xl border border-[color:var(--line)] bg-[var(--portrait-bg)]">
            {hasPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt={settings.founderName}
                className="h-full w-full object-cover object-top"
                onError={() => setFailedPhoto(photo)}
              />
            ) : (
              <div className="founder-placeholder relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8" aria-label={t.aboutPortraitPlaceholder}>
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">
                  <span>YK / STUDIO</span><span>01 — DZ</span>
                </div>
                <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center overflow-hidden">
                  <span className="select-none font-display text-[clamp(7rem,24vw,12rem)] leading-none font-bold tracking-[-0.12em] text-[color:var(--portrait-ink)] opacity-40">YK</span>
                </div>
                <div className="relative pb-14">
                  <span className="block h-px w-12 bg-[var(--accent)]" />
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--muted)]">{t.aboutPortraitPlaceholder}</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-4 start-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-[11px] font-semibold text-[color:var(--text)] shadow-lg sm:bottom-5 sm:start-5 sm:text-xs">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
              </span>
              {t.aboutStatus}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between px-0.5 text-[10px] font-medium uppercase tracking-[0.15em] text-[color:var(--dim)]" dir="ltr">
            <span>YK WEB STUDIO</span><span>ALGIERS, DZ · 36°45′N</span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] text-[color:var(--accent)]">
            <span className="h-px w-7 bg-[var(--accent)]" />
            {t.aboutEyebrow}
          </div>
          <h2 id="about-heading" className="mt-5 max-w-xl font-display text-[30px] leading-[1.14] font-bold tracking-[-0.035em] text-[color:var(--text)] sm:text-[40px] lg:text-[44px]">
            {headline}
          </h2>
          <div className="mt-6 border-s-2 border-[color:var(--accent)] ps-4">
            <p className="font-display text-[17px] font-bold text-[color:var(--text)]">{settings.founderName}</p>
            <p className="mt-1 text-[12px] font-medium text-[color:var(--muted)]">{settings.founderRole}</p>
          </div>
          <p className="mt-5 max-w-xl text-[14px] leading-[1.8] text-[color:var(--muted)] sm:text-[15px]">{bio}</p>

          <div className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { id: 1, icon: Layers3, value: settings.stat1Value, label: lang === "en" ? settings.stat1LabelEn : lang === "ar" ? settings.stat1LabelAr : settings.stat1LabelFr },
              { id: 2, icon: MapPin, value: settings.stat2Value, label: lang === "en" ? settings.stat2LabelEn : lang === "ar" ? settings.stat2LabelAr : settings.stat2LabelFr },
              { id: 3, icon: MessageCircle, value: settings.stat3Value, label: lang === "en" ? settings.stat3LabelEn : lang === "ar" ? settings.stat3LabelAr : settings.stat3LabelFr },
            ].map((item) => (
              <div key={item.id} className="flex items-center gap-3 rounded-xl border border-[color:var(--line)] bg-[var(--surface)] px-3.5 py-3 sm:flex-col sm:items-start sm:gap-2">
                <item.icon className="h-4 w-4 shrink-0 text-[color:var(--accent)]" />
                <div className="flex min-w-0 items-center gap-2 sm:block">
                  <span className="block font-display text-[14px] font-bold text-[color:var(--text)]" dir="auto">{item.value}</span>
                  <span className="block text-[10px] leading-tight text-[color:var(--muted)] sm:mt-1">{item.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a href={waLink(settings.whatsapp, t.waHello)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3.5 text-[13px] font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]">
              <MessageCircle className="h-4 w-4" /> {t.aboutWhatsapp} <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button type="button" onClick={onSeeWork} className="inline-flex items-center justify-center gap-2 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-5 py-3.5 text-[13px] font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]">
              {t.aboutWork} <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
