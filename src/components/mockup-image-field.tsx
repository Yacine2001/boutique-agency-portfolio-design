"use client";

import { useId } from "react";
import { Monitor, Smartphone, X } from "lucide-react";
import type { Project } from "@/lib/data";
import { DesktopMockup, MobileMockup } from "./mockup";
import { ImageUploadButton } from "./image-upload-button";

export function MockupImageField({ device, project, color, onChange, onBusyChange }: {
  device: "desktop" | "mobile"; project: Project; color: string; onChange: (value: string) => void; onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const desktop = device === "desktop";
  const label = desktop ? "Desktop" : "Mobile";
  const value = desktop ? project.desktopImageUrl : project.mobileImageUrl;
  const Icon = desktop ? Monitor : Smartphone;
  return <div className="min-w-0 rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-3.5 sm:p-4">
    <div className="flex items-start gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--success-bg)] text-[color:var(--accent)]"><Icon className="h-4 w-4" /></span><div><label htmlFor={id} className="block text-[13px] font-semibold">Image mockup {label}</label><p className="mt-0.5 text-[11px] text-[color:var(--muted)]">{desktop ? "16:9 recommandé" : "9:19 ou 9:16 recommandé"} · URL publique</p></div></div>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <input id={id} type="url" value={value} onChange={e => onChange(e.target.value)} placeholder="https://… URL de l’image" className="min-w-0 flex-1 basis-40 rounded-xl border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[12px]" />
      <ImageUploadButton label={label} onUploaded={onChange} onBusyChange={onBusyChange} />
    </div>
    <p className="mt-2 text-[11px] text-[color:var(--muted)]">PNG, JPG ou WebP · 5 Mo maximum. Ou collez une URL publique.</p>
    {value && <button type="button" onClick={() => onChange("")} className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-2 text-[11px] text-[color:var(--muted)]"><X className="h-3.5 w-3.5" /> Retirer</button>}
    <div className="mt-3 border-t border-[color:var(--line)] pt-3"><p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--dim)]">Aperçu {label}</p>{desktop ? <DesktopMockup project={project} color={color} /> : <div className="flex justify-center"><MobileMockup project={project} color={color} className="max-w-[94px]" /></div>}</div>
  </div>;
}
