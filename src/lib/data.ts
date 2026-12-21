export type Lang = "fr" | "en" | "ar";
export type Theme = "dark" | "light";

export interface Category {
  id: string;
  labelFr: string;
  labelEn: string;
  labelAr: string;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  categoryId: string;
  shortDesc: string;
  fullDetails: string;
  liveUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  order: number;
  courier: string;
}

/** Migrate older backups and browser catalogs without reusing a desktop screenshot as mobile. */
export function normalizeProject(project: Partial<Project> & { imageUrl?: string }): Project {
  const { imageUrl, ...current } = project;
  return {
    ...current,
    desktopImageUrl: typeof current.desktopImageUrl === "string" ? current.desktopImageUrl : typeof imageUrl === "string" ? imageUrl : "",
    mobileImageUrl: typeof current.mobileImageUrl === "string" ? current.mobileImageUrl : "",
  } as Project;
}

export interface Settings {
  logoUrl: string;
  faviconUrl: string;
  studioName: string;
  whatsapp: string;
  instagram: string;
  email: string;
  heroTitleFr: string;
  heroTitleEn: string;
  heroTitleAr: string;
  heroSubFr: string;
  heroSubEn: string;
  heroSubAr: string;
  founderPhoto: string;
  founderName: string;
  founderRole: string;
  aboutHeadlineFr: string;
  aboutHeadlineEn: string;
  aboutHeadlineAr: string;
  aboutBioFr: string;
  aboutBioEn: string;
  aboutBioAr: string;
  stat1Value: string;
  stat1LabelFr: string;
  stat1LabelEn: string;
  stat1LabelAr: string;
  stat2Value: string;
  stat2LabelFr: string;
  stat2LabelEn: string;
  stat2LabelAr: string;
  stat3Value: string;
  stat3LabelFr: string;
  stat3LabelEn: string;
  stat3LabelAr: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "womens", labelFr: "Mode Femme", labelEn: "Women's Fashion", labelAr: "أزياء نسائية", color: "#DB2777" },
  { id: "abaya", labelFr: "Abaya & Couture", labelEn: "Abaya & Couture", labelAr: "عبايات وخياطة", color: "#111827" },
  { id: "cosmetics", labelFr: "Cosmétiques & Soins", labelEn: "Brand Cosmetics", labelAr: "مستحضرات التجميل", color: "#059669" },
  { id: "baby", labelFr: "Bébé & Enfant", labelEn: "Baby & Kids", labelAr: "أطفال ورضّع", color: "#D97706" },
  { id: "clinics", labelFr: "Cliniques & Studios", labelEn: "Clinics & Booking", labelAr: "عيادات واستوديوهات", color: "#0284C7" },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "nyalle",
    name: "Nyalle / Nyalle Off",
    categoryId: "womens",
    shortDesc: "Boutique mode modeste chic — carrousels synchronisés par couleur.",
    fullDetails:
      "Boutique de mode modeste haut de gamme avec carrousels d'images synchronisés par couleur, catégories dynamiques, Meta & TikTok Pixels intégrés et expédition Yalidine Express sur 58 wilayas avec bordereau automatique.",
    liveUrl: "https://nyalle-modest-style.base44.app",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Bilingue FR/AR", "Yalidine API", "Meta Pixel", "TikTok Pixel", "COD 58 Wilayas"],
    featured: true,
    published: true,
    order: 1,
    courier: "Yalidine Express — 58 wilayas, bordereau automatique",
  },
  {
    id: "flying-fashion",
    name: "Flying Fashion",
    categoryId: "womens",
    shortDesc: "Marque de mode modeste de Blida — jupes & robes longues.",
    fullDetails:
      "Marque blidaise spécialisée en jupes et robes longues. Bannière hero multi-images défilante, filtrage par couleur, barre de navigation mobile en bas d'écran et boutique entièrement bilingue FR/AR.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Bilingue FR/AR", "Mobile Bottom Bar", "Filtre Couleur", "Meta Pixel"],
    featured: true,
    published: true,
    order: 2,
    courier: "Livraison COD — 58 wilayas",
  },
  {
    id: "latifa-collection",
    name: "Latifa Collection / Laha Crea",
    categoryId: "womens",
    shortDesc: "Boutique lifestyle chic d'Alger — slideshow dynamique.",
    fullDetails:
      "Boutique lifestyle chic basée à Alger avec slideshow de bannières dynamique, intégration Maystro Delivery et tableau de bord KPI pour suivre les commandes et le chiffre d'affaires en temps réel.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Maystro API", "Admin Dashboard", "Bannière Dynamique", "Meta Pixel"],
    featured: false,
    published: true,
    order: 3,
    courier: "Maystro Delivery — synchronisation automatique",
  },
  {
    id: "aline-abaya",
    name: "Aline Abaya Couture",
    categoryId: "abaya",
    shortDesc: "Abayas de luxe fabriquées aux Émirats — COD 58 wilayas.",
    fullDetails:
      "Boutique d'abayas de luxe fabriquées aux Émirats arabes unis. Checkout paiement à la livraison sur 58 wilayas, sélecteur de taille numérique, sliders d'images par couleur et export des commandes confirmées.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["COD 58 Wilayas", "Sélecteur Taille", "Export Commandes", "Bilingue FR/AR"],
    featured: true,
    published: true,
    order: 4,
    courier: "COD 58 wilayas — export commandes confirmées",
  },
  {
    id: "biovyv",
    name: "BioVyv Natural Care",
    categoryId: "cosmetics",
    shortDesc: "Cosmétiques botaniques & soins naturels.",
    fullDetails:
      "Boutique de cosmétiques botaniques et soins naturels avec badges de réduction thématiques, avis clients produits et tableau de bord admin prêt pour DHD Delivery.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["DHD API", "Avis Produits", "Badges Promo", "Admin Dashboard"],
    featured: false,
    published: true,
    order: 5,
    courier: "DHD Delivery — dashboard admin intégré",
  },
  {
    id: "bebe-doux",
    name: "Bébé Doux DZ",
    categoryId: "baby",
    shortDesc: "Boutique bébé mobile-first — prix RTL-safe.",
    fullDetails:
      "Boutique de vêtements bébé pensée mobile-first avec prix compatibles RTL (dir=ltr), liste de favoris, CMS médias illimité et bannières dynamiques pour lancer des collections sans développeur.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Mobile-First", "Wishlist", "CMS Médias", "Bannières Dynamiques"],
    featured: false,
    published: true,
    order: 6,
    courier: "Livraison COD — 58 wilayas",
  },
  {
    id: "nova-smile",
    name: "Nova Smile Center",
    categoryId: "clinics",
    shortDesc: "Clinique dentaire moderne — prise de rendez-vous en ligne.",
    fullDetails:
      "Site vitrine moderne pour clinique dentaire avec prise de rendez-vous en ligne et panneau d'administration connecté à WhatsApp pour confirmer chaque demande instantanément.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Réservation en Ligne", "WhatsApp Admin", "Mobile-First"],
    featured: false,
    published: true,
    order: 7,
    courier: "Confirmation WhatsApp instantanée",
  },
  {
    id: "sonia-reformer",
    name: "Sonia Reformer Studio",
    categoryId: "clinics",
    shortDesc: "Studio fitness boutique — planning & réservation.",
    fullDetails:
      "Vitrine élégante pour studio de fitness boutique avec planning des cours, galerie médias et parcours de demande de réservation optimisé pour Instagram et WhatsApp.",
    liveUrl: "",
    desktopImageUrl: "",
    mobileImageUrl: "",
    tags: ["Planning Cours", "Réservation", "Galerie Médias"],
    featured: false,
    published: true,
    order: 8,
    courier: "Demande de réservation via WhatsApp",
  },
];

export const DEFAULT_SETTINGS: Settings = {
  logoUrl: "",
  faviconUrl: "",
  studioName: "YK Web Studio",
  whatsapp: "213550000000",
  instagram: "yk.webstudio",
  email: "contact@ykstudio.dz",
  heroTitleFr: "Des boutiques e-commerce sur mesure qui convertissent.",
  heroTitleEn: "Custom e-commerce boutiques that convert.",
  heroTitleAr: "متاجر إلكترونية مصممة خصيصاً تحقق المبيعات.",
  heroSubFr:
    "Boutiques bilingues FR/AR, paiement à la livraison sur 58 wilayas et intégration Yalidine, Maystro & DHD — pensées pour vendre sur mobile.",
  heroSubEn:
    "Bilingual FR/AR stores, cash-on-delivery across 58 wilayas, and Yalidine, Maystro & DHD integration — built to sell on mobile.",
  heroSubAr:
    "متاجر ثنائية اللغة الفرنسية والعربية، الدفع عند الاستلام في 58 ولاية، وربط مع ياليدين ومايسترو وDHD — مصممة للبيع على الهاتف.",
  // Supply the actual portrait through Studio Settings; no substitute image is used.
  founderPhoto: "",
  founderName: "Yacine Kouta",
  founderRole: "Web Developer & E-Commerce Builder",
  aboutHeadlineFr: "Derrière chaque boutique, un accompagnement sur mesure.",
  aboutHeadlineEn: "Behind every boutique, a personal approach.",
  aboutHeadlineAr: "وراء كل متجر، دعم مصمم خصيصاً لك.",
  aboutBioFr: "Je suis Yacine Kouta, développeur web basé à Alger. J’aide les marques algériennes à transformer leurs visiteurs en vraies commandes grâce à une expérience FR/AR soignée, la livraison dans les 58 wilayas et un suivi publicitaire prêt à l’emploi.",
  aboutBioEn: "I’m Yacine Kouta, a web developer based in Algiers. I help Algerian brands turn visitors into real orders with thoughtful FR/AR experiences, delivery across 58 wilayas, and ad-ready tracking.",
  aboutBioAr: "أنا ياسين كوتة، مطور ويب من الجزائر العاصمة. أساعد العلامات الجزائرية على تحويل الزوار إلى طلبات حقيقية من خلال تجربة ثنائية اللغة FR/AR، والتوصيل إلى 58 ولاية، وتتبع إعلاني جاهز.",
  stat1Value: "+8",
  stat1LabelFr: "Boutiques & projets",
  stat1LabelEn: "Stores & projects",
  stat1LabelAr: "متاجر ومشاريع",
  stat2Value: "58",
  stat2LabelFr: "Wilayas intégrées",
  stat2LabelEn: "Wilayas covered",
  stat2LabelAr: "ولاية مدعومة",
  stat3Value: "WhatsApp",
  stat3LabelFr: "Support direct WhatsApp",
  stat3LabelEn: "Direct WhatsApp support",
  stat3LabelAr: "دعم مباشر عبر واتساب",
};

export const TAG_SUGGESTIONS = [
  "Bilingue FR/AR",
  "Yalidine API",
  "Maystro API",
  "DHD API",
  "Meta Pixel",
  "TikTok Pixel",
  "Mobile Bottom Bar",
  "COD 58 Wilayas",
  "Admin Dashboard",
  "Wishlist",
  "Réservation en Ligne",
  "Filtre Couleur",
  "CMS Médias",
];

export function categoryLabel(cat: Category, lang: Lang): string {
  if (lang === "en") return cat.labelEn;
  if (lang === "ar") return cat.labelAr;
  return cat.labelFr;
}

export function waLink(number: string, text: string): string {
  const digits = number.replace(/\D/g, "");
  const msg = encodeURIComponent(text);
  return `https://wa.me/${digits}?text=${msg}`;
}

export function igLink(handle: string): string {
  const h = handle.replace(/^@/, "").trim();
  return `https://instagram.com/${h}`;
}

// ---------- Translations ----------
export const T = {
  fr: {
    navShowcase: "Réalisations",
    navCategories: "Catégories",
    navIncluded: "Inclus",
    navContact: "Contact",
    navAbout: "À propos",
    aboutEyebrow: "À PROPOS / FONDATEUR",
    aboutStatus: "Basé à Alger • Disponible",
    aboutProjects: "Boutiques & projets",
    aboutWilayas: "Wilayas intégrées",
    aboutSupport: "Support direct WhatsApp",
    aboutWhatsapp: "Me contacter sur WhatsApp",
    aboutWork: "Voir mes créations",
    aboutPortraitPlaceholder: "Portrait à venir",
    themeToLight: "Activer le thème clair",
    themeToDark: "Activer le thème sombre",
    startStore: "Lancer ma boutique",
    heroBadge: "Studio web — Algérie",
    ctaView: "Voir nos réalisations",
    ctaLaunch: "Lancer ma boutique",
    trust1t: "58 Wilayas COD",
    trust1d: "Paiement à la livraison",
    trust2t: "FR / AR Bilingue",
    trust2d: "Interface RTL propre",
    trust3t: "Mobile-First",
    trust3d: "Barre de navigation bas",
    trust4t: "Admin Inclus",
    trust4d: "Gérez tout vous-même",
    showcaseTitle: "Nos réalisations",
    showcaseSub: "Chaque boutique est sur mesure, rapide et prête à vendre. Touchez une carte pour voir les détails.",
    all: "Tous",
    livePreview: "Aperçu Live",
    details: "Détails",
    previewDesktop: "Ordinateur",
    previewMobile: "Mobile",
    previewDevice: "Choisir un aperçu",
    featured: "À la une",
    similarBtn: "Je veux une boutique similaire",
    close: "Fermer",
    keyFeatures: "Fonctionnalités clés",
    courier: "Livraison / Intégration",
    visitSite: "Visiter le site live",
    noLive: "Pas encore de lien live — demandez une démo sur WhatsApp.",
    includedTitle: "Ce que chaque boutique inclut",
    includedSub: "Tout ce qu'il faut pour vendre dès le premier jour, sans compétence technique.",
    inc1t: "Design Mobile-First & Bilingue (FR/AR)",
    inc1d: "Navigation rapide en bas d'écran, prix propres en RTL.",
    inc2t: "Paiement à la Livraison (58 Wilayas)",
    inc2d: "Synchronisation Yalidine, Maystro ou DHD intégrée.",
    inc3t: "Tableau de Bord Admin Complet",
    inc3d: "Gérez commandes, produits, bannières et KPI vous-même.",
    inc4t: "Prêt pour la Pub (Meta & TikTok Pixel)",
    inc4d: "Suivez vos visites et optimisez vos campagnes.",
    contactTitle: "Prêt à lancer votre boutique ?",
    contactSub: "Parlez-nous de votre marque — réponse rapide sur WhatsApp ou Instagram.",
    whatsappBtn: "WhatsApp direct",
    instagramBtn: "Instagram",
    formTitle: "Demande rapide",
    fName: "Votre nom",
    fBrand: "Nom de la marque",
    fCategory: "Catégorie",
    fPhone: "Téléphone / WhatsApp",
    fMessage: "Message (optionnel)",
    fSubmit: "Envoyer ma demande",
    successTitle: "Votre demande est prête !",
    successDesc: "Votre message est prêt sur WhatsApp. Il ne vous reste qu’à l’envoyer pour nous contacter.",
    successWa: "Ouvrir WhatsApp",
    newRequest: "Nouvelle demande",
    footerRights: "Tous droits réservés.",
    admin: "Admin",
    waHello: "Bonjour ! Je veux lancer ma boutique e-commerce.",
    waSimilar: (name: string) => `Bonjour ! Je veux une boutique similaire à « ${name} ». Pouvez-vous me donner plus de détails ?`,
    waForm: (brand: string, cat: string) => `Bonjour ! Je m'appelle et je veux lancer ma boutique « ${brand} » (${cat}).`,
    projectsCount: (n: number) => `${n} projet${n > 1 ? "s" : ""}`,
    emptyState: "Aucun projet dans cette catégorie pour le moment.",
    menu: "Menu",
  },
  en: {
    navShowcase: "Showcase",
    navCategories: "Categories",
    navIncluded: "What's Included",
    navContact: "Contact",
    navAbout: "About",
    aboutEyebrow: "ABOUT / FOUNDER",
    aboutStatus: "Based in Algiers • Available",
    aboutProjects: "Boutiques & projects",
    aboutWilayas: "Wilayas integrated",
    aboutSupport: "Direct WhatsApp support",
    aboutWhatsapp: "Contact me on WhatsApp",
    aboutWork: "See my work",
    aboutPortraitPlaceholder: "Portrait coming soon",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    startStore: "Start Your Store",
    heroBadge: "Web studio — Algeria",
    ctaView: "View Our Work",
    ctaLaunch: "Launch My Store",
    trust1t: "58 Wilayas COD",
    trust1d: "Cash on delivery",
    trust2t: "FR / AR Bilingual",
    trust2d: "Clean RTL interface",
    trust3t: "Mobile-First",
    trust3d: "Bottom nav bar",
    trust4t: "Admin Included",
    trust4d: "Manage everything yourself",
    showcaseTitle: "Our Work",
    showcaseSub: "Every boutique is custom-built, fast and ready to sell. Tap a card to see the details.",
    all: "All",
    livePreview: "Live Preview",
    details: "Details",
    previewDesktop: "Desktop",
    previewMobile: "Mobile",
    previewDevice: "Choose a preview",
    featured: "Featured",
    similarBtn: "I want a similar boutique",
    close: "Close",
    keyFeatures: "Key features",
    courier: "Delivery / Integration",
    visitSite: "Visit live site",
    noLive: "No live link yet — ask for a demo on WhatsApp.",
    includedTitle: "What Every Boutique Includes",
    includedSub: "Everything you need to start selling from day one, no technical skills required.",
    inc1t: "Mobile-First & Bilingual (FR/AR) Design",
    inc1d: "Fast bottom-bar navigation, clean RTL pricing.",
    inc2t: "Cash on Delivery (58 Wilayas)",
    inc2d: "Built-in Yalidine, Maystro or DHD courier sync.",
    inc3t: "Full Admin Dashboard",
    inc3d: "Manage orders, products, banners and KPIs yourself.",
    inc4t: "Ads-Ready (Meta & TikTok Pixel)",
    inc4d: "Track visits and optimize your campaigns.",
    contactTitle: "Ready to launch your boutique?",
    contactSub: "Tell us about your brand — fast reply on WhatsApp or Instagram.",
    whatsappBtn: "Direct WhatsApp",
    instagramBtn: "Instagram",
    formTitle: "Quick inquiry",
    fName: "Your name",
    fBrand: "Brand name",
    fCategory: "Category",
    fPhone: "Phone / WhatsApp",
    fMessage: "Message (optional)",
    fSubmit: "Send my request",
    successTitle: "Your request is ready!",
    successDesc: "Your message is ready in WhatsApp. Just send it to get in touch with us.",
    successWa: "Open WhatsApp",
    newRequest: "New request",
    footerRights: "All rights reserved.",
    admin: "Admin",
    waHello: "Hello! I want to launch my e-commerce boutique.",
    waSimilar: (name: string) => `Hello! I want a boutique similar to "${name}". Can you share more details?`,
    waForm: (brand: string, cat: string) => `Hello! I want to launch my boutique "${brand}" (${cat}).`,
    projectsCount: (n: number) => `${n} project${n > 1 ? "s" : ""}`,
    emptyState: "No projects in this category yet.",
    menu: "Menu",
  },
  ar: {
    navShowcase: "أعمالنا",
    navCategories: "التصنيفات",
    navIncluded: "ما يشمله المتجر",
    navContact: "اتصل بنا",
    navAbout: "من أنا",
    aboutEyebrow: "عنّي / المؤسس",
    aboutStatus: "في الجزائر العاصمة • متاح",
    aboutProjects: "متاجر ومشاريع",
    aboutWilayas: "ولاية مدمجة",
    aboutSupport: "دعم مباشر عبر واتساب",
    aboutWhatsapp: "تواصل معي عبر واتساب",
    aboutWork: "شاهد أعمالي",
    aboutPortraitPlaceholder: "الصورة قريباً",
    themeToLight: "تفعيل المظهر الفاتح",
    themeToDark: "تفعيل المظهر الداكن",
    startStore: "أطلق متجرك",
    heroBadge: "استوديو ويب — الجزائر",
    ctaView: "شاهد أعمالنا",
    ctaLaunch: "أطلق متجري",
    trust1t: "58 ولاية — الدفع عند الاستلام",
    trust1d: "الدفع عند الاستلام",
    trust2t: "ثنائي اللغة FR / AR",
    trust2d: "واجهة RTL نظيفة",
    trust3t: "مصمم للهاتف أولاً",
    trust3d: "شريط تنقل سفلي",
    trust4t: "لوحة تحكم مشمولة",
    trust4d: "أدر كل شيء بنفسك",
    showcaseTitle: "أعمالنا",
    showcaseSub: "كل متجر مصمم خصيصاً، سريع وجاهز للبيع. اضغط على بطاقة لعرض التفاصيل.",
    all: "الكل",
    livePreview: "معاينة حية",
    details: "التفاصيل",
    previewDesktop: "الحاسوب",
    previewMobile: "الهاتف",
    previewDevice: "اختر المعاينة",
    featured: "مميز",
    similarBtn: "أريد متجراً مشابهاً",
    close: "إغلاق",
    keyFeatures: "الميزات الرئيسية",
    courier: "التوصيل / الربط",
    visitSite: "زيارة الموقع الحي",
    noLive: "لا يوجد رابط حي بعد — اطلب عرضاً تجريبياً عبر واتساب.",
    includedTitle: "ما يشمله كل متجر",
    includedSub: "كل ما تحتاجه للبيع من اليوم الأول، دون أي مهارات تقنية.",
    inc1t: "تصميم للهاتف أولاً وثنائي اللغة (FR/AR)",
    inc1d: "تنقل سريع في الأسفل، أسعار نظيفة باتجاه RTL.",
    inc2t: "الدفع عند الاستلام (58 ولاية)",
    inc2d: "ربط مدمج مع ياليدين أو مايسترو أو DHD.",
    inc3t: "لوحة تحكم كاملة",
    inc3d: "أدر الطلبات والمنتجات واللافتات والمؤشرات بنفسك.",
    inc4t: "جاهز للإعلانات (Meta & TikTok Pixel)",
    inc4d: "تتبع الزيارات وحسّن حملاتك.",
    contactTitle: "جاهز لإطلاق متجرك؟",
    contactSub: "أخبرنا عن علامتك — رد سريع عبر واتساب أو إنستغرام.",
    whatsappBtn: "واتساب مباشر",
    instagramBtn: "إنستغرام",
    formTitle: "طلب سريع",
    fName: "اسمك",
    fBrand: "اسم العلامة",
    fCategory: "التصنيف",
    fPhone: "الهاتف / واتساب",
    fMessage: "رسالة (اختياري)",
    fSubmit: "أرسل طلبي",
    successTitle: "طلبك جاهز!",
    successDesc: "رسالتك جاهزة في واتساب. ما عليك سوى إرسالها للتواصل معنا.",
    successWa: "فتح واتساب",
    newRequest: "طلب جديد",
    footerRights: "جميع الحقوق محفوظة.",
    admin: "الإدارة",
    waHello: "مرحباً! أريد إطلاق متجري الإلكتروني.",
    waSimilar: (name: string) => `مرحباً! أريد متجراً مشابهاً لـ «${name}». هل يمكنك إعطائي مزيداً من التفاصيل؟`,
    waForm: (brand: string, cat: string) => `مرحباً! أريد إطلاق متجري «${brand}» (${cat}).`,
    projectsCount: (n: number) => `${n} مشروع`,
    emptyState: "لا توجد مشاريع في هذا التصنيف بعد.",
    menu: "القائمة",
  },
} as const;

export type Dict = (typeof T)["fr"];
