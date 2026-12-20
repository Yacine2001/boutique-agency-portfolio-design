"use client";

import { useState } from "react";
import type { Project } from "@/lib/data";

type FrameProps = { project: Project; color: string; className?: string };

/** A widescreen browser frame for desktop captures. */
export function DesktopMockup({ project, color, className = "", fit = "contain" }: FrameProps & { fit?: "contain" | "scroll" }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageUrl = project.desktopImageUrl || "";
  const hasImage = Boolean(imageUrl.trim()) && failedUrl !== imageUrl;
  const clinic = project.categoryId === "clinics";

  return (
    <div data-mockup-frame="desktop" className={`w-full overflow-hidden rounded-xl border border-[color:var(--line)] bg-[var(--surface)] ${className}`} dir="ltr">
      <div className="flex h-7 items-center gap-1 border-b border-[color:var(--line)] bg-[var(--surface)] px-3">
        <span className="h-1.5 w-1.5 rounded-full bg-[#FCA5A5]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#FCD34D]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />
        <span className="mx-auto max-w-[65%] flex-1 truncate rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-center text-[8px] text-[color:var(--muted)]">
          {project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, "") : `${project.name.toLowerCase().replace(/\s+/g, "-") || "boutique"}.dz`}
        </span>
      </div>
      <div data-mockup-source={hasImage ? "image" : "placeholder"} className={`aspect-[16/9] w-full bg-[var(--surface)] ${fit === "scroll" && hasImage ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden"}`}>
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={`${project.name} — desktop`} loading="lazy" className={fit === "scroll" ? "h-auto w-full" : "h-full w-full object-contain object-top"} onError={() => setFailedUrl(imageUrl)} />
        ) : (
          <div className="flex h-full flex-col bg-[var(--surface)] px-[5%] pb-[4%] pt-[4%] text-[color:var(--text)]">
            <div className="flex items-center justify-between gap-2">
              <span className="max-w-[55%] truncate font-display text-[8px] font-bold uppercase tracking-[0.12em]">{project.name || "Votre boutique"}</span>
              <div className="flex items-center gap-1.5 opacity-60">
                <span className="h-1 w-5 rounded-full bg-[var(--muted)]" />
                <span className="h-1 w-5 rounded-full bg-[var(--muted)]" />
                <span className="h-2 w-2 rounded-full border border-[color:var(--muted)]" />
              </div>
            </div>
            <div className="relative mt-[4%] flex min-h-0 flex-1 items-center overflow-hidden rounded-md px-[5%]" style={{ background: `linear-gradient(110deg, color-mix(in srgb, ${color} 23%, var(--surface)), color-mix(in srgb, ${color} 42%, var(--surface)))` }}>
              <div className="relative z-10 max-w-[65%]">
                <span className="block text-[6px] font-bold uppercase tracking-[0.18em] opacity-65">{clinic ? "Bienvenue" : "Nouvelle collection"}</span>
                <span className="mt-1 block truncate font-display text-[11px] leading-tight font-bold sm:text-[13px]">{(project.name || "Votre boutique").split(" /")[0]}</span>
                <span className="mt-2 inline-block rounded-full bg-[var(--text)] px-2 py-1 text-[6px] font-semibold text-[color:var(--canvas)]">Découvrir →</span>
              </div>
              <div className="absolute -bottom-1/3 end-[12%] h-[125%] w-[27%] rotate-12 rounded-t-full opacity-45" style={{ background: `linear-gradient(145deg, ${color}, transparent)` }} />
              <div className="absolute -top-1/3 end-[3%] aspect-square h-full rounded-full border border-white/25" />
            </div>
            <div className="mt-[3%] flex items-center justify-between pe-[25%]">
              <span className="text-[7px] font-semibold">{clinic ? "Nos services" : "Notre sélection"}</span>
              <span className="text-[6px] text-[color:var(--muted)]">Voir tout →</span>
            </div>
            <div className="mt-[2%] grid h-[27%] grid-cols-3 gap-1.5 pe-[22%]">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex min-w-0 flex-col gap-1">
                  <div className="relative min-h-0 flex-1 overflow-hidden rounded-sm" style={{ background: `color-mix(in srgb, ${color} ${i === 1 ? 24 : 12}%, var(--surface-muted))` }}>
                    <div className="absolute inset-x-[32%] bottom-0 top-1 rounded-t-full opacity-40" style={{ background: `linear-gradient(145deg, ${color}, transparent)` }} />
                  </div>
                  <div className="h-1 w-4/5 rounded-full bg-[var(--line)]" />
                  <div className="h-1 w-2/5 rounded-full" style={{ background: `color-mix(in srgb, ${color} 65%, var(--muted))` }} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** A separate 9:19 phone frame: the desktop image is never used here. */
export function MobileMockup({ project, color, className = "" }: FrameProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [loadedAspect, setLoadedAspect] = useState<{ url: string; ratio: number } | null>(null);
  const imageUrl = project.mobileImageUrl || "";
  const hasImage = Boolean(imageUrl.trim()) && failedUrl !== imageUrl;
  // Match wider 9:16 captures; keep the taller 9:19 frame for modern phone captures and placeholders.
  const wideCapture = hasImage && loadedAspect?.url === imageUrl && loadedAspect.ratio > (9 / 19 + 0.008);

  return (
    <div data-mockup-frame="mobile" className={`relative ${wideCapture ? "aspect-[9/16]" : "aspect-[9/19]"} w-full overflow-hidden rounded-[1.05rem] border-[3px] border-[#272D34] bg-[var(--surface)] shadow-xl ${className}`} dir="ltr">
      <div data-mockup-source={hasImage ? "image" : "placeholder"} className="h-full w-full overflow-hidden rounded-[0.75rem]">
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={`${project.name} — mobile`} loading="lazy" className="h-full w-full object-cover object-top" onLoad={(event) => setLoadedAspect({ url: imageUrl, ratio: event.currentTarget.naturalWidth / event.currentTarget.naturalHeight })} onError={() => setFailedUrl(imageUrl)} />
        ) : (
          <div className="relative flex h-full flex-col bg-[var(--surface)] px-[7%] pb-[12%] pt-[15%] text-[color:var(--text)]">
            <div className="truncate text-center font-display text-[5px] font-bold uppercase tracking-wide">{project.name || "Votre boutique"}</div>
            <div className="mt-[9%] flex h-[42%] flex-col justify-center overflow-hidden rounded-sm px-[9%]" style={{ background: `color-mix(in srgb, ${color} 35%, var(--surface))` }}>
              <span className="h-1 w-3/4 rounded-full bg-[var(--text)] opacity-70" />
              <span className="mt-1 h-1 w-1/2 rounded-full bg-[var(--text)] opacity-40" />
              <span className="mt-2 h-2 w-2/3 rounded-full bg-[var(--surface)]" />
            </div>
            <div className="mt-[10%] h-1 w-1/2 rounded-full bg-[var(--text)] opacity-40" />
            <div className="mt-[8%] grid min-h-0 flex-1 grid-cols-2 gap-1">
              <span className="rounded-sm" style={{ background: `color-mix(in srgb, ${color} 18%, var(--surface-muted))` }} />
              <span className="rounded-sm" style={{ background: `color-mix(in srgb, ${color} 28%, var(--surface-muted))` }} />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex justify-around border-t border-[color:var(--line)] bg-[var(--surface)] py-1.5">
              <span className="h-1 w-1 rounded-full" style={{ background: color }} /><span className="h-1 w-1 rounded-full bg-[var(--line)]" /><span className="h-1 w-1 rounded-full bg-[var(--line)]" /><span className="h-1 w-1 rounded-full bg-[var(--line)]" />
            </div>
          </div>
        )}
      </div>
      <span aria-hidden="true" className="absolute start-1/2 top-0 h-1.5 w-[36%] -translate-x-1/2 rounded-b-lg bg-[#272D34]" />
    </div>
  );
}

/** Card composition with independent desktop and mobile images. */
export function StorefrontPreview({ project, color }: { project: Project; color: string }) {
  return (
    <div className="relative w-full overflow-hidden bg-[var(--surface-muted)]">
      <DesktopMockup project={project} color={color} className="rounded-none border-0" />
      <div className="absolute bottom-3 right-3 w-[20%] max-w-[88px] min-w-[48px]">
        <MobileMockup project={project} color={color} />
      </div>
    </div>
  );
}
