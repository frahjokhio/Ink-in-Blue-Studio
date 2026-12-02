(function initInkInBlueStudio() {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. EMBEDDED WATERCOLOR SAMPLE ARTWORKS & GRID FEED TILES (NO EXTERNAL URLS)
  // ---------------------------------------------------------------------------
  const svgToDataUri = (svg) =>
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());

  const DEFAULT_FLATLAY_URL = "assets/base-flatlay.jpg";
  const SIGNATURE_URL = "assets/signature.png?v=flourish1";

  const SAMPLE_PHOTOS = [
    {
      name: "Art-Break-Everywhere.svg",
      dataUrl: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
          <defs>
            <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F7EFE4"/>
              <stop offset="100%" stop-color="#E7D8C5"/>
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#desk)"/>
          <circle cx="150" cy="180" r="140" fill="#F9C5D5" opacity="0.35"/>
          <circle cx="490" cy="140" r="130" fill="#B7E2D4" opacity="0.35"/>
          <rect x="190" y="34" width="290" height="292" rx="10" fill="#FFFDF9" stroke="#DFD3C3" stroke-width="3"/>
          <path d="M275 275 Q320 185 375 95" stroke="#3F6E58" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M375 95 Q340 80 330 112 Q362 122 375 95 Z" fill="#6AA082" opacity="0.85"/>
          <path d="M338 154 Q292 136 286 168 Q318 180 338 154 Z" fill="#84B59A" opacity="0.82"/>
          <path d="M348 162 Q396 144 398 178 Q366 190 348 162 Z" fill="#5B8C72" opacity="0.85"/>
          <circle cx="412" cy="150" r="24" fill="#EC6D8A" opacity="0.78"/>
          <circle cx="430" cy="176" r="18" fill="#F6B17A" opacity="0.8"/>
          <circle cx="395" cy="186" r="16" fill="#E35D7C" opacity="0.68"/>
          <ellipse cx="105" cy="235" rx="68" ry="52" fill="#FFFDF9" stroke="#D8CFC2" stroke-width="3"/>
          <circle cx="76" cy="220" r="14" fill="#EC4899" opacity="0.85"/>
          <circle cx="110" cy="206" r="14" fill="#F59E0B" opacity="0.85"/>
          <circle cx="136" cy="232" r="14" fill="#10B981" opacity="0.85"/>
          <circle cx="100" cy="256" r="14" fill="#6366F1" opacity="0.85"/>
          <line x1="480" y1="305" x2="575" y2="95" stroke="#7A563E" stroke-width="10" stroke-linecap="round"/>
          <line x1="560" y1="128" x2="575" y2="95" stroke="#C5BEB3" stroke-width="11" stroke-linecap="round"/>
          <path d="M575 95 Q592 66 598 52 Q576 68 568 90 Z" fill="#1E3A5F"/>
        </svg>
      `),
    },
    {
      name: "Watercolor-Kit-Flatlay.svg",
      dataUrl: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
          <rect width="640" height="360" fill="#F3E7D8"/>
          <rect x="65" y="34" width="510" height="292" rx="18" fill="#DEC2A1" stroke="#C2A07B" stroke-width="3"/>
          <rect x="95" y="60" width="140" height="215" rx="6" fill="#FCF8F1" stroke="#CFC2B2" stroke-width="2"/>
          <path d="M132 232 Q165 162 195 112" stroke="#4D7864" stroke-width="3.5" fill="none"/>
          <circle cx="195" cy="112" r="16" fill="#E8725A" opacity="0.82"/>
          <circle cx="165" cy="148" r="13" fill="#F3A864" opacity="0.82"/>
          <rect x="255" y="60" width="140" height="215" rx="6" fill="#FCF8F1" stroke="#CFC2B2" stroke-width="2"/>
          <ellipse cx="325" cy="158" rx="44" ry="56" fill="#9BC0B0" opacity="0.45"/>
          <path d="M294 225 Q325 165 352 122" stroke="#2D5240" stroke-width="3.5" fill="none"/>
          <rect x="420" y="68" width="128" height="198" rx="12" fill="#FFFDF9" stroke="#C7BAAB" stroke-width="2.5"/>
          <circle cx="456" cy="110" r="18" fill="#C95A42"/>
          <circle cx="512" cy="110" r="18" fill="#E69A53"/>
          <circle cx="456" cy="166" r="18" fill="#5A8B6F"/>
          <circle cx="512" cy="166" r="18" fill="#2E547A"/>
          <circle cx="456" cy="222" r="18" fill="#9A5B7B"/>
          <circle cx="512" cy="222" r="18" fill="#E2B957"/>
        </svg>
      `),
    },
    {
      name: "Sunset-Florals-Study.svg",
      dataUrl: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
          <rect width="640" height="360" fill="#FFF5EC"/>
          <ellipse cx="320" cy="175" rx="220" ry="130" fill="#FAD2C0" opacity="0.5"/>
          <ellipse cx="270" cy="200" rx="160" ry="100" fill="#FDE6B8" opacity="0.55"/>
          <rect x="145" y="28" width="350" height="304" rx="10" fill="#FFFDF9" stroke="#E8DACD" stroke-width="3"/>
          <path d="M250 288 Q265 200 280 132" stroke="#4D7864" stroke-width="4" fill="none"/>
          <path d="M320 288 Q320 190 320 105" stroke="#4D7864" stroke-width="4.5" fill="none"/>
          <path d="M390 288 Q376 205 362 140" stroke="#4D7864" stroke-width="4" fill="none"/>
          <circle cx="280" cy="122" r="28" fill="#EC6E78" opacity="0.85"/>
          <circle cx="280" cy="122" r="10" fill="#FDE047"/>
          <circle cx="320" cy="94" r="34" fill="#F59E0B" opacity="0.82"/>
          <circle cx="320" cy="94" r="12" fill="#FEF08A"/>
          <circle cx="362" cy="130" r="26" fill="#D946EF" opacity="0.65"/>
          <circle cx="362" cy="130" r="9" fill="#FDE047"/>
        </svg>
      `),
    },
  ];

  // ---------------------------------------------------------------------------
  // 2. CURATED PALETTES & TEMPLATES
  // ---------------------------------------------------------------------------
  const PALETTES = [
    {
      id: "inkblue",
      name: "Classic Ink Blue",
      bannerName: "Classic Ink in Blue Palette",
      cardBg: "from-sky-50 to-slate-50",
      borderActive: "border-sky-600",
      primary: "#1E3A5F",
      secondary: "#4B728E",
      tertiary: "#6D8B74",
      fourth: "#DBEAFE",
      text: "#182D49",
      subtext: "#3C4E63",
      pillBg: "rgba(30, 58, 95, 0.1)",
      pillText: "#1E3A5F",
      highlight: "rgba(191, 219, 254, 0.72)",
      wash1: "radial-gradient(circle, rgba(147,197,253,0.36), rgba(59,130,246,0.16), transparent)",
      wash2: "radial-gradient(circle, rgba(203,213,225,0.35), rgba(224,242,254,0.35), transparent)",
      wash3: "rgba(239,246,255,0.5)",
      badgeBg: "#1E3A5F",
      badgeText: "#FFFFFF",
      swatches: ["#1E3A5F", "#4B728E", "#6D8B74", "#DBEAFE"],
      forDarkBg: false,
    },
    {
      id: "autumn",
      name: "Warm Autumn",
      bannerName: "Warm Autumn Terracotta Palette",
      cardBg: "from-amber-50 to-orange-50",
      borderActive: "border-amber-600",
      primary: "#9A422B",
      secondary: "#C2593F",
      tertiary: "#5D7A52",
      fourth: "#FDE68A",
      text: "#452417",
      subtext: "#664335",
      pillBg: "rgba(194, 89, 63, 0.14)",
      pillText: "#7C2D12",
      highlight: "rgba(253, 230, 138, 0.78)",
      wash1: "radial-gradient(circle, rgba(217,119,6,0.28), rgba(194,65,12,0.18), transparent)",
      wash2: "radial-gradient(circle, rgba(132,204,22,0.22), rgba(254,243,199,0.35), transparent)",
      wash3: "rgba(254,243,199,0.4)",
      badgeBg: "#9A422B",
      badgeText: "#FFFFFF",
      swatches: ["#9A422B", "#C2593F", "#5D7A52", "#FEF3C7"],
      forDarkBg: false,
    },
    {
      id: "spring",
      name: "Fresh Summer",
      bannerName: "Fresh Summer Botanical Palette",
      cardBg: "from-teal-50 to-emerald-50",
      borderActive: "border-teal-500",
      primary: "#2D6A5B",
      secondary: "#E07A5F",
      tertiary: "#52B788",
      fourth: "#FDE047",
      text: "#1B3B33",
      subtext: "#3C5E55",
      pillBg: "rgba(45, 106, 91, 0.12)",
      pillText: "#1B4332",
      highlight: "rgba(167, 243, 208, 0.72)",
      wash1: "radial-gradient(circle, rgba(45,212,191,0.34), rgba(16,185,129,0.24), transparent)",
      wash2: "radial-gradient(circle, rgba(244,114,182,0.25), rgba(253,224,71,0.28), transparent)",
      wash3: "rgba(209,250,229,0.42)",
      badgeBg: "#2D6A5B",
      badgeText: "#FFFFFF",
      swatches: ["#2D6A5B", "#E07A5F", "#52B788", "#FDE047"],
      forDarkBg: false,
    },
    {
      id: "lilac",
      name: "Soft Pastel",
      bannerName: "Soft Pastel Lilac Palette",
      cardBg: "from-purple-50 to-fuchsia-50",
      borderActive: "border-purple-400",
      primary: "#6D4C7D",
      secondary: "#C06C84",
      tertiary: "#7A74A8",
      fourth: "#F3E8FF",
      text: "#3B2645",
      subtext: "#5D466E",
      pillBg: "rgba(109, 76, 125, 0.12)",
      pillText: "#581C87",
      highlight: "rgba(245, 208, 254, 0.78)",
      wash1: "radial-gradient(circle, rgba(192,132,252,0.36), rgba(232,121,249,0.22), transparent)",
      wash2: "radial-gradient(circle, rgba(129,140,248,0.3), rgba(254,226,226,0.32), transparent)",
      wash3: "rgba(243,232,255,0.45)",
      badgeBg: "#6D4C7D",
      badgeText: "#FFFFFF",
      swatches: ["#6D4C7D", "#C06C84", "#7A74A8", "#F3E8FF"],
      forDarkBg: false,
    },
    {
      id: "poppy",
      name: "Poppy & Honey",
      bannerName: "Vibrant Candy Pop Palette",
      cardBg: "from-pink-50 to-purple-50",
      borderActive: "border-pink-400",
      primary: "#D63384",
      secondary: "#E68A00",
      tertiary: "#0D9488",
      fourth: "#8B5CF6",
      text: "#2E1A28",
      subtext: "#543B4D",
      pillBg: "rgba(214, 51, 132, 0.12)",
      pillText: "#831843",
      highlight: "rgba(253, 224, 71, 0.78)",
      wash1: "radial-gradient(circle, rgba(252,211,77,0.42), rgba(244,114,182,0.28), transparent)",
      wash2: "radial-gradient(circle, rgba(52,211,153,0.35), rgba(56,189,248,0.24), transparent)",
      wash3: "rgba(254,249,195,0.45)",
      badgeBg: "#FACC15",
      badgeText: "#111827",
      swatches: ["#D63384", "#E68A00", "#0D9488", "#8B5CF6"],
      forDarkBg: false,
    },
    {
      id: "tangerine",
      name: "Tangerine Glow",
      bannerName: "Vibrant Tangerine Glow Palette",
      cardBg: "from-orange-50 to-amber-50",
      borderActive: "border-orange-400",
      primary: "#EA580C",
      secondary: "#EAB308",
      tertiary: "#E11D48",
      fourth: "#FEF3C7",
      text: "#3B1D14",
      subtext: "#6B4235",
      pillBg: "rgba(234, 88, 12, 0.12)",
      pillText: "#9A3412",
      highlight: "rgba(254, 240, 138, 0.85)",
      wash1: "radial-gradient(circle, rgba(251,146,60,0.36), rgba(244,63,94,0.22), transparent)",
      wash2: "radial-gradient(circle, rgba(251,191,36,0.36), rgba(254,243,199,0.3), transparent)",
      wash3: "rgba(255,237,213,0.45)",
      badgeBg: "#EA580C",
      badgeText: "#FFFFFF",
      swatches: ["#EA580C", "#EAB308", "#E11D48", "#FEF3C7"],
      forDarkBg: false,
    },
    // --- Light ink palettes: stand out on dark / busy photos ---
    {
      id: "cloudlight",
      name: "Soft Cloud Light",
      bannerName: "Soft Cloud Light — for dark photos",
      cardBg: "from-slate-800 to-slate-900",
      borderActive: "border-sky-300",
      primary: "#F8FAFC",
      secondary: "#E2E8F0",
      tertiary: "#BAE6FD",
      fourth: "#FEF3C7",
      text: "#FFFFFF",
      subtext: "#F1F5F9",
      pillBg: "rgba(15, 23, 42, 0.72)",
      pillText: "#F8FAFC",
      highlight: "rgba(255, 255, 255, 0.22)",
      wash1: "radial-gradient(circle, rgba(248,250,252,0.18), transparent)",
      wash2: "radial-gradient(circle, rgba(186,230,253,0.16), transparent)",
      wash3: "rgba(15,23,42,0.2)",
      badgeBg: "#F8FAFC",
      badgeText: "#0F172A",
      swatches: ["#FFFFFF", "#F1F5F9", "#BAE6FD", "#0F172A"],
      forDarkBg: true,
      plateBg: "rgba(15, 23, 42, 0.78)",
      bodyPlateBg: "rgba(15, 23, 42, 0.82)",
    },
    {
      id: "moonlit",
      name: "Moonlit Mist",
      bannerName: "Moonlit Mist — for dark photos",
      cardBg: "from-indigo-950 to-slate-900",
      borderActive: "border-indigo-300",
      primary: "#EEF2FF",
      secondary: "#C7D2FE",
      tertiary: "#A5B4FC",
      fourth: "#FDE68A",
      text: "#F8FAFC",
      subtext: "#E0E7FF",
      pillBg: "rgba(30, 27, 75, 0.72)",
      pillText: "#EEF2FF",
      highlight: "rgba(199, 210, 254, 0.28)",
      wash1: "radial-gradient(circle, rgba(165,180,252,0.2), transparent)",
      wash2: "radial-gradient(circle, rgba(238,242,255,0.14), transparent)",
      wash3: "rgba(15,23,42,0.22)",
      badgeBg: "#EEF2FF",
      badgeText: "#312E81",
      swatches: ["#F8FAFC", "#C7D2FE", "#A5B4FC", "#312E81"],
      forDarkBg: true,
      plateBg: "rgba(24, 24, 54, 0.8)",
      bodyPlateBg: "rgba(24, 24, 54, 0.84)",
    },
    {
      id: "champagne",
      name: "Champagne Glow",
      bannerName: "Champagne Glow — for dark photos",
      cardBg: "from-stone-900 to-amber-950",
      borderActive: "border-amber-200",
      primary: "#FFFBEB",
      secondary: "#FDE68A",
      tertiary: "#FECACA",
      fourth: "#A7F3D0",
      text: "#FFFDF7",
      subtext: "#FEF3C7",
      pillBg: "rgba(28, 25, 23, 0.72)",
      pillText: "#FFFBEB",
      highlight: "rgba(253, 230, 138, 0.3)",
      wash1: "radial-gradient(circle, rgba(253,230,138,0.22), transparent)",
      wash2: "radial-gradient(circle, rgba(254,202,202,0.16), transparent)",
      wash3: "rgba(28,25,23,0.22)",
      badgeBg: "#FFFBEB",
      badgeText: "#78350F",
      swatches: ["#FFFDF7", "#FDE68A", "#FECACA", "#78350F"],
      forDarkBg: true,
      plateBg: "rgba(28, 25, 23, 0.8)",
      bodyPlateBg: "rgba(28, 25, 23, 0.84)",
    },
    // --- Photo-safe panels: opaque text plates for busy daylight photos ---
    {
      id: "parchment",
      name: "Parchment Panel",
      bannerName: "Parchment Panel — busy photo safe",
      cardBg: "from-amber-50 to-stone-100",
      borderActive: "border-amber-500",
      primary: "#1E3A5F",
      secondary: "#C47B5A",
      tertiary: "#6D8B74",
      fourth: "#FFF1E0",
      text: "#14233A",
      subtext: "#334155",
      pillBg: "rgba(255, 248, 240, 0.96)",
      pillText: "#1E3A5F",
      highlight: "rgba(255, 241, 224, 0.95)",
      wash1: "radial-gradient(circle, rgba(255,248,240,0.35), transparent)",
      wash2: "radial-gradient(circle, rgba(196,123,90,0.12), transparent)",
      wash3: "rgba(255,248,240,0.2)",
      badgeBg: "#1E3A5F",
      badgeText: "#FFFFFF",
      swatches: ["#FFF8F0", "#14233A", "#1E3A5F", "#C47B5A"],
      forDarkBg: false,
      photoSafe: true,
      plateBg: "rgba(255, 248, 240, 0.94)",
      bodyPlateBg: "rgba(255, 248, 240, 0.94)",
    },
    {
      id: "inkpanel",
      name: "Deep Ink Panel",
      bannerName: "Deep Ink Panel — busy photo safe",
      cardBg: "from-slate-900 to-blue-950",
      borderActive: "border-sky-400",
      primary: "#F4EDE4",
      secondary: "#B8D4E8",
      tertiary: "#E8B4A2",
      fourth: "#1E3A5F",
      text: "#FFF8F0",
      subtext: "#E8EEF5",
      pillBg: "rgba(14, 28, 48, 0.92)",
      pillText: "#F4EDE4",
      highlight: "rgba(30, 58, 95, 0.55)",
      wash1: "radial-gradient(circle, rgba(184,212,232,0.18), transparent)",
      wash2: "radial-gradient(circle, rgba(244,237,228,0.12), transparent)",
      wash3: "rgba(14,28,48,0.25)",
      badgeBg: "#F4EDE4",
      badgeText: "#0E1C30",
      swatches: ["#0E1C30", "#FFF8F0", "#1E3A5F", "#B8D4E8"],
      forDarkBg: true,
      photoSafe: true,
      plateBg: "rgba(14, 28, 48, 0.9)",
      bodyPlateBg: "rgba(14, 28, 48, 0.9)",
    },
    {
      id: "mosscream",
      name: "Moss & Cream",
      bannerName: "Moss & Cream — busy photo safe",
      cardBg: "from-emerald-50 to-stone-100",
      borderActive: "border-emerald-600",
      primary: "#3F6E58",
      secondary: "#C4785A",
      tertiary: "#8FAE9B",
      fourth: "#F5F2E8",
      text: "#1C2E24",
      subtext: "#3D5246",
      pillBg: "rgba(245, 242, 232, 0.96)",
      pillText: "#3F6E58",
      highlight: "rgba(232, 240, 232, 0.95)",
      wash1: "radial-gradient(circle, rgba(143,174,155,0.22), transparent)",
      wash2: "radial-gradient(circle, rgba(196,120,90,0.12), transparent)",
      wash3: "rgba(245,242,232,0.22)",
      badgeBg: "#3F6E58",
      badgeText: "#FFFFFF",
      swatches: ["#F5F2E8", "#1C2E24", "#3F6E58", "#C4785A"],
      forDarkBg: false,
      photoSafe: true,
      plateBg: "rgba(245, 242, 232, 0.94)",
      bodyPlateBg: "rgba(245, 242, 232, 0.94)",
    },
  ];

  const TEMPLATE_DEFAULTS = {
    mindful: {
      name: "Storytelling",
      tag: "5-Minute Art Break",
      badge: "5-Min Daily Break",
      headline: "Who decided you need talent to paint?",
      body: "You don't need hours. You don't need artistic skills. You only need five quiet minutes and your favorite pigments. We'll handle the rest — just enjoy the calm.",
      subfooter: "Made for slow moments",
      sampleIndex: 0,
    },
    spotlight: {
      name: "Product Spotlight",
      tag: "Watercolor Kit Spotlight",
      badge: "Rs. 799 • Limited",
      headline: "A little art break, wherever life takes you.",
      body: "Complete portable watercolor kit with 6 pre-drawn 300gsm postcards, soft brush & artisan pigments. Ready whenever you need 5 calm minutes.",
      subfooter: "Shop link in bio →",
      sampleIndex: 1,
    },
    prompt: {
      name: "Mindful Prompt",
      tag: "5-Minute Prompt",
      badge: "Beginner Friendly",
      headline: "What color matches your breath today?",
      body: "Inhale for 4 seconds, exhale for 6. Pick the first pigment your eyes land on and paint three soft petals without overthinking the shape.",
      subfooter: "Save for tonight's pause",
      sampleIndex: 2,
    },
  };

  // ---------------------------------------------------------------------------
  // 3. STUDIO STATE
  // ---------------------------------------------------------------------------
  const state = {
    bgMode: "flatlay", // "flatlay" | "solid"
    baseBgUrl: DEFAULT_FLATLAY_URL,
    baseBgName: "Studio-Desk-Flatlay.jpg",
    brandName: "Ink in Blue",
    logoPosition: "right", // "right" | "left"
    logoPill: true,
    template: "mindful",
    paletteId: "inkblue",
    baseTint: "#FAF5EC",
    baseTintName: "Warm Parchment",
    ratio: "1:1",
    zoom: 100,
    fontTag: "dm-sans",
    fontHeadline: "playfair",
    fontBody: "dm-sans",
    fontTagSize: 100,
    fontHeadlineSize: 100,
    fontBodySize: 100,
    texture: "deckle",
    showFlourish: true,
    showSwatch: false,
    filterWash: false,
    bgFrost: false,
    footer: "@inkinblue",
    activeSlideIndex: 0,
    slides: [
      {
        tag: TEMPLATE_DEFAULTS.mindful.tag,
        badge: TEMPLATE_DEFAULTS.mindful.badge,
        headline: TEMPLATE_DEFAULTS.mindful.headline,
        body: TEMPLATE_DEFAULTS.mindful.body,
        subfooter: TEMPLATE_DEFAULTS.mindful.subfooter,
        showPhoto: false,
        photoUrl: SAMPLE_PHOTOS[0].dataUrl,
        photoName: SAMPLE_PHOTOS[0].name,
        sampleIndex: 0,
      },
    ],
    studioStep: "design",
    ideaOutlines: [],
    ideaSlideCount: 5,
    lastIdeaPrompt: "",
    captionText: "",
    captionTone: "gentle",
    captionHashtags: [],
    aiProvider: "gemini",
    aiConversationId: null,
    providerAvailability: {
      gemini: true,
      codex: true,
    },
    providerReasons: {
      gemini: "",
      codex: "",
    },
  };

  const BRAND_MEMORY_KEY = "ink_in_blue_brand_memory_v1";

  const HASHTAG_BUCKETS = [
    {
      id: "brand",
      title: "#BrandCore",
      note: "(Always on)",
      activeClass: "bg-candy-pink text-white shadow-sm shadow-pink-500/20",
      tags: [
        { tag: "#inkinblue", on: true },
        { tag: "#5minutepause", on: true },
        { tag: "#creativecalm", on: true },
      ],
    },
    {
      id: "habits",
      title: "#MindfulHabits",
      note: "(High Saves)",
      activeClass: "bg-purple-600 text-white shadow-sm shadow-purple-500/20",
      tags: [
        { tag: "#mindfulart", on: true },
        { tag: "#dailycreativehabit", on: true },
        { tag: "#slowlivingart", on: false },
        { tag: "#arttherapyhabits", on: false },
      ],
    },
    {
      id: "watercolor",
      title: "#WatercolorNiche",
      note: "(Discover)",
      activeClass: "bg-sky-600 text-white shadow-sm shadow-sky-500/20",
      tags: [
        { tag: "#watercolorlove", on: true },
        { tag: "#watercolortutorial", on: true },
        { tag: "#artforbeginners", on: true },
        { tag: "#loosewatercolor", on: false },
      ],
    },
  ];

  const IDEA_ROLE_LABELS = [
    "Hook / Cover",
    "Insight / Tension",
    "Permission Shift",
    "5-Min Exercise",
    "Wrap / Call to Action",
    "Extra Beat",
  ];

  const HISTORY_KEY = "ink_in_blue_studio_history_v2";

  // ---------------------------------------------------------------------------
  // 4. DOM REFERENCES
  // ---------------------------------------------------------------------------
  const el = {
    btnBgFlatlay: document.getElementById("btn-bg-flatlay"),
    btnBgSolid: document.getElementById("btn-bg-solid"),
    baseBgThumb: document.getElementById("base-bg-thumb"),
    baseBgName: document.getElementById("base-bg-name"),
    baseBgUpload: document.getElementById("base-bg-upload"),
    btnResetBaseBg: document.getElementById("btn-reset-base-bg"),
    btnPosLeft: document.getElementById("btn-pos-left"),
    btnPosRight: document.getElementById("btn-pos-right"),
    inputBrandName: document.getElementById("input-brand-name"),
    toggleLogoPill: document.getElementById("toggle-logo-pill"),
    toggleBgFrost: document.getElementById("toggle-bg-frost"),
    canvasBgFrost: document.getElementById("canvas-bg-frost"),

    paletteGrid: document.getElementById("palette-grid"),
    bannerTemplate: document.getElementById("banner-template-name"),
    bannerPalette: document.getElementById("banner-palette-name"),
    canvasTintLabel: document.getElementById("canvas-tint-label"),
    customBgPicker: document.getElementById("custom-bg-picker"),
    fontTagSelect: document.getElementById("font-tag-select"),
    fontHeadlineSelect: document.getElementById("font-headline-select"),
    fontBodySelect: document.getElementById("font-body-select"),
    fontTagSizeLabel: document.getElementById("font-tag-size-label"),
    fontHeadlineSizeLabel: document.getElementById("font-headline-size-label"),
    fontBodySizeLabel: document.getElementById("font-body-size-label"),
    fontTagSizeDown: document.getElementById("font-tag-size-down"),
    fontTagSizeUp: document.getElementById("font-tag-size-up"),
    fontHeadlineSizeDown: document.getElementById("font-headline-size-down"),
    fontHeadlineSizeUp: document.getElementById("font-headline-size-up"),
    fontBodySizeDown: document.getElementById("font-body-size-down"),
    fontBodySizeUp: document.getElementById("font-body-size-up"),
    toggleFlourish: document.getElementById("toggle-flourish"),
    toggleSwatch: document.getElementById("toggle-swatch"),
    togglePhoto: document.getElementById("toggle-photo"),
    inputTag: document.getElementById("input-tag"),
    inputBadge: document.getElementById("input-badge"),
    inputHeadline: document.getElementById("input-headline"),
    inputBody: document.getElementById("input-body"),
    inputFooter: document.getElementById("input-footer"),
    inputSubfooter: document.getElementById("input-subfooter"),
    btnAiSuggest: document.getElementById("btn-ai-suggest"),
    btnAiSuggestLabel: document.getElementById("btn-ai-suggest-label"),
    aiSuggestions: document.getElementById("ai-suggestions"),
    slideEditingIndicator: document.getElementById("slide-editing-indicator"),
    sidebarThumb: document.getElementById("sidebar-thumb"),
    assetFilename: document.getElementById("asset-filename"),
    photoUploadInput: document.getElementById("photo-upload-input"),
    dropZone: document.getElementById("drop-zone"),
    btnCycleSample: document.getElementById("btn-cycle-sample"),
    btnFilterWash: document.getElementById("btn-filter-wash"),
    filterWashLabel: document.getElementById("filter-wash-label"),

    // Canvas elements
    canvasZoomWrapper: document.getElementById("canvas-zoom-wrapper"),
    canvasFrame: document.getElementById("instagram-canvas-frame"),
    canvasBaseBg: document.getElementById("canvas-base-bg"),
    canvasSolidLayers: document.getElementById("canvas-solid-layers"),
    wash1: document.getElementById("canvas-wash-1"),
    wash2: document.getElementById("canvas-wash-2"),
    wash3: document.getElementById("canvas-wash-3"),
    brandCornerLockup: document.getElementById("brand-corner-lockup"),
    canvasBrandName: document.getElementById("canvas-brand-name"),
    canvasSignatureMark: document.getElementById("canvas-signature-mark"),
    textSafezone: document.getElementById("canvas-text-safezone"),
    tagPill: document.getElementById("canvas-tag-pill"),
    tagText: document.getElementById("canvas-tag-text"),
    highlightSwatch: document.getElementById("canvas-highlight-swatch"),
    headlineWrap: document.getElementById("canvas-headline-wrap"),
    canvasHeadline: document.getElementById("canvas-headline"),
    droplets: document.getElementById("canvas-droplets"),
    drop1: document.getElementById("drop-1"),
    drop2: document.getElementById("drop-2"),
    drop3: document.getElementById("drop-3"),
    canvasBody: document.getElementById("canvas-body"),
    photoSection: document.getElementById("canvas-photo-section"),
    photoFrame: document.getElementById("canvas-photo-frame"),
    photoImg: document.getElementById("canvas-photo-img"),
    photoBadge: document.getElementById("canvas-photo-badge"),
    badgeDot: document.getElementById("canvas-badge-dot"),
    badgeText: document.getElementById("canvas-badge-text"),
    footerBar: document.getElementById("canvas-footer-bar"),
    footerPill: document.getElementById("canvas-footer-pill"),
    canvasFooter: document.getElementById("canvas-footer"),
    canvasSubfooter: document.getElementById("canvas-subfooter"),
    carouselCounter: document.getElementById("canvas-carousel-counter"),

    // Top & Canvas Bars
    btnRatio11: document.getElementById("btn-ratio-11"),
    btnRatio45: document.getElementById("btn-ratio-45"),
    topRatio11: document.getElementById("top-ratio-11"),
    topRatio45: document.getElementById("top-ratio-45"),
    btnZoomOut: document.getElementById("btn-zoom-out"),
    btnZoomIn: document.getElementById("btn-zoom-in"),
    zoomLabel: document.getElementById("zoom-label"),
    carouselBar: document.getElementById("carousel-slides-bar"),
    btnAddSlide: document.getElementById("btn-add-slide"),
    btnDeleteSlide: document.getElementById("btn-delete-slide"),
    downloadBtnLabel: document.getElementById("download-btn-label"),

    // Grid Simulator

    // Modals & Toast
    historyModal: document.getElementById("history-modal"),
    historyList: document.getElementById("history-list"),
    historyCountLabel: document.getElementById("history-count-label"),
    toast: document.getElementById("studio-toast"),
    toastMsg: document.getElementById("studio-toast-msg"),
    exportDropdown: document.getElementById("export-dropdown"),
  };

  // ---------------------------------------------------------------------------
  // 5. HELPERS
  // ---------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(msg) {
    el.toastMsg.textContent = msg;
    el.toast.classList.remove("translate-y-20", "opacity-0");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add("translate-y-20", "opacity-0");
    }, 2600);
  }

  function currentPalette() {
    return PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];
  }

  const FONT_CHOICES = {
    playfair: { css: '"Playfair Display", serif', canvas: '"Playfair Display", serif', id: "playfair" },
    caveat: { css: '"Caveat", cursive', canvas: '"Caveat", cursive', id: "caveat" },
    "dm-sans": { css: '"DM Sans", sans-serif', canvas: '"DM Sans", sans-serif', id: "dm-sans" },
  };

  function normalizeFontId(value, fallback) {
    const id = String(value || "").trim().toLowerCase();
    if (id === "handcrafted") return "caveat";
    if (id === "modern") return "dm-sans";
    if (FONT_CHOICES[id]) return id;
    return fallback;
  }

  function fontChoice(value, fallback) {
    return FONT_CHOICES[normalizeFontId(value, fallback)] || FONT_CHOICES[fallback];
  }

  function clampFontSize(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 100;
    return Math.max(70, Math.min(160, Math.round(n)));
  }

  function migrateFontState(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return snapshot;
    if (!snapshot.fontHeadline && snapshot.fontPair) {
      const pair = String(snapshot.fontPair || "playfair");
      if (pair === "handcrafted") {
        snapshot.fontHeadline = "caveat";
        snapshot.fontBody = "dm-sans";
        snapshot.fontTag = "dm-sans";
      } else if (pair === "modern") {
        snapshot.fontHeadline = "dm-sans";
        snapshot.fontBody = "dm-sans";
        snapshot.fontTag = "dm-sans";
      } else {
        snapshot.fontHeadline = "playfair";
        snapshot.fontBody = "dm-sans";
        snapshot.fontTag = "dm-sans";
      }
    }
    snapshot.fontTag = normalizeFontId(snapshot.fontTag, "dm-sans");
    snapshot.fontHeadline = normalizeFontId(snapshot.fontHeadline, "playfair");
    snapshot.fontBody = normalizeFontId(snapshot.fontBody, "dm-sans");
    snapshot.fontTagSize = clampFontSize(snapshot.fontTagSize ?? 100);
    snapshot.fontHeadlineSize = clampFontSize(snapshot.fontHeadlineSize ?? 100);
    snapshot.fontBodySize = clampFontSize(snapshot.fontBodySize ?? 100);
    return snapshot;
  }

  function syncFontSizeLabels() {
    if (el.fontTagSizeLabel) el.fontTagSizeLabel.textContent = `${clampFontSize(state.fontTagSize)}%`;
    if (el.fontHeadlineSizeLabel) {
      el.fontHeadlineSizeLabel.textContent = `${clampFontSize(state.fontHeadlineSize)}%`;
    }
    if (el.fontBodySizeLabel) el.fontBodySizeLabel.textContent = `${clampFontSize(state.fontBodySize)}%`;
  }

  function nudgeFontSize(stateKey, delta) {
    state[stateKey] = clampFontSize((state[stateKey] || 100) + delta);
    syncFontSizeLabels();
    renderCanvas();
  }

  function previewFontPx(basePx, sizePercent) {
    return Math.max(8, Math.round(basePx * (clampFontSize(sizePercent) / 100)));
  }

  function exportFontPx(basePx, sizePercent) {
    return Math.max(18, Math.round(basePx * (clampFontSize(sizePercent) / 100)));
  }

  function flatlayTextShadow(_lightInk) {
    // No glyph halo — keep type clean on photo backgrounds.
    return "none";
  }

  function flatlayReadableText(pal, kind) {
    // Busy photos need near-black (or cream-on-dark). Mid sage/brown washes out.
    const lightInk = Boolean(pal.forDarkBg);
    if (lightInk) {
      return kind === "body" ? pal.subtext || "#F1F5F9" : pal.text || "#FFFFFF";
    }
    if (kind === "body") {
      return "#142033";
    }
    return "#0B1220";
  }

  function currentSlide() {
    return state.slides[state.activeSlideIndex] || state.slides[0];
  }

  function syncInputsFromSlide() {
    const slide = currentSlide();
    el.inputTag.value = slide.tag;
    el.inputBadge.value = slide.badge;
    el.inputHeadline.value = slide.headline;
    el.inputBody.value = slide.body;
    el.inputSubfooter.value = slide.subfooter;
    el.inputFooter.value = state.footer;
    el.inputBrandName.value = state.brandName;
    el.togglePhoto.checked = slide.showPhoto;
    el.toggleLogoPill.checked = state.logoPill;
    el.toggleFlourish.checked = state.showFlourish;
    el.toggleSwatch.checked = state.showSwatch;
    if (el.toggleBgFrost) el.toggleBgFrost.checked = state.bgFrost;
    el.sidebarThumb.src = slide.photoUrl;
    el.assetFilename.textContent = slide.photoName;
    el.baseBgThumb.src = state.baseBgUrl;
    el.baseBgName.textContent = state.baseBgName;
    el.slideEditingIndicator.textContent =
      state.slides.length > 1
        ? `Slide ${state.activeSlideIndex + 1} Hook`
        : "Slide 1 Hook";
  }

  // ---------------------------------------------------------------------------
  // 6. RENDER PALETTES, CAROUSEL BAR & LIVE CANVAS
  // ---------------------------------------------------------------------------
  function renderPaletteCards() {
    el.paletteGrid.innerHTML = "";
    PALETTES.forEach((p) => {
      const isActive = p.id === state.paletteId;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isActive
        ? `palette-card active border-2 border-pink-500 bg-pink-50/50 rounded-xl p-1.5 flex flex-col gap-1 text-left shadow-sm transition`
        : `palette-card border border-[#ebdccf] rounded-xl p-1.5 flex flex-col gap-1 cursor-pointer hover:border-slate-400 bg-[#fdfbf7] transition text-left`;

      const titleColor = p.forDarkBg
        ? isActive
          ? "#F8FAFC"
          : "#E5E7EB"
        : isActive
        ? p.primary
        : "#1F2937";
      const iconColor = p.forDarkBg
        ? isActive
          ? "#BAE6FD"
          : "#9CA3AF"
        : isActive
        ? p.primary
        : "#9CA3AF";
      const tip = p.photoSafe
        ? "Busy photo safe"
        : p.forDarkBg
        ? "For dark / busy photos"
        : "";
      btn.title = tip ? `${p.name} — ${tip}` : p.name;
      btn.innerHTML = `
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10px] font-bold truncate leading-tight" style="color:${titleColor}">${p.name}</span>
          <span class="material-symbols-outlined text-xs shrink-0" style="color:${iconColor}">
            ${isActive ? "check_circle" : "radio_button_unchecked"}
          </span>
        </div>
        <div class="flex items-center gap-1">
          ${p.swatches
            .map(
              (hex) =>
                `<span class="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-black/10 shrink-0" style="background-color:${hex}"></span>`
            )
            .join("")}
        </div>
      `;

      btn.addEventListener("click", () => {
        state.paletteId = p.id;
        renderPaletteCards();
        renderCanvas();
        showToast(`Applied ${p.name} palette`);
      });

      el.paletteGrid.appendChild(btn);
    });
  }

  function renderCarouselBar() {
    el.carouselBar.innerHTML = "";
    state.slides.forEach((_, idx) => {
      const active = idx === state.activeSlideIndex;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = active
        ? "px-3 py-1 rounded-full bg-pink-500 text-white font-bold text-xs shadow-sm shrink-0"
        : "px-3 py-1 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 shrink-0";
      btn.textContent =
        active && state.slides.length > 1
          ? `Slide ${idx + 1} of ${state.slides.length}`
          : `Slide ${idx + 1}`;
      btn.addEventListener("click", () => {
        state.activeSlideIndex = idx;
        syncInputsFromSlide();
        renderCarouselBar();
        renderCanvas();
      });
      el.carouselBar.appendChild(btn);
    });

    if (state.slides.length > 1) {
      el.btnDeleteSlide.classList.remove("hidden");
    } else {
      el.btnDeleteSlide.classList.add("hidden");
    }
  }

  function renderCanvas() {
    const pal = currentPalette();
    const slide = currentSlide();
    const isFlatlay = state.bgMode === "flatlay";

    // Banner labels
    if (el.bannerTemplate) {
      el.bannerTemplate.textContent = TEMPLATE_DEFAULTS[state.template]?.name || "Storytelling";
    }
    if (el.bannerPalette) el.bannerPalette.textContent = pal.bannerName;

    // Aspect ratio & download button label
    if (state.ratio === "4:5") {
      el.canvasFrame.classList.remove("aspect-square");
      el.canvasFrame.classList.add("aspect-[4/5]");
      el.downloadBtnLabel.textContent = "Download PNG (2160×2700)";
    } else {
      el.canvasFrame.classList.remove("aspect-[4/5]");
      el.canvasFrame.classList.add("aspect-square");
      el.downloadBtnLabel.textContent = "Download PNG (2160×2160)";
    }

    // Zoom
    el.zoomLabel.textContent = `${state.zoom}%`;
    el.canvasZoomWrapper.style.transform = `scale(${state.zoom / 100})`;

    // Background mode (Desk Flatlay vs Solid Paper)
    el.canvasFrame.style.backgroundColor = state.baseTint;
    el.canvasFrame.classList.remove(
      "texture-deckle",
      "texture-wash",
      "texture-clean"
    );
    el.canvasFrame.classList.add(`texture-${state.texture}`);

    if (isFlatlay) {
      el.canvasBaseBg.src = state.baseBgUrl;
      el.canvasBaseBg.classList.remove("hidden");
      el.canvasSolidLayers.classList.add("hidden");
      el.btnBgFlatlay.className =
        "py-1.5 px-2 rounded-xl bg-blue-600 text-white shadow-sm flex items-center justify-center gap-1";
      el.btnBgSolid.className =
        "py-1.5 px-2 rounded-xl hover:text-slate-900 flex items-center justify-center gap-1";
    } else {
      el.canvasBaseBg.classList.add("hidden");
      el.canvasSolidLayers.classList.remove("hidden");
      el.btnBgSolid.className =
        "py-1.5 px-2 rounded-xl bg-blue-600 text-white shadow-sm flex items-center justify-center gap-1";
      el.btnBgFlatlay.className =
        "py-1.5 px-2 rounded-xl hover:text-slate-900 flex items-center justify-center gap-1";

      const washOpacity = state.texture === "clean" ? "0.18" : state.texture === "wash" ? "1" : "0.75";
      el.wash1.style.background = pal.wash1;
      el.wash2.style.background = pal.wash2;
      el.wash3.style.background = pal.wash3;
      el.wash1.style.opacity = washOpacity;
      el.wash2.style.opacity = washOpacity;
      el.wash3.style.opacity = washOpacity;
    }

    // Frost sits only on the flatlay photo layer; headline/body stay above it.
    if (el.canvasBgFrost) {
      const showFrost = isFlatlay && state.bgFrost;
      el.canvasBgFrost.classList.toggle("hidden", !showFrost);
    }
    if (el.toggleBgFrost) {
      el.toggleBgFrost.disabled = !isFlatlay;
      el.toggleBgFrost.parentElement?.classList.toggle("opacity-50", !isFlatlay);
    }

    // Small Top-Right or Top-Left Brand Lockup ("Ink in Blue" + Heart Signature)
    el.brandCornerLockup.style.display = state.showFlourish ? "flex" : "none";
    if (state.logoPosition === "left") {
      el.brandCornerLockup.classList.remove("right-4");
      el.brandCornerLockup.classList.add("left-4");
      el.btnPosLeft.className = "py-1 rounded-lg text-xs font-bold bg-white text-slate-800 shadow-sm transition";
      el.btnPosRight.className = "py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    } else {
      el.brandCornerLockup.classList.remove("left-4");
      el.brandCornerLockup.classList.add("right-4");
      el.btnPosRight.className = "py-1 rounded-lg text-xs font-bold bg-white text-slate-800 shadow-sm transition";
      el.btnPosLeft.className = "py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    }

    const lightInk = Boolean(pal.forDarkBg);
    const photoType = isFlatlay;
    const titleColor = photoType ? flatlayReadableText(pal, "title") : pal.text;
    const bodyColor = photoType ? flatlayReadableText(pal, "body") : pal.subtext;
    const textShadow = photoType
      ? flatlayTextShadow(lightInk)
      : lightInk
      ? "0 1px 2px rgba(0,0,0,0.55), 0 6px 18px rgba(0,0,0,0.35)"
      : "none";

    // Soft pill behind brand — dark glass for light ink, white glass for dark ink
    if (state.logoPill) {
      el.brandCornerLockup.style.backgroundColor = lightInk
        ? "rgba(15, 23, 42, 0.55)"
        : "rgba(255, 255, 255, 0.78)";
      el.brandCornerLockup.style.backdropFilter = "blur(6px)";
      el.brandCornerLockup.style.boxShadow = lightInk
        ? "0 2px 14px rgba(0,0,0,0.28)"
        : "0 2px 12px rgba(30, 58, 95, 0.10)";
      el.brandCornerLockup.style.border = lightInk
        ? "1px solid rgba(255, 255, 255, 0.22)"
        : "1px solid rgba(255, 255, 255, 0.55)";
    } else {
      el.brandCornerLockup.style.backgroundColor = "transparent";
      el.brandCornerLockup.style.backdropFilter = "none";
      el.brandCornerLockup.style.boxShadow = "none";
      el.brandCornerLockup.style.border = "none";
    }

    el.canvasBrandName.textContent = state.brandName || "Ink in Blue";
    el.canvasBrandName.style.color = pal.primary;
    el.canvasBrandName.style.textShadow = lightInk && !state.logoPill ? textShadow : "none";
    // Handwritten flourish is a CSS mask — tint with palette primary
    el.canvasSignatureMark.style.backgroundColor = pal.primary;

    // Safe-zone padding (slightly tighter so the canvas fills the mid column better)
    el.textSafezone.className = isFlatlay
      ? "relative z-10 flex-1 flex flex-col items-center justify-center text-center px-11 md:px-12 pt-14 pb-6"
      : "relative z-10 flex-1 flex flex-col items-center justify-center text-center px-9 md:px-10 pt-14 pb-6";

    // Optional Top Tag Pill
    const hasTag = Boolean((slide.tag || "").trim());
    el.tagPill.style.display = hasTag ? "inline-flex" : "none";
    el.tagPill.style.backgroundColor = pal.pillBg;
    el.tagPill.style.borderColor = lightInk ? "rgba(255,255,255,0.28)" : `${pal.primary}33`;
    el.tagText.style.color = pal.pillText;
    el.tagText.textContent = slide.tag;
    const tagFont = fontChoice(state.fontTag, "dm-sans");
    const tagSizePx = previewFontPx(10, state.fontTagSize);
    el.tagText.dataset.font = tagFont.id;
    el.tagText.style.setProperty("font-family", tagFont.css, "important");
    el.tagText.style.setProperty("font-size", `${tagSizePx}px`, "important");
    el.tagText.style.setProperty(
      "font-weight",
      tagFont.id === "dm-sans" ? "800" : "700",
      "important"
    );
    el.tagText.style.lineHeight = "1.15";
    el.tagText.style.textAlign = "center";
    if (tagFont.id === "caveat") {
      el.tagText.style.setProperty("text-transform", "none", "important");
    } else {
      el.tagText.style.setProperty("text-transform", "uppercase", "important");
    }

    // Headline + Optional Paint Swatch — keep clear air above/below when the wash is on
    el.canvasHeadline.textContent = slide.headline || "Untitled Story Hook";
    el.canvasHeadline.style.color = titleColor;
    el.canvasHeadline.style.textShadow = textShadow;
    const headlineFont = fontChoice(state.fontHeadline, "playfair");
    const headlineBase = headlineFont.id === "caveat" ? 34 : 30;
    const headlineSizePx = previewFontPx(headlineBase, state.fontHeadlineSize);
    el.canvasHeadline.dataset.font = headlineFont.id;
    el.canvasHeadline.style.setProperty("font-family", headlineFont.css, "important");
    el.canvasHeadline.style.setProperty("font-size", `${headlineSizePx}px`, "important");
    el.canvasHeadline.style.setProperty("font-weight", "700", "important");
    el.canvasHeadline.style.lineHeight = headlineFont.id === "caveat" ? "1.08" : "1.15";
    el.canvasHeadline.style.textAlign = "center";
    el.canvasHeadline.style.width = "100%";
    el.canvasHeadline.style.maxWidth = "330px";
    el.canvasHeadline.style.marginLeft = "auto";
    el.canvasHeadline.style.marginRight = "auto";
    el.highlightSwatch.classList.toggle("hidden", !state.showSwatch);
    el.highlightSwatch.style.backgroundColor = pal.highlight;
    if (el.tagPill) {
      el.tagPill.style.marginBottom = state.showSwatch ? "1.65rem" : "1.15rem";
    }
    if (el.headlineWrap) {
      el.headlineWrap.style.marginBottom = state.showSwatch ? "1.75rem" : "1.15rem";
      // No translucent plate behind title — contrast comes from color + halo only.
      el.headlineWrap.style.backgroundColor = "transparent";
      el.headlineWrap.style.padding = "0";
      el.headlineWrap.style.borderRadius = "0";
      el.headlineWrap.style.boxShadow = "none";
      el.headlineWrap.style.backdropFilter = "none";
    }
    // Droplets
    el.drop1.style.backgroundColor = pal.primary;
    el.drop2.style.backgroundColor = pal.secondary;
    el.drop3.style.backgroundColor = pal.tertiary;

    // Body copy — hide when empty; keep Enter newlines visible on canvas
    const bodyText = (slide.body || "").replace(/\r\n/g, "\n").replace(/^\s+|\s+$/g, "");
    const hasBody = Boolean(bodyText);
    el.canvasBody.classList.toggle("hidden", !hasBody);
    el.canvasBody.textContent = bodyText;
    el.canvasBody.style.whiteSpace = "pre-wrap";
    el.canvasBody.style.color = bodyColor;
    const bodyFont = fontChoice(state.fontBody, "dm-sans");
    const bodyBase = bodyFont.id === "caveat" ? 15 : 13.5;
    const bodySizePx = previewFontPx(bodyBase, state.fontBodySize);
    el.canvasBody.dataset.font = bodyFont.id;
    el.canvasBody.style.setProperty("font-family", bodyFont.css, "important");
    el.canvasBody.style.setProperty("font-size", `${bodySizePx}px`, "important");
    el.canvasBody.style.setProperty(
      "font-weight",
      bodyFont.id === "caveat" ? "600" : "500",
      "important"
    );
    el.canvasBody.style.lineHeight = "1.55";
    el.canvasBody.style.textAlign = "center";
    el.canvasBody.style.marginLeft = "auto";
    el.canvasBody.style.marginRight = "auto";
    el.canvasBody.style.textShadow = photoType
      ? flatlayTextShadow(lightInk)
      : lightInk
      ? "0 1px 2px rgba(0,0,0,0.4)"
      : "none";
    if (!hasBody) {
      // Keep styles reset so an empty field never leaves a blank card behind.
      el.canvasBody.style.backgroundColor = "transparent";
      el.canvasBody.style.padding = "0";
      el.canvasBody.style.boxShadow = "none";
      el.canvasBody.style.backdropFilter = "none";
    } else if (isFlatlay) {
      // No transparent card behind description on photos.
      el.canvasBody.style.backgroundColor = "transparent";
      el.canvasBody.style.padding = "0.35rem 0.5rem";
      el.canvasBody.style.boxShadow = "none";
      el.canvasBody.style.backdropFilter = "none";
    } else {
      el.canvasBody.style.backgroundColor = "rgba(255,255,255,0.72)";
      el.canvasBody.style.padding = "1.05rem 1.25rem";
      el.canvasBody.style.boxShadow = "0 1px 10px rgba(30, 58, 95, 0.06)";
      el.canvasBody.style.backdropFilter = "none";
    }
    if (el.droplets) {
      el.droplets.style.marginTop = state.showSwatch ? "0.35rem" : "0.15rem";
      el.droplets.style.marginBottom = hasBody ? "0.75rem" : "0";
    }

    // Optional Inset Photo
    el.photoSection.classList.toggle("hidden", !slide.showPhoto);
    el.photoFrame.style.setProperty("--tw-ring-color", `${pal.primary}55`);
    el.photoImg.src = slide.photoUrl;
    el.photoImg.classList.toggle("photo-wash-filter", state.filterWash);

    el.photoBadge.style.backgroundColor = pal.badgeBg;
    el.photoBadge.style.color = pal.badgeText;
    el.badgeDot.style.backgroundColor = pal.primary === pal.badgeBg ? "#FFFFFF" : pal.primary;
    el.badgeText.textContent = slide.badge || "5-Min Daily Break";

    // Footer pill — dark glass for light ink so pale text stays readable
    el.canvasFooter.style.color = pal.primary;
    el.canvasFooter.textContent = state.footer || "@inkinblue";
    el.canvasSubfooter.style.color = pal.subtext;
    el.canvasSubfooter.textContent = slide.subfooter || "";
    if (el.footerPill) {
      el.footerPill.style.backgroundColor = lightInk
        ? "rgba(15, 23, 42, 0.55)"
        : isFlatlay
        ? "rgba(255, 255, 255, 0.72)"
        : "rgba(255, 255, 255, 0.55)";
      el.footerPill.style.backdropFilter = "blur(5px)";
      el.footerPill.style.boxShadow = lightInk
        ? "0 2px 12px rgba(0,0,0,0.28)"
        : "0 1px 8px rgba(30, 58, 95, 0.08)";
      el.footerPill.style.border = lightInk
        ? "1px solid rgba(255, 255, 255, 0.22)"
        : "1px solid rgba(255, 255, 255, 0.5)";
    }

    if (state.slides.length > 1) {
      el.carouselCounter.classList.remove("hidden");
      el.carouselCounter.style.color = pal.primary;
      el.carouselCounter.textContent = `${state.activeSlideIndex + 1} / ${state.slides.length}`;
    } else {
      el.carouselCounter.classList.add("hidden");
    }

  }

  // ---------------------------------------------------------------------------
  // 7. TEMPLATE, RATIO & CONTROL EVENT HANDLERS
  // ---------------------------------------------------------------------------
  function selectTemplate(templateId) {
    state.template = templateId;
    const def = TEMPLATE_DEFAULTS[templateId];

    document.querySelectorAll(".top-tpl-btn").forEach((b) => {
      const active = b.dataset.template === templateId;
      b.className = active
        ? "top-tpl-btn px-4 py-1.5 rounded-full bg-white text-slate-900 shadow-sm border border-[#e8dfcf] transition"
        : "top-tpl-btn px-4 py-1.5 rounded-full hover:text-slate-900 transition";
    });

    document.querySelectorAll(".template-btn").forEach((b) => {
      const active = b.dataset.template === templateId;
      const iconWrap = b.querySelector("span.w-7");
      const iconBg =
        b.dataset.template === "mindful"
          ? "bg-pink-500"
          : b.dataset.template === "spotlight"
          ? "bg-amber-500"
          : "bg-emerald-500";
      if (iconWrap) {
        iconWrap.className = `w-7 h-7 rounded-xl ${iconBg} text-white flex items-center justify-center shrink-0 mt-0.5`;
      }
      b.className = active
        ? "template-btn active p-3 rounded-2xl border-2 border-pink-500 bg-pink-50/40 flex items-start gap-2.5 text-left transition"
        : "template-btn p-2.5 rounded-2xl border border-[#ebdccf] hover:border-slate-300 transition flex items-start gap-2.5 text-left";
    });

    const slide = currentSlide();
    slide.tag = def.tag;
    slide.badge = def.badge;
    slide.headline = def.headline;
    slide.body = def.body;
    slide.subfooter = def.subfooter;
    slide.sampleIndex = def.sampleIndex;
    slide.photoUrl = SAMPLE_PHOTOS[def.sampleIndex].dataUrl;
    slide.photoName = SAMPLE_PHOTOS[def.sampleIndex].name;

    syncInputsFromSlide();
    renderCanvas();
  }

  function setRatio(ratio) {
    state.ratio = ratio;
    const is11 = ratio === "1:1";

    if (el.btnRatio11) {
      el.btnRatio11.className = is11
        ? "px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
        : "px-3 py-1.5 rounded-full text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5";
      el.btnRatio11.innerHTML = is11
        ? '<span class="w-2.5 h-2.5 border-2 border-white rounded-[2px]"></span><span>1:1</span>'
        : '<span class="w-2.5 h-2.5 border-2 border-slate-400 rounded-[2px]"></span><span>1:1</span>';
    }
    if (el.btnRatio45) {
      el.btnRatio45.className = !is11
        ? "px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
        : "px-3 py-1.5 rounded-full text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5";
      el.btnRatio45.innerHTML = !is11
        ? '<span class="w-2.5 h-3.5 border-2 border-white rounded-[2px]"></span><span>4:5</span>'
        : '<span class="w-2.5 h-3.5 border-2 border-slate-400 rounded-[2px]"></span><span>4:5</span>';
    }

    if (el.topRatio11) {
      el.topRatio11.className = is11
        ? "px-2.5 py-1 rounded-full bg-emerald-500 text-white font-semibold flex items-center gap-1"
        : "px-2.5 py-1 rounded-full text-slate-600 hover:text-slate-900 flex items-center gap-1";
      el.topRatio11.innerHTML = is11
        ? '<span class="w-2.5 h-2.5 border-2 border-white rounded-[2px] inline-block"></span> 1:1'
        : '<span class="w-2.5 h-2.5 border-2 border-slate-400 rounded-[2px] inline-block"></span> 1:1';
    }
    if (el.topRatio45) {
      el.topRatio45.className = !is11
        ? "px-2.5 py-1 rounded-full bg-emerald-500 text-white font-semibold flex items-center gap-1"
        : "px-2.5 py-1 rounded-full text-slate-600 hover:text-slate-900 flex items-center gap-1";
      el.topRatio45.innerHTML = !is11
        ? '<span class="w-2.5 h-3.5 border-2 border-white rounded-[2px] inline-block"></span> 4:5'
        : '<span class="w-2.5 h-3.5 border-2 border-slate-400 rounded-[2px] inline-block"></span> 4:5';
    }

    renderCanvas();
  }

  document.querySelectorAll(".top-tpl-btn, .template-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectTemplate(btn.dataset.template));
  });

  el.btnRatio11?.addEventListener("click", () => setRatio("1:1"));
  el.topRatio11?.addEventListener("click", () => setRatio("1:1"));
  el.btnRatio45?.addEventListener("click", () => setRatio("4:5"));
  el.topRatio45?.addEventListener("click", () => setRatio("4:5"));

  // Base Flatlay / Brand Mark Controls
  el.btnBgFlatlay.addEventListener("click", () => {
    state.bgMode = "flatlay";
    renderCanvas();
  });
  el.btnBgSolid.addEventListener("click", () => {
    state.bgMode = "solid";
    renderCanvas();
  });
  el.btnPosLeft.addEventListener("click", () => {
    state.logoPosition = "left";
    renderCanvas();
  });
  el.btnPosRight.addEventListener("click", () => {
    state.logoPosition = "right";
    renderCanvas();
  });
  el.inputBrandName.addEventListener("input", (e) => {
    state.brandName = e.target.value;
    renderCanvas();
  });
  el.toggleBgFrost?.addEventListener("change", (e) => {
    state.bgFrost = Boolean(e.target.checked);
    renderCanvas();
  });

  el.toggleLogoPill.addEventListener("change", (e) => {
    state.logoPill = e.target.checked;
    renderCanvas();
  });

  el.baseBgUpload.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      state.baseBgUrl = ev.target.result;
      state.baseBgName = file.name;
      state.bgMode = "flatlay";
      syncInputsFromSlide();
      renderCanvas();
      showToast(`Updated base template to "${file.name}"`);
    };
    reader.readAsDataURL(file);
  });

  el.btnResetBaseBg.addEventListener("click", () => {
    state.baseBgUrl = DEFAULT_FLATLAY_URL;
    state.baseBgName = "Studio-Desk-Flatlay.jpg";
    state.bgMode = "flatlay";
    syncInputsFromSlide();
    renderCanvas();
    showToast("Reset to default Studio Flatlay");
  });

  // Base Tint Swatches & Custom Picker
  document.querySelectorAll(".tint-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tint-btn").forEach((b) => {
        b.classList.remove("ring-2", "ring-pink-400");
      });
      btn.classList.add("ring-2", "ring-pink-400");
      state.baseTint = btn.dataset.color;
      state.baseTintName = btn.dataset.name;
      el.customBgPicker.value = state.baseTint;
      el.canvasTintLabel.textContent = `${state.baseTintName} ${state.baseTint}`;
      renderCanvas();
    });
  });

  el.customBgPicker.addEventListener("input", (e) => {
    state.baseTint = e.target.value.toUpperCase();
    state.baseTintName = "Custom Tint";
    el.canvasTintLabel.textContent = `Custom Tint ${state.baseTint}`;
    renderCanvas();
  });

  // Fonts (family + size per layer) & Textures & Toggles
  function bindFontSelect(selectEl, stateKey, fallback) {
    if (!selectEl) return;
    selectEl.value = normalizeFontId(state[stateKey], fallback);
    selectEl.addEventListener("change", (e) => {
      state[stateKey] = normalizeFontId(e.target.value, fallback);
      renderCanvas();
    });
  }
  bindFontSelect(el.fontTagSelect, "fontTag", "dm-sans");
  bindFontSelect(el.fontHeadlineSelect, "fontHeadline", "playfair");
  bindFontSelect(el.fontBodySelect, "fontBody", "dm-sans");
  syncFontSizeLabels();
  el.fontTagSizeDown?.addEventListener("click", () => nudgeFontSize("fontTagSize", -5));
  el.fontTagSizeUp?.addEventListener("click", () => nudgeFontSize("fontTagSize", 5));
  el.fontHeadlineSizeDown?.addEventListener("click", () => nudgeFontSize("fontHeadlineSize", -5));
  el.fontHeadlineSizeUp?.addEventListener("click", () => nudgeFontSize("fontHeadlineSize", 5));
  el.fontBodySizeDown?.addEventListener("click", () => nudgeFontSize("fontBodySize", -5));
  el.fontBodySizeUp?.addEventListener("click", () => nudgeFontSize("fontBodySize", 5));

  function setTypeLayerTab(tabId) {
    const id = tabId === "headline" || tabId === "body" ? tabId : "tag";
    document.querySelectorAll(".type-layer-tab").forEach((btn) => {
      const on = btn.dataset.typeTab === id;
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.className = on
        ? "type-layer-tab is-active px-1.5 py-1.5 rounded-lg text-[10px] font-bold bg-white text-slate-800 shadow-sm"
        : "type-layer-tab px-1.5 py-1.5 rounded-lg text-[10px] font-semibold text-slate-600 hover:text-slate-900";
    });
    document.querySelectorAll(".type-layer-panel").forEach((panel) => {
      const on = panel.dataset.typePanel === id;
      panel.classList.toggle("hidden", !on);
      panel.classList.toggle("flex", on);
    });
  }
  document.querySelectorAll(".type-layer-tab").forEach((btn) => {
    btn.addEventListener("click", () => setTypeLayerTab(btn.dataset.typeTab));
  });
  setTypeLayerTab("tag");

  el.toggleFlourish.addEventListener("change", (e) => {
    state.showFlourish = e.target.checked;
    renderCanvas();
  });
  el.toggleSwatch.addEventListener("change", (e) => {
    state.showSwatch = e.target.checked;
    renderCanvas();
  });
  el.togglePhoto.addEventListener("change", (e) => {
    currentSlide().showPhoto = e.target.checked;
    renderCanvas();
  });

  // Live Text Inputs
  el.inputTag.addEventListener("input", (e) => {
    currentSlide().tag = e.target.value;
    renderCanvas();
  });
  el.inputBadge.addEventListener("input", (e) => {
    currentSlide().badge = e.target.value;
    renderCanvas();
  });
  el.inputHeadline.addEventListener("input", (e) => {
    currentSlide().headline = e.target.value;
    renderCanvas();
  });
  el.inputBody.addEventListener("input", (e) => {
    currentSlide().body = e.target.value;
    renderCanvas();
  });
  el.inputSubfooter.addEventListener("input", (e) => {
    currentSlide().subfooter = e.target.value;
    renderCanvas();
  });
  el.inputFooter.addEventListener("input", (e) => {
    state.footer = e.target.value;
    renderCanvas();
  });

  // Inset Photo Upload + Drag & Drop + Sample Cycling + Wash Filter
  function loadUploadedImage(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please select an image file (PNG, JPG, WebP).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const slide = currentSlide();
      slide.photoUrl = ev.target.result;
      slide.photoName = file.name;
      slide.showPhoto = true;
      syncInputsFromSlide();
      renderCanvas();
      showToast(`Loaded "${file.name}"`);
    };
    reader.readAsDataURL(file);
  }

  el.photoUploadInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      loadUploadedImage(e.target.files[0]);
    }
  });

  el.dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.dropZone.classList.add("border-pink-500", "bg-pink-50");
  });
  el.dropZone.addEventListener("dragleave", () => {
    el.dropZone.classList.remove("border-pink-500", "bg-pink-50");
  });
  el.dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    el.dropZone.classList.remove("border-pink-500", "bg-pink-50");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      loadUploadedImage(e.dataTransfer.files[0]);
    }
  });

  el.btnCycleSample.addEventListener("click", () => {
    const slide = currentSlide();
    const nextIdx = ((slide.sampleIndex ?? 0) + 1) % SAMPLE_PHOTOS.length;
    slide.sampleIndex = nextIdx;
    slide.photoUrl = SAMPLE_PHOTOS[nextIdx].dataUrl;
    slide.photoName = SAMPLE_PHOTOS[nextIdx].name;
    slide.showPhoto = true;
    syncInputsFromSlide();
    renderCanvas();
  });

  el.btnFilterWash.addEventListener("click", () => {
    state.filterWash = !state.filterWash;
    el.filterWashLabel.textContent = `Filter Wash: ${state.filterWash ? "On" : "Off"}`;
    renderCanvas();
  });

  // Carousel Add / Duplicate / Delete
  function addSlide(cloneCurrent) {
    const src = currentSlide();
    const newSlide = cloneCurrent
      ? { ...src }
      : {
          tag: src.tag,
          badge: src.badge,
          headline: `Slide ${state.slides.length + 1}: Take five quiet minutes.`,
          body: "Water, pigment, and a blank postcard. No pressure to create a masterpiece — just enjoy the process.",
          subfooter: src.subfooter,
          showPhoto: false,
          photoUrl: src.photoUrl,
          photoName: src.photoName,
          sampleIndex: src.sampleIndex,
        };
    state.slides.push(newSlide);
    state.activeSlideIndex = state.slides.length - 1;
    syncInputsFromSlide();
    renderCarouselBar();
    renderCanvas();
    showToast(`Added Slide ${state.slides.length}`);
  }

  el.btnAddSlide.addEventListener("click", () => addSlide(false));
  document.getElementById("btn-duplicate-slide").addEventListener("click", () => addSlide(true));

  el.btnDeleteSlide.addEventListener("click", () => {
    if (state.slides.length <= 1) return;
    state.slides.splice(state.activeSlideIndex, 1);
    state.activeSlideIndex = Math.max(0, state.activeSlideIndex - 1);
    syncInputsFromSlide();
    renderCarouselBar();
    renderCanvas();
    showToast("Removed slide");
  });

  // Quick Prompts
  document.querySelectorAll(".quick-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slide = currentSlide();
      slide.headline = btn.dataset.headline;
      slide.body = btn.dataset.body;
      syncInputsFromSlide();
      renderCanvas();
    });
  });

  // AI suggestions from headline + body seed
  function renderAiSuggestions(items) {
    if (!el.aiSuggestions) return;
    el.aiSuggestions.innerHTML = "";
    if (!items || !items.length) {
      el.aiSuggestions.classList.add("hidden");
      return;
    }
    el.aiSuggestions.classList.remove("hidden");
    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "ai-suggestion text-left w-full p-3 rounded-xl bg-violet-50/70 border border-violet-100 hover:border-pink-300 hover:bg-pink-50/60 transition-all";
      btn.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-violet-700">Option ${idx + 1}</span>
          <span class="text-[10px] font-bold text-pink-600">Tap to apply</span>
        </div>
        <p class="text-xs font-bold text-gray-900 leading-snug mb-1"></p>
        <p class="text-[11px] text-gray-600 leading-relaxed"></p>
      `;
      btn.querySelectorAll("p")[0].textContent = item.headline || "";
      btn.querySelectorAll("p")[1].textContent = item.body || "";
      btn.addEventListener("click", () => {
        const slide = currentSlide();
        slide.headline = item.headline || slide.headline;
        slide.body = item.body || slide.body;
        syncInputsFromSlide();
        renderCanvas();
        showToast("Applied AI suggestion");
      });
      el.aiSuggestions.appendChild(btn);
    });
  }

  function selectedAiProvider() {
    return state.aiProvider === "codex" ? "codex" : "gemini";
  }

  function providerLabel(provider) {
    return provider === "codex" ? "ChatGPT (Codex)" : "Gemini";
  }

  function rememberConversationId(data) {
    if (selectedAiProvider() !== "codex") {
      state.aiConversationId = null;
      return;
    }
    if (data && typeof data.conversation_id === "string" && data.conversation_id.trim()) {
      state.aiConversationId = data.conversation_id.trim();
    }
    syncProviderUi();
  }

  function clearAiConversation() {
    state.aiConversationId = null;
    syncProviderUi();
  }

  function syncProviderUi() {
    const provider = selectedAiProvider();
    document.querySelectorAll(".ai-provider-pill").forEach((btn) => {
      const id = btn.getAttribute("data-provider") || "gemini";
      const available = state.providerAvailability[id] !== false;
      const active = id === provider;
      btn.disabled = !available;
      btn.setAttribute("aria-disabled", available ? "false" : "true");
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("is-active", active);
      btn.classList.toggle("is-unavailable", !available);
      const reason = state.providerReasons[id] || "";
      if (!available && reason) {
        btn.title = reason;
      } else if (id === "codex") {
        btn.title = "Local Codex App Server";
      } else {
        btn.title = "Gemini (Default)";
      }
    });
    const newBtn = document.getElementById("btn-ai-new-conversation");
    if (newBtn) {
      newBtn.classList.toggle("hidden", provider !== "codex" || !state.aiConversationId);
    }
  }

  function setAiProvider(provider) {
    let next = provider === "codex" ? "codex" : "gemini";
    if (next === "codex" && state.providerAvailability.codex === false) {
      showToast(state.providerReasons.codex || "ChatGPT (Codex) is unavailable here");
      next = "gemini";
    }
    if (next !== state.aiProvider) {
      state.aiProvider = next;
      // Provider-specific conversations are not interchangeable.
      clearAiConversation();
    } else {
      syncProviderUi();
    }
  }

  async function loadProviderAvailability() {
    try {
      const res = await fetch("/api/providers");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error("providers request failed");
      const list = Array.isArray(data.providers) ? data.providers : [];
      list.forEach((item) => {
        if (!item || !item.id) return;
        const id = item.id === "codex" ? "codex" : "gemini";
        state.providerAvailability[id] = item.available !== false;
        state.providerReasons[id] = typeof item.reason === "string" ? item.reason : "";
      });
      if (data.runtime && data.runtime.codex_available === false) {
        state.providerAvailability.codex = false;
        if (!state.providerReasons.codex) {
          state.providerReasons.codex =
            "ChatGPT (Codex) is unavailable on Vercel. Use Gemini, or run locally.";
        }
      }
    } catch (_err) {
      // Keep optimistic local defaults if the endpoint is unreachable.
    }
    if (state.aiProvider === "codex" && state.providerAvailability.codex === false) {
      state.aiProvider = "gemini";
      state.aiConversationId = null;
    }
    syncProviderUi();
  }

  function apiErrorMessage(data, fallback) {
    const detail = data && data.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
    if (Array.isArray(detail) && detail.length) {
      return detail.map((d) => (d && d.msg) || String(d)).join("; ");
    }
    return fallback;
  }

  async function requestAiSuggestions() {
    const headline = (el.inputHeadline.value || "").trim();
    const body = (el.inputBody.value || "").trim();
    if (!headline && !body) {
      showToast("Add a headline or a short body first");
      return;
    }

    const provider = selectedAiProvider();
    el.btnAiSuggest.disabled = true;
    el.btnAiSuggestLabel.textContent = `Asking ${providerLabel(provider)}…`;
    try {
      const payload = { headline, body, count: 4, provider };
      if (provider === "codex" && state.aiConversationId) {
        payload.conversation_id = state.aiConversationId;
      }
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(apiErrorMessage(data, "Suggestion request failed"));
      }
      rememberConversationId(data);
      renderAiSuggestions(data.suggestions || []);
      showToast(`Got ${(data.suggestions || []).length} AI options`);
    } catch (err) {
      showToast(err.message || "AI suggestion failed");
    } finally {
      el.btnAiSuggest.disabled = false;
      el.btnAiSuggestLabel.textContent = "Suggest with AI";
    }
  }

  if (el.btnAiSuggest) {
    el.btnAiSuggest.addEventListener("click", requestAiSuggestions);
  }

  // Zoom (top navbar)
  el.btnZoomOut?.addEventListener("click", () => {
    state.zoom = Math.max(75, state.zoom - 10);
    renderCanvas();
  });
  el.btnZoomIn?.addEventListener("click", () => {
    state.zoom = Math.min(115, state.zoom + 10);
    renderCanvas();
  });
  // Copy Caption
  function copyCaption() {
    const slide = currentSlide();
    const caption = `${slide.headline}\n\n${slide.body}\n\n✨ ${slide.subfooter}\n\n#inkinblue #5minuteartbreak #watercolor #mindfulcreativity #watercolortherapy`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(caption).then(() => showToast("Caption copied to clipboard!"));
    } else {
      showToast("Caption ready: " + slide.headline);
    }
  }
  document.getElementById("btn-copy-caption").addEventListener("click", copyCaption);
  document.getElementById("menu-copy-caption").addEventListener("click", () => {
    el.exportDropdown.classList.add("hidden");
    copyCaption();
  });

  // ---------------------------------------------------------------------------
  // 8. HIGH-RES CANVAS 2D PNG EXPORT (WITH EXACT FLATLAY & SIGNATURE MASK)
  // ---------------------------------------------------------------------------
  function loadImageAsync(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth) {
    // Honor explicit Enter / newlines, then soft-wrap each paragraph.
    const paragraphs = String(text || "").replace(/\r\n/g, "\n").split("\n");
    const lines = [];
    for (const paragraph of paragraphs) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) {
        // Keep blank lines created by Enter.
        lines.push("");
        continue;
      }
      let current = "";
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
    }
    // Drop a single trailing blank line from a final Enter.
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    return lines;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function tintImage(img, hexColor) {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const cctx = c.getContext("2d");
    cctx.drawImage(img, 0, 0);
    cctx.globalCompositeOperation = "source-in";
    cctx.fillStyle = hexColor;
    cctx.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function drawHaloText(ctx, text, x, y, { fill }) {
    // Clean fill only — no white/black outline glow on export.
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  async function renderSlideToPng(slideIndex) {
    await document.fonts.ready;
    const pal = currentPalette();
    const lightInk = Boolean(pal.forDarkBg);
    const slide = state.slides[slideIndex];
    const W = 2160;
    const H = state.ratio === "4:5" ? 2700 : 2160;
    const isFlatlay = state.bgMode === "flatlay";
    const titleColor = isFlatlay ? flatlayReadableText(pal, "title") : pal.text;
    const bodyColor = isFlatlay ? flatlayReadableText(pal, "body") : pal.subtext;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Background (Desk Flatlay or Solid Paper Tint)
    if (isFlatlay) {
      try {
        const bgImg = await loadImageAsync(state.baseBgUrl);
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } catch (_) {
        ctx.fillStyle = state.baseTint;
        ctx.fillRect(0, 0, W, H);
      }
      if (state.bgFrost) {
        // Gentle blur + light veil — keep photo detail, don’t wash type contrast away.
        try {
          const blurred = document.createElement("canvas");
          blurred.width = W;
          blurred.height = H;
          const bctx = blurred.getContext("2d");
          bctx.filter = "blur(7px) saturate(1.05)";
          bctx.drawImage(canvas, 0, 0);
          bctx.filter = "none";
          ctx.clearRect(0, 0, W, H);
          ctx.drawImage(blurred, 0, 0);
        } catch (_) {
          // If filter blur fails, keep the sharp photo and rely on the veil below.
        }
        const frost = ctx.createRadialGradient(
          W * 0.5,
          H * 0.48,
          Math.min(W, H) * 0.1,
          W * 0.5,
          H * 0.48,
          Math.min(W, H) * 0.75
        );
        frost.addColorStop(0, "rgba(255, 252, 248, 0.18)");
        frost.addColorStop(0.55, "rgba(255, 250, 245, 0.1)");
        frost.addColorStop(1, "rgba(255, 248, 242, 0.04)");
        ctx.fillStyle = frost;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      ctx.fillStyle = state.baseTint;
      ctx.fillRect(0, 0, W, H);

      const washAlpha = state.texture === "clean" ? 0.16 : state.texture === "wash" ? 0.45 : 0.34;
      ctx.save();
      ctx.globalAlpha = washAlpha;
      const g1 = ctx.createRadialGradient(W * 0.85, H * 0.12, 40, W * 0.85, H * 0.12, W * 0.45);
      g1.addColorStop(0, pal.secondary);
      g1.addColorStop(0.55, pal.primary);
      g1.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, W, H);

      const g2 = ctx.createRadialGradient(W * 0.15, H * 0.88, 40, W * 0.15, H * 0.88, W * 0.45);
      g2.addColorStop(0, pal.tertiary);
      g2.addColorStop(0.6, pal.fourth);
      g2.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 2. Small Top-Right or Top-Left Brand Lockup ("Ink in Blue" + Heart Signature)
    if (state.showFlourish) {
      const brandLabel = state.brandName || "Ink in Blue";
      ctx.save();
      ctx.font = '700 58px "Playfair Display", serif';
      const nameW = ctx.measureText(brandLabel).width;
      ctx.restore();

      const sigW = 360;
      const sigH = 72;
      const padX = 44;
      const padY = 26;
      const gap = 12;
      const boxW = Math.max(nameW, sigW) + padX * 2;
      const boxH = 58 + gap + sigH + padY * 2;
      const margin = 64;
      const bx = state.logoPosition === "left" ? margin : W - boxW - margin;
      const by = margin;

      if (state.logoPill) {
        ctx.save();
        ctx.shadowColor = lightInk ? "rgba(0,0,0,0.35)" : "rgba(30, 58, 95, 0.12)";
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = lightInk ? "rgba(15, 23, 42, 0.58)" : "rgba(255, 255, 255, 0.82)";
        drawRoundedRect(ctx, bx, by, boxW, boxH, 40);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      if (lightInk && !state.logoPill) {
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = pal.primary;
      ctx.font = '700 58px "Playfair Display", serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(brandLabel, bx + boxW / 2, by + padY);
      ctx.restore();

      try {
        const sigImg = await loadImageAsync(SIGNATURE_URL);
        const tintedSig = tintImage(sigImg, pal.primary);
        const sw = sigW;
        const sh = (sigImg.height / sigImg.width) * sw;
        ctx.drawImage(tintedSig, bx + (boxW - sw) / 2, by + padY + 58 + gap, sw, sh);
      } catch (_) {}
    }

    // 3. Measure center text block to vertically center inside the open sunlit paper
    const safeMaxW = isFlatlay ? 1260 : 1480;
    const bodyMaxW = isFlatlay ? 1560 : 1680;
    const headlineFontId = normalizeFontId(state.fontHeadline, "playfair");
    const bodyFontId = normalizeFontId(state.fontBody, "dm-sans");
    const tagFontId = normalizeFontId(state.fontTag, "dm-sans");
    const headPx = exportFontPx(
      headlineFontId === "caveat" ? 132 : headlineFontId === "dm-sans" ? 102 : 112,
      state.fontHeadlineSize
    );
    const headFont =
      headlineFontId === "caveat"
        ? `700 ${headPx}px "Caveat", cursive`
        : headlineFontId === "dm-sans"
        ? `700 ${headPx}px "DM Sans", sans-serif`
        : `700 ${headPx}px "Playfair Display", serif`;
    ctx.font = headFont;
    const headLines = wrapLines(ctx, slide.headline, safeMaxW).slice(0, 4);
    const headLineH = Math.round(headPx * (headlineFontId === "caveat" ? 1.03 : 1.12));

    const bodyPx = exportFontPx(bodyFontId === "caveat" ? 52 : 48, state.fontBodySize);
    const bodyCanvasFont =
      bodyFontId === "caveat"
        ? `600 ${bodyPx}px "Caveat", cursive`
        : bodyFontId === "playfair"
        ? `500 ${bodyPx}px "Playfair Display", serif`
        : `500 ${bodyPx}px "DM Sans", sans-serif`;
    ctx.font = bodyCanvasFont;
    const bodyLines = wrapLines(ctx, slide.body, bodyMaxW).slice(0, 12);
    const bodyLineH = Math.round(bodyPx * (bodyFontId === "caveat" ? 1.38 : 1.42));

    const hasTag = Boolean((slide.tag || "").trim());
    const tagPx = exportFontPx(tagFontId === "caveat" ? 34 : 30, state.fontTagSize);
    const tagH = hasTag ? Math.max(56, Math.round(tagPx * 2.1)) : 0;
    // Extra gap when paint swatch is on so tag / dots don't collide with the wash
    const gapTag = hasTag ? (state.showSwatch ? 86 : 54) : 0;
    const headH = headLines.length * headLineH;
    const gapAfterHead = state.showSwatch ? 78 : 40;
    const dropH = 84;
    const bodyH = bodyLines.length * bodyLineH;
    const photoH = slide.showPhoto ? 410 : 0;
    const totalContentH = tagH + gapTag + headH + gapAfterHead + dropH + bodyH + photoH;

    const safeTop = H * 0.23;
    const safeBottom = H * 0.87;
    let yCursor = Math.max(safeTop, (safeTop + safeBottom - totalContentH) / 2);

    // 4. Optional Top Pill
    if (hasTag) {
      const tagLabel =
        tagFontId === "caveat" ? String(slide.tag || "") : String(slide.tag || "").toUpperCase();
      const tagCanvasFont =
        tagFontId === "caveat"
          ? `700 ${tagPx}px "Caveat", cursive`
          : tagFontId === "playfair"
          ? `700 ${tagPx}px "Playfair Display", serif`
          : `800 ${tagPx}px "DM Sans", sans-serif`;
      ctx.font = tagCanvasFont;
      const tw = Math.min(safeMaxW, ctx.measureText(tagLabel).width + 100);
      ctx.save();
      ctx.fillStyle = pal.pillBg;
      ctx.strokeStyle = `${pal.primary}44`;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, (W - tw) / 2, yCursor, tw, tagH, 34);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.pillText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tagLabel, W / 2, yCursor + tagH / 2 + 2);
      ctx.restore();
      yCursor += tagH + gapTag;
    }

    // 5. Headline + Optional Swatch (extra padding so headline isn't flush to the paint wash edge)
    let maxHeadW = 0;
    if (headLines.length > 0) {
      ctx.save();
      ctx.font = headFont;
      headLines.forEach((line) => {
        maxHeadW = Math.max(maxHeadW, ctx.measureText(line).width);
      });
      ctx.restore();
    }
    if (state.showSwatch && headLines.length > 0) {
      const swatchPadX = 64;
      const swatchPadY = 42;
      const swatchW = maxHeadW + swatchPadX * 2;
      const swatchH = headH + swatchPadY * 2;
      ctx.save();
      ctx.translate(W / 2, yCursor + headH / 2);
      ctx.rotate(-0.015);
      ctx.fillStyle = pal.highlight;
      drawRoundedRect(ctx, -swatchW / 2, -swatchH / 2, swatchW, swatchH, 36);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (lightInk && !isFlatlay) {
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
    }
    ctx.font = headFont;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    headLines.forEach((line, i) => {
      drawHaloText(ctx, line, W / 2, yCursor + i * headLineH, {
        fill: titleColor,
        lightInk,
        photoType: isFlatlay,
      });
    });
    ctx.restore();
    yCursor += headH + gapAfterHead;

    // 6. Subtle 3-dot Divider
    ctx.save();
    ctx.fillStyle = pal.primary;
    ctx.beginPath();
    ctx.arc(W / 2 - 72, yCursor + 10, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.secondary;
    drawRoundedRect(ctx, W / 2 - 36, yCursor + 2, 72, 16, 8);
    ctx.fill();

    ctx.fillStyle = pal.tertiary;
    ctx.beginPath();
    ctx.arc(W / 2 + 72, yCursor + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    yCursor += 50;

    // 7. Body Text — skip entirely when Story / Body Copy is empty
    const bodyPadX = !isFlatlay && bodyLines.length ? 56 : 0;
    const bodyPadY = !isFlatlay && bodyLines.length ? 44 : 0;
    if (bodyLines.length) {
      if (!isFlatlay) {
        let maxLineW = 0;
        ctx.save();
        ctx.font = bodyCanvasFont;
        bodyLines.forEach((line) => {
          maxLineW = Math.max(maxLineW, ctx.measureText(line).width);
        });
        ctx.restore();
        const cardW = maxLineW + bodyPadX * 2;
        const cardH = bodyH + bodyPadY * 2;
        const cardX = (W - cardW) / 2;
        const cardY = yCursor - bodyPadY;
        ctx.save();
        ctx.fillStyle = lightInk ? "rgba(15, 23, 42, 0.48)" : "rgba(255,255,255,0.72)";
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      if (lightInk && !isFlatlay) {
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 10;
      }
      ctx.font = bodyCanvasFont;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      bodyLines.forEach((line, i) => {
        drawHaloText(ctx, line, W / 2, yCursor + i * bodyLineH, {
          fill: bodyColor,
          lightInk,
          photoType: isFlatlay,
        });
      });
      ctx.restore();
      yCursor += bodyH + (bodyPadY ? 46 + bodyPadY : 46);
    }

    // 8. Optional Inset Photo
    if (slide.showPhoto && yCursor + 220 < H - 150) {
      const pW = 720;
      const pH = Math.min(360, H - 170 - yCursor);
      const pX = (W - pW) / 2;
      const pY = yCursor;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.12)";
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 14;
      ctx.fillStyle = "#FFFFFF";
      drawRoundedRect(ctx, pX - 12, pY - 12, pW + 24, pH + 24, 40);
      ctx.fill();
      ctx.restore();

      try {
        const photo = await loadImageAsync(slide.photoUrl);
        ctx.save();
        drawRoundedRect(ctx, pX, pY, pW, pH, 30);
        ctx.clip();
        if (state.filterWash) {
          ctx.filter = "saturate(1.12) contrast(0.95) sepia(0.08) brightness(1.03)";
        }
        const scale = Math.max(pW / photo.width, pH / photo.height);
        const dw = photo.width * scale;
        const dh = photo.height * scale;
        ctx.drawImage(photo, pX + (pW - dw) / 2, pY + (pH - dh) / 2, dw, dh);
        ctx.restore();
      } catch (_) {}

      if (slide.badge) {
        ctx.font = '800 30px "DM Sans", sans-serif';
        const bText = slide.badge;
        const bW = ctx.measureText(bText).width + 80;
        const bH = 64;
        const bX = pX + pW - bW + 32;
        const bY = pY + pH - 36;
        ctx.save();
        ctx.fillStyle = pal.badgeBg;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 6;
        drawRoundedRect(ctx, bX, bY, bW, bH, 32);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.badgeText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(bText, bX + bW / 2, bY + bH / 2 + 2);
        ctx.restore();
      }
    }

    // 9. Bottom Footer pill — inset so it sits cleanly inside the rounded frame
    ctx.save();
    const footerStr = [
      state.footer || "@inkinblue",
      slide.subfooter || "",
      state.slides.length > 1 ? `${slideIndex + 1} / ${state.slides.length}` : "",
    ]
      .filter(Boolean)
      .join("   •   ");
    ctx.font = '600 34px "DM Sans", sans-serif';
    const footerTextW = ctx.measureText(footerStr).width;
    const pillPadX = 44;
    const pillPadY = 22;
    const pillW = Math.min(footerTextW + pillPadX * 2, W - 220);
    const pillH = 34 + pillPadY * 2;
    const pillX = (W - pillW) / 2;
    const pillY = H - pillH - 88;

    ctx.shadowColor = lightInk ? "rgba(0,0,0,0.35)" : "rgba(30, 58, 95, 0.10)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = lightInk ? "rgba(15, 23, 42, 0.58)" : "rgba(255, 255, 255, 0.78)";
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.fillStyle = pal.primary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(footerStr, W / 2, pillY + pillH / 2 + 1);
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/png");
    const slug = (slide.tag || "post").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const filename = `ink-in-blue-${slug}-slide-${slideIndex + 1}.png`;
    await downloadDataUrl(dataUrl, filename);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function downloadDataUrl(dataUrl, filename) {
    // Prefer Blob downloads — more reliable when exporting several files in a row.
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = objectUrl;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Keep the object URL alive briefly so the browser can finish the download.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
  }

  async function exportCurrentSlide() {
    showToast("Rendering high-res PNG...");
    await renderSlideToPng(state.activeSlideIndex);
    showToast("Downloaded high-res PNG!");
  }

  async function exportAllSlides() {
    const total = state.slides.length;
    if (!total) {
      showToast("No slides to export");
      return;
    }
    showToast(`Exporting ${total} slide${total === 1 ? "" : "s"}…`);
    for (let i = 0; i < total; i++) {
      await renderSlideToPng(i);
      // Small gap so the browser does not collapse multi-file downloads into one.
      if (i < total - 1) await sleep(450);
    }
    showToast(`Downloaded ${total} slide${total === 1 ? "" : "s"}`);
  }

  document.getElementById("btn-download-png").addEventListener("click", exportCurrentSlide);
  document.getElementById("header-export-btn").addEventListener("click", exportCurrentSlide);
  document.getElementById("menu-export-current").addEventListener("click", () => {
    el.exportDropdown.classList.add("hidden");
    exportCurrentSlide();
  });
  document.getElementById("menu-export-all").addEventListener("click", () => {
    el.exportDropdown.classList.add("hidden");
    exportAllSlides();
  });

  document.getElementById("header-export-menu-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    el.exportDropdown.classList.toggle("hidden");
  });
  document.addEventListener("click", () => el.exportDropdown.classList.add("hidden"));

  // ---------------------------------------------------------------------------
  // 9. LOCAL DRAFT & HISTORY MANAGEMENT
  // ---------------------------------------------------------------------------
  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function updateHistoryCount() {
    const list = getHistory();
    el.historyCountLabel.textContent = `History (${list.length} saved)`;
  }

  function saveSnapshot(labelPrefix = "Snapshot") {
    const list = getHistory();
    const slide = currentSlide();
    list.unshift({
      id: Date.now(),
      title: `${labelPrefix}: ${slide.headline.slice(0, 38)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      snapshot: JSON.parse(JSON.stringify(state)),
    });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 12)));
    updateHistoryCount();
    showToast("Draft saved to History!");
  }

  function renderHistoryModal() {
    const list = getHistory();
    el.historyList.innerHTML = "";
    if (list.length === 0) {
      el.historyList.innerHTML = `<p class="text-xs text-gray-500 py-4 text-center">No saved versions yet. Click "Save Current Version" or the bookmark icon to keep a draft.</p>`;
      return;
    }
    list.forEach((item) => {
      const row = document.createElement("div");
      row.className = "p-3 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-between gap-2";
      row.innerHTML = `
        <div class="min-w-0">
          <p class="text-xs font-bold text-gray-900 truncate">${item.title}</p>
          <p class="text-[11px] text-gray-500">${item.timestamp} • ${item.snapshot.slides.length} slide(s)</p>
        </div>
        <button class="px-3 py-1 rounded-full bg-white border border-pink-200 text-pink-700 text-xs font-bold hover:bg-pink-50 shrink-0" type="button">Restore</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        Object.assign(state, migrateFontState(item.snapshot));
        if (el.fontTagSelect) el.fontTagSelect.value = normalizeFontId(state.fontTag, "dm-sans");
        if (el.fontHeadlineSelect) {
          el.fontHeadlineSelect.value = normalizeFontId(state.fontHeadline, "playfair");
        }
        if (el.fontBodySelect) el.fontBodySelect.value = normalizeFontId(state.fontBody, "dm-sans");
        syncFontSizeLabels();
        renderPaletteCards();
        renderCarouselBar();
        syncInputsFromSlide();
        renderCanvas();
        el.historyModal.classList.add("hidden");
        showToast("Restored saved version!");
      });
      el.historyList.appendChild(row);
    });
  }

  document.getElementById("btn-bookmark-draft").addEventListener("click", () => saveSnapshot("Draft"));
  document.getElementById("save-snapshot-now").addEventListener("click", () => {
    saveSnapshot("Version");
    renderHistoryModal();
  });
  document.getElementById("btn-history")?.addEventListener("click", () => {
    renderHistoryModal();
    el.historyModal.classList.remove("hidden");
  });
  document.getElementById("close-history-modal").addEventListener("click", () => {
    el.historyModal.classList.add("hidden");
  });

  // ---------------------------------------------------------------------------
  // IDEA & CAROUSEL WORKSPACE (Step 1 UI shell)
  // ---------------------------------------------------------------------------
  const stepStatus = document.getElementById("step-status-pill");
  const stepNav = document.getElementById("studio-step-nav");
  const workspaceIdea = document.getElementById("workspace-idea");
  const workspaceDesign = document.getElementById("workspace-design");
  const workspaceCaption = document.getElementById("workspace-caption");
  const ideaOutlineList = document.getElementById("idea-outline-list");
  const ideaSlideCount = document.getElementById("idea-slide-count");
  const ideaStatSlides = document.getElementById("idea-stat-slides");
  const ideaChatInput = document.getElementById("idea-chat-input");
  const ideaChatStream = document.getElementById("idea-chat-stream");
  const captionEditor = document.getElementById("caption-editor");
  const captionCharCount = document.getElementById("caption-char-count");
  const captionHashtagCount = document.getElementById("caption-hashtag-count");
  const captionContextPill = document.getElementById("caption-context-pill");
  const hashtagBucketsEl = document.getElementById("hashtag-buckets");
  const brandMemoryCount = document.getElementById("brand-memory-count");

  function setStepActive(step) {
    state.studioStep = step;
    if (stepNav) stepNav.dataset.activeStep = step;
    document.querySelectorAll(".step-pill").forEach((pill) => {
      const on = pill.dataset.step === step;
      pill.className = on
        ? "step-pill px-3.5 py-1.5 rounded-full bg-candy-pink text-white font-bold shadow-sm flex items-center gap-1.5 text-xs"
        : "step-pill px-3 py-1.5 rounded-full text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5 text-xs font-medium";
    });
    if (stepStatus) {
      if (step === "design") {
        stepStatus.textContent = "● Step 2 of 3: Layout & Polish";
      } else if (step === "idea") {
        stepStatus.textContent = "● Step 1 of 3: Idea & Carousel";
      } else {
        stepStatus.textContent = "● Step 3 of 3: Caption & Tags";
      }
    }
    if (workspaceIdea) workspaceIdea.classList.toggle("hidden", step !== "idea");
    if (workspaceDesign) workspaceDesign.classList.toggle("hidden", step !== "design");
    if (workspaceCaption) workspaceCaption.classList.toggle("hidden", step !== "caption");
    if (step === "caption") refreshCaptionContext();
  }

  function updateIdeaChrome() {
    const n = state.ideaOutlines.length;
    if (ideaSlideCount) {
      ideaSlideCount.innerHTML = `<span class="material-symbols-outlined text-sm">view_carousel</span><span>${n} of 6 Slides</span>`;
    }
    if (ideaStatSlides) ideaStatSlides.textContent = `${n} Slide${n === 1 ? "" : "s"}`;
  }

  function renderIdeaOutlines() {
    if (!ideaOutlineList) return;
    ideaOutlineList.innerHTML = "";
    if (!state.ideaOutlines.length) {
      ideaOutlineList.innerHTML = `
        <div class="bg-white rounded-2xl p-6 border border-dashed border-[#ebdccf] text-center">
          <p class="text-sm font-bold text-slate-800 mb-1">No slides yet</p>
          <p class="text-xs text-slate-500">Describe an idea and tap Generate Slides — or load the sample outline.</p>
        </div>`;
      updateIdeaChrome();
      return;
    }

    state.ideaOutlines.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "bg-white rounded-2xl p-4 border border-[#ede5d8] shadow-sm";
      const role = item.role || IDEA_ROLE_LABELS[Math.min(idx, IDEA_ROLE_LABELS.length - 1)];
      const isHook = idx === 0;
      card.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="mt-1 text-slate-300 p-1" title="Slide ${idx + 1}">
            <span class="material-symbols-outlined text-lg">drag_indicator</span>
          </div>
          <div class="flex-1 flex flex-col gap-2 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="w-6 h-6 rounded-full ${isHook ? "bg-candy-pink text-white" : "bg-[#f5f1e8] text-slate-700"} text-xs font-bold flex items-center justify-center">${idx + 1}</span>
                <span class="px-2 py-0.5 rounded-full ${isHook ? "bg-pink-50 text-pink-800 border border-pink-100" : "bg-[#f5f1e8] text-slate-700 border border-[#ebe3d4]"} text-[10px] font-extrabold uppercase tracking-wide">${role}</span>
              </div>
              <button type="button" class="idea-remove-slide p-1 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600" data-idx="${idx}" title="Remove slide">
                <span class="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-[11px] font-bold text-slate-700 uppercase tracking-wider">${isHook ? "Hook Title" : "Header"}</label>
              <input class="idea-headline w-full bg-[#faf7f2] rounded-xl px-3 py-2 text-xs font-bold text-slate-800 border border-[#ebe3d4] focus:outline-none focus:border-pink-400" data-idx="${idx}" type="text" />
            </div>
            <div class="flex flex-col gap-1">
              <label class="text-[10px] font-medium text-slate-500">${isHook ? "Supporting Subtext" : "Body Story"}</label>
              <textarea class="idea-body w-full bg-[#faf7f2] rounded-xl px-3 py-2 text-xs text-slate-600 border border-[#ebe3d4] focus:outline-none focus:border-pink-400 resize-none" data-idx="${idx}" rows="2"></textarea>
            </div>
          </div>
        </div>`;
      card.querySelector(".idea-headline").value = item.headline || "";
      card.querySelector(".idea-body").value = item.body || "";
      ideaOutlineList.appendChild(card);
    });

    ideaOutlineList.querySelectorAll(".idea-headline").forEach((input) => {
      input.addEventListener("input", (e) => {
        const i = Number(e.target.dataset.idx);
        if (state.ideaOutlines[i]) state.ideaOutlines[i].headline = e.target.value;
      });
    });
    ideaOutlineList.querySelectorAll(".idea-body").forEach((input) => {
      input.addEventListener("input", (e) => {
        const i = Number(e.target.dataset.idx);
        if (state.ideaOutlines[i]) state.ideaOutlines[i].body = e.target.value;
      });
    });
    ideaOutlineList.querySelectorAll(".idea-remove-slide").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.idx);
        state.ideaOutlines.splice(i, 1);
        renderIdeaOutlines();
      });
    });
    updateIdeaChrome();
  }

  function appendIdeaChat(role, text) {
    if (!ideaChatStream) return;
    const row = document.createElement("div");
    if (role === "user") {
      row.className = "flex items-start justify-end gap-2.5";
      row.innerHTML = `
        <div class="bg-candy-pink text-white rounded-2xl rounded-tr-sm p-3.5 text-xs leading-relaxed max-w-[88%] shadow-md shadow-pink-500/20">
          <p class="font-medium"></p>
        </div>
        <div class="w-7 h-7 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center text-xs font-bold shrink-0">You</div>`;
      row.querySelector("p").textContent = text;
    } else {
      row.className = "flex items-start gap-2.5";
      row.innerHTML = `
        <div class="w-7 h-7 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center text-xs font-bold shrink-0">AI</div>
        <div class="bg-[#faf7f2] rounded-2xl rounded-tl-sm p-3.5 text-xs text-slate-700 leading-relaxed max-w-[88%] border border-[#f0e8db]">
          <p></p>
        </div>`;
      row.querySelector("p").textContent = text;
    }
    ideaChatStream.appendChild(row);
    ideaChatStream.scrollTop = ideaChatStream.scrollHeight;
  }

  function applyIdeaSlidesFromApi(items, promptText) {
    state.ideaOutlines = (items || []).slice(0, 6).map((item, idx) => ({
      role: item.role || IDEA_ROLE_LABELS[Math.min(idx, IDEA_ROLE_LABELS.length - 1)],
      headline: item.headline || "",
      body: item.body || "",
    }));
    if (promptText) state.lastIdeaPrompt = promptText;
    renderIdeaOutlines();
    if (promptText) {
      appendIdeaChat("user", promptText);
      appendIdeaChat(
        "ai",
        `Here’s a ${state.ideaOutlines.length}-slide carousel outline in Ink in Blue tone. Edit any card, then Continue to Design Canvas.`
      );
    }
  }

  function downloadCarouselJson(record) {
    const payload = {
      id: record.id || "",
      created_at: record.created_at || new Date().toISOString(),
      title: record.title || (state.ideaOutlines[0]?.headline || "carousel"),
      idea: record.idea || state.lastIdeaPrompt || "",
      provider: record.provider || selectedAiProvider(),
      source: record.source || "manual",
      slide_count: record.slide_count || state.ideaOutlines.length,
      slides: record.slides || state.ideaOutlines,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = String(payload.created_at || "")
      .replace(/[:.]/g, "")
      .replace(/Z$/, "");
    link.href = url;
    link.download = `ink-in-blue-slides-${stamp || Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function saveIdeaSlidesToServer({ source = "manual", quiet = false } = {}) {
    if (!state.ideaOutlines.length) {
      if (!quiet) showToast("Generate or add slides first");
      return null;
    }
    const provider = selectedAiProvider();
    const payload = {
      idea: state.lastIdeaPrompt || (ideaChatInput?.value || "").trim() || "",
      provider,
      source,
      title: (state.ideaOutlines[0]?.headline || "").trim(),
      slides: state.ideaOutlines.map((item) => ({
        role: item.role || "",
        headline: item.headline || "",
        body: item.body || "",
      })),
    };
    const res = await fetch("/api/saved-carousels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      // Fallback: keep a durable copy on the user's machine.
      downloadCarouselJson(payload);
      throw new Error(apiErrorMessage(data, "Could not save slides"));
    }
    if (data.ephemeral) {
      downloadCarouselJson(data);
      if (!quiet) {
        showToast(`Saved ${data.slide_count || payload.slides.length} slides · JSON downloaded`);
      }
    } else if (!quiet) {
      showToast(`Saved ${data.slide_count || payload.slides.length} slides to disk`);
    }
    return data;
  }

  async function requestIdeaSlides() {
    const slideCountSelect = document.getElementById("idea-slide-count-select");
    const slideCount = Math.max(
      3,
      Math.min(6, Number(slideCountSelect?.value || state.ideaSlideCount || 5) || 5)
    );
    state.ideaSlideCount = slideCount;
    const prompt =
      (ideaChatInput?.value || "").trim() ||
      `Make a gentle ${slideCount}-slide carousel about blank-paper fear and 5-minute watercolor breaks.`;
    const provider = selectedAiProvider();
    const btn = document.getElementById("btn-idea-generate");
    const label = document.getElementById("btn-idea-generate-label");
    if (btn) btn.disabled = true;
    if (label) label.textContent = `Asking ${providerLabel(provider)}…`;
    try {
      const payload = { idea: prompt, slide_count: slideCount, provider };
      if (provider === "codex" && state.aiConversationId) {
        payload.conversation_id = state.aiConversationId;
      }
      const res = await fetch("/api/idea-slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(apiErrorMessage(data, "Idea slides request failed"));
      }
      rememberConversationId(data);
      applyIdeaSlidesFromApi(data.slides || [], prompt);
      if (ideaChatInput) ideaChatInput.value = "";
      const count = (data.slides || []).length;
      try {
        const saved = await saveIdeaSlidesToServer({ source: "generate", quiet: true });
        if (saved && saved.ephemeral) {
          showToast(`Generated ${count} slides · JSON downloaded`);
        } else if (saved && saved.id) {
          showToast(`Generated ${count} slides · saved to disk`);
        } else {
          showToast(`Generated ${count} AI slides`);
        }
      } catch (saveErr) {
        showToast(
          `Generated ${count} slides · downloaded JSON backup (${saveErr.message || "save failed"})`
        );
      }
    } catch (err) {
      showToast(err.message || "Idea AI failed");
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = "Generate Slides";
    }
  }

  function pushIdeaOutlinesToDesign() {
    if (!state.ideaOutlines.length) {
      showToast("Generate or add slides first");
      return false;
    }
    const base = currentSlide();
    state.slides = state.ideaOutlines.slice(0, 6).map((item, idx) => ({
      tag: idx === 0 ? "5-Minute Art Break" : base.tag || "5-Minute Art Break",
      badge: base.badge || "5-Min Daily Break",
      headline: (item.headline || "").trim() || `Slide ${idx + 1}`,
      body: (item.body || "").trim() || "",
      subfooter: base.subfooter || "Made for slow moments",
      showPhoto: false,
      photoUrl: base.photoUrl || SAMPLE_PHOTOS[0].dataUrl,
      photoName: base.photoName || SAMPLE_PHOTOS[0].name,
      sampleIndex: base.sampleIndex ?? 0,
    }));
    state.activeSlideIndex = 0;
    syncInputsFromSlide();
    renderCarouselBar();
    renderCanvas();
    return true;
  }

  function activeHashtags() {
    return HASHTAG_BUCKETS.flatMap((b) => b.tags.filter((t) => t.on).map((t) => t.tag));
  }

  function updateCaptionCounts() {
    const text = captionEditor ? captionEditor.value : "";
    state.captionText = text;
    if (captionCharCount) captionCharCount.textContent = `${text.length} / 2,200 chars`;
    const n = activeHashtags().length;
    if (captionHashtagCount) captionHashtagCount.textContent = `${n} / 30 hashtags`;
  }

  function refreshCaptionContext() {
    if (captionContextPill) {
      captionContextPill.innerHTML = `<span class="material-symbols-outlined text-sm">sync</span> Context synced: ${state.slides.length} slide${state.slides.length === 1 ? "" : "s"} detected`;
    }
    updateCaptionCounts();
    updateBrandMemoryCount();
  }

  function applyGeneratedHashtags(tags) {
    const wanted = new Set(
      (tags || []).map((t) => {
        let s = String(t || "").trim();
        if (!s) return "";
        if (!s.startsWith("#")) s = `#${s}`;
        return s.toLowerCase();
      }).filter(Boolean)
    );
    if (!wanted.size) return;

    HASHTAG_BUCKETS.forEach((bucket) => {
      bucket.tags.forEach((item) => {
        item.on = wanted.has(item.tag.toLowerCase());
      });
    });

    // Put leftover AI tags into the watercolor bucket so they stay selectable/copyable
    const known = new Set(
      HASHTAG_BUCKETS.flatMap((b) => b.tags.map((t) => t.tag.toLowerCase()))
    );
    const niche = HASHTAG_BUCKETS.find((b) => b.id === "watercolor");
    if (niche) {
      Array.from(wanted).forEach((tag) => {
        if (known.has(tag)) return;
        niche.tags.push({ tag: tag.startsWith("#") ? tag : `#${tag}`, on: true });
        known.add(tag);
      });
      // keep brand core always on
      const brand = HASHTAG_BUCKETS.find((b) => b.id === "brand");
      brand?.tags.forEach((t) => {
        t.on = true;
      });
    }
    renderHashtagBuckets();
  }

  async function requestCaptionAi() {
    const slides = state.slides.map((s) => ({
      headline: s.headline || "",
      body: s.body || "",
    }));
    if (!slides.some((s) => s.headline || s.body)) {
      showToast("Add slide text in Design first");
      return;
    }

    const provider = selectedAiProvider();
    const btn = document.getElementById("btn-caption-generate");
    const label = document.getElementById("btn-caption-generate-label");
    if (btn) btn.disabled = true;
    if (label) label.textContent = `Asking ${providerLabel(provider)}…`;
    try {
      const memories = loadBrandMemory().slice(0, 4).map((m) => ({
        caption: m.caption || "",
        hashtags: m.hashtags || [],
      }));
      const payload = {
        slides,
        tone: state.captionTone || "gentle",
        brand_examples: memories,
        provider,
      };
      if (provider === "codex" && state.aiConversationId) {
        payload.conversation_id = state.aiConversationId;
      }
      const res = await fetch("/api/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(apiErrorMessage(data, "Caption request failed"));
      }
      rememberConversationId(data);
      if (captionEditor) captionEditor.value = data.caption || "";
      state.captionText = data.caption || "";
      applyGeneratedHashtags(data.hashtags || []);
      updateCaptionCounts();
      showToast("AI caption & hashtags ready");
    } catch (err) {
      showToast(err.message || "Caption AI failed");
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = "Generate Caption";
    }
  }

  function renderHashtagBuckets() {
    if (!hashtagBucketsEl) return;
    hashtagBucketsEl.innerHTML = "";
    HASHTAG_BUCKETS.forEach((bucket) => {
      const wrap = document.createElement("div");
      wrap.className = "bg-[#faf7f2] rounded-2xl p-4 flex flex-col gap-2.5 border border-[#f0e8db]";
      wrap.innerHTML = `<span class="text-xs font-bold text-slate-800">${bucket.title} <span class="text-slate-500 font-medium">${bucket.note}</span></span>`;
      const row = document.createElement("div");
      row.className = "flex flex-wrap items-center gap-2";
      bucket.tags.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = item.on
          ? `hashtag-pill px-3.5 py-1.5 rounded-full ${bucket.activeClass} text-xs font-bold transition`
          : "hashtag-pill px-3.5 py-1.5 rounded-full bg-white text-slate-500 text-xs font-bold border border-[#ebe3d4] transition";
        btn.textContent = item.on ? `${item.tag} ✓` : `${item.tag} +`;
        btn.addEventListener("click", () => {
          item.on = !item.on;
          renderHashtagBuckets();
          updateCaptionCounts();
        });
        row.appendChild(btn);
      });
      wrap.appendChild(row);
      hashtagBucketsEl.appendChild(wrap);
    });
    updateCaptionCounts();
  }

  function loadBrandMemory() {
    try {
      return JSON.parse(localStorage.getItem(BRAND_MEMORY_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function updateBrandMemoryCount() {
    if (brandMemoryCount) brandMemoryCount.textContent = String(loadBrandMemory().length);
  }

  function saveBrandMemoryEntry() {
    const caption = (captionEditor?.value || "").trim();
    const tags = activeHashtags();
    if (!caption) {
      showToast("Write a caption first");
      return;
    }
    const list = loadBrandMemory();
    list.unshift({
      caption,
      hashtags: tags,
      tone: state.captionTone,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem(BRAND_MEMORY_KEY, JSON.stringify(list.slice(0, 40)));
    updateBrandMemoryCount();
    showToast("Saved caption + hashtags to Brand Memory (local for now)");
  }

  document.getElementById("step-idea")?.addEventListener("click", () => setStepActive("idea"));
  document.getElementById("step-design")?.addEventListener("click", () => setStepActive("design"));
  document.getElementById("step-caption")?.addEventListener("click", () => setStepActive("caption"));
  document.getElementById("btn-continue-caption")?.addEventListener("click", () => setStepActive("caption"));

  document.querySelectorAll(".ai-provider-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      setAiProvider(btn.getAttribute("data-provider") || "gemini");
    });
  });
  document.getElementById("btn-ai-new-conversation")?.addEventListener("click", () => {
    clearAiConversation();
    showToast("Started a fresh Codex conversation");
  });
  document.getElementById("idea-slide-count-select")?.addEventListener("change", (e) => {
    const value = Number(e.target.value || 5);
    state.ideaSlideCount = Math.max(3, Math.min(6, value || 5));
  });
  syncProviderUi();

  captionEditor?.addEventListener("input", updateCaptionCounts);

  document.querySelectorAll(".caption-tone-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.captionTone = pill.dataset.tone || "gentle";
      document.querySelectorAll(".caption-tone-pill").forEach((p) => {
        const on = p === pill;
        p.className = on
          ? "caption-tone-pill px-4 py-2 rounded-full bg-candy-pink text-white text-xs font-bold shadow-md shadow-pink-500/20"
          : "caption-tone-pill px-4 py-2 rounded-full bg-[#f5f1e8] text-slate-700 text-xs font-bold border border-[#ebe3d4]";
      });
    });
  });

  document.getElementById("btn-caption-generate")?.addEventListener("click", () => {
    requestCaptionAi();
  });
  document.getElementById("btn-caption-cta")?.addEventListener("click", () => {
    if (!captionEditor) return;
    if (!captionEditor.value.includes("Drop a")) {
      captionEditor.value =
        captionEditor.value.trim() +
        "\n\nDrop a note if you are taking 5 minutes to paint today.";
      updateCaptionCounts();
    }
  });
  document.getElementById("btn-hashtag-recommended")?.addEventListener("click", () => {
    HASHTAG_BUCKETS.forEach((b) => b.tags.forEach((t) => (t.on = true)));
    renderHashtagBuckets();
    showToast("Turned on recommended hashtags");
  });
  document.getElementById("btn-hashtag-shuffle")?.addEventListener("click", () => {
    HASHTAG_BUCKETS.forEach((b) => {
      b.tags.forEach((t) => {
        t.on = Math.random() > 0.45;
      });
      if (b.id === "brand") b.tags.forEach((t) => (t.on = true));
    });
    renderHashtagBuckets();
    showToast("Shuffled hashtag pool");
  });
  document.getElementById("btn-copy-caption-tags")?.addEventListener("click", async () => {
    const full = `${(captionEditor?.value || "").trim()}\n\n${activeHashtags().join(" ")}`.trim();
    try {
      await navigator.clipboard.writeText(full);
      showToast("Caption & hashtags copied");
    } catch {
      showToast("Could not copy — select text manually");
    }
  });
  document.getElementById("btn-save-brand-memory")?.addEventListener("click", () => {
    if (document.getElementById("caption-save-memory")?.checked === false) {
      showToast("Turn on Save to Brand Memory first");
      return;
    }
    saveBrandMemoryEntry();
  });
  document.getElementById("btn-caption-export")?.addEventListener("click", async () => {
    document.getElementById("btn-copy-caption-tags")?.click();
    await exportAllSlides();
  });

  document.getElementById("btn-idea-generate")?.addEventListener("click", () => {
    requestIdeaSlides();
  });
  ideaChatInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      requestIdeaSlides();
    }
  });
  document.querySelectorAll(".idea-starter").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (ideaChatInput) ideaChatInput.value = btn.dataset.prompt || "";
      ideaChatInput?.focus();
    });
  });
  document.getElementById("btn-idea-save-slides")?.addEventListener("click", async () => {
    const btn = document.getElementById("btn-idea-save-slides");
    if (btn) btn.disabled = true;
    try {
      await saveIdeaSlidesToServer({ source: "manual" });
    } catch (err) {
      showToast(err.message || "Could not save slides");
    } finally {
      if (btn) btn.disabled = false;
    }
  });
  document.getElementById("btn-idea-add-slide")?.addEventListener("click", () => {
    if (state.ideaOutlines.length >= 6) {
      showToast("Maximum 6 slides");
      return;
    }
    const idx = state.ideaOutlines.length;
    state.ideaOutlines.push({
      role: IDEA_ROLE_LABELS[Math.min(idx, IDEA_ROLE_LABELS.length - 1)],
      headline: "",
      body: "",
    });
    renderIdeaOutlines();
  });
  document.getElementById("btn-idea-discard")?.addEventListener("click", () => {
    state.ideaOutlines = [];
    renderIdeaOutlines();
    showToast("Discarded idea draft");
  });
  document.getElementById("btn-idea-regen")?.addEventListener("click", () => {
    if (ideaChatInput && !ideaChatInput.value.trim() && state.ideaOutlines[0]?.headline) {
      ideaChatInput.value = `Rewrite this carousel with a softer tone: ${state.ideaOutlines.map((s) => s.headline).join(" / ")}`;
    }
    requestIdeaSlides();
  });
  document.getElementById("btn-idea-continue")?.addEventListener("click", () => {
    if (!pushIdeaOutlinesToDesign()) return;
    setStepActive("design");
    showToast(`Pushed ${state.slides.length} slide(s) into Design Canvas`);
  });

  // ---------------------------------------------------------------------------
  // 10. INITIALIZE APP
  // ---------------------------------------------------------------------------
  renderPaletteCards();
  renderCarouselBar();
  syncInputsFromSlide();
  updateHistoryCount();
  renderCanvas();
  renderIdeaOutlines();
  renderHashtagBuckets();
  updateBrandMemoryCount();
  setStepActive("design");
  loadProviderAvailability();
})();
