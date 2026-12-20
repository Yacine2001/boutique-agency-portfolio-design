import { randomUUID } from "node:crypto";
import { inspect } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { guard } from "@/server/auth";
import { detectImageType } from "@/lib/image-type";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_FORM_BYTES = MAX_IMAGE_BYTES + 64 * 1024;
const BUCKET_NAME = "portfolio-mockups";

class StorageResponseError extends Error {
  constructor(message: string, public status: number, public body: unknown) {
    super(message);
    this.name = "StorageResponseError";
  }
}

async function storageResponseError(response: Response, serviceKey: string): Promise<StorageResponseError> {
  const text = (await response.text()).replaceAll(serviceKey, "[redacted]");
  let body: unknown = text;
  try { body = JSON.parse(text); } catch { /* Some Storage errors are plain text. */ }
  const payload = body && typeof body === "object" ? body as Record<string, unknown> : null;
  const message = typeof payload?.message === "string" ? payload.message
    : typeof payload?.error === "string" ? payload.error
    : typeof body === "string" && body ? body : response.statusText || `HTTP ${response.status}`;
  return new StorageResponseError(message, response.status, body);
}

function redact(value: string, serviceKey: string) {
  return serviceKey ? value.replaceAll(serviceKey, "[redacted]") : value;
}

function uploadError(error: unknown, message: string, projectHost: string | null, serviceKey: string) {
  console.error("Supabase upload error:", redact(inspect(error, { depth: null, maxStringLength: null, maxArrayLength: null }), serviceKey));
  const details = redact(error instanceof Error ? error.message : String(error), serviceKey);
  const candidate = error && typeof error === "object" ? error as { status?: unknown; statusCode?: unknown } : null;
  const rawStatus = candidate?.status ?? candidate?.statusCode;
  const status = typeof rawStatus === "number" && Number.isInteger(rawStatus) ? rawStatus : undefined;
  return NextResponse.json({ error: message, details, projectHost, bucket: BUCKET_NAME, ...(status === undefined ? {} : { status }) }, { status: error instanceof StorageResponseError ? 502 : 500 });
}

export async function POST(req: NextRequest) {
  const denied = guard(req);
  if (denied) return denied;
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  let projectHost: string | null = null;
  try { projectHost = redact(new URL(supabaseUrl).host, serviceKey) || null; } catch { /* No valid host is available. */ }
  if (!supabaseUrl || !serviceKey) return NextResponse.json({ error: "SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL) et SUPABASE_SERVICE_ROLE_KEY doivent être configurés sur le serveur.", projectHost, bucket: BUCKET_NAME }, { status: 500 });
  let base: URL;
  try {
    base = new URL(supabaseUrl);
    if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) throw new Error("Invalid URL");
  } catch { return NextResponse.json({ error: "SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL) doit être une URL HTTPS valide.", projectHost, bucket: BUCKET_NAME }, { status: 500 }); }
  const contentType = req.headers.get("content-type")?.toLowerCase() || "";
  // Vercel's function body limit is below 5 MiB. For larger images, authorize a
  // one-use Storage upload; bucket limits must also enforce size and MIME types.
  if (contentType.startsWith("application/json")) {
    try {
      const declaredLength = Number(req.headers.get("content-length"));
      if (declaredLength > 2048) return NextResponse.json({ error: "Requête trop volumineuse.", projectHost, bucket: BUCKET_NAME }, { status: 413 });
      const reader = req.body?.getReader();
      if (!reader) return NextResponse.json({ error: "Requête invalide.", projectHost, bucket: BUCKET_NAME }, { status: 400 });
      const chunks: Uint8Array[] = []; let total = 0;
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        total += value.byteLength;
        if (total > 2048) { await reader.cancel(); return NextResponse.json({ error: "Requête trop volumineuse.", projectHost, bucket: BUCKET_NAME }, { status: 413 }); }
        chunks.push(value);
      }
      const payload = JSON.parse(Buffer.concat(chunks.map(part => Buffer.from(part))).toString("utf8"));
      if (!Number.isSafeInteger(payload.size) || payload.size <= 0 || payload.size > MAX_IMAGE_BYTES || !Array.isArray(payload.header) || payload.header.length > 12 || payload.header.length > payload.size || !payload.header.every((v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 255)) return NextResponse.json({ error: "Image invalide ou trop volumineuse.", projectHost, bucket: BUCKET_NAME }, { status: 400 });
      const type = detectImageType(Uint8Array.from(payload.header));
      if (!type) return NextResponse.json({ error: "Format invalide. Utilisez une image PNG, JPG ou WebP.", receivedType: redact(typeof payload.mime === "string" ? payload.mime : "", serviceKey), fileName: redact(typeof payload.fileName === "string" ? payload.fileName : "", serviceKey), projectHost, bucket: BUCKET_NAME }, { status: 400 });
      const root = base.toString().replace(/\/$/, "");
      const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
      const bucket = await fetch(`${root}/storage/v1/bucket/${BUCKET_NAME}`, { headers, cache: "no-store" });
      if (!bucket.ok) throw await storageResponseError(bucket, serviceKey);
      const info = await bucket.json();
      if (info.public !== true) return NextResponse.json({ error: "Le bucket Supabase portfolio-mockups doit être public.", projectHost, bucket: BUCKET_NAME }, { status: 500 });
      const safeTypes = ["image/png", "image/jpeg", "image/webp"];
      if (!Number.isSafeInteger(info.file_size_limit) || info.file_size_limit < payload.size || info.file_size_limit > MAX_IMAGE_BYTES || !Array.isArray(info.allowed_mime_types) || !info.allowed_mime_types.includes(type.mime) || info.allowed_mime_types.some((v: unknown) => typeof v !== "string" || !safeTypes.includes(v))) return NextResponse.json({ error: "Pour les grands fichiers, limitez le bucket à 5 Mio et aux types image/png, image/jpeg et image/webp dans Supabase Storage.", projectHost, bucket: BUCKET_NAME }, { status: 500 });
      const path = `${randomUUID()}.${type.extension}`;
      const signed = await fetch(`${root}/storage/v1/object/upload/sign/${BUCKET_NAME}/${path}`, { method: "POST", headers: { ...headers, "content-type": "application/json" }, body: "{}" });
      if (!signed.ok) throw await storageResponseError(signed, serviceKey);
      const data = await signed.json();
      if (typeof data.url !== "string" || !data.url.startsWith(`/object/upload/sign/${BUCKET_NAME}/${path}?`)) throw new Error("Invalid signed upload response");
      const signedUrl = new URL(`${root}/storage/v1${data.url}`);
      if (signedUrl.origin !== base.origin || !signedUrl.searchParams.get("token")) throw new Error("Invalid signed upload URL");
      return NextResponse.json({ url: `${root}/storage/v1/object/public/${BUCKET_NAME}/${path}`, uploadUrl: signedUrl.toString() }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      return uploadError(error, "Impossible d’autoriser le transfert. Vérifiez la connexion à Supabase.", projectHost, serviceKey);
    }
  }
  if (!contentType.startsWith("multipart/form-data;")) return NextResponse.json({ error: "Envoyez une image en multipart/form-data.", projectHost, bucket: BUCKET_NAME }, { status: 400 });
  const length = Number(req.headers.get("content-length"));
  if (length > MAX_FORM_BYTES) return NextResponse.json({ error: "L’image doit peser 5 Mo maximum.", projectHost, bucket: BUCKET_NAME }, { status: 413 });
  try {
    // Limit the stream before parsing, even if Content-Length is missing or false.
    const reader = req.body?.getReader();
    if (!reader) return NextResponse.json({ error: "Image manquante.", projectHost, bucket: BUCKET_NAME }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_FORM_BYTES) { await reader.cancel(); return NextResponse.json({ error: "L’image doit peser 5 Mo maximum.", projectHost, bucket: BUCKET_NAME }, { status: 413 }); }
      chunks.push(value);
    }
    const body = Buffer.concat(chunks.map(chunk => Buffer.from(chunk)));
    const form = await new Request(req.url, { method: "POST", headers: { "content-type": req.headers.get("content-type")! }, body }).formData();
    const entries = form.getAll("file");
    const file = entries[0];
    if (entries.length !== 1 || !(file instanceof File)) return NextResponse.json({ error: "Sélectionnez un seul fichier image.", projectHost, bucket: BUCKET_NAME }, { status: 400 });
    if (!file.size || file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "L’image doit peser entre 1 octet et 5 Mo.", projectHost, bucket: BUCKET_NAME }, { status: 413 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = detectImageType(bytes);
    if (!type) return NextResponse.json({ error: "Format invalide. Utilisez une image PNG, JPG ou WebP.", receivedType: redact(file.type, serviceKey), fileName: redact(file.name, serviceKey), projectHost, bucket: BUCKET_NAME }, { status: 400 });
    const root = base.toString().replace(/\/$/, "");
    const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
    const bucket = await fetch(`${root}/storage/v1/bucket/${BUCKET_NAME}`, { headers, cache: "no-store" });
    if (!bucket.ok) throw await storageResponseError(bucket, serviceKey);
    const bucketInfo = await bucket.json();
    if (bucketInfo.public !== true) return NextResponse.json({ error: "Le bucket Supabase portfolio-mockups doit être public.", projectHost, bucket: BUCKET_NAME }, { status: 500 });
    const path = `${randomUUID()}.${type.extension}`;
    const upload = await fetch(`${root}/storage/v1/object/${BUCKET_NAME}/${path}`, { method: "POST", headers: { ...headers, "content-type": type.mime, "x-upsert": "false" }, body: Buffer.from(bytes) });
    if (!upload.ok) throw await storageResponseError(upload, serviceKey);
    return NextResponse.json({ url: `${root}/storage/v1/object/public/${BUCKET_NAME}/${path}` }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return uploadError(error, "Impossible de transférer l’image. Vérifiez le fichier et la connexion à Supabase.", projectHost, serviceKey);
  }
}
