"use client";

import { useId } from "react";
import { Monitor, Smartphone, X } from "lucide-react";
import type { Project } from "@/lib/data";
import { DesktopMockup, MobileMockup } from "./mockup";

export function MockupImageField({ device, project, color, onChange }: {
  device: "desktop" | "mobile"; project: Project; color: string; onChange: (value: string) => void;
}) {
  const id = useId();
  const desktop = device === "desktop";
  const label = desktop ? "Desktop" : "Mobile";
  const value = desktop ? project.desktopImageUrl : project.mobileImageUrl;
  const Icon = desktop ? Monitor : Smartphone;
  return <div className="min-w-0 rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-3.5 sm:p-4">
    <div className="flex items-start gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--success-bg)] text-[color:var(--accent)]"><Icon className="h-4 w-4" /></span><div><label htmlFor={id} className="block text-[13px] font-semibold">Image mockup {label}</label><p className="mt-0.5 text-[11px] text-[color:var(--muted)]">{desktop ? "16:9 recommandé" : "9:19 ou 9:16 recommandé"} · URL publique</p></div></div>
    <input id={id} type="url" value={value} onChange={e => onChange(e.target.value)} placeholder="https://… URL de l’image" className="mt-3 w-full min-w-0 rounded-xl border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[12px]" />
    <p className="mt-2 text-[11px] text-[color:var(--muted)]">Hébergez votre image sur Supabase Storage, ImgBB ou R2, puis collez son URL publique.</p>
    {value && <button type="button" onClick={() => onChange("")} className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-2 text-[11px] text-[color:var(--muted)]"><X className="h-3.5 w-3.5" /> Retirer</button>}
    <div className="mt-3 border-t border-[color:var(--line)] pt-3"><p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--dim)]">Aperçu {label}</p>{desktop ? <DesktopMockup project={project} color={color} /> : <div className="flex justify-center"><MobileMockup project={project} color={color} className="max-w-[94px]" /></div>}</div>
  </div>;
}
