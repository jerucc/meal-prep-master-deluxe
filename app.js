(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const GENERATED_POOL_KEY = "mpd_generated_recipes";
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

        #quickTags .chip:nth-child(6n+1) {
          background: linear-gradient(135deg, #ff1e42, #c90022) !important;
          color: #fff !important;
          border: 1px solid #ff758f !important;
        }
        #quickTags .chip:nth-child(6n+2) {
          background: linear-gradient(135deg, #ff7b00, #d45500) !important;
          color: #fff !important;
          border: 1px solid #ffb703 !important;
        }
        #quickTags .chip:nth-child(6n+3) {
          background: linear-gradient(135deg, #00c896, #008c66) !important;
          color: #fff !important;
          border: 1px solid #5cf2c7 !important;
        }
        #quickTags .chip:nth-child(6n+4) {
          background: linear-gradient(135deg, #00b4d8, #006da6) !important;
          color: #fff !important;
          border: 1px solid #90e0ef !important;
        }
        #quickTags .chip:nth-child(6n+5) {
          background: linear-gradient(135deg, #3a86ff, #1942bd) !important;
          color: #fff !important;
          border: 1px solid #93c5fd !important;
        }
        #quickTags .chip:nth-child(6n+6) {
          background: linear-gradient(135deg, #9b5de5, #5d00d6) !important;
          color: #fff !important;
          border: 1px solid #d8b4fe !important;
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

  const LANGS = Array.isArray(window.LANGS) && window.LANGS.length
    ? window.LANGS
    : ["en", "de", "fr", "it", "tr", "ar"];

  const FALLBACK_L = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "VOTRE ASSISTANT CUISINE INTELLIGENT", "IL TUO ASSISTENTE CUCINA INTELLIGENTE", "AKILLI MUTFAK ASİSTANINIZ", "مساعدك الذكي في المطبخ"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner aujourd'hui ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تحب أن تطبخ اليوم؟"],
    ingPh: ["Enter ingredients (e.g. pasta, tomatoes)", "Zutaten eingeben (z. B. Nudeln, Tomaten)", "Entrez des ingrédients (ex. pâtes, tomates)", "Inserisci ingredienti (es. pasta, pomodori)", "Malzemeleri girin (ör. makarna, domates)", "أدخل المكونات (مثال: معكرونة، طماطم)"],
    quickSelect: ["QUICK SELECT INGREDIENTS:", "ZUTATEN SCHNELL WÄHLEN:", "SÉLECTION RAPIDE D'INGRÉDIENTS :", "SELEZIONE RAPIDA INGREDIENTI:", "HIZLI MALZEME SEÇİMİ:", "اختيار سريع للمكونات:"],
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
    suggestionBadge: ["Suggestion", "Vorschlag", "Suggestion", "Suggerimento", "Öneri", "اقتراح"],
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

  const ING_LABELS = {
    pasta: { en: "Pasta", de: "Nudeln", fr: "Pâtes", it: "Pasta", tr: "Makarna", ar: "معكرونة" },
    tomatoes: { en: "Tomatoes", de: "Tomaten", fr: "Tomates", it: "Pomodori", tr: "Domates", ar: "طماطم" },
    "olive oil": { en: "Olive oil", de: "Olivenöl", fr: "Huile d'olive", it: "Olio d'oliva", tr: "Zeytinyağı", ar: "زيت زيتون" },
    onion: { en: "Onion", de: "Zwiebel", fr: "Oignon", it: "Cipolla", tr: "Soğan", ar: "بصل" },
    lemon: { en: "Lemon", de: "Zitrone", fr: "Citron", it: "Limone", tr: "Limon", ar: "ليمون" },
    chicken: { en: "Chicken", de: "Hähnchen", fr: "Poulet", it: "Pollo", tr: "Tavuk", ar: "دجاج" },
    rice: { en: "Rice", de: "Reis", fr: "Riz", it: "Riso", tr: "Pirinç", ar: "أرز" },
    ginger: { en: "Ginger", de: "Ingwer", fr: "Gingembre", it: "Zenzero", tr: "Zencefil", ar: "زنجبيل" },
    "soy sauce": { en: "Soy sauce", de: "Sojasoße", fr: "Sauce soja", it: "Salsa di soia", tr: "Soya sosu", ar: "صلصة الصويا" },
    carrots: { en: "Carrots", de: "Karotten", fr: "Carottes", it: "Carote", tr: "Havuç", ar: "جزر" },
    eggs: { en: "Eggs", de: "Eier", fr: "Œufs", it: "Uova", tr: "Yumurta", ar: "بيض" },
    spinach: { en: "Spinach", de: "Spinat", fr: "Épinards", it: "Spinaci", tr: "Ispanak", ar: "سبانخ" },
    garlic: { en: "Garlic", de: "Knoblauch", fr: "Ail", it: "Aglio", tr: "Sarımsak", ar: "ثوم" },
    pepper: { en: "Bell pepper", de: "Paprika", fr: "Poivron", it: "Peperone", tr: "Biber", ar: "فلفل" },
    eggplant: { en: "Eggplant", de: "Aubergine", fr: "Aubergine", it: "Melanzana", tr: "Patlıcan", ar: "باذنجان" }
  };

  const VARIETY_CONCEPTS = [
    {
      emoji: "🍗",
      cat: "Quick & easy",
      time: 24,
      kcal: 540,
      title: { en: "Garlic Herb Chicken & Rice Bowl", de: "Knoblauch-Kräuter-Hähnchen mit Reis" },
      ingredients: {
        en: ["Chicken", "Rice", "Garlic", "Lemon", "Olive oil"],
        de: ["Hähnchen", "Reis", "Knoblauch", "Zitrone", "Olivenöl"]
      },
      steps: {
        en: ["Cook rice until tender and fluff with a fork.", "Pan-sear seasoned chicken with garlic and olive oil until golden.", "Finish with fresh lemon juice and herbs over the rice."],
        de: ["Reis gar kochen und auflockern.", "Gewürztes Hähnchen mit Knoblauch und Olivenöl goldbraun anbraten.", "Mit frischem Zitronensaft und Kräutern über dem Reis anrichten."]
      }
    },
    {
      emoji: "🍝",
      cat: "Italian",
      time: 18,
      kcal: 495,
      title: { en: "Roasted Tomato & Garlic Pasta", de: "Geröstete Tomaten-Knoblauch-Pasta" },
      ingredients: {
        en: ["Pasta", "Tomatoes", "Garlic", "Basil", "Olive oil"],
        de: ["Nudeln", "Tomaten", "Knoblauch", "Basilikum", "Olivenöl"]
      },
      steps: {
        en: ["Boil pasta in salted water until al dente, saving a splash of cooking water.", "Sauté halved tomatoes and sliced garlic in olive oil until jammy.", "Toss pasta into the tomato pan with basil and season well."],
        de: ["Nudeln in Salzwasser bissfest kochen und etwas Kochwasser aufheben.", "Tomaten und Knoblauch in Olivenöl anschmoren, bis eine sämige Soße entsteht.", "Nudeln mit Basilikum unterheben und abschmecken."]
      }
    },
    {
      emoji: "🥢",
      cat: "Asian",
      time: 20,
      kcal: 465,
      title: { en: "Ginger Soy Tofu & Broccoli Stir-Fry", de: "Ingwer-Soja-Tofu mit Brokkoli" },
      ingredients: {
        en: ["Tofu", "Broccoli", "Ginger", "Soy sauce", "Rice"],
        de: ["Tofu", "Brokkoli", "Ingwer", "Sojasoße", "Reis"]
      },
      steps: {
        en: ["Crisp cubed tofu in a hot pan, then set aside.", "Stir-fry broccoli florets and grated ginger for 3 minutes.", "Return tofu with soy sauce, toss to coat, and serve over warm grains."],
        de: ["Gewürfelten Tofu in einer heißen Pfanne knusprig anbraten und beiseitestellen.", "Brokkoliröschen und geriebenen Ingwer 3 Minuten knackig anbraten.", "Tofu mit Sojasoße zugeben, kurz schwenken und warm servieren."]
      }
    },
    {
      emoji: "🍠",
      cat: "Mediterranean",
      time: 28,
      kcal: 450,
      title: { en: "Smoky Lentil & Sweet Potato Bake", de: "Linsen-Süßkartoffel-Pfanne mit Kräutern" },
      ingredients: {
        en: ["Lentils", "Sweet potato", "Onion", "Bell pepper", "Olive oil"],
        de: ["Linsen", "Süßkartoffel", "Zwiebel", "Paprika", "Olivenöl"]
      },
      steps: {
        en: ["Dice sweet potato, bell pepper, and onion, then sauté in olive oil.", "Add cooked or rinsed lentils and simmer gently for 10 minutes.", "Season with salt, pepper, and smoked paprika before serving."],
        de: ["Süßkartoffel, Paprika und Zwiebel würfeln und in Olivenöl anbraten.", "Linsen zugeben und ca. 10 Minuten sanft durchziehen lassen.", "Mit Salz, Pfeffer und edelsüßem Paprika abschmecken."]
      }
    },
    {
      emoji: "🐟",
      cat: "Mediterranean",
      time: 22,
      kcal: 515,
      title: { en: "Lemon Dill Salmon & Asparagus Pan", de: "Zitronen-Lachs mit Spargel & Kräutern" },
      ingredients: {
        en: ["Salmon", "Asparagus", "Lemon", "Garlic", "Olive oil"],
        de: ["Lachs", "Spargel", "Zitrone", "Knoblauch", "Olivenöl"]
      },
      steps: {
        en: ["Trim asparagus and sear in a pan with olive oil and garlic for 4 minutes.", "Place salmon fillets in the pan and cook until flaky.", "Squeeze fresh lemon juice over the top and serve immediately."],
        de: ["Spargel kürzen und in Olivenöl mit Knoblauch ca. 4 Minuten anbraten.", "Lachsfilets in die Pfanne legen und gar ziehen lassen.", "Mit frischem Zitronensaft beträufeln und sofort servieren."]
      }
    },
    {
      emoji: "🥗",
      cat: "Quick & easy",
      time: 15,
      kcal: 385,
      title: { en: "Mediterranean Chickpea & Spinach Skillet", de: "Kichererbsen-Spinat-Pfanne mit Zitrone" },
      ingredients: {
        en: ["Chickpeas", "Spinach", "Cucumber", "Lemon", "Olive oil"],
        de: ["Kichererbsen", "Spinat", "Gurke", "Zitrone", "Olivenöl"]
      },
      steps: {
        en: ["Warm chickpeas in olive oil for 4–5 minutes until lightly crisp.", "Fold in fresh spinach until wilted, then add diced cucumber.", "Brighten with lemon juice, salt, and pepper and serve."],
        de: ["Kichererbsen in Olivenöl 4–5 Minuten leicht anrösten.", "Spinat unterheben, bis er zusammenfällt, und Gurkenwürfel untermischen.", "Mit Zitronensaft, Salz und Pfeffer abschmecken und servieren."]
      }
    }
  ];

  const INGREDIENT_PROFILES = [
    {
      emoji: "🍳",
      enStyle: "Herb Pan-Roast",
      deStyle: "Kräuter-Röstpfanne",
      enAdd: ["Fresh herbs", "Lemon zest", "Olive oil"],
      deAdd: ["Frische Kräuter", "Zitronenschale", "Olivenöl"],
      enSteps: (list, extras) => [
        `Prep ${list} and slice evenly so everything cooks at a steady pace.`,
        `Sear ${list} in olive oil until browned, then fold in ${extras} for aroma.`,
        `Season to taste and serve warm straight from the pan.`
      ],
      deSteps: (list, extras) => [
        `${list} putzen und gleichmäßig schneiden, damit alles gleichmäßig gart.`,
        `${list} in Olivenöl anrösten und ${extras} für mehr Aroma unterheben.`,
        `Nach Geschmack würzen und heiß aus der Pfanne servieren.`
      ]
    },
    {
      emoji: "🍲",
      enStyle: "Savory Simmer Bowl",
      deStyle: "Herzhafte Schmorgemüse-Bowl",
      enAdd: ["Vegetable broth", "Thyme", "Black pepper"],
      deAdd: ["Gemüsebrühe", "Thymian", "Schwarzer Pfeffer"],
      enSteps: (list, extras) => [
        `Chop ${list} and sweat gently with a splash of oil for 4 minutes.`,
        `Deglaze with ${extras} and simmer until tender and glossy.`,
        `Spoon into bowls and finish with cracked pepper.`
      ],
      deSteps: (list, extras) => [
        `${list} zerkleinern und mit wenig Öl ca. 4 Minuten anschwitzen.`,
        `Mit ${extras} ablöschen und sanft gar ziehen lassen.`,
        `In Schalen anrichten und mit frisch gemahlenem Pfeffer abschmecken.`
      ]
    },
    {
      emoji: "🔥",
      enStyle: "Charred Garlic Toss",
      deStyle: "Knoblauch-Schwenkpfanne",
      enAdd: ["Garlic cloves", "Chili flakes", "Parsley"],
      deAdd: ["Knoblauchzehen", "Chiliflocken", "Petersilie"],
      enSteps: (list, extras) => [
        `Cut ${list} into bite-sized pieces and heat a wide skillet over high heat.`,
        `Toss ${list} with ${extras} until lightly charred on the edges.`,
        `Remove from heat, adjust salt, and serve immediately.`
      ],
      deSteps: (list, extras) => [
        `${list} mundgerecht schneiden und eine weite Pfanne stark erhitzen.`,
        `${list} mit ${extras} schwenken, bis leichte Röststellen entstehen.`,
        `Von der Hitze nehmen, mit Salz abschmecken und sofort servieren.`
      ]
    }
  ];

  const currentLang = () => {
    const sel = $("langSelect");
    const val = sel?.value || store.get("mpd_lang") || document.documentElement.lang || "en";
    return LANGS.includes(val) ? val : "en";
  };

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

  const localizeIng = ing => {
    const raw = String(ing || "").trim();
    if (!raw) return "";
    const entry = ING_LABELS[raw.toLowerCase()];
    return entry ? (entry[currentLang()] || entry.en || raw) : raw;
  };

  const localizeSteps = steps => {
    if (!steps) return [];
    if (Array.isArray(steps)) return steps;
    if (typeof steps === "object") return steps[currentLang()] || steps.de || steps.en || [];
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

  const QUICK_INGREDIENTS = [
    { key: "pasta", emoji: "🍝", label: { en: "Pasta", de: "Nudeln", fr: "Pâtes", it: "Pasta", tr: "Makarna", ar: "معكرونة" } },
    { key: "tomatoes", emoji: "🍅", label: { en: "Tomatoes", de: "Tomaten", fr: "Tomates", it: "Pomodori", tr: "Domates", ar: "طماطم" } },
    { key: "chicken", emoji: "🍗", label: { en: "Chicken", de: "Hähnchen", fr: "Poulet", it: "Pollo", tr: "Tavuk", ar: "دجاج" } },
    { key: "rice", emoji: "🍚", label: { en: "Rice", de: "Reis", fr: "Riz", it: "Riso", tr: "Pirinç", ar: "أرز" } },
    { key: "eggs", emoji: "🥚", label: { en: "Eggs", de: "Eier", fr: "Œufs", it: "Uova", tr: "Yumurta", ar: "بيض" } },
    { key: "spinach", emoji: "🥬", label: { en: "Spinach", de: "Spinat", fr: "Épinards", it: "Spinaci", tr: "Ispanak", ar: "سبانخ" } }
  ];

  const DEFAULT_RECIPES = [
    {
      id: "r1",
      title: { en: "Crispy Pan Pasta", de: "Knusprige Pfannen-Pasta" },
      emoji: "🍝",
      time: 15,
      kcal: 480,
      cat: "Quick & easy",
      diet: ["Gluten-free"],
      isSuggestion: true,
      ingredients: ["Pasta", "Tomatoes", "Olive oil", "Onion", "Lemon"],
      steps: {
        en: ["Boil pasta until al dente.", "Sauté onion and tomatoes in olive oil.", "Toss pasta in pan with lemon juice and serve."],
        de: ["Nudeln bissfest kochen.", "Zwiebel und Tomaten in Olivenöl anbraten.", "Nudeln mit Zitronensaft schwenken und servieren."]
      }
    },
    {
      id: "r2",
      title: { en: "Golden Chicken & Rice Wok", de: "Goldener Hähnchen-Reis-Wok" },
      emoji: "🥢",
      time: 20,
      kcal: 510,
      cat: "Asian",
      diet: ["Gluten-free"],
      isSuggestion: true,
      ingredients: ["Chicken", "Rice", "Carrots", "Ginger"],
      steps: {
        en: ["Cook rice and slice carrots.", "Sear chicken, carrots, and ginger in a hot pan.", "Serve warm over rice."],
        de: ["Reis kochen und Karotten schneiden.", "Hähnchen, Karotten und Ingwer scharf anbraten.", "Warm über dem Reis anrichten."]
      }
    },
    {
      id: "r3",
      title: { en: "Spinach & Egg Skillet", de: "Spinat-Eier-Pfanne" },
      emoji: "🥬",
      time: 15,
      kcal: 330,
      cat: "Quick & easy",
      diet: ["Vegetarian", "Gluten-free"],
      isSuggestion: true,
      ingredients: ["Eggs", "Spinach", "Onion", "Olive oil"],
      steps: {
        en: ["Sauté onion and wilt spinach in olive oil.", "Crack in eggs and cover until set.", "Season and serve."],
        de: ["Zwiebel und Spinat in Olivenöl anbraten.", "Eier hineinschlagen und zugedeckt stocken lassen.", "Abschmecken und servieren."]
      }
    }
  ];

  const state = {
    selectedIngs: new Set(store.get("mpd_selected_ings", []) || []),
    generatedRecipes: store.get(GENERATED_POOL_KEY, []) || [],
    customRecipes: store.get("mpd_custom_recipes", []) || [],
    activeRecipeIds: null,
    plan: store.get("mpd_plan", {}) || {},
    shopping: store.get("mpd_shopping", []) || [],
    pantry: store.get("mpd_pantry", [{ id: "p1", name: "Olive oil", qty: "500 ml", cat: "Pantry" }]) || [],
    posts: store.get("mpd_posts", [{ id: "n1", text: "Meal-prep tip: cook grains and chop veggies in batches." }]) || []
  };

  const DEFAULT_IDS = new Set(DEFAULT_RECIPES.map(r => r.id));
  const allRecipes = () => [...DEFAULT_RECIPES, ...state.generatedRecipes, ...state.customRecipes];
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

  const getFilteredRecipes = () => {
    const all = allRecipes();
    if (Array.isArray(state.activeRecipeIds)) {
      const idSet = new Set(state.activeRecipeIds);
      const matched = all.filter(r => idSet.has(r.id));
      if (matched.length) return matched;
    }

    const searchText = String($("ingredientInput")?.value || "").trim().toLowerCase();
    const tokens = parseIngredients(searchText).map(x => x.toLowerCase());
    const dietVal = $("diet")?.value || "all";
    const timeVal = $("time")?.value || "all";
    const catVal = $("cuisine")?.value || "all";

    return all.filter(r => {
      if (dietVal !== "all" && !(r.diet || []).includes(dietVal)) return false;
      if (timeVal !== "all" && Number(r.time || 0) > Number(timeVal)) return false;
      if (catVal !== "all" && r.cat !== catVal) return false;

      const hay = `${recipeTitle(r)} ${(r.ingredients || []).join(" ")} ${(r.ingredients || []).map(localizeIng).join(" ")} ${r.cat || ""}`.toLowerCase();
      if (state.selectedIngs.size > 0 && ![...state.selectedIngs].some(k => hay.includes(k))) return false;
      if (tokens.length > 0 && !tokens.every(tok => hay.includes(tok))) return false;
      return true;
    });
  };

  const createRecipeFromIngredients = (rawText, variantIndex = 0) => {
    const items = parseIngredients(rawText);
    if (!items.length) return null;
    const lang = currentLang();
    const prof = INGREDIENT_PROFILES[variantIndex % INGREDIENT_PROFILES.length];
    const round = Math.floor(variantIndex / INGREDIENT_PROFILES.length);

    const styleName = lang === "de" ? prof.deStyle : prof.enStyle;
    const extraList = lang === "de" ? prof.deAdd : prof.enAdd;
    const rotatedItems = items.map((_, i) => items[(i + round) % items.length]);
    const leadItem = rotatedItems[0];
    const mainList = rotatedItems.join(", ");
    const extrasText = extraList.join(", ");
    const title = round > 0
      ? `${leadItem} — ${styleName} (${round + 1})`
      : `${leadItem} — ${styleName}`;

    const mergedIngs = [...rotatedItems];
    extraList.forEach(ex => {
      if (!mergedIngs.some(i => i.toLowerCase() === ex.toLowerCase())) {
        mergedIngs.push(ex);
      }
    });

    return {
      id: `ing_${Date.now()}_${variantIndex}_${Math.floor(Math.random() * 1000)}`,
      title,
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

  const buildNextVarietyRecipe = index => {
    const lang = currentLang();
    const concept = VARIETY_CONCEPTS[index % VARIETY_CONCEPTS.length];
    const cycle = Math.floor(index / VARIETY_CONCEPTS.length);
    const baseTitle = concept.title[lang] || concept.title.en;
    const title = cycle > 0 ? `${baseTitle} (${lang === "de" ? "Variante" : "Twist"} ${cycle + 1})` : baseTitle;
    const ings = concept.ingredients[lang] || concept.ingredients.en;
    const steps = concept.steps[lang] || concept.steps.en;

    return {
      id: `gen_${Date.now()}_${index}_${Math.floor(Math.random() * 1000)}`,
      title,
      emoji: concept.emoji,
      time: concept.time + (cycle % 3) * 3,
      kcal: concept.kcal + (cycle % 4) * 20,
      cat: concept.cat,
      diet: [],
      ingredients: ings,
      steps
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

  const updateSelectedCount = () => {
    const el = $("selectedCount");
    if (el) el.textContent = String(state.selectedIngs.size);
  };

  const renderQuickTags = () => {
    const wrap = $("quickTags");
    if (!wrap) return;
    const lang = currentLang();
    wrap.innerHTML = QUICK_INGREDIENTS.map(item => {
      const sel = state.selectedIngs.has(item.key) ? "selected" : "";
      return `<button type="button" class="chip ${sel}" data-ing="${item.key}">${item.emoji} ${item.label[lang] || item.label.en}</button>`;
    }).join("");

    wrap.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-ing");
        if (!key) return;
        state.activeRecipeIds = null;
        if (state.selectedIngs.has(key)) state.selectedIngs.delete(key);
        else state.selectedIngs.add(key);
        store.set("mpd_selected_ings", [...state.selectedIngs]);
        updateSelectedCount();
        renderQuickTags();
        renderRecipes();
      });
    });
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    const countEl = $("recipeCount");
    if (!grid) return;

    const list = getFilteredRecipes();
    if (countEl) countEl.textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Zutaten eingeben und „Rezeptvorschläge anzeigen“ drücken." : "Enter ingredients and click Show recipe suggestions."}</div></div>`;
      return;
    }

    grid.innerHTML = list.map(r => {
      const canDel = !DEFAULT_IDS.has(r.id);
      return `
        <article class="recipe-card" data-id="${r.id}">
          ${canDel ? `<button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>` : ""}
          <div class="noimg">${r.emoji || "🍽️"}</div>
          <div class="recipe-body">
            <h3>${recipeTitle(r)}</h3>
            <div class="recipe-meta">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal</div>
            <div class="recipe-ings"><b>${t("ingredientsLbl")}:</b> ${(r.ingredients || []).map(localizeIng).join(", ")}</div>
            <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
          </div>
        </article>
      `;
    }).join("");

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
        store.set("mpd_custom_recipes", state.customRecipes);
        renderRecipes();
      });
    });

    grid.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = allRecipes().find(x => x.id === btn.getAttribute("data-open"));
        if (!rec) return;
        const stepsHtml = localizeSteps(rec.steps).map(s => `<li>${s}</li>`).join("");
        openModal(
          `${rec.emoji || "🍽️"} ${recipeTitle(rec)}`,
          `
          <div class="field">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).map(localizeIng).join(", ")}</div>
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

  const generateFromCurrentPrompt = () => {
    const now = Date.now();
    if (now - lastGenerateTs < 120) return;
    lastGenerateTs = now;

    const searchInp = $("ingredientInput");
    const raw = String(searchInp?.value || "").trim();
    const chipLabels = [...state.selectedIngs].map(k => localizeIng(k));
    const source = raw || chipLabels.join(", ");

    if (!source) {
      toast(currentLang() === "de" ? "Bitte zuerst Zutaten eingeben oder auswählen." : "Please enter or select ingredients first.");
      return;
    }

    if ($("diet")) $("diet").value = "all";
    if ($("time")) $("time").value = "all";
    if ($("cuisine")) $("cuisine").value = "all";

    const created = createRecipeFromIngredients(source, state.customRecipes.length);
    if (created) {
      state.customRecipes.unshift(created);
      store.set("mpd_custom_recipes", state.customRecipes);
      state.activeRecipeIds = [created.id];
      renderRecipes();
      toast(currentLang() === "de" ? `Erstellt: ${recipeTitle(created)}` : `Created: ${recipeTitle(created)}`);
    }
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let pickedFile = null;

    openModal(
      t("scanTitle"),
      `
      <div class="field">
        <div class="hint">${lang === "de" ? "Lade ein Foto hoch (oder gib Zutaten an), um ein Rezept zu erstellen." : "Upload a photo (or enter ingredients) to create a recipe."}</div>
        <label>${lang === "de" ? "Foto oder Datei hochladen" : "Upload photo or file"}
          <input id="scanFileInput" type="file" accept="image/*" capture="environment">
        </label>
        <div id="scanPreviewWrap" style="display:none; margin-top:6px;">
          <img id="scanPreviewImg" alt="Preview" style="max-width:100%; max-height:160px; border-radius:10px; object-fit:cover; display:block;">
        </div>
        <label>${lang === "de" ? "Zutaten im Bild (optional)" : "Ingredients in photo (optional)"}
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Tomaten, Spinat, Zwiebeln" : "e.g. tomatoes, spinach, onions"}">
        </label>
        <label>${t("geminiKeyLbl")}
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>
        <button type="button" class="primary-btn" id="btnRunScan">${lang === "de" ? "Rezept erstellen" : "Create Recipe"}</button>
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

      if (!baseSource && !pickedFile) {
        if (msgEl) {
          msgEl.textContent = lang === "de"
            ? "Bitte zuerst ein Foto hochladen oder Zutaten eingeben."
            : "Please upload a photo or enter ingredients first.";
        }
        return;
      }

      if (!apiKey || !pickedFile) {
        const rec = createRecipeFromIngredients(baseSource || fileLabel, state.customRecipes.length);
        if (rec) {
          state.customRecipes.unshift(rec);
          store.set("mpd_custom_recipes", state.customRecipes);
          state.activeRecipeIds = [rec.id];
          renderRecipes();
          closeModal();
          toast(lang === "de" ? `Rezept erstellt: ${recipeTitle(rec)}` : `Recipe created: ${recipeTitle(rec)}`);
        }
        return;
      }

      try {
        if (msgEl) msgEl.textContent = lang === "de" ? "KI analysiert Bild…" : "AI analyzing photo…";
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
                  { text: `Identify the food ingredients in this photo and create one recipe in ${lang === "de" ? "German" : "English"}. Return JSON: {"title":"...","ingredients":["..."],"steps":["..."]}` }
                ]
              }]
            })
          }
        );
        const json = await res.json();
        const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
        const parsed = JSON.parse(txt);
        const aiRec = {
          id: `ai_${Date.now()}`,
          title: parsed.title || `${baseSource} ${lang === "de" ? "Pfanne" : "Skillet"}`,
          emoji: "🥗",
          time: 20,
          kcal: 430,
          cat: "Quick & easy",
          diet: [],
          ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : parseIngredients(baseSource),
          steps: Array.isArray(parsed.steps) ? parsed.steps : []
        };
        state.customRecipes.unshift(aiRec);
        store.set("mpd_custom_recipes", state.customRecipes);
        state.activeRecipeIds = [aiRec.id];
        renderRecipes();
        closeModal();
        toast(lang === "de" ? `Rezept erstellt: ${recipeTitle(aiRec)}` : `Recipe created: ${recipeTitle(aiRec)}`);
      } catch {
        const fallback = createRecipeFromIngredients(baseSource || fileLabel, state.customRecipes.length);
        if (fallback) {
          state.customRecipes.unshift(fallback);
          store.set("mpd_custom_recipes", state.customRecipes);
          state.activeRecipeIds = [fallback.id];
          renderRecipes();
          closeModal();
          toast(lang === "de" ? `Rezept erstellt: ${recipeTitle(fallback)}` : `Recipe created: ${recipeTitle(fallback)}`);
        }
      }
    });
  };

  const triggerVoiceInput = () => {
    const lang = currentLang();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const manual = window.prompt(
        lang === "de"
          ? "Spracherkennung hier nicht verfügbar. Zutaten eingeben:"
          : "Voice recognition unavailable here. Enter ingredients:"
      );
      if (manual && manual.trim()) {
        const inp = $("ingredientInput");
        if (inp) inp.value = manual.trim();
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
      toast(lang === "de" ? "🎤 Höre zu… Zutaten sprechen" : "🎤 Listening… speak ingredients");
      rec.onresult = ev => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        const inp = $("ingredientInput");
        if (inp && transcript) {
          inp.value = transcript;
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
      const searchInp = $("ingredientInput");
      const typed = String(searchInp?.value || "").trim();
      const chipLabels = [...state.selectedIngs].map(k => localizeIng(k));
      const activeSource = typed || chipLabels.join(", ");
      const lang = currentLang();

      const nextIndex = state.generatedRecipes.length + state.customRecipes.length;
      const newRec = activeSource
        ? createRecipeFromIngredients(activeSource, nextIndex)
        : buildNextVarietyRecipe(nextIndex);

      if (newRec) {
        state.generatedRecipes.unshift(newRec);
        store.set(GENERATED_POOL_KEY, state.generatedRecipes);

        const currentShown = getFilteredRecipes().map(r => r.id);
        state.activeRecipeIds = [newRec.id, ...currentShown.filter(id => id !== newRec.id)];
        renderRecipes();
        toast(lang === "de" ? `Neu hinzugefügt: ${recipeTitle(newRec)}` : `Added: ${recipeTitle(newRec)}`);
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
    updateSelectedCount();
    renderQuickTags();
    renderRecipes();
    renderBottomNav();
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectIntenseDashboardStyles();
    try { bindEvents(); } catch {}
    try { refreshAll(); } catch {}
  });
})();
