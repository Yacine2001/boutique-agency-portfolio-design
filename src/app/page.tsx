"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, Lang, Project, Settings, Theme } from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/data";
import { activeFavicon } from "@/lib/branding";
import { PublicSite } from "@/components/public-site";
import { AdminDashboard } from "@/components/admin";

async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, { method, cache: "no-store", ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data as T;
}

type Portfolio = { projects: Project[]; categories: Category[]; settings: Settings };
export default function Home() {
  const viewRef = useRef<"site" | "admin">("site");
  const [view, setView] = useState<"site" | "admin">("site");
  const [lang, setLang] = useState<Lang>("fr");
  const [theme, setTheme] = useState<Theme>("dark");
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [siteError, setSiteError] = useState("");

  const publicData = useCallback(async () => {
    try {
      const data = await api<Portfolio>("/api/portfolio");
      if (viewRef.current === "site") { setProjects(data.projects); setCategories(data.categories); setSettings(data.settings); setSiteError(""); }
    } catch { if (viewRef.current === "site") setSiteError("Le portfolio est momentanément indisponible. Réessayez plus tard."); }
  }, []);
  const adminData = useCallback(async () => {
    const [p, c, s] = await Promise.all([api<Project[]>("/api/admin/projects"), api<Category[]>("/api/admin/categories"), api<Settings>("/api/admin/settings")]);
    setProjects(p); setCategories(c); setSettings(s);
  }, []);
  useEffect(() => {
    void Promise.resolve().then(() => {
      try { const saved = JSON.parse(localStorage.getItem("yk_lang_v1") || '"fr"'); if (["fr", "en", "ar"].includes(saved)) setLang(saved); setTheme(localStorage.getItem("yk_theme_v1") === "light" ? "light" : "dark"); } catch { /* preferences are optional */ }
    }).then(() => publicData()).finally(() => setReady(true));
  }, [publicData]);
  useEffect(() => {
    if (!ready || siteError) return;
    const href = activeFavicon({ faviconUrl: settings.faviconUrl, logoUrl: settings.logoUrl });
    for (const rel of ["icon", "apple-touch-icon"]) {
      let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) { link = document.createElement("link"); link.rel = rel; document.head.appendChild(link); }
      link.href = href;
    }
  }, [ready, siteError, settings.faviconUrl, settings.logoUrl]);
  useEffect(() => { if (ready) { document.documentElement.lang = lang; try { localStorage.setItem("yk_lang_v1", JSON.stringify(lang)); } catch {} } }, [lang, ready]);
  useEffect(() => { if (ready) { document.documentElement.dataset.theme = theme; try { localStorage.setItem("yk_theme_v1", theme); } catch {} } }, [theme, ready]);
  useEffect(() => {
    if (view !== "site") return;
    const refresh = () => { if (document.visibilityState === "visible") void publicData(); };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 30_000);
    return () => { document.removeEventListener("visibilitychange", refresh); window.removeEventListener("focus", refresh); window.clearInterval(interval); };
  }, [view, publicData]);
  const enterAdmin = async () => {
    viewRef.current = "admin"; setView("admin"); setMessage(""); setSessionLoading(true); window.scrollTo({ top: 0 });
    try { const session = await api<{ authenticated: boolean }>("/api/admin/session"); setAuthed(session.authenticated); if (session.authenticated) await adminData(); }
    catch (error) { setAuthed(false); setMessage(error instanceof Error ? error.message : "Erreur de connexion."); }
    finally { setSessionLoading(false); }
  };
  const login = async (password: string) => {
    await api("/api/admin/login", "POST", { password });
    try { await adminData(); setAuthed(true); setMessage(""); }
    catch (error) { await api("/api/admin/logout", "POST").catch(() => {}); throw error; }
  };
  const logout = async () => {
    try { await api("/api/admin/logout", "POST"); setAuthed(false); setMessage(""); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Déconnexion impossible."); }
  };
  const perform = async (action: () => Promise<void>) => {
    setBusy(true); setMessage("Enregistrement…");
    try { await action(); await adminData(); setMessage("Enregistré ✓"); return true; }
    catch (error) { setMessage(`${error instanceof Error ? error.message : "Enregistrement impossible."} Certaines modifications peuvent déjà avoir été enregistrées.`); await adminData().catch(() => {}); return false; }
    finally { setBusy(false); }
  };
  const saveCollection = async <T extends { id: string }>(kind: "projects" | "categories", current: T[], next: T[]) => perform(async () => {
    const byId = new Map(current.map(item => [item.id, item]));
    for (const item of next) {
      const old = byId.get(item.id);
      if (!old) await api(`/api/admin/${kind}`, "POST", item);
      else if (JSON.stringify(old) !== JSON.stringify(item)) {
        const before = old as unknown as Record<string, unknown>;
        const changes = Object.fromEntries(Object.entries(item).filter(([key, value]) => key !== "id" && JSON.stringify(value) !== JSON.stringify(before[key])));
        if (Object.keys(changes).length) await api(`/api/admin/${kind}/${encodeURIComponent(item.id)}`, "PATCH", changes);
      }
    }
    for (const item of current) if (!next.some(x => x.id === item.id)) await api(`/api/admin/${kind}/${encodeURIComponent(item.id)}`, "DELETE");
  });
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ projects, categories, settings, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "yk-studio-backup.json"; a.click(); URL.revokeObjectURL(url);
  };
  const importData = (data: unknown) => perform(async () => { await api("/api/admin/backup", "PUT", data); });
  if (!ready) return <main className="grid min-h-screen place-items-center bg-[var(--canvas)]"><p className="font-display text-sm font-semibold text-[color:var(--muted)]">YK Web Studio…</p></main>;
  if (view === "admin") return <AdminDashboard categories={categories} projects={projects} settings={settings} theme={theme} onToggleTheme={() => setTheme(t => t === "dark" ? "light" : "dark")} authed={authed} sessionLoading={sessionLoading} busy={busy} status={message} onLogin={login} onLogout={logout} onSaveCategories={next => saveCollection("categories", categories, next)} onSaveProjects={next => saveCollection("projects", projects, next)} onSaveSettings={next => perform(async () => { await api("/api/admin/settings", "PUT", next); })} onExport={exportData} onImport={importData} onBack={() => { viewRef.current = "site"; setView("site"); void publicData(); window.scrollTo({ top: 0 }); }} />;
  return <>{siteError && <div role="alert" className="bg-red-900 px-4 py-2 text-center text-sm text-white">{siteError} <button onClick={() => void publicData()} className="underline">Réessayer</button></div>}<PublicSite lang={lang} setLang={setLang} theme={theme} onToggleTheme={() => setTheme(t => t === "dark" ? "light" : "dark")} categories={categories} projects={projects} settings={settings} onOpenAdmin={() => void enterAdmin()} /></>;
}
