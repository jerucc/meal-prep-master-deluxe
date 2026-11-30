(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const GENERATED_POOL_KEY = "mpd_generated_recipes";
  const CUSTOM_RECIPES_KEY = "mpd_custom_recipes";
  const INTENSE_STYLE_ID = "mpd_intense_dashboard_theme";

  const injectIntenseDashboardStyles = () => {
    try {
      const existing = document.getElementById(INTENSE_STYLE_ID);
      if (existing) existing.remove();

      const style = document.createElement("style");
      style.id = INTENSE_STYLE_ID;
      style.textContent = `
        :root, :root.dark, .dark {
          --bg-canvas: #050508;
          --bg-surface: #0c0c12;
          --bg-elevated: #14131d;
          --text-main: #ffffff;
          --text-muted: #d2cae3;
          --accent-gold: #ffbe1a;
          --accent-coral: #ff3b5c;
          --accent-violet: #9d4edd;
          color-scheme: dark;
        }

        html, body {
          background-color: #050508 !important;
          background-image: none !important;
          color: #ffffff !important;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden !important;
        }

        header, .topbar, .app-header {
          background-color: #09090f !important;
          border-bottom: 1.5px solid #2b1a36 !important;
          padding: 10px 12px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          flex-wrap: nowrap !important;
          max-width: 100vw !important;
          box-sizing: border-box !important;
        }

        header #langSelect,
        header #btnScan,
        header #btnTimer,
        header #btnTheme,
        .topbar select,
        .topbar .iconbtn {
          background-color: #141320 !important;
          color: #ffffff !important;
          border: 1px solid #ff4d7d !important;
          border-radius: 10px !important;
          padding: 6px 8px !important;
          font-size: 12px !important;
          line-height: 1.1 !important;
          white-space: nowrap !important;
          min-height: 32px !important;
          position: relative !important;
          z-index: 5 !important;
          pointer-events: auto !important;
        }

        .hero, .hero-card, .search-hero, header .hero-box, .card {
          background: linear-gradient(135deg, #240818 0%, #310b22 52%, #190929 100%) !important;
          border: 1.5px solid #ff4d7d !important;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.85) !important;
          border-radius: 16px !important;
        }

        #ingredientInput, input[type="text"], input[type="password"], select, textarea {
          background-color: #09090e !important;
          color: #ffffff !important;
          border: 1.5px solid #ff5c8a !important;
          box-shadow: none !important;
        }

        /* Hide pre-installed quick-select ingredient chips */
        #quickTags,
        [data-t="quickSelect"] {
          display: none !important;
        }

        #btnGenerate, .suggest-btn {
          background: linear-gradient(90deg, #ff9f00 0%, #ffb703 50%, #ff8800 100%) !important;
          color: #090600 !important;
          font-weight: 800 !important;
          border: none !important;
        }

        #btnGenerateMore {
          background: linear-gradient(135deg, #ff2a85, #a3128c) !important;
          color: #ffffff !important;
          border: 1px solid #ff70a6 !important;
        }

        #btnAddRecipe, #btnAskAi {
          background-color: #14111f !important;
          color: #ffffff !important;
          border: 1.5px solid #9d4edd !important;
        }

        .recipe-card {
          position: relative !important;
          background-color: #0d0c14 !important;
          border: 1.5px solid #2b263d !important;
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.85) !important;
          overflow: hidden !important;
        }

        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          z-index: 3 !important;
          width: 30px !important;
          height: 30px !important;
          border-radius: 999px !important;
          border: 1.5px solid rgba(255, 255, 255, 0.45) !important;
          background: rgba(10, 10, 16, 0.82) !important;
          color: #ff6b8b !important;
          font-size: 14px !important;
          font-weight: 800 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          cursor: pointer !important;
        }

        .recipe-card .primary-btn {
          background: linear-gradient(90deg, #ff3b6b, #ff7b00) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          border: none !important;
        }

        #bottomNav, .bottom-nav, nav.bottom {
          background-color: #08080d !important;
          border-top: 1.5px solid #ff4d7d !important;
        }

        .bottom-btn.active {
          color: #ff4d8d !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {}
  };

  injectIntenseDashboardStyles();
  document.documentElement.classList.add("dark");

  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        try {
          const val = localStorage.getItem(key);
          return val === null ? fallback : val;
        } catch {
          return fallback;
        }
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
    del(key) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  };

  store.del("mpd_selected_ings");

  const LANGS = Array.isArray(window.LANGS) && window.LANGS.length
    ? window.LANGS
    : ["en", "de", "fr", "it", "tr", "ar"];

  const FALLBACK_L = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "VOTRE ASSISTANT CUISINE INTELLIGENT", "IL TUO ASSISTENTE CUCINA INTELLIGENTE", "AKILLI MUTFAK ASİSTANINIZ", "مساعدك الذكي في المطبخ"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner aujourd'hui ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تحب أن تطبخ اليوم؟"],
    ingPh: ["Enter ingredients or a dish (e.g. Gulasch, pasta, tomatoes)", "Zutaten oder Gericht eingeben (z. B. Gulasch, Nudeln, Tomaten)", "Entrez des ingrédients ou un plat (ex. goulasch, pâtes)", "Inserisci ingredienti o un piatto (es. gulasch, pasta)", "Malzeme veya yemek girin (ör. gulaş, makarna)", "أدخل المكونات أو اسم طبق (مثال: غولاش، معكرونة)"],
    suggestBtn: ["Show recipe suggestions", "Rezeptvorschläge anzeigen", "Voir des suggestions de recettes", "Mostra suggerimenti ricette", "Tarif önerilerini göster", "عرض اقتراحات الوصفات"],
    dietLabel: ["Diet", "Ernährung", "Régime", "Dieta", "Diyet", "النظام الغذائي"],
    timeLabel: ["Max time", "Max. Zeit", "Temps max.", "Tempo max.", "Maks. süre", "الحد الأقصى للوقت"],
    catLabel: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    recipesTitle: ["Recipes & desserts", "Rezepte & Desserts", "Recettes et desserts", "Ricette e dolci", "Tarifler ve tatlılar", "وصفات وحلويات"],
    askAiBtn: ["🤖 Ask AI", "🤖 KI fragen", "🤖 Demander à l'IA", "🤖 Chiedi all'IA", "🤖 Yapay Zekaya Sor", "🤖 اسأل الذكاء"],
    generateMore: ["⚡ Generate More", "⚡ Mehr generieren", "⚡ Générer plus", "⚡ Genera altre", "⚡ Daha fazla üret", "⚡ توليد المزيد"],
    addCustomRecipe: ["+ Custom recipe", "+ Eigenes Rezept", "+ Recette perso", "+ Ricetta personale", "+ Özel tarif", "+ وصفة مخصصة"],
    detailsCook: ["Details & cook", "Details & kochen", "Détails et cuisiner", "Dettagli e cucina", "Detaylar ve pişir", "التفاصيل والطهي"],
    ingredientsLbl: ["Ingredients", "Zutaten", "Ingrédients", "Ingredienti", "Malzemeler", "المكونات"],
    stepsLbl: ["Preparation", "Zubereitung", "Préparation", "Preparazione", "Hazırlanışı", "طريقة التحضير"],
    scanTitle: ["AI Scan", "KI-Scan", "Scan IA", "Scansione IA", "YZ Tarama", "مسح ذكي"],
    timerTitle: ["Timers", "Timer", "Minuteurs", "Timer", "Zamanlayıcı", "المؤقتات"],
    toShopping: ["To Shopping List", "Auf Einkaufsliste", "Vers liste de courses", "Alla lista spesa", "Alışveriş Listesine", "إلى قائمة التسوق"],
    add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
    item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
    qty: ["Qty", "Menge", "Qté", "Qtà", "Miktar", "الكمية"],
    addPantry: ["+ Add item", "+ Eintrag", "+ Ajouter", "+ Aggiungi", "+ Ekle", "+ إضافة"],
    addPost: ["+ New note", "+ Neue Notiz", "+ Nouvelle note", "+ Nuova nota", "+ Yeni not", "+ ملاحظة جديدة"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات المطبخ"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (optional, saved locally)", "Gemini API-Key (optional, lokal gespeichert)", "Clé API Gemini (optionnelle, enregistrée localement)", "Chiave API Gemini (opzionale, salvata in locale)", "Gemini API Anahtarı (isteğe bağlı, yerel kaydedilir)", "مفتاح Gemini API (اختياري، يُحفظ محلياً)"],
    geminiKeyPh: ["AIzaSy... (leave blank for local scan)", "AIzaSy... (leer lassen für lokalen Scan)", "AIzaSy... (laisser vide)", "AIzaSy... (lascia vuoto)", "AIzaSy... (boş bırakın)", "AIzaSy..."]
  };

  const L = Object.assign({}, FALLBACK_L, window.L || {});

  const GERMAN_HINTS = new Set([
    "moehren", "möhren", "karotten", "zucchini", "auberginen", "aubergine",
    "champignon", "champignons", "pilze", "zwiebeln", "zwiebel", "knoblauch",
    "kartoffeln", "kartoffel", "tomaten", "tomate", "spinat", "haehnchen",
    "hähnchen", "huehnchen", "hühnchen", "rindfleisch", "schweinefleisch",
    "reis", "nudeln", "paprika", "gurke", "gurken", "brokkoli", "blumenkohl",
    "kuerbis", "kürbis", "linsen", "kichererbsen", "bohnen", "erbsen",
    "kraeuter", "kräuter", "petersilie", "basilikum", "thymian", "rosmarin",
    "olivenoel", "olivenöl", "zitrone", "zitronensaft", "pfeffer", "salz",
    "kaese", "käse", "sahne", "milch", "eier", "ei", "butter", "ingwer",
    "sojasosse", "sojasoße", "lachs", "tofu", "lauch", "porree", "sellerie",
    "kohlrabi", "rettich", "radieschen", "pfanne", "auflauf", "gericht",
    "gulasch", "was", "brauche", "ich", "zum", "kochen", "fuer", "für", "rezept"
  ]);

  const detectInputLanguage = text => {
    const raw = String(text || "").trim().toLowerCase();
    if (!raw) return null;
    if (/[äöüß]/.test(raw)) return "de";
    const words = raw
      .replace(/[^\p{L}\s]+/gu, " ")
      .split(/\s+/)
      .filter(Boolean);
    if (words.some(w => GERMAN_HINTS.has(w))) return "de";
    return null;
  };

  const NAMED_DISH_RECIPES = {
    gulasch: [
      {
        emoji: "🥩",
        time: 75,
        kcal: 620,
        cat: "Comfort",
        title: { en: "Classic Beef & Paprika Gulasch", de: "Klassisches Rindergulasch mit Paprika" },
        ingredients: {
          en: ["Beef chuck (diced)", "Onions", "Garlic", "Sweet paprika", "Tomato paste", "Bell pepper", "Beef or vegetable broth", "Oil", "Salt & pepper"],
          de: ["Rindergulasch (gewürfelt)", "Zwiebeln", "Knoblauch", "Edelsüßer Paprika", "Tomatenmark", "Paprika", "Rinder- oder Gemüsebrühe", "Öl", "Salz & Pfeffer"]
        },
        steps: {
          en: [
            "Sear diced beef in hot oil in batches until browned, then set aside.",
            "Sauté finely chopped onions until golden, add garlic, sweet paprika, and tomato paste, and stir briefly.",
            "Return the beef with diced bell pepper and pour in broth so everything is just covered.",
            "Simmer gently covered for about 60–75 minutes until tender, then season with salt and pepper."
          ],
          de: [
            "Gulaschwürfel in heißem Öl portionsweise kräftig anbraten und herausnehmen.",
            "Fein gewürfelte Zwiebeln goldbraun anschwitzen, Knoblauch, Paprikapulver und Tomatenmark kurz mitrösten.",
            "Fleisch und Paprikawürfel zurück in den Topf geben und mit Brühe knapp bedecken.",
            "Zugedeckt ca. 60–75 Minuten sanft schmoren lassen, bis das Fleisch zart ist, und abschmecken."
          ]
        }
      },
      {
        emoji: "🍄",
        time: 40,
        kcal: 430,
        cat: "Quick & easy",
        title: { en: "Hearty Mushroom & Bell Pepper Gulasch", de: "Herzhaftes Pilz-Paprika-Gulasch" },
        ingredients: {
          en: ["Mushrooms", "Bell pepper", "Onions", "Garlic", "Paprika powder", "Tomato paste", "Broth", "Oil"],
          de: ["Champignons", "Paprika", "Zwiebeln", "Knoblauch", "Paprikapulver", "Tomatenmark", "Brühe", "Öl"]
        },
        steps: {
          en: [
            "Slice mushrooms and bell pepper; dice onions and garlic.",
            "Brown onions and mushrooms in hot oil, then stir in paprika powder and tomato paste.",
            "Add bell pepper and broth, simmer for 20–25 minutes until rich, and season."
          ],
          de: [
            "Champignons und Paprika schneiden, Zwiebeln und Knoblauch würfeln.",
            "Zwiebeln und Pilze in heißem Öl anbraten, dann Paprikapulver und Tomatenmark unterrühren.",
            "Paprika und Brühe zugeben, 20–25 Minuten sämig einkochen lassen und würzen."
          ]
        }
      },
      {
        emoji: "🥔",
        time: 55,
        kcal: 540,
        cat: "Comfort",
        title: { en: "One-Pot Potato & Meat Gulasch", de: "Eintopf-Gulasch mit Kartoffeln" },
        ingredients: {
          en: ["Diced meat or lentils", "Potatoes", "Onions", "Carrots", "Paprika", "Broth", "Oil"],
          de: ["Gulaschfleisch oder Linsen", "Kartoffeln", "Zwiebeln", "Karotten", "Paprika", "Brühe", "Öl"]
        },
        steps: {
          en: [
            "Dice potatoes, carrots, and onions.",
            "Sauté onions and base ingredients in oil with paprika, then add potatoes, carrots, and broth.",
            "Simmer until potatoes and meat/lentils are tender and serve hot."
          ],
          de: [
            "Kartoffeln, Karotten und Zwiebeln würfeln.",
            "Zwiebeln und Basis in Öl mit Paprika anrösten, dann Kartoffeln, Karotten und Brühe zugeben.",
            "Garziehen lassen, bis alles weich und aromatisch ist, und heiß servieren."
          ]
        }
      }
    ],
    bolognese: [
      {
        emoji: "🍝",
        time: 45,
        kcal: 590,
        cat: "Comfort",
        title: { en: "Classic Slow-Simmered Bolognese", de: "Klassische Bolognese-Soße" },
        ingredients: {
          en: ["Ground beef or plant mince", "Crushed tomatoes", "Onion", "Carrots", "Celery", "Garlic", "Olive oil", "Pasta"],
          de: ["Hackfleisch oder Veggie-Hack", "Passierte Tomaten", "Zwiebel", "Karotten", "Staudensellerie", "Knoblauch", "Olivenöl", "Nudeln"]
        },
        steps: {
          en: [
            "Finely dice onion, carrots, and celery and sauté gently in olive oil.",
            "Add mince and garlic, browning until crumbly.",
            "Stir in crushed tomatoes and simmer gently for 30 minutes, then serve over pasta."
          ],
          de: [
            "Zwiebel, Karotten und Sellerie fein würfeln und in Olivenöl sanft anschwitzen.",
            "Hackfleisch und Knoblauch zugeben und krümelig anbraten.",
            "Passierte Tomaten einrühren, ca. 30 Minuten sanft köcheln lassen und mit Nudeln servieren."
          ]
        }
      }
    ],
    curry: [
      {
        emoji: "🍛",
        time: 25,
        kcal: 510,
        cat: "Asian",
        title: { en: "Creamy Coconut Curry", de: "Cremiges Kokos-Curry" },
        ingredients: {
          en: ["Coconut milk", "Curry paste or powder", "Vegetables or chicken", "Onion", "Garlic", "Ginger", "Rice"],
          de: ["Kokosmilch", "Currypaste oder Currypulver", "Gemüse oder Hähnchen", "Zwiebel", "Knoblauch", "Ingwer", "Reis"]
        },
        steps: {
          en: [
            "Sauté onion, garlic, and ginger in a pan, then stir in curry for 1 minute.",
            "Add your protein/vegetables and coconut milk.",
            "Simmer for 12–15 minutes until tender and serve with rice."
          ],
          de: [
            "Zwiebel, Knoblauch und Ingwer anbraten und Curry 1 Minute mitrösten.",
            "Zutaten und Kokosmilch in die Pfanne geben.",
            "12–15 Minuten garziehen lassen und mit Reis servieren."
          ]
        }
      }
    ]
  };

  const extractDishQuery = rawText => {
    const cleaned = String(rawText || "").trim();
    if (!cleaned) return null;

    const lower = cleaned.toLowerCase();
    const looksLikeQuestion =
      /\?/.test(lower) ||
      /^(what do i need to cook|what do i need for|how do i make|how to cook|recipe for|was brauche ich( für| zum)?|wie macht man|wie kocht man|rezept für)\b/i.test(lower);

    const stripped = lower
      .replace(/\?+/g, " ")
      .replace(/\b(what do i need to cook|what do i need for|how do i make|how to cook|recipe for|was brauche ich( für| zum)?|wie macht man|wie kocht man|rezept für)\b/gi, " ")
      .replace(/\b(a|an|the|ein|eine|einen|das|der|die)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    for (const key of Object.keys(NAMED_DISH_RECIPES)) {
      if (lower.includes(key) || stripped.includes(key)) {
        return { key, label: key.charAt(0).toUpperCase() + key.slice(1), isKnown: true };
      }
    }

    if (looksLikeQuestion && stripped) {
      const words = stripped.split(/\s+/).filter(Boolean);
      const dishLabel = words.slice(-2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      return { key: stripped, label: dishLabel || cleaned, isKnown: false };
    }

    return null;
  };

  const INGREDIENT_PROFILES = [
    {
      emoji: "🍳",
      enStyle: "Herb Skillet",
      deStyle: "Kräuter-Pfanne",
      enAdd: ["Olive oil", "Fresh herbs", "Salt & pepper"],
      deAdd: ["Olivenöl", "Frische Kräuter", "Salz & Pfeffer"],
      enSteps: (list, extras) => [
        `Wash and chop ${list} into even, bite-sized pieces.`,
        `Heat olive oil in a wide skillet and sauté ${list} with ${extras} until tender and golden.`,
        `Taste, adjust seasoning, and serve warm.`
      ],
      deSteps: (list, extras) => [
        `${list} waschen und in gleichmäßige, mundgerechte Stücke schneiden.`,
        `Olivenöl in einer weiten Pfanne erhitzen und ${list} mit ${extras} goldbraun braten.`,
        `Abschmecken und heiß servieren.`
      ]
    },
    {
      emoji: "🍲",
      enStyle: "Baked Oven Dish",
      deStyle: "Ofen-Auflauf",
      enAdd: ["Olive oil", "Garlic", "Herbs"],
      deAdd: ["Olivenöl", "Knoblauch", "Kräuter"],
      enSteps: (list, extras) => [
        `Prep ${list} and arrange in a baking dish tossed with ${extras}.`,
        `Bake or simmer covered at medium heat until tender and aromatic.`,
        `Let rest 3 minutes and serve.`
      ],
      deSteps: (list, extras) => [
        `${list} vorbereiten und mit ${extras} in einer Auflaufform vermengen.`,
        `Im Ofen oder zugedeckt bei mittlerer Hitze garziehen lassen.`,
        `3 Minuten ruhen lassen und servieren.`
      ]
    },
    {
      emoji: "🔥",
      enStyle: "Quick Pan Toss",
      deStyle: "Schnelle Schwenkpfanne",
      enAdd: ["Olive oil", "Lemon juice", "Black pepper"],
      deAdd: ["Olivenöl", "Zitronensaft", "Schwarzer Pfeffer"],
      enSteps: (list, extras) => [
        `Slice ${list} thinly so everything cooks quickly and evenly.`,
        `Toss over medium-high heat with ${extras} until lightly caramelized.`,
        `Plate immediately while hot.`
      ],
      deSteps: (list, extras) => [
        `${list} fein schneiden, damit alles schnell und gleichmäßig gart.`,
        `Bei mittlerer bis hoher Hitze mit ${extras} schwenken, bis leichte Röststellen entstehen.`,
        `Sofort heiß anrichten.`
      ]
    }
  ];

  const currentLang = () => {
    const sel = $("langSelect");
    const val = sel?.value || store.get("mpd_lang") || document.documentElement.lang || "en";
    return LANGS.includes(val) ? val : "en";
  };

  const resolveOutputLang = sourceText => detectInputLanguage(sourceText) || currentLang();

  const langIdx = () => {
    const idx = LANGS.indexOf(currentLang());
    return idx >= 0 ? idx : 0;
  };

  const t = (key, ...args) => {
    const arr = L[key] || FALLBACK_L[key];
    let str = Array.isArray(arr) ? (arr[langIdx()] ?? arr[0] ?? key) : (typeof arr === "string" ? arr : key);
    args.forEach((arg, i) => {
      str = str.replace(new RegExp(`\\{${i}\\}`, "g"), String(arg ?? ""));
    });
    return str;
  };

  const localizeSteps = (steps, fallbackLang = null) => {
    if (!steps) return [];
    if (Array.isArray(steps)) return steps;
    if (typeof steps === "object") {
      const preferred = fallbackLang || currentLang();
      return steps[preferred] || steps.de || steps.en || [];
    }
    return [];
  };

  let toastTimer = null;
  const toast = msg => {
    const el = $("toast");
    if (!el) return;
    el.textContent = String(msg || "");
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 2600);
  };

  const openModal = (title, html) => {
    const modal = $("modal");
    const titleEl = $("modalTitle");
    const bodyEl = $("modalBody");
    if (!modal || !titleEl || !bodyEl) return;
    titleEl.textContent = String(title || "");
    bodyEl.innerHTML = String(html || "");
    modal.classList.add("open");
  };

  const closeModal = () => {
    $("modal")?.classList.remove("open");
  };

  const state = {
    generatedRecipes: store.get(GENERATED_POOL_KEY, []) || [],
    customRecipes: store.get(CUSTOM_RECIPES_KEY, []) || [],
    activeRecipeIds: null,
    plan: store.get("mpd_plan", {}) || {},
    shopping: store.get("mpd_shopping", []) || [],
    pantry: store.get("mpd_pantry", []) || [],
    posts: store.get("mpd_posts", []) || []
  };

  const allRecipes = () => [...state.generatedRecipes, ...state.customRecipes];
  const recipeTitle = r => typeof r?.title === "string" ? r.title : (r?.title?.[currentLang()] || r?.title?.en || r?.title?.de || "");

  const parseIngredients = rawText => {
    const clean = String(rawText || "").trim();
    if (!clean) return [];
    const byDelim = clean.split(/[,;/]+/).map(s => s.trim()).filter(Boolean);
    const tokens = byDelim.length > 1 ? byDelim : clean.split(/\s+/).map(s => s.trim()).filter(Boolean);
    const seen = new Set();
    const out = [];
    tokens.forEach(tok => {
      const low = tok.toLowerCase();
      if (seen.has(low)) return;
      seen.add(low);
      out.push(tok.charAt(0).toUpperCase() + tok.slice(1));
    });
    return out;
  };

  const updateTypedCount = () => {
    const el = $("selectedCount");
    if (!el) return;
    const raw = String($("ingredientInput")?.value || "").trim();
    if (!raw) {
      el.textContent = "0";
      return;
    }
    const dish = extractDishQuery(raw);
    el.textContent = dish ? "1" : String(parseIngredients(raw).length);
  };

  const getFilteredRecipes = () => {
    const all = allRecipes();
    if (!all.length) return [];

    if (Array.isArray(state.activeRecipeIds)) {
      const idSet = new Set(state.activeRecipeIds);
      const matched = all.filter(r => idSet.has(r.id));
      if (matched.length) return matched;
    }

    const searchText = String($("ingredientInput")?.value || "").trim().toLowerCase();
    const dietVal = $("diet")?.value || "all";
    const timeVal = $("time")?.value || "all";
    const catVal = $("cuisine")?.value || "all";

    return all.filter(r => {
      if (dietVal !== "all" && !(r.diet || []).includes(dietVal)) return false;
      if (timeVal !== "all" && Number(r.time || 0) > Number(timeVal)) return false;
      if (catVal !== "all" && r.cat !== catVal) return false;

      if (searchText) {
        const hay = `${recipeTitle(r)} ${(r.ingredients || []).join(" ")} ${r.cat || ""}`.toLowerCase();
        const dish = extractDishQuery(searchText);
        if (dish) {
          return hay.includes(dish.key.toLowerCase()) || hay.includes(dish.label.toLowerCase());
        }
        const tokens = parseIngredients(searchText).map(x => x.toLowerCase());
        if (tokens.length > 0 && !tokens.every(tok => hay.includes(tok))) return false;
      }
      return true;
    });
  };

  const buildDishRecipes = (dishInfo, outLang, batchSize = 3) => {
    const results = [];
    if (dishInfo.isKnown && NAMED_DISH_RECIPES[dishInfo.key]) {
      NAMED_DISH_RECIPES[dishInfo.key].slice(0, batchSize).forEach((tpl, idx) => {
        results.push({
          id: `dish_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
          title: tpl.title[outLang] || tpl.title.en,
          lang: outLang,
          emoji: tpl.emoji,
          time: tpl.time,
          kcal: tpl.kcal,
          cat: tpl.cat,
          diet: [],
          ingredients: tpl.ingredients[outLang] || tpl.ingredients.en,
          steps: tpl.steps[outLang] || tpl.steps.en
        });
      });
    }

    let idx = results.length;
    while (results.length < batchSize) {
      const prof = INGREDIENT_PROFILES[idx % INGREDIENT_PROFILES.length];
      const style = outLang === "de" ? prof.deStyle : prof.enStyle;
      const baseIngs = outLang === "de"
        ? [dishInfo.label, "Zwiebeln", "Knoblauch", "Brühe", "Olivenöl", "Salz & Pfeffer"]
        : [dishInfo.label, "Onions", "Garlic", "Broth", "Olive oil", "Salt & pepper"];
      const title = results.length === 0
        ? `${dishInfo.label} (${outLang === "de" ? "Klassisch" : "Classic"})`
        : `${dishInfo.label} — ${style}`;
      results.push({
        id: `dish_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
        title,
        lang: outLang,
        emoji: prof.emoji,
        time: 30 + idx * 10,
        kcal: 480 + idx * 45,
        cat: "Comfort",
        diet: [],
        ingredients: baseIngs,
        steps: outLang === "de"
          ? [
              `Zutaten für ${dishInfo.label} vorbereiten und Zwiebeln sowie Knoblauch fein schneiden.`,
              `${dishInfo.label} mit Zwiebeln und Knoblauch in Olivenöl anbraten.`,
              `Mit Brühe ablöschen, garziehen lassen und mit Salz und Pfeffer abschmecken.`
            ]
          : [
              `Prep the ingredients for ${dishInfo.label} and finely chop onions and garlic.`,
              `Sear ${dishInfo.label} with onions and garlic in olive oil.`,
              `Pour in broth, simmer until tender, and season with salt and pepper.`
            ]
      });
      idx++;
    }

    return results;
  };

  const createRecipeFromIngredients = (rawText, variantIndex = 0) => {
    const items = parseIngredients(rawText);
    if (!items.length) return null;
    const lang = resolveOutputLang(rawText);
    const prof = INGREDIENT_PROFILES[variantIndex % INGREDIENT_PROFILES.length];
    const round = Math.floor(variantIndex / INGREDIENT_PROFILES.length);

    const styleName = lang === "de" ? prof.deStyle : prof.enStyle;
    const extraList = lang === "de" ? prof.deAdd : prof.enAdd;
    const mainList = items.join(", ");
    const extrasText = extraList.join(", ");
    const title = round > 0
      ? `${mainList} — ${styleName} (${round + 1})`
      : `${mainList} — ${styleName}`;

    const mergedIngs = [...items];
    extraList.forEach(ex => {
      if (!mergedIngs.some(i => i.toLowerCase() === ex.toLowerCase())) {
        mergedIngs.push(ex);
      }
    });

    return {
      id: `ing_${Date.now()}_${variantIndex}_${Math.floor(Math.random() * 1000)}`,
      title,
      lang,
      emoji: prof.emoji,
      time: 18 + (variantIndex % 4) * 4,
      kcal: 410 + (variantIndex % 5) * 25,
      cat: "Quick & easy",
      diet: [],
      ingredients: mergedIngs,
      steps: lang === "de"
        ? prof.deSteps(mainList, extrasText)
        : prof.enSteps(mainList, extrasText)
    };
  };

  const applyTranslations = () => {
    const lang = currentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(el => {
      const k = el.getAttribute("data-t");
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll("[data-t-ph]").forEach(el => {
      const k = el.getAttribute("data-t-ph");
      if (k) el.setAttribute("placeholder", t(k));
    });
  };

  const populateFilters = () => {
    const lang = currentLang();
    const setOpts = (sel, opts) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = opts.map(o => `<option value="${o.v}">${o.l}</option>`).join("");
      if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
    };
    setOpts($("diet"), [
      { v: "all", l: lang === "de" ? "Alle Ernährungsformen" : "All diets" },
      { v: "Vegetarian", l: lang === "de" ? "Vegetarisch" : "Vegetarian" },
      { v: "Vegan", l: "Vegan" },
      { v: "Gluten-free", l: lang === "de" ? "Glutenfrei" : "Gluten-free" }
    ]);
    setOpts($("time"), [
      { v: "all", l: lang === "de" ? "Beliebige Zeit" : "Any time" },
      { v: "15", l: lang === "de" ? "Bis 15 Min." : "Up to 15 min" },
      { v: "20", l: lang === "de" ? "Bis 20 Min." : "Up to 20 min" },
      { v: "30", l: lang === "de" ? "Bis 30 Min." : "Up to 30 min" }
    ]);
    setOpts($("cuisine"), [
      { v: "all", l: lang === "de" ? "Alle Kategorien" : "All categories" },
      { v: "Quick & easy", l: lang === "de" ? "Schnell & einfach" : "Quick & easy" },
      { v: "Asian", l: lang === "de" ? "Asiatisch" : "Asian" }
    ]);
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    const countEl = $("recipeCount");
    if (!grid) return;

    const list = getFilteredRecipes();
    if (countEl) countEl.textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben Zutaten oder ein Gericht (z. B. Gulasch) ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients or a dish (e.g. Gulasch) above and click Show recipe suggestions."}</div></div>`;
      return;
    }

    grid.innerHTML = list.map(r => `
      <article class="recipe-card" data-id="${r.id}">
        <button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>
        <div class="noimg">${r.emoji || "🍳"}</div>
        <div class="recipe-body">
          <h3>${recipeTitle(r)}</h3>
          <div class="recipe-meta">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal</div>
          <div class="recipe-ings"><b>${t("ingredientsLbl")}:</b> ${(r.ingredients || []).join(", ")}</div>
          <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", ev => {
        ev.stopPropagation();
        const id = btn.getAttribute("data-del");
        state.generatedRecipes = state.generatedRecipes.filter(x => x.id !== id);
        state.customRecipes = state.customRecipes.filter(x => x.id !== id);
        if (Array.isArray(state.activeRecipeIds)) {
          state.activeRecipeIds = state.activeRecipeIds.filter(x => x !== id);
          if (!state.activeRecipeIds.length) state.activeRecipeIds = null;
        }
        store.set(GENERATED_POOL_KEY, state.generatedRecipes);
        store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
        renderRecipes();
      });
    });

    grid.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = allRecipes().find(x => x.id === btn.getAttribute("data-open"));
        if (!rec) return;
        const stepsHtml = localizeSteps(rec.steps, rec.lang).map(s => `<li>${s}</li>`).join("");
        openModal(
          `${rec.emoji || "🍳"} ${recipeTitle(rec)}`,
          `
          <div class="field">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).join(", ")}</div>
            ${stepsHtml ? `<div><b>${t("stepsLbl")}:</b><ol style="margin:6px 0 0; padding-left:20px;">${stepsHtml}</ol></div>` : ""}
          </div>
          `
        );
      });
    });
  };

  const renderBottomNav = () => {
    const nav = $("bottomNav");
    if (!nav) return;
    const items = [
      { tab: "recipes", icon: "🍽️", label: t("navRecipes") },
      { tab: "weekly", icon: "📅", label: t("navPlan") },
      { tab: "shopping", icon: "🛒", label: t("navShop") },
      { tab: "pantry", icon: "🥫", label: t("navPantry") },
      { tab: "community", icon: "💡", label: t("navTips") }
    ];
    const active = document.body.getAttribute("data-tab") || "recipes";
    nav.innerHTML = items.map(it => `
      <button type="button" class="bottom-btn ${it.tab === active ? "active" : ""}" data-tab-btn="${it.tab}">
        <span class="icon">${it.icon}</span>
        <span>${it.label}</span>
      </button>
    `).join("");
    nav.querySelectorAll("[data-tab-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-btn");
        document.body.setAttribute("data-tab", target);
        document.querySelectorAll(".tab").forEach(sec => sec.classList.toggle("active", sec.id === `tab-${target}`));
        renderBottomNav();
      });
    });
  };

  let lastGenerateTs = 0;

  const generateBatchForSource = (source, batchSize = 3) => {
    const outLang = resolveOutputLang(source);
    const dishInfo = extractDishQuery(source);
    const createdList = dishInfo
      ? buildDishRecipes(dishInfo, outLang, batchSize)
      : (() => {
          const list = [];
          const baseOffset = state.customRecipes.length + state.generatedRecipes.length;
          for (let i = 0; i < batchSize; i++) {
            const rec = createRecipeFromIngredients(source, baseOffset + i);
            if (rec) list.push(rec);
          }
          return list;
        })();

    if (!createdList.length) return;

    state.customRecipes = [...createdList, ...state.customRecipes];
    store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
    state.activeRecipeIds = createdList.map(r => r.id);
    renderRecipes();
    toast(
      outLang === "de"
        ? `${createdList.length} Rezepte erstellt`
        : `Created ${createdList.length} recipes`
    );
  };

  const generateFromCurrentPrompt = () => {
    const now = Date.now();
    if (now - lastGenerateTs < 120) return;
    lastGenerateTs = now;

    const source = String($("ingredientInput")?.value || "").trim();
    if (!source) {
      toast(currentLang() === "de" ? "Bitte zuerst Zutaten oder ein Gericht eingeben." : "Please enter ingredients or a dish first.");
      return;
    }

    if ($("diet")) $("diet").value = "all";
    if ($("time")) $("time").value = "all";
    if ($("cuisine")) $("cuisine").value = "all";

    generateBatchForSource(source, 3);
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let pickedFile = null;

    openModal(
      t("scanTitle"),
      `
      <div class="field">
        <div class="hint">${lang === "de" ? "Lade ein Foto hoch (oder gib Zutaten ein), um 3 passende Rezepte zu erstellen." : "Upload a photo (or type your ingredients) to generate 3 matching recipes."}</div>
        <label>${lang === "de" ? "Foto / Datei auswählen" : "Choose photo / file"}
          <input id="scanFileInput" type="file" accept="image/*" capture="environment">
        </label>
        <div id="scanPreviewWrap" style="display:none; margin-top:6px;">
          <img id="scanPreviewImg" alt="Preview" style="max-width:100%; max-height:160px; border-radius:10px; object-fit:cover; display:block;">
        </div>
        <label>${lang === "de" ? "Deine Zutaten (optional)" : "Your ingredients (optional)"}
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Champignons, Zucchini, Knoblauch" : "e.g. mushrooms, zucchini, garlic"}">
        </label>
        <label>${t("geminiKeyLbl")}
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>
        <button type="button" class="primary-btn" id="btnRunScan">${lang === "de" ? "3 Rezepte erstellen" : "Create 3 Recipes"}</button>
        <div id="scanMsg" class="hint"></div>
      </div>
      `
    );

    $("scanFileInput")?.addEventListener("change", ev => {
      pickedFile = ev.target?.files?.[0] || null;
      const msgEl = $("scanMsg");
      const wrapEl = $("scanPreviewWrap");
      const imgEl = $("scanPreviewImg");
      if (pickedFile) {
        if (msgEl) msgEl.textContent = lang === "de" ? `Datei gewählt: ${pickedFile.name}` : `Selected file: ${pickedFile.name}`;
        if (wrapEl && imgEl) {
          imgEl.src = URL.createObjectURL(pickedFile);
          wrapEl.style.display = "block";
        }
      }
    });

    $("btnRunScan")?.addEventListener("click", async () => {
      const apiKey = String($("scanKeyInput")?.value || "").trim();
      if (apiKey) store.set("mpd_gemini_key", apiKey);
      else store.del("mpd_gemini_key");

      const msgEl = $("scanMsg");
      const manualText = String($("scanManualIngs")?.value || "").trim();
      const fileLabel = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const baseSource = manualText || fileLabel;
      const outLang = resolveOutputLang(baseSource);

      if (!baseSource && !pickedFile) {
        if (msgEl) {
          msgEl.textContent = outLang === "de"
            ? "Bitte zuerst ein Foto hochladen oder deine Zutaten eingeben."
            : "Please upload a photo or enter your ingredients first.";
        }
        return;
      }

      if (!apiKey || !pickedFile) {
        generateBatchForSource(baseSource || fileLabel, 3);
        closeModal();
        return;
      }

      try {
        if (msgEl) msgEl.textContent = outLang === "de" ? "KI analysiert Bild…" : "AI analyzing photo…";
        const base64 = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || "").split(",")[1] || "");
          r.onerror = reject;
          r.readAsDataURL(pickedFile);
        });
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{
                parts: [
                  { inlineData: { mimeType: pickedFile?.type || "image/jpeg", data: base64 } },
                  { text: `Identify the food ingredients in this photo and create 3 distinct recipes in ${outLang === "de" ? "German" : "English"}. Return JSON: {"recipes":[{"title":"...","ingredients":["..."],"steps":["..."]}]}` }
                ]
              }]
            })
          }
        );
        const json = await res.json();
        const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
        const parsed = JSON.parse(txt);
        const list = Array.isArray(parsed.recipes) && parsed.recipes.length
          ? parsed.recipes.slice(0, 3).map((item, idx) => ({
              id: `ai_${Date.now()}_${idx}`,
              title: item.title || `${baseSource} #${idx + 1}`,
              lang: outLang,
              emoji: "🥗",
              time: 20 + idx * 5,
              kcal: 420 + idx * 30,
              cat: "Quick & easy",
              diet: [],
              ingredients: Array.isArray(item.ingredients) ? item.ingredients : parseIngredients(baseSource),
              steps: Array.isArray(item.steps) ? item.steps : []
            }))
          : [];

        if (list.length) {
          state.customRecipes = [...list, ...state.customRecipes];
          store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
          state.activeRecipeIds = list.map(r => r.id);
          renderRecipes();
          closeModal();
          toast(outLang === "de" ? `${list.length} KI-Rezepte erstellt` : `Created ${list.length} AI recipes`);
          return;
        }
        generateBatchForSource(baseSource || fileLabel, 3);
        closeModal();
      } catch {
        generateBatchForSource(baseSource || fileLabel, 3);
        closeModal();
      }
    });
  };

  const triggerVoiceInput = () => {
    const lang = currentLang();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const manual = window.prompt(
        lang === "de"
          ? "Spracherkennung hier nicht verfügbar. Zutaten oder ein Gericht eingeben:"
          : "Voice recognition unavailable here. Enter ingredients or a dish:"
      );
      if (manual && manual.trim()) {
        const inp = $("ingredientInput");
        if (inp) inp.value = manual.trim();
        updateTypedCount();
        generateFromCurrentPrompt();
      } else {
        toast(lang === "de" ? "Mikrofon/Spracheingabe hier nicht verfügbar." : "Microphone / voice input unavailable here.");
      }
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = lang === "de" ? "de-DE" : "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      toast(lang === "de" ? "🎤 Höre zu… Zutaten oder Gericht sprechen" : "🎤 Listening… speak ingredients or a dish");
      rec.onresult = ev => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        const inp = $("ingredientInput");
        if (inp && transcript) {
          inp.value = transcript;
          updateTypedCount();
          generateFromCurrentPrompt();
        }
      };
      rec.onerror = () => {
        toast(lang === "de" ? "Mikrofon-Zugriff fehlgeschlagen oder abgebrochen." : "Microphone access failed or was cancelled.");
      };
      rec.start();
    } catch {
      toast(lang === "de" ? "Mikrofon konnte nicht gestartet werden." : "Could not start microphone.");
    }
  };

  const bindEvents = () => {
    $("langSelect")?.addEventListener("change", () => {
      store.set("mpd_lang", $("langSelect").value);
      refreshAll();
    });
    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });

    $("ingredientInput")?.addEventListener("input", () => {
      updateTypedCount();
      state.activeRecipeIds = null;
      renderRecipes();
    });
    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        generateFromCurrentPrompt();
      }
    });
    $("btnGenerate")?.addEventListener("click", e => {
      e.preventDefault();
      generateFromCurrentPrompt();
    });
    $("diet")?.addEventListener("change", () => {
      state.activeRecipeIds = null;
      renderRecipes();
    });
    $("time")?.addEventListener("change", () => {
      state.activeRecipeIds = null;
      renderRecipes();
    });
    $("cuisine")?.addEventListener("change", () => {
      state.activeRecipeIds = null;
      renderRecipes();
    });

    $("btnGenerateMore")?.addEventListener("click", e => {
      e.preventDefault();
      const source = String($("ingredientInput")?.value || "").trim();
      if (!source) {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten oder ein Gericht eingeben." : "Please enter ingredients or a dish first.");
        return;
      }

      const outLang = resolveOutputLang(source);
      const dishInfo = extractDishQuery(source);
      const createdList = dishInfo
        ? buildDishRecipes(dishInfo, outLang, 3)
        : (() => {
            const list = [];
            const baseOffset = state.customRecipes.length + state.generatedRecipes.length;
            for (let i = 0; i < 3; i++) {
              const rec = createRecipeFromIngredients(source, baseOffset + i);
              if (rec) list.push(rec);
            }
            return list;
          })();

      if (createdList.length) {
        state.generatedRecipes = [...createdList, ...state.generatedRecipes];
        store.set(GENERATED_POOL_KEY, state.generatedRecipes);

        const currentShown = getFilteredRecipes().map(r => r.id);
        state.activeRecipeIds = [
          ...createdList.map(r => r.id),
          ...currentShown.filter(id => !createdList.some(c => c.id === id))
        ];
        renderRecipes();
        toast(outLang === "de" ? `3 weitere Rezepte hinzugefügt` : `Added 3 more recipes`);
      }
    });

    $("btnScan")?.addEventListener("click", e => {
      e.preventDefault();
      openScanModal();
    });
    $("btnCameraInline")?.addEventListener("click", e => {
      e.preventDefault();
      openScanModal();
    });

    $("btnVoice")?.addEventListener("click", e => {
      e.preventDefault();
      triggerVoiceInput();
    });
    $("btnMic")?.addEventListener("click", e => {
      e.preventDefault();
      triggerVoiceInput();
    });
  };

  const refreshAll = () => {
    injectIntenseDashboardStyles();
    applyTranslations();
    populateFilters();
    updateTypedCount();
    renderRecipes();
    renderBottomNav();
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectIntenseDashboardStyles();
    try { bindEvents(); } catch {}
    try { refreshAll(); } catch {}
  });
})();
