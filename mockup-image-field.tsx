"use client";

import { useId, useRef, useState } from "react";
import { Monitor, Smartphone, Upload, X } from "lucide-react";
import type { Project } from "@/lib/data";
import { DesktopMockup, MobileMockup } from "./mockup";

type Device = "desktop" | "mobile";

export function MockupImageField({ device, project, color, onChange }: {
  device: Device;
  project: Project;
  color: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const isDesktop = device === "desktop";
  const label = isDesktop ? "Desktop" : "Mobile";
  const value = isDesktop ? project.desktopImageUrl : project.mobileImageUrl;
  const isFile = value.startsWith("data:");
  const Icon = isDesktop ? Monitor : Smartphone;

  const upload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Choisissez un fichier image valide.");
      return;
    }
    setMessage("Préparation de l’image…");
    const reader = new FileReader();
    reader.onerror = () => setMessage("Impossible de lire cette image.");
    reader.onload = () => {
      const original = String(reader.result || "");
      const image = new window.Image();
      image.onerror = () => setMessage("Format non pris en charge. Essayez JPG, PNG ou WebP.");
      image.onload = () => {
        try {
          const maxDimension = isDesktop ? 1600 : 1400;
          const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable");
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          let optimized = canvas.toDataURL("image/webp", 0.82);
          if (!optimized.startsWith("data:image/webp")) optimized = canvas.toDataURL("image/jpeg", 0.82);
          onChange(file.size < 350_000 && original.length < optimized.length ? original : optimized);
          setMessage("Image prête. Enregistrez le projet pour la conserver.");
        } catch {
          setMessage("Impossible de préparer cette image. Essayez un autre fichier.");
        }
      };
      image.src = original;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-w-0 rounded-2xl border border-[color:var(--line)] bg-[var(--canvas)] p-3.5 sm:p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--success-bg)] text-[color:var(--accent)]"><Icon className="h-4 w-4" /></span>
        <div className="min-w-0">
          <label htmlFor={id} className="block text-[13px] font-semibold text-[color:var(--text)]">Image mockup {label}</label>
          <p className="mt-0.5 text-[11px] text-[color:var(--muted)]">{isDesktop ? "16:10 ou 16:9 recommandé" : "9:19 ou 9:16 recommandé"}</p>
        </div>
      </div>
      <input
        id={id}
        value={isFile ? "" : value}
        onChange={(e) => { onChange(e.target.value); setMessage(""); }}
        placeholder={isFile ? "Image importée — ou coller une URL" : "https://… URL de l’image"}
        className="mt-3 w-full min-w-0 rounded-xl border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[12px] text-[color:var(--text)] placeholder:text-[color:var(--dim)]"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} aria-label={`Importer une image ${label}`} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2 text-[11px] font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]">
          <Upload className="h-3.5 w-3.5" /> Importer
        </button>
        {value && (
          <button type="button" onClick={() => { onChange(""); setMessage(""); }} aria-label={`Retirer l’image ${label}`} className="inline-flex items-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium text-[color:var(--muted)] transition hover:text-[color:var(--danger)]">
            <X className="h-3.5 w-3.5" /> Retirer
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" aria-label={`Fichier image ${label}`} className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {message && <p role="status" className="mt-2 text-[11px] leading-relaxed text-[color:var(--muted)]">{message}</p>}
      <div className="mt-3 border-t border-[color:var(--line)] pt-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--dim)]">Aperçu {label}</p>
        {isDesktop ? (
          <DesktopMockup project={project} color={color} />
        ) : (
          <div className="flex justify-center"><MobileMockup project={project} color={color} className="max-w-[94px]" /></div>
        )}
      </div>
    </div>
  );
}
