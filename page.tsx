"use client";

import { useCallback, useEffect, useState } from "react";
import type { Category, Lang, Project, Settings, Theme } from "@/lib/data";
import { DEFAULT_CATEGORIES, DEFAULT_PROJECTS, DEFAULT_SETTINGS, normalizeProject } from "@/lib/data";
import { PublicSite } from "@/components/public-site";
import { AdminDashboard } from "@/components/admin";

const LS_PROJECTS = "yk_projects_v1";
const LS_CATEGORIES = "yk_categories_v1";
const LS_SETTINGS = "yk_settings_v1";
const LS_LANG = "yk_lang_v1";
const LS_THEME = "yk_theme_v1";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Home() {
  const [view, setView] = useState<"site" | "admin">("site");
  const [lang, setLang] = useState<Lang>("fr");
  const [theme, setTheme] = useState<Theme>("dark");
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedProjects = load<unknown>(LS_PROJECTS, DEFAULT_PROJECTS);
    setProjects(Array.isArray(savedProjects) ? savedProjects.filter((p) => p && typeof p === "object").map(normalizeProject) : DEFAULT_PROJECTS);
    setCategories(load(LS_CATEGORIES, DEFAULT_CATEGORIES));
    const savedSettings = load<Partial<Settings>>(LS_SETTINGS, {});
    setSettings({ ...DEFAULT_SETTINGS, ...(savedSettings || {}) });
    const savedLang = load<Lang>(LS_LANG, "fr");
    if (savedLang === "fr" || savedLang === "en" || savedLang === "ar") setLang(savedLang);
    try {
      setTheme(localStorage.getItem(LS_THEME) === "light" ? "light" : "dark");
    } catch {
      setTheme("dark");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(LS_PROJECTS, JSON.stringify(projects)); }
    catch { console.warn("Unable to save projects in localStorage."); }
  }, [projects, ready]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(LS_CATEGORIES, JSON.stringify(categories)); }
    catch { console.warn("Unable to save categories in localStorage."); }
  }, [categories, ready]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }
    catch { console.warn("Unable to save studio settings in localStorage."); }
  }, [settings, ready]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(LS_LANG, JSON.stringify(lang)); }
    catch { /* Browsing still works when storage is unavailable. */ }
    document.documentElement.lang = lang;
  }, [lang, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(LS_THEME, theme); }
    catch { /* Browsing still works when storage is unavailable. */ }
  }, [theme, ready]);

  const toggleTheme = useCallback(() => setTheme((current) => current === "dark" ? "light" : "dark"), []);

  const handleExport = useCallback(() => {
    const payload = { projects, categories, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yk-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [projects, categories, settings]);

  const handleImport = useCallback((data: unknown) => {
    if (!data || typeof data !== "object") throw new Error("Invalid backup");
    const d = data as { projects?: Project[]; categories?: Category[]; settings?: Settings };
    const nextProjects = Array.isArray(d.projects) ? d.projects.filter((p) => p && typeof p === "object").map(normalizeProject) : undefined;
    const nextCategories = Array.isArray(d.categories) ? d.categories : undefined;
    const nextSettings = d.settings && typeof d.settings === "object" ? { ...DEFAULT_SETTINGS, ...d.settings } : undefined;
    if (!nextProjects && !nextCategories && !nextSettings) throw new Error("Invalid backup");

    const entries: [string, string][] = [];
    if (nextProjects) entries.push([LS_PROJECTS, JSON.stringify(nextProjects)]);
    if (nextCategories) entries.push([LS_CATEGORIES, JSON.stringify(nextCategories)]);
    if (nextSettings) entries.push([LS_SETTINGS, JSON.stringify(nextSettings)]);
    const previous = entries.map(([key]) => [key, localStorage.getItem(key)] as const);
    try {
      entries.forEach(([key, value]) => localStorage.setItem(key, value));
    } catch (error) {
      previous.forEach(([key, value]) => {
        try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* Preserve what can be restored. */ }
      });
      throw error;
    }
    if (nextProjects) setProjects(nextProjects);
    if (nextCategories) setCategories(nextCategories);
    if (nextSettings) setSettings(nextSettings);
  }, []);

  if (!ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-[var(--canvas)]">
        <p className="font-display text-sm font-semibold text-[color:var(--muted)]">YK Web Studio…</p>
      </main>
    );
  }

  if (view === "admin") {
    return (
      <AdminDashboard
        categories={categories}
        projects={projects}
        settings={settings}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSaveCategories={setCategories}
        onSaveProjects={setProjects}
        onSaveSettings={setSettings}
        onExport={handleExport}
        onImport={handleImport}
        onBack={() => { setView("site"); window.scrollTo({ top: 0 }); }}
      />
    );
  }

  return (
    <PublicSite
      lang={lang}
      setLang={setLang}
      theme={theme}
      onToggleTheme={toggleTheme}
      categories={categories}
      projects={projects}
      settings={settings}
      onOpenAdmin={() => { setView("admin"); window.scrollTo({ top: 0 }); }}
    />
  );
}
