"use client";

import { useRef, useState } from "react";
import { LoaderCircle, Upload, X } from "lucide-react";
import { detectImageType } from "@/lib/image-type";

export function ImageUploadButton({ label, onUploaded, onBusyChange }: {
  label: string;
  onUploaded: (url: string) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const upload = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!file.size || file.size > 5 * 1024 * 1024) { setError("L’image doit peser 5 Mo maximum."); return; }
    setUploading(true); onBusyChange?.(true);
    try {
      const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const detected = detectImageType(signature);
      if (!detected) throw new Error("Format invalide. Utilisez une image PNG, JPG ou WebP.");
      let response: Response;
      const direct = file.size > 4 * 1024 * 1024;
      if (direct) {
        const header = Array.from(signature);
        response = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size: file.size, mime: file.type, fileName: file.name, header }) });
      } else {
        const form = new FormData(); form.append("file", file);
        response = await fetch("/api/admin/upload", { method: "POST", body: form });
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || (response.status === 413 ? "Image trop volumineuse pour cet hébergement. Essayez un fichier plus petit." : "Le transfert de l’image a échoué."));
      if (typeof result.url !== "string" || !result.url.startsWith("https://")) throw new Error("Le serveur n’a pas renvoyé d’URL valide.");
      if (direct) {
        if (typeof result.uploadUrl !== "string" || !result.uploadUrl.startsWith("https://")) throw new Error("URL de transfert invalide.");
        const transfer = await fetch(result.uploadUrl, { method: "PUT", headers: { "Content-Type": detected.mime, "x-upsert": "false" }, body: file });
        if (!transfer.ok) throw new Error("Échec du transfert vers Supabase Storage.");
      }
      onUploaded(result.url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Le transfert de l’image a échoué."); }
    finally { setUploading(false); onBusyChange?.(false); if (input.current) input.current.value = ""; }
  };
  return <>
    <input ref={input} type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" className="hidden" aria-label={`Fichier ${label}`} onChange={event => void upload(event.target.files?.[0])} />
    <button type="button" disabled={uploading} onClick={() => input.current?.click()} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-3 py-2 text-[11px] font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] disabled:opacity-60" aria-label={`Importer une image ${label}`}>
      {uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Upload className="h-3.5 w-3.5" aria-hidden="true" />}
      {uploading ? "Transfert…" : "Importer"}
    </button>
    {uploading && <span role="status" className="text-[11px] text-[color:var(--muted)]">Envoi de l’image…</span>}
    {error && <div role="alert" className="fixed bottom-4 right-4 z-[200] flex max-w-sm items-start gap-3 rounded-xl border border-[color:var(--danger)] bg-[var(--surface)] px-4 py-3 text-sm text-[color:var(--danger)] shadow-xl"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Fermer" className="shrink-0"><X className="h-4 w-4" /></button></div>}
  </>;
}
