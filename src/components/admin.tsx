"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Settings as SettingsIcon,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Category, Project, Settings, Theme } from "@/lib/data";
import { ADMIN_PASSWORD, TAG_SUGGESTIONS } from "@/lib/data";
import { StorefrontPreview } from "./mockup";
import { MockupImageField } from "./mockup-image-field";
import { ThemeToggle } from "./theme-toggle";

interface Props {
  categories: Category[];
  projects: Project[];
  settings: Settings;
  theme: Theme;
  onToggleTheme: () => void;
  onSaveCategories: (c: Category[]) => void;
  onSaveProjects: (p: Project[]) => void;
  onSaveSettings: (s: Settings) => void;
  onExport: () => void;
  onImport: (data: unknown) => void;
  onBack: () => void;
}

type Tab = "overview" | "projects" | "categories" | "settings";

const emptyProject = (): Project => ({
  id: `p-${Date.now()}`,
  name: "",
  categoryId: "",
  shortDesc: "",
  fullDetails: "",
  liveUrl: "",
  desktopImageUrl: "",
  mobileImageUrl: "",
  tags: [],
  featured: false,
  published: true,
  order: 0,
  courier: "",
});

export function AdminDashboard({
  categories,
  projects,
  settings,
  theme,
  onToggleTheme,
  onSaveCategories,
  onSaveProjects,
  onSaveSettings,
  onExport,
  onImport,
  onBack,
}: Props) {
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem("yk_admin") === "1";
    } catch {
      return false;
    }
  });
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [editing, setEditing] = useState<Project | null>(null);
  const [projectError, setProjectError] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [newCat, setNewCat] = useState({ fr: "", en: "", ar: "", color: "#059669" });
  const [settingsDraft, setSettingsDraft] = useState<Settings>(settings);
  const [importMsg, setImportMsg] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [photoMsg, setPhotoMsg] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const founderFileRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setSettingsDraft(settings); }, [settings]);

  const sorted = [...projects].sort((a, b) => a.order - b.order);
  const publishedCount = projects.filter((p) => p.published).length;
  const featuredCount = projects.filter((p) => p.featured).length;

  const tryLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem("yk_admin", "1");
      setAuthed(true);
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const logout = () => {
    sessionStorage.removeItem("yk_admin");
    setAuthed(false);
  };

  const move = (id: string, dir: -1 | 1) => {
    const idx = sorted.findIndex((p) => p.id === id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
    const next = [...sorted];
    const a = next[idx];
    const b = next[swapIdx];
    const tmp = a.order;
    a.order = b.order;
    b.order = tmp;
    onSaveProjects(next);
  };

  const toggleField = (id: string, field: "featured" | "published") => {
    onSaveProjects(projects.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p)));
  };

  const deleteProject = (id: string) => {
    if (confirm("Supprimer ce projet ?")) onSaveProjects(projects.filter((p) => p.id !== id));
  };

  const saveProject = () => {
    if (!editing || !editing.name.trim()) return;
    const updated = {
      ...editing,
      categoryId: editing.categoryId || categories[0]?.id || "",
      order: editing.order || Math.max(0, ...projects.map((p) => p.order)) + 1,
    };
    const exists = projects.some((p) => p.id === updated.id);
    const next = exists ? projects.map((p) => (p.id === updated.id ? updated : p)) : [...projects, updated];
    try {
      localStorage.setItem("yk_projects_v1", JSON.stringify(next));
      onSaveProjects(next);
      setProjectError("");
      setEditing(null);
    } catch {
      setProjectError("Stockage local plein. Réduisez les images ou exportez et supprimez des projets avant de réessayer.");
    }
  };

  const addTag = (tag: string) => {
    if (!editing) return;
    const t = tag.trim();
    if (!t || editing.tags.includes(t)) return;
    setEditing({ ...editing, tags: [...editing.tags, t] });
  };

  const handleFounderFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoMsg("Choisissez un fichier image valide.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setPhotoMsg("Impossible de lire cette image.");
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = () => setPhotoMsg("Format non pris en charge. Essayez JPG, PNG ou WebP.");
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) { setPhotoMsg("Impossible de préparer cette image."); return; }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        setSettingsDraft((draft) => ({ ...draft, founderPhoto: canvas.toDataURL("image/jpeg", 0.84) }));
        setPhotoError(false);
        setPhotoMsg("Photo prête — enregistrez les réglages pour la publier.");
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addCategory = () => {
    if (!newCat.fr.trim()) return;
    const id = `cat-${Date.now()}`;
    onSaveCategories([
      ...categories,
      { id, labelFr: newCat.fr.trim(), labelEn: newCat.en.trim() || newCat.fr.trim(), labelAr: newCat.ar.trim() || newCat.fr.trim(), color: newCat.color },
    ]);
    setNewCat({ fr: "", en: "", ar: "", color: "#059669" });
  };

  const renameCategory = (id: string, field: "labelFr" | "labelEn" | "labelAr" | "color", value: string) => {
    onSaveCategories(categories.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const deleteCategory = (id: string) => {
    if (confirm("Supprimer cette catégorie ? Les projets associés resteront sans catégorie.")) {
      onSaveCategories(categories.filter((c) => c.id !== id));
    }
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    file
      .text()
      .then((text) => {
        try {
          onImport(JSON.parse(text));
          setImportMsg("Import réussi ✓");
        } catch {
          setImportMsg("Import impossible : fichier invalide ou stockage local plein.");
        }
      })
      .catch(() => setImportMsg("Impossible de lire le fichier."));
  };

  if (!authed) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[var(--canvas)] px-4">
        <div className="absolute end-4 top-4"><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div>
        <form onSubmit={tryLogin} className="animate-pop-in w-full max-w-sm rounded-3xl border border-[color:var(--line)] bg-[var(--surface)] p-7 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--strong)] text-white">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold">Admin Dashboard</h1>
          <p className="mt-1 text-[13px] text-[color:var(--muted)]">Entrez le mot de passe pour gérer vos projets.</p>
          <input
            type="password"
            autoFocus
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Mot de passe"
            className="mt-5 w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-4 py-3 text-sm"
          />
          {pwError && <p className="mt-2 text-[12px] font-medium text-[color:var(--danger)]">Mot de passe incorrect.</p>}
          <button type="submit" className="mt-4 w-full rounded-full bg-[var(--strong)] py-3 text-sm font-semibold text-white transition hover:bg-[var(--strong-hover)]">
            Entrer
          </button>
          <button type="button" onClick={onBack} className="mt-3 w-full text-center text-[12px] font-medium text-[color:var(--muted)] underline underline-offset-4 hover:text-[color:var(--text)]">
            ← Retour au site
          </button>
          <p className="mt-4 rounded-xl bg-[var(--canvas)] px-3 py-2 text-center text-[11px] text-[color:var(--dim)]">
            Mot de passe par défaut : <code className="font-semibold text-[color:var(--muted)]">admin123</code> (modifiable dans le code)
          </p>
        </form>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Aperçu", icon: LayoutDashboard },
    { id: "projects", label: "Projets", icon: Globe },
    { id: "categories", label: "Catégories", icon: ImageIcon },
    { id: "settings", label: "Réglages", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[color:var(--text)]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-3 py-3 sm:gap-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--strong)] text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-[14px] font-bold">Admin</p>
              <p className="hidden max-w-[90px] truncate text-[10px] text-[color:var(--muted)] min-[360px]:block sm:max-w-none">{settings.studioName}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button onClick={onExport} className="flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-2 py-2 text-[11px] font-semibold transition hover:border-[color:var(--text)] sm:px-3">
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
            <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-[var(--surface)] px-2 py-2 text-[11px] font-semibold transition hover:border-[color:var(--text)] sm:px-3">
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import JSON</span>
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => handleImportFile(e.target.files?.[0])} />
            <button onClick={onBack} className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-2 py-2 text-[11px] font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)] sm:px-3">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Retour au site live</span>
              <span className="sm:hidden">Site</span>
            </button>
            <button onClick={logout} className="flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--line)] text-[color:var(--muted)] transition hover:text-[color:var(--danger)]" aria-label="Déconnexion">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        {importMsg && (
          <div className="border-t border-[color:var(--line)] bg-[var(--success-bg)] px-4 py-2 text-center text-[12px] font-medium text-[color:var(--success-text)]">{importMsg}</div>
        )}
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Tabs */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[12px] font-semibold transition ${
                tab === t.id ? "border-[color:var(--pill-bg)] bg-[var(--pill-bg)] text-[color:var(--pill-text)]" : "border-[color:var(--line)] bg-[var(--surface)] text-[color:var(--muted)] hover:text-[color:var(--text)]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* ---- Overview ---- */}
        {tab === "overview" && (
          <div className="animate-fade-in mt-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { label: "Sites publiés", value: publishedCount, icon: Globe },
                { label: "Catégories", value: categories.length, icon: ImageIcon },
                { label: "Projets à la une", value: featuredCount, icon: Star },
              ].map((k) => (
                <div key={k.label} className="rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--success-bg)] text-[color:var(--accent)]">
                    <k.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-display text-3xl font-bold">{k.value}</p>
                  <p className="text-[12px] font-medium text-[color:var(--muted)]">{k.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-5">
              <h3 className="font-display text-[15px] font-bold">Projets récents</h3>
              <div className="mt-3 divide-y divide-[color:var(--line)]">
                {sorted.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="text-[11px] text-[color:var(--muted)]">{categories.find((c) => c.id === p.categoryId)?.labelFr ?? "—"}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${p.published ? "bg-[var(--success-bg)] text-[color:var(--success-text)]" : "bg-[var(--surface-muted)] text-[color:var(--muted)]"}`}>
                      {p.published ? "Publié" : "Brouillon"}
                    </span>
                  </div>
                ))}
                {sorted.length === 0 && <p className="py-6 text-center text-sm text-[color:var(--muted)]">Aucun projet pour le moment.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ---- Projects ---- */}
        {tab === "projects" && (
          <div className="animate-fade-in mt-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-[color:var(--muted)]">{projects.length} projet(s) — utilisez ↑ ↓ pour réordonner.</p>
              <button
                onClick={() => { setProjectError(""); setEditing({ ...emptyProject(), categoryId: categories[0]?.id ?? "" }); }}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--strong)] px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[var(--strong-hover)]"
              >
                <Plus className="h-4 w-4" /> Nouveau projet
              </button>
            </div>
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-3">
              {sorted.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-3">
                    <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[color:var(--line)] sm:block">
                      <StorefrontPreview project={p} color={cat?.color ?? "#111827"} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        {p.featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                        {!p.published && <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[color:var(--muted)]">Brouillon</span>}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[color:var(--muted)]">
                        {cat?.labelFr ?? "Sans catégorie"} · {p.tags.length} tags
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button onClick={() => toggleField(p.id, "featured")} className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${p.featured ? "bg-[var(--strong)] text-white" : "border border-[color:var(--line)] text-[color:var(--muted)]"}`}>
                          {p.featured ? "★ À la une" : "☆ À la une"}
                        </button>
                        <button onClick={() => toggleField(p.id, "published")} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${p.published ? "bg-[var(--success-bg)] text-[color:var(--success-text)]" : "border border-[color:var(--line)] text-[color:var(--muted)]"}`}>
                          {p.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {p.published ? "Publié" : "Brouillon"}
                        </button>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <button onClick={() => move(p.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--line)] text-[color:var(--muted)] transition hover:text-[color:var(--text)]" aria-label="Monter">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => move(p.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--line)] text-[color:var(--muted)] transition hover:text-[color:var(--text)]" aria-label="Descendre">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button onClick={() => { setProjectError(""); setEditing({ ...p }); }} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--strong)] text-white transition hover:bg-[var(--strong-hover)]" aria-label="Modifier">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => deleteProject(p.id)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--line)] text-[color:var(--danger)] transition hover:bg-[var(--danger-bg)]" aria-label="Supprimer">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {sorted.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[color:var(--line)] bg-[var(--surface)] p-10 text-center text-sm text-[color:var(--muted)]">
                  Aucun projet. Ajoutez votre premier site !
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---- Categories ---- */}
        {tab === "categories" && (
          <div className="animate-fade-in mt-6 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
            <div className="grid min-w-0 grid-cols-1 gap-3">
              {categories.map((c) => (
                <div key={c.id} className="rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-4">
                  <div className="flex items-center gap-2">
                    <input type="color" value={c.color} onChange={(e) => renameCategory(c.id, "color", e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-[color:var(--line)] bg-[var(--surface)] p-1" />
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.color }} />
                    <p className="flex-1 truncate text-sm font-semibold">{c.labelFr}</p>
                    <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[color:var(--muted)]">
                      {projects.filter((p) => p.categoryId === c.id).length} projet(s)
                    </span>
                    <button onClick={() => deleteCategory(c.id)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--line)] text-[color:var(--danger)] transition hover:bg-[var(--danger-bg)]" aria-label="Supprimer la catégorie">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
                    <input value={c.labelFr} onChange={(e) => renameCategory(c.id, "labelFr", e.target.value)} placeholder="FR" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                    <input value={c.labelEn} onChange={(e) => renameCategory(c.id, "labelEn", e.target.value)} placeholder="EN" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                    <input value={c.labelAr} onChange={(e) => renameCategory(c.id, "labelAr", e.target.value)} placeholder="AR" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-fit rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-5">
              <h3 className="font-display text-[15px] font-bold">Nouvelle catégorie</h3>
              <div className="mt-3 grid min-w-0 grid-cols-1 gap-2">
                <input value={newCat.fr} onChange={(e) => setNewCat({ ...newCat, fr: e.target.value })} placeholder="Nom FR (ex: Parfums)" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                <input value={newCat.en} onChange={(e) => setNewCat({ ...newCat, en: e.target.value })} placeholder="Nom EN (optionnel)" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                <input value={newCat.ar} onChange={(e) => setNewCat({ ...newCat, ar: e.target.value })} placeholder="Nom AR (optionnel)" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-[13px]" />
                <div className="flex items-center gap-2">
                  <input type="color" value={newCat.color} onChange={(e) => setNewCat({ ...newCat, color: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-[color:var(--line)] bg-[var(--surface)] p-1" />
                  <span className="text-[11px] text-[color:var(--muted)]">Couleur du mockup</span>
                </div>
                <button onClick={addCategory} className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--strong)] py-3 text-[13px] font-semibold text-white transition hover:bg-[var(--strong-hover)]">
                  <Plus className="h-4 w-4" /> Ajouter
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---- Settings ---- */}
        {tab === "settings" && (
          <div className="animate-fade-in mt-6 max-w-2xl rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-5 sm:p-6">
            <h3 className="font-display text-[15px] font-bold">Réglages du studio</h3>
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-3">
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Nom du studio</span>
                <input value={settingsDraft.studioName} onChange={(e) => setSettingsDraft({ ...settingsDraft, studioName: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">WhatsApp (indicatif inclus)</span>
                  <input value={settingsDraft.whatsapp} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })} placeholder="2135XXXXXXXX" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                </label>
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">Instagram (@)</span>
                  <input value={settingsDraft.instagram} onChange={(e) => setSettingsDraft({ ...settingsDraft, instagram: e.target.value })} placeholder="votre.handle" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                </label>
              </div>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Email</span>
                <input value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <div className="mt-3 border-t border-[color:var(--line)] pt-5">
                <h4 className="font-display text-[15px] font-bold">À propos du fondateur</h4>
                <p className="mt-1 text-[12px] leading-relaxed text-[color:var(--muted)]">Personnalisez la photo et le texte de la section À propos.</p>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                  <div className="founder-placeholder flex h-36 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[color:var(--line)]">
                    {settingsDraft.founderPhoto && !photoError ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={settingsDraft.founderPhoto} alt="Aperçu du fondateur" className="h-full w-full object-cover object-top" onError={() => setPhotoError(true)} />
                    ) : (
                      <span className="px-2 text-center text-[10px] font-semibold text-[color:var(--muted)]">{photoError ? "Image indisponible" : "Aucune photo"}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <label className="grid min-w-0 grid-cols-1 gap-1.5">
                      <span className="text-[12px] font-semibold text-[color:var(--muted)]">URL de la photo du fondateur</span>
                      <input value={settingsDraft.founderPhoto.startsWith("data:") ? "" : settingsDraft.founderPhoto} onChange={(e) => { setSettingsDraft({ ...settingsDraft, founderPhoto: e.target.value }); setPhotoError(false); setPhotoMsg(""); }} placeholder={settingsDraft.founderPhoto.startsWith("data:") ? "Photo importée depuis un fichier" : "https://…"} className="w-full rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" onClick={() => founderFileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--line)] px-3.5 py-2.5 text-[12px] font-semibold transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"><Upload className="h-3.5 w-3.5" /> Importer une photo</button>
                      {settingsDraft.founderPhoto && <button type="button" onClick={() => { setSettingsDraft({ ...settingsDraft, founderPhoto: "" }); setPhotoError(false); setPhotoMsg(""); }} className="rounded-full px-2 py-2 text-[12px] font-medium text-[color:var(--muted)] hover:text-[color:var(--danger)]">Retirer</button>}
                      <input ref={founderFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { handleFounderFile(e.target.files?.[0]); e.target.value = ""; }} />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[color:var(--muted)]">{photoMsg || "JPG, PNG ou WebP. Les images importées sont optimisées pour le stockage local."}</p>
                  </div>
                </div>
                <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="grid min-w-0 grid-cols-1 gap-1.5"><span className="text-[12px] font-semibold text-[color:var(--muted)]">Nom du fondateur</span><input value={settingsDraft.founderName} onChange={(e) => setSettingsDraft({ ...settingsDraft, founderName: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" /></label>
                  <label className="grid min-w-0 grid-cols-1 gap-1.5"><span className="text-[12px] font-semibold text-[color:var(--muted)]">Rôle</span><input value={settingsDraft.founderRole} onChange={(e) => setSettingsDraft({ ...settingsDraft, founderRole: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" /></label>
                </div>
                {([
                  { label: "FR", headline: "aboutHeadlineFr", bio: "aboutBioFr" },
                  { label: "EN", headline: "aboutHeadlineEn", bio: "aboutBioEn" },
                  { label: "AR", headline: "aboutHeadlineAr", bio: "aboutBioAr" },
                ] as const).map((field) => (
                  <div key={field.label} className="mt-3 grid min-w-0 grid-cols-1 gap-3">
                    <label className="grid min-w-0 grid-cols-1 gap-1.5"><span className="text-[12px] font-semibold text-[color:var(--muted)]">Titre À propos — {field.label}</span><input dir={field.label === "AR" ? "rtl" : "ltr"} value={settingsDraft[field.headline]} onChange={(e) => setSettingsDraft({ ...settingsDraft, [field.headline]: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" /></label>
                    <label className="grid min-w-0 grid-cols-1 gap-1.5"><span className="text-[12px] font-semibold text-[color:var(--muted)]">Biographie — {field.label}</span><textarea dir={field.label === "AR" ? "rtl" : "ltr"} rows={3} value={settingsDraft[field.bio]} onChange={(e) => setSettingsDraft({ ...settingsDraft, [field.bio]: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" /></label>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-[color:var(--line)] pt-2" />
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Titre hero — FR</span>
                <input value={settingsDraft.heroTitleFr} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitleFr: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Titre hero — EN</span>
                <input value={settingsDraft.heroTitleEn} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitleEn: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Titre hero — AR</span>
                <input value={settingsDraft.heroTitleAr} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitleAr: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Sous-titre hero — FR</span>
                <textarea rows={2} value={settingsDraft.heroSubFr} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubFr: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Sous-titre hero — EN</span>
                <textarea rows={2} value={settingsDraft.heroSubEn} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubEn: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Sous-titre hero — AR</span>
                <textarea rows={2} value={settingsDraft.heroSubAr} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubAr: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>
              {settingsMsg && <p role="status" className="rounded-xl bg-[var(--success-bg)] px-3 py-2 text-[12px] text-[color:var(--success-text)]">{settingsMsg}</p>}
              <button onClick={() => {
                try {
                  localStorage.setItem("yk_settings_v1", JSON.stringify(settingsDraft));
                  onSaveSettings(settingsDraft);
                  setSettingsMsg("Réglages enregistrés sur cet appareil ✓");
                } catch {
                  setSettingsMsg("Stockage plein. Réduisez la taille des images ou exportez vos données.");
                }
              }} className="mt-2 rounded-full bg-[var(--accent)] py-3.5 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)]">
                Enregistrer les réglages
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---- Project editor modal ---- */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="animate-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditing(null)} />
          <div className="animate-slide-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{projects.some((p) => p.id === editing.id) ? "Modifier le projet" : "Nouveau projet"}</h3>
              <button onClick={() => setEditing(null)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--line)] transition hover:bg-[var(--surface-muted)]" aria-label="Fermer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-4">
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">Nom du projet *</span>
                  <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Ex: Ma Boutique" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                </label>
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">Catégorie</span>
                  <select value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })} className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelFr}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Description courte (1 ligne)</span>
                <input value={editing.shortDesc} onChange={(e) => setEditing({ ...editing, shortDesc: e.target.value })} placeholder="Accroche visible sur la carte" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>

              <label className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Détails complets</span>
                <textarea rows={3} value={editing.fullDetails} onChange={(e) => setEditing({ ...editing, fullDetails: e.target.value })} placeholder="Description détaillée affichée dans le modal" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
              </label>

              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">URL du site live</span>
                  <input value={editing.liveUrl} onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })} placeholder="https://…" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                </label>
                <label className="grid min-w-0 grid-cols-1 gap-1.5">
                  <span className="text-[12px] font-semibold text-[color:var(--muted)]">Livraison / Intégration</span>
                  <input value={editing.courier} onChange={(e) => setEditing({ ...editing, courier: e.target.value })} placeholder="Ex: Yalidine — 58 wilayas" className="rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm" />
                </label>
              </div>

              <div className="min-w-0">
                <h4 className="text-[13px] font-semibold text-[color:var(--text)]">Images de prévisualisation</h4>
                <p className="mt-1 text-[11px] leading-relaxed text-[color:var(--muted)]">Ajoutez une image différente pour chaque appareil. Sans image, un mockup reste affiché.</p>
                <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <MockupImageField
                    key={`${editing.id}-desktop`}
                    device="desktop"
                    project={editing}
                    color={categories.find((c) => c.id === editing.categoryId)?.color ?? "#111827"}
                    onChange={(value) => setEditing((current) => current && current.id === editing.id ? { ...current, desktopImageUrl: value } : current)}
                  />
                  <MockupImageField
                    key={`${editing.id}-mobile`}
                    device="mobile"
                    project={editing}
                    color={categories.find((c) => c.id === editing.categoryId)?.color ?? "#111827"}
                    onChange={(value) => setEditing((current) => current && current.id === editing.id ? { ...current, mobileImageUrl: value } : current)}
                  />
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-1.5">
                <span className="text-[12px] font-semibold text-[color:var(--muted)]">Tags de fonctionnalités</span>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(tagInput);
                        setTagInput("");
                      }
                    }}
                    placeholder="Ajouter un tag + Entrée"
                    className="min-w-0 flex-1 rounded-xl border border-[color:var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm"
                  />
                  <button type="button" onClick={() => { addTag(tagInput); setTagInput(""); }} className="shrink-0 rounded-xl bg-[var(--strong)] px-4 text-[12px] font-semibold text-white">
                    Ajouter
                  </button>
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {editing.tags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 rounded-full bg-[var(--strong)] px-2.5 py-1 text-[11px] font-semibold text-white">
                      {tag}
                      <button onClick={() => setEditing({ ...editing, tags: editing.tags.filter((x) => x !== tag) })} aria-label={`Retirer ${tag}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {TAG_SUGGESTIONS.filter((s) => !editing.tags.includes(s)).map((s) => (
                    <button key={s} onClick={() => addTag(s)} className="rounded-full border border-dashed border-[color:var(--line)] px-2.5 py-1 text-[11px] font-medium text-[color:var(--muted)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]">
                      + {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={() => setEditing({ ...editing, featured: !editing.featured })} className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-semibold transition ${editing.featured ? "bg-[var(--strong)] text-white" : "border border-[color:var(--line)] text-[color:var(--muted)]"}`}>
                  <Star className={`h-3.5 w-3.5 ${editing.featured ? "fill-amber-400 text-amber-400" : ""}`} /> À la une
                </button>
                <button onClick={() => setEditing({ ...editing, published: !editing.published })} className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-semibold transition ${editing.published ? "bg-[var(--success-bg)] text-[color:var(--success-text)]" : "border border-[color:var(--line)] text-[color:var(--muted)]"}`}>
                  {editing.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} {editing.published ? "Publié" : "Brouillon"}
                </button>
              </div>

              {projectError && <p role="alert" className="rounded-xl bg-[var(--danger-bg)] px-3 py-2.5 text-[12px] leading-relaxed text-[color:var(--danger)]">{projectError}</p>}
              <div className="flex gap-2 pt-1">
                <button onClick={saveProject} disabled={!editing.name.trim()} className="flex-1 rounded-full bg-[var(--accent)] py-3.5 text-sm font-semibold text-[color:var(--on-accent)] transition hover:bg-[var(--accent-hover)] disabled:opacity-40">
                  Enregistrer
                </button>
                <button onClick={() => setEditing(null)} className="rounded-full border border-[color:var(--line)] px-6 py-3.5 text-sm font-semibold transition hover:border-[color:var(--text)]">
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
