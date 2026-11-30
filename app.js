(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const GENERATED_POOL_KEY = "mpd_generated_recipes";
  const CUSTOM_RECIPES_KEY = "mpd_custom_recipes";
  const INTENSE_STYLE_ID = "mpd_intense_dashboard_theme";

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach(trk => trk.stop());
      } catch {}
      activeCameraStream = null;
    }
  };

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

        .tab { display: none !important; }
        .tab.active { display: block !important; }

        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(0, 0, 0, 0.82) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }

        .modal-card {
          background: #12101d !important;
          color: #ffffff !important;
          border: 1.5px solid #ff4d7d !important;
          border-radius: 16px !important;
          padding: 16px !important;
          max-width: 520px !important;
          width: 100% !important;
          max-height: 88vh !important;
          overflow-y: auto !important;
        }

        .modal-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 10px !important;
          margin-bottom: 12px !important;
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

        #ingredientInput, #shopInput, input[type="text"], input[type="number"], input[type="password"], select, textarea {
          background-color: #09090e !important;
          color: #ffffff !important;
          border: 1.5px solid #ff5c8a !important;
          border-radius: 10px !important;
          padding: 8px 10px !important;
          box-shadow: none !important;
        }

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

        .mpd-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
        }

        .mpd-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .mpd-item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(13, 12, 20, 0.92);
          border: 1px solid #2b263d;
        }

        .mpd-cancel-btn {
          background: rgba(255, 59, 92, 0.22) !important;
          color: #ff94a8 !important;
          border: 1px solid #ff4d7d !important;
          border-radius: 8px !important;
          padding: 6px 10px !important;
          cursor: pointer !important;
          font-size: 12px !important;
          font-weight: 700 !important;
        }

        .mpd-cam-box {
          border: 1px solid #ff5c8a;
          border-radius: 12px;
          padding: 10px;
          background: #090910;
          display: flex;
          flex-direction: column;
          gap: 8px;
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
    ingPh: ["Enter ingredients or a cooking description (e.g. chicken, bell pepper, garlic, or Minestrone)", "Zutaten oder Kochbeschreibung eingeben (z. B. Hähnchen, Paprika, Knoblauch oder Minestrone)", "Entrez des ingrédients ou une description...", "Inserisci ingredienti o una descrizione...", "Malzeme veya tarif açıklaması girin...", "أدخل المكونات أو وصف الطبخ..."],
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
    shoppingTitle: ["Shopping List", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş Listesi", "قائمة التسوق"],
    shopPh: ["Add item (e.g. milk, onions, 2 kg potatoes)", "Artikel eingeben (z. B. Milch, Zwiebeln, 2 kg Kartoffeln)", "Ajouter un article...", "Aggiungi articolo...", "Ürün ekleyin...", "أضف عنصراً..."],
    copy: ["Copy", "Kopieren", "Copier", "Copia", "Kopyala", "نسخ"],
    clearDone: ["Clear done", "Erledigte löschen", "Supprimer faits", "Rimuovi completati", "Tamamlananları sil", "حذف المكتمل"],
    clear: ["Clear", "Leeren", "Effacer", "Svuota", "Temizle", "مسح"],
    plannerTitle: ["Meal Plan", "Wochenplan", "Planning repas", "Piano pasti", "Yemek Planı", "خطة الوجبات"],
    plannerDesc: ["Type your own meal for any day or pick a recipe, then send ingredients to your shopping list.", "Gib für jeden Tag ein eigenes Gericht ein oder wähle ein Rezept und sende Zutaten auf die Einkaufsliste.", "Saisissez votre repas ou choisissez une recette.", "Inserisci il tuo pasto o scegli una ricetta.", "Her gün kendi yemeğinizi yazın veya tarif seçin.", "اكتب وجبتك الخاصة لأي يوم أو اختر وصفة."],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    action: ["Action", "Aktion", "Action", "Azione", "İşlem", "إجراء"],
    communityHint: ["Save your own cooking notes and tips.", "Speichere eigene Kochtipps und Notizen.", "Enregistrez vos notes et astuces de cuisine.", "Salva i tuoi appunti e consigli di cucina.", "Kendi pişirme notlarınızı ve ipuçlarınızı kaydedin.", "احفظ ملاحظاتك ونصائحك في الطبخ."],
    toShopping: ["To Shopping List", "Auf Einkaufsliste", "Vers liste de courses", "Alla lista spesa", "Alışveriş Listesine", "إلى قائمة التسوق"],
    add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
    item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
    qty: ["Qty", "Menge", "Qté", "Qtà", "Miktar", "الكمية"],
    cat: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    addPantry: ["+ Add item", "+ Eintrag", "+ Ajouter", "+ Aggiungi", "+ Ekle", "+ إضافة"],
    addPost: ["+ New note", "+ Neue Notiz", "+ Nouvelle note", "+ Nuova nota", "+ Yeni not", "+ ملاحظة جديدة"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات المطبخ"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (saved locally for AI cooking)", "Gemini API-Key (lokal gespeichert für KI-Kochen)", "Clé API Gemini (enregistrée localement)", "Chiave API Gemini (salvata in locale)", "Gemini API Anahtarı (yerel kaydedilir)", "مفتاح Gemini API (يُحفظ محلياً)"],
    geminiKeyPh: ["AIzaSy... (for smart AI recipes & scan)", "AIzaSy... (für echte KI-Rezepte & Scan)", "AIzaSy...", "AIzaSy...", "AIzaSy...", "AIzaSy..."]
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
    "gulasch", "minestrone", "was", "brauche", "ich", "zum", "kochen", "fuer", "für", "rezept", "wie", "macht", "man", "mit", "und"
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
    stopCameraStream();
    const modal = $("modal");
    const titleEl = $("modalTitle");
    const bodyEl = $("modalBody");
    if (!modal || !titleEl || !bodyEl) return;
    titleEl.textContent = String(title || "");
    bodyEl.innerHTML = String(html || "");
    modal.classList.add("open");
  };

  const closeModal = () => {
    stopCameraStream();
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

  // Splits ingredient lists cleanly across commas, slashes, newlines, and conjunctions ("and", "und", "with", "mit")
  const parseIngredients = rawText => {
    const clean = String(rawText || "").trim();
    if (!clean) return [];
    const normalized = clean
      .replace(/\s+(?:and|und|with|mit)\s+/gi, ", ")
      .replace(/[\n\r;/]+/g, ",");
    const parts = normalized.split(",").map(s => s.trim()).filter(Boolean);
    const seen = new Set();
    const out = [];
    parts.forEach(part => {
      const low = part.toLowerCase();
      if (seen.has(low)) return;
      seen.add(low);
      out.push(part.charAt(0).toUpperCase() + part.slice(1));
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
    el.textContent = String(parseIngredients(raw).length);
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
        const tokens = parseIngredients(searchText).map(x => x.toLowerCase());
        if (tokens.length > 0 && !tokens.some(tok => hay.includes(tok))) return false;
      }
      return true;
    });
  };

  // Calls Gemini API when a key is saved so the AI creates tailored recipes from real ingredients/descriptions
  const callGeminiForRecipes = async (promptText, outLang, count = 3, avoidTitles = []) => {
    const apiKey = String(store.get("mpd_gemini_key") || "").trim();
    if (!apiKey) return null;

    const langName = outLang === "de" ? "German" : "English";
    const avoidClause = avoidTitles.length
      ? `Do NOT repeat these recipe titles: ${avoidTitles.join("; ")}.`
      : "";

    const prompt = [
      `You are a practical chef assistant. Given the user's ingredients or cooking request: "${promptText}".`,
      `Treat each ingredient or cooking detail individually—never mash unrelated items together as a single chopped item.`,
      `Create ${count} distinct, realistic recipes in ${langName}. ${avoidClause}`,
      `Respond strictly with valid JSON in this exact shape: {"recipes":[{"title":"...","emoji":"🍽️","time":25,"kcal":480,"cat":"Quick & easy","ingredients":["..."],"steps":["Step 1...","Step 2..."]}]}`
    ].join(" ");

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const rawText = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "")
        .replace(/```json|```/gi, "")
        .trim();
      const firstBrace = rawText.indexOf("{");
      const lastBrace = rawText.lastIndexOf("}");
      if (firstBrace === -1 || lastBrace === -1) return null;
      const parsed = JSON.parse(rawText.slice(firstBrace, lastBrace + 1));
      if (!Array.isArray(parsed.recipes) || !parsed.recipes.length) return null;

      return parsed.recipes.slice(0, count).map((item, idx) => ({
        id: `ai_${Date.now()}_${idx}_${Math.floor(Math.random() * 10000)}`,
        title: String(item.title || `${promptText} #${idx + 1}`).trim(),
        lang: outLang,
        emoji: String(item.emoji || "👨‍🍳").trim(),
        time: Number(item.time) || 25,
        kcal: Number(item.kcal) || 460,
        cat: String(item.cat || "Quick & easy").trim(),
        diet: [],
        ingredients: Array.isArray(item.ingredients) && item.ingredients.length
          ? item.ingredients.map(String)
          : parseIngredients(promptText),
        steps: Array.isArray(item.steps) && item.steps.length
          ? item.steps.map(String)
          : []
      }));
    } catch {
      return null;
    }
  };

  // Builds distinct, ingredient-aware recipes when no API key is set or as fallback
  const composeDynamicRecipes = (sourceText, outLang, batchSize = 3, offset = 0, existingTitles = new Set()) => {
    const items = parseIngredients(sourceText);
    const primary = items[0] || sourceText.trim();
    const secondary = items[1] || (outLang === "de" ? "Zwiebel & Knoblauch" : "Onion & garlic");
    const extraItems = items.slice(1);
    const allGiven = items.length ? items : [sourceText.trim()];

    const approaches = outLang === "de"
      ? [
          {
            emoji: "🍳",
            label: `${primary} mit ${secondary} angebraten`,
            time: 20,
            kcal: 440,
            cat: "Quick & easy",
            ings: [...allGiven, "Salz", "Pfeffer"],
            steps: [
              `Jede Zutat einzeln vorbereiten: ${allGiven.join(", ")} passend schneiden oder abmessen.`,
              `${primary} zuerst separat anrösten oder anbraten, damit es sein eigenes Aroma entfaltet.`,
              `${extraItems.length ? `${extraItems.join(", ")} nacheinander je nach Garzeit zugeben` : "Gewürze und Würze zugeben"}, mit Salz und Pfeffer abschmecken und servieren.`
            ]
          },
          {
            emoji: "🍲",
            label: `Sämiger Topf mit ${allGiven.slice(0, 3).join(", ")}`,
            time: 35,
            kcal: 510,
            cat: "Comfort",
            ings: [...allGiven, "Brühe", "Kräuter"],
            steps: [
              `${allGiven.join(", ")} einzeln putzen und auf einheitliche Gargröße bringen.`,
              `Die festeren Zutaten zuerst in einem Topf ansetzen, dann mit etwas Brühe ablöschen.`,
              `Sanft köcheln lassen, bis alles gar ist, und mit Kräutern verfeinern.`
            ]
          },
          {
            emoji: "🥗",
            label: `Frische Bowl mit ${primary} & ${secondary}`,
            time: 15,
            kcal: 380,
            cat: "Quick & easy",
            ings: [...allGiven, "Kräuter", "Gewürze"],
            steps: [
              `${allGiven.join(", ")} getrennt voneinander zubereiten (waschen, garen oder anbraten).`,
              `In einer Schüssel anrichten, sodass jede Komponente ihre eigene Textur behält.`,
              `Mit Kräutern und Gewürzen nach Geschmack abrunden.`
            ]
          },
          {
            emoji: "🔥",
            label: `Überbackene Variante mit ${allGiven.slice(0, 2).join(" & ")}`,
            time: 30,
            kcal: 540,
            cat: "Comfort",
            ings: [...allGiven, "Gewürze"],
            steps: [
              `${allGiven.join(", ")} vorbereiten und kurz vorgaren, falls nötig.`,
              `Zutaten in einer Form schichten und würzen.`,
              `Bei mittlerer Hitze durchziehen lassen, bis alles heiß und aromatisch ist.`
            ]
          }
        ]
      : [
          {
            emoji: "🍳",
            label: `Pan-Seared ${primary} with ${secondary}`,
            time: 20,
            kcal: 440,
            cat: "Quick & easy",
            ings: [...allGiven, "Salt", "Black pepper"],
            steps: [
              `Prep each item on its own: ${allGiven.join(", ")} cut or portioned according to how it cooks.`,
              `Sear or toast ${primary} first so it develops its own flavor rather than steaming.`,
              `Add ${extraItems.length ? extraItems.join(", ") : "seasonings"} in stages based on cooking time, season with salt and pepper, and serve.`
            ]
          },
          {
            emoji: "🍲",
            label: `Simmered Pot with ${allGiven.slice(0, 3).join(", ")}`,
            time: 35,
            kcal: 510,
            cat: "Comfort",
            ings: [...allGiven, "Broth", "Herbs"],
            steps: [
              `Prepare ${allGiven.join(", ")} individually so denser items get more cooking time than delicate ones.`,
              `Build the base in a pot first, then add broth to simmer gently.`,
              `Cook until tender and finish with herbs and seasoning.`
            ]
          },
          {
            emoji: "🥗",
            label: `Composed Bowl with ${primary} & ${secondary}`,
            time: 15,
            kcal: 380,
            cat: "Quick & easy",
            ings: [...allGiven, "Herbs", "Seasoning"],
            steps: [
              `Cook or prep ${allGiven.join(", ")} separately so each ingredient keeps its own texture.`,
              `Arrange in a bowl with clear contrast between ingredients.`,
              `Season to taste and serve.`
            ]
          },
          {
            emoji: "🔥",
            label: `Baked Style with ${allGiven.slice(0, 2).join(" & ")}`,
            time: 30,
            kcal: 540,
            cat: "Comfort",
            ings: [...allGiven, "Seasoning"],
            steps: [
              `Prep ${allGiven.join(", ")} and pre-cook anything that needs extra heat.`,
              `Layer the ingredients with seasoning in an oven or covered pan dish.`,
              `Heat through until tender and aromatic.`
            ]
          }
        ];

    const created = [];
    let idx = offset;
    let guard = 0;
    while (created.length < batchSize && guard < 16) {
      guard++;
      const ap = approaches[idx % approaches.length];
      const round = Math.floor(idx / approaches.length);
      const title = round > 0 ? `${ap.label} (${round + 1})` : ap.label;
      idx++;
      if (existingTitles.has(title.toLowerCase())) continue;
      existingTitles.add(title.toLowerCase());

      created.push({
        id: `gen_${Date.now()}_${created.length}_${Math.floor(Math.random() * 10000)}`,
        title,
        lang: outLang,
        emoji: ap.emoji,
        time: ap.time + (round * 5),
        kcal: ap.kcal + (round * 25),
        cat: ap.cat,
        diet: [],
        ingredients: ap.ings,
        steps: ap.steps
      });
    }
    return created;
  };

  const addShoppingItem = (name, cat = "General") => {
    const cleanName = String(name || "").trim();
    if (!cleanName) return;
    state.shopping.unshift({
      id: `shop_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      name: cleanName,
      cat: String(cat || "General").trim() || "General",
      done: false
    });
    store.set("mpd_shopping", state.shopping);
  };

  const renderShoppingTab = () => {
    const listEl = $("shoppingList");
    if (!listEl) return;
    const lang = currentLang();
    listEl.className = "mpd-list";

    if (!state.shopping.length) {
      listEl.innerHTML = `<div class="hint">${lang === "de" ? "Noch keine Einträge auf der Einkaufsliste." : "No items on your shopping list yet."}</div>`;
      return;
    }

    listEl.innerHTML = state.shopping.map(it => `
      <div class="mpd-item-card">
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; flex:1;">
          <input type="checkbox" data-shop-toggle="${it.id}" ${it.done ? "checked" : ""}>
          <span style="${it.done ? "text-decoration:line-through; opacity:0.65;" : ""}">
            <b>${it.name}</b> <small style="opacity:0.75;">[${it.cat}]</small>
          </span>
        </label>
        <button type="button" class="mpd-cancel-btn" data-shop-del="${it.id}">${lang === "de" ? "Entfernen" : "Cancel"}</button>
      </div>
    `).join("");

    listEl.querySelectorAll("[data-shop-toggle]").forEach(cb => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-shop-toggle");
        state.shopping = state.shopping.map(x => x.id === id ? { ...x, done: cb.checked } : x);
        store.set("mpd_shopping", state.shopping);
        renderShoppingTab();
      });
    });

    listEl.querySelectorAll("[data-shop-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-shop-del");
        state.shopping = state.shopping.filter(x => x.id !== id);
        store.set("mpd_shopping", state.shopping);
        renderShoppingTab();
      });
    });
  };

  const renderPlannerTab = () => {
    const grid = $("week");
    if (!grid) return;
    const lang = currentLang();
    const days = lang === "de"
      ? ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const recs = allRecipes();
    const recOptions = `<option value="">${lang === "de" ? "— Rezept wählen —" : "— Select recipe —"}</option>` +
      recs.map(r => `<option value="${r.id}">${recipeTitle(r)}</option>`).join("");

    grid.innerHTML = days.map(day => {
      const entry = state.plan?.[day];
      const customMeal = typeof entry === "string" && !recs.some(r => r.id === entry)
        ? entry
        : (entry?.customMeal || "");
      const assignedRec = typeof entry === "string"
        ? recs.find(r => r.id === entry)
        : recs.find(r => r.id === entry?.recipeId);
      const displayMeal = customMeal || (assignedRec ? `${assignedRec.emoji || "🍽️"} ${recipeTitle(assignedRec)}` : "");

      return `
        <div class="card" style="padding:12px; margin-bottom:10px;">
          <div class="mpd-row" style="justify-content:space-between;">
            <b>${day}</b>
            ${displayMeal ? `<button type="button" class="mpd-cancel-btn" data-plan-clear="${day}">${lang === "de" ? "Abbrechen" : "Cancel"}</button>` : ""}
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <input type="text" data-plan-input="${day}" value="${customMeal}" placeholder="${lang === "de" ? "Eigenes Gericht eingeben..." : "Type your own meal..."}" style="flex:1; min-width:150px;">
            <button type="button" class="primary-btn inline" data-plan-save="${day}">${lang === "de" ? "Speichern" : "Save"}</button>
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <select data-plan-select="${day}" style="flex:1; min-width:160px;">${recOptions}</select>
          </div>
          ${displayMeal ? `<div class="hint" style="margin-top:8px;"><b>${lang === "de" ? "Geplant:" : "Planned:"}</b> ${displayMeal}</div>` : ""}
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-plan-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        const day = btn.getAttribute("data-plan-save");
        const inp = grid.querySelector(`[data-plan-input="${day}"]`);
        const val = String(inp?.value || "").trim();
        if (!val) return;
        state.plan[day] = { customMeal: val, recipeId: "" };
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
        toast(lang === "de" ? `Gespeichert: ${val}` : `Saved: ${val}`);
      });
    });

    grid.querySelectorAll("[data-plan-input]").forEach(inp => {
      inp.addEventListener("keydown", ev => {
        if (ev.key === "Enter" && !ev.isComposing) {
          ev.preventDefault();
          const day = inp.getAttribute("data-plan-input");
          grid.querySelector(`[data-plan-save="${day}"]`)?.click();
        }
      });
    });

    grid.querySelectorAll("[data-plan-select]").forEach(sel => {
      const day = sel.getAttribute("data-plan-select");
      const entry = state.plan?.[day];
      sel.value = typeof entry === "string" ? entry : (entry?.recipeId || "");
      sel.addEventListener("change", () => {
        if (sel.value) state.plan[day] = { customMeal: "", recipeId: sel.value };
        else delete state.plan[day];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });

    grid.querySelectorAll("[data-plan-clear]").forEach(btn => {
      btn.addEventListener("click", () => {
        const day = btn.getAttribute("data-plan-clear");
        delete state.plan[day];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });
  };

  const openAddPantryModal = () => {
    const lang = currentLang();
    openModal(
      t("addPantry"),
      `
      <div class="mpd-list">
        <label>${t("item")}
          <input id="mpdPanName" type="text" placeholder="${lang === "de" ? "z. B. Zwiebeln" : "e.g. Onions"}">
        </label>
        <label>${t("qty")}
          <input id="mpdPanQty" type="text" placeholder="${lang === "de" ? "z. B. 500 g" : "e.g. 500 g"}">
        </label>
        <label>${t("cat")}
          <input id="mpdPanCat" type="text" placeholder="${lang === "de" ? "z. B. Gemüse" : "e.g. Produce"}">
        </label>
        <div class="mpd-row" style="margin-top:6px;">
          <button type="button" class="primary-btn" id="mpdPanSave">${t("add")}</button>
          <button type="button" class="mpd-cancel-btn" id="mpdPanCancel">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );
    $("mpdPanCancel")?.addEventListener("click", closeModal);
    $("mpdPanSave")?.addEventListener("click", () => {
      const name = String($("mpdPanName")?.value || "").trim();
      const qty = String($("mpdPanQty")?.value || "1").trim() || "1";
      const cat = String($("mpdPanCat")?.value || "General").trim() || "General";
      if (!name) return;
      state.pantry.unshift({ id: `pan_${Date.now()}`, name, qty, cat });
      store.set("mpd_pantry", state.pantry);
      closeModal();
      renderPantryTab();
      toast(lang === "de" ? `Hinzugefügt: ${name}` : `Added: ${name}`);
    });
  };

  const renderPantryTab = () => {
    const tbody = $("pantryList");
    if (!tbody) return;
    const lang = currentLang();

    if (!state.pantry.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="hint">${lang === "de" ? "Noch keine Vorräte eingetragen." : "No pantry items added yet."}</td></tr>`;
      return;
    }

    tbody.innerHTML = state.pantry.map(p => `
      <tr>
        <td><b>${p.name}</b></td>
        <td>${p.qty}</td>
        <td>${p.cat}</td>
        <td><button type="button" class="mpd-cancel-btn" data-pantry-del="${p.id}">${lang === "de" ? "Löschen" : "Cancel"}</button></td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-pantry-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pantry-del");
        state.pantry = state.pantry.filter(x => x.id !== id);
        store.set("mpd_pantry", state.pantry);
        renderPantryTab();
      });
    });
  };

  const openAddNoteModal = () => {
    const lang = currentLang();
    openModal(
      t("addPost"),
      `
      <div class="mpd-list">
        <label>${t("communityTitle")}
          <textarea id="mpdNoteInput" rows="3" placeholder="${lang === "de" ? "Notiz oder Kochtipp eingeben..." : "Write a note or cooking tip..."}"></textarea>
        </label>
        <div class="mpd-row" style="margin-top:6px;">
          <button type="button" class="primary-btn" id="mpdNoteSave">${t("add")}</button>
          <button type="button" class="mpd-cancel-btn" id="mpdNoteCancel">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );
    $("mpdNoteCancel")?.addEventListener("click", closeModal);
    $("mpdNoteSave")?.addEventListener("click", () => {
      const text = String($("mpdNoteInput")?.value || "").trim();
      if (!text) return;
      state.posts.unshift({ id: `note_${Date.now()}`, text });
      store.set("mpd_posts", state.posts);
      closeModal();
      renderTipsTab();
      toast(lang === "de" ? "Notiz gespeichert" : "Note saved");
    });
  };

  const renderTipsTab = () => {
    const box = $("posts");
    if (!box) return;
    const lang = currentLang();

    if (!state.posts.length) {
      box.innerHTML = `<div class="card"><div class="hint">${lang === "de" ? "Noch keine Notizen vorhanden." : "No notes yet."}</div></div>`;
      return;
    }

    box.innerHTML = state.posts.map(n => `
      <div class="mpd-item-card">
        <span>${n.text}</span>
        <button type="button" class="mpd-cancel-btn" data-note-del="${n.id}">${lang === "de" ? "Löschen" : "Cancel"}</button>
      </div>
    `).join("");

    box.querySelectorAll("[data-note-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-note-del");
        state.posts = state.posts.filter(x => x.id !== id);
        store.set("mpd_posts", state.posts);
        renderTipsTab();
      });
    });
  };

  const openCustomRecipeModal = () => {
    const lang = currentLang();
    openModal(
      t("addCustomRecipe"),
      `
      <div class="mpd-list">
        <label>${lang === "de" ? "Rezeptname" : "Recipe title"}
          <input id="mpdCustTitle" type="text" placeholder="${lang === "de" ? "z. B. Omas Pfanne" : "e.g. Grandma's Skillet"}">
        </label>
        <label>${t("ingredientsLbl")}
          <input id="mpdCustIngs" type="text" placeholder="${lang === "de" ? "z. B. Kartoffeln, Zwiebeln, Öl" : "e.g. Potatoes, onions, oil"}">
        </label>
        <label>${t("stepsLbl")}
          <textarea id="mpdCustSteps" rows="3" placeholder="${lang === "de" ? "Schritte eingeben..." : "Enter preparation steps..."}"></textarea>
        </label>
        <div class="mpd-row" style="margin-top:6px;">
          <button type="button" class="primary-btn" id="mpdCustSave">${t("add")}</button>
          <button type="button" class="mpd-cancel-btn" id="mpdCustCancel">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );
    $("mpdCustCancel")?.addEventListener("click", closeModal);
    $("mpdCustSave")?.addEventListener("click", () => {
      const title = String($("mpdCustTitle")?.value || "").trim();
      if (!title) return;
      const ings = parseIngredients($("mpdCustIngs")?.value || title);
      const steps = String($("mpdCustSteps")?.value || "")
        .split(/\n+/)
        .map(s => s.trim())
        .filter(Boolean);
      const rec = {
        id: `cust_${Date.now()}`,
        title,
        lang: resolveOutputLang(`${title} ${ings.join(" ")}`),
        emoji: "🍽️",
        time: 25,
        kcal: 450,
        cat: "Quick & easy",
        diet: [],
        ingredients: ings,
        steps: steps.length ? steps : [title]
      };
      state.customRecipes = [rec, ...state.customRecipes];
      store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
      state.activeRecipeIds = [rec.id, ...(state.activeRecipeIds || [])];
      closeModal();
      renderRecipes();
      toast(lang === "de" ? "Rezept hinzugefügt" : "Recipe added");
    });
  };

  const openTimerModal = () => {
    const lang = currentLang();
    openModal(
      t("timerTitle"),
      `
      <div class="mpd-list">
        <div class="mpd-row">
          <input id="mpdTimerMin" type="number" min="1" max="180" value="10" style="width:90px;">
          <span>${lang === "de" ? "Minuten" : "minutes"}</span>
          <button type="button" class="primary-btn" id="mpdTimerStart">${lang === "de" ? "Starten" : "Start"}</button>
          <button type="button" class="mpd-cancel-btn" id="mpdTimerClose">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
        <div id="mpdTimerDisplay" style="font-size:24px; font-weight:800; margin-top:8px;">—</div>
      </div>
      `
    );
    let interval = null;
    const stopTimer = () => { if (interval) clearInterval(interval); interval = null; };
    $("mpdTimerClose")?.addEventListener("click", () => { stopTimer(); closeModal(); });
    $("mpdTimerStart")?.addEventListener("click", () => {
      stopTimer();
      let sec = Math.max(1, Number($("mpdTimerMin")?.value || 10)) * 60;
      const disp = $("mpdTimerDisplay");
      const tick = () => {
        const m = String(Math.floor(sec / 60)).padStart(2, "0");
        const s = String(sec % 60).padStart(2, "0");
        if (disp) disp.textContent = `${m}:${s}`;
        if (sec <= 0) {
          stopTimer();
          toast(lang === "de" ? "⏰ Timer abgelaufen!" : "⏰ Timer finished!");
          return;
        }
        sec--;
      };
      tick();
      interval = setInterval(tick, 1000);
    });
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
    const shopCat = $("shopCat");
    if (shopCat) {
      const prev = shopCat.value;
      const cats = lang === "de"
        ? ["Allgemein", "Gemüse", "Fleisch & Fisch", "Vorrat"]
        : ["General", "Produce", "Meat & Fish", "Pantry"];
      shopCat.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join("");
      if (prev && [...shopCat.options].some(o => o.value === prev)) shopCat.value = prev;
    }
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
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben einzelne Zutaten oder eine Kochbeschreibung ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients or a cooking description above and click Show recipe suggestions."}</div></div>`;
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
          <div class="mpd-list">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).join(", ")}</div>
            ${stepsHtml ? `<div><b>${t("stepsLbl")}:</b><ol style="margin:6px 0 0; padding-left:20px;">${stepsHtml}</ol></div>` : ""}
          </div>
          `
        );
      });
    });
  };

  const switchTab = target => {
    document.body.setAttribute("data-tab", target);
    document.querySelectorAll(".tab").forEach(sec => sec.classList.toggle("active", sec.id === `tab-${target}`));
    renderBottomNav();
    renderPlannerTab();
    renderShoppingTab();
    renderPantryTab();
    renderTipsTab();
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
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab-btn")));
    });
  };

  let lastGenerateTs = 0;

  const generateBatchForSource = async (source, batchSize = 3, appendToCurrent = false) => {
    const outLang = resolveOutputLang(source);
    const currentShown = appendToCurrent ? getFilteredRecipes() : [];
    const existingTitles = new Set(currentShown.map(r => recipeTitle(r).toLowerCase()));
    const offset = appendToCurrent
      ? currentShown.length + state.customRecipes.length + state.generatedRecipes.length
      : 0;

    toast(outLang === "de" ? "Rezepte werden erstellt…" : "Generating recipes…");

    const aiList = await callGeminiForRecipes(source, outLang, batchSize, [...existingTitles]);
    let createdList = [];

    if (aiList && aiList.length) {
      createdList = aiList.filter(r => {
        const low = recipeTitle(r).toLowerCase();
        if (existingTitles.has(low)) return false;
        existingTitles.add(low);
        return true;
      });
    }

    if (createdList.length < batchSize) {
      const needed = batchSize - createdList.length;
      const extra = composeDynamicRecipes(source, outLang, needed, offset + createdList.length, existingTitles);
      createdList = [...createdList, ...extra];
    }

    if (!createdList.length) {
      toast(outLang === "de" ? "Keine weiteren Varianten gefunden." : "No additional variations found.");
      return;
    }

    if (appendToCurrent) {
      state.generatedRecipes = [...createdList, ...state.generatedRecipes];
      store.set(GENERATED_POOL_KEY, state.generatedRecipes);
      state.activeRecipeIds = [
        ...currentShown.map(r => r.id),
        ...createdList.map(r => r.id)
      ];
    } else {
      state.customRecipes = [...createdList, ...state.customRecipes];
      store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
      state.activeRecipeIds = createdList.map(r => r.id);
    }

    renderRecipes();
    toast(
      outLang === "de"
        ? `${createdList.length} Rezepte bereit`
        : `${createdList.length} recipes ready`
    );
  };

  const generateFromCurrentPrompt = () => {
    const now = Date.now();
    if (now - lastGenerateTs < 120) return;
    lastGenerateTs = now;

    const source = String($("ingredientInput")?.value || "").trim();
    if (!source) {
      toast(currentLang() === "de" ? "Bitte zuerst Zutaten oder eine Beschreibung eingeben." : "Please enter ingredients or a description first.");
      return;
    }

    if ($("diet")) $("diet").value = "all";
    if ($("time")) $("time").value = "all";
    if ($("cuisine")) $("cuisine").value = "all";

    generateBatchForSource(source, 3, false);
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let pickedFile = null;
    let capturedDataUrl = "";

    openModal(
      t("scanTitle"),
      `
      <div class="mpd-list">
        <div class="hint">${lang === "de" ? "Nutze die Live-Kamera, lade ein Foto hoch oder gib Zutaten ein." : "Use live camera, upload a photo file, or enter ingredients."}</div>

        <div class="mpd-cam-box">
          <div class="mpd-row">
            <button type="button" class="primary-btn" id="btnStartCam">${lang === "de" ? "📷 Kamera starten" : "📷 Start Camera"}</button>
            <button type="button" class="iconbtn" id="btnSnapCam">${lang === "de" ? "Foto aufnehmen" : "Take Photo"}</button>
            <button type="button" class="mpd-cancel-btn" id="btnStopCam">${lang === "de" ? "Kamera aus" : "Stop Camera"}</button>
          </div>
          <video id="scanVideo" autoplay playsinline muted style="display:none; width:100%; max-height:200px; border-radius:10px; background:#000; object-fit:cover;"></video>
          <canvas id="scanCanvas" style="display:none;"></canvas>
        </div>

        <label>${lang === "de" ? "Bilddatei hochladen" : "Upload image file"}
          <input id="scanFileInput" type="file" accept="image/*">
        </label>

        <div id="scanPreviewWrap" style="display:none; margin-top:4px;">
          <img id="scanPreviewImg" alt="Preview" style="max-width:100%; max-height:160px; border-radius:10px; object-fit:cover; display:block;">
        </div>

        <label>${lang === "de" ? "Zutaten / Beschreibung (optional)" : "Ingredients / description (optional)"}
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Champignons, Zucchini, Knoblauch" : "e.g. mushrooms, zucchini, garlic"}">
        </label>

        <label>${t("geminiKeyLbl")}
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>

        <div class="mpd-row">
          <button type="button" class="primary-btn" id="btnRunScan">${lang === "de" ? "3 Rezepte erstellen" : "Create 3 Recipes"}</button>
          <button type="button" class="mpd-cancel-btn" id="btnCancelScan">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
        <div id="scanMsg" class="hint"></div>
      </div>
      `
    );

    const msgEl = $("scanMsg");
    const wrapEl = $("scanPreviewWrap");
    const imgEl = $("scanPreviewImg");
    const vidEl = $("scanVideo");
    const canEl = $("scanCanvas");

    $("btnStartCam")?.addEventListener("click", async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (msgEl) msgEl.textContent = lang === "de" ? "Live-Kamera hier nicht unterstützt; nutze Datei-Upload." : "Live camera unavailable here; use file upload.";
        return;
      }
      try {
        stopCameraStream();
        activeCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (vidEl) {
          vidEl.srcObject = activeCameraStream;
          vidEl.style.display = "block";
        }
        if (msgEl) msgEl.textContent = lang === "de" ? "Kamera aktiv." : "Camera active.";
      } catch {
        if (msgEl) msgEl.textContent = lang === "de" ? "Kamera-Zugriff verweigert oder kein Gerät gefunden." : "Camera permission denied or no camera found.";
      }
    });

    $("btnSnapCam")?.addEventListener("click", () => {
      if (!vidEl || !canEl || !activeCameraStream) {
        if (msgEl) msgEl.textContent = lang === "de" ? "Starte zuerst die Kamera." : "Start the camera first.";
        return;
      }
      canEl.width = vidEl.videoWidth || 640;
      canEl.height = vidEl.videoHeight || 480;
      const ctx = canEl.getContext("2d");
      ctx?.drawImage(vidEl, 0, 0, canEl.width, canEl.height);
      capturedDataUrl = canEl.toDataURL("image/jpeg", 0.85);
      pickedFile = null;
      if (imgEl && wrapEl) {
        imgEl.src = capturedDataUrl;
        wrapEl.style.display = "block";
      }
      stopCameraStream();
      if (vidEl) vidEl.style.display = "none";
      if (msgEl) msgEl.textContent = lang === "de" ? "Foto aufgenommen." : "Photo captured.";
    });

    $("btnStopCam")?.addEventListener("click", () => {
      stopCameraStream();
      if (vidEl) vidEl.style.display = "none";
    });

    $("btnCancelScan")?.addEventListener("click", closeModal);

    $("scanFileInput")?.addEventListener("change", ev => {
      pickedFile = ev.target?.files?.[0] || null;
      capturedDataUrl = "";
      if (pickedFile) {
        stopCameraStream();
        if (vidEl) vidEl.style.display = "none";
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

      const manualText = String($("scanManualIngs")?.value || "").trim();
      const fileLabel = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const baseSource = manualText || fileLabel || (capturedDataUrl ? (lang === "de" ? "Zutaten vom Foto" : "Photo ingredients") : "");
      const outLang = resolveOutputLang(baseSource);

      if (!baseSource && !pickedFile && !capturedDataUrl) {
        if (msgEl) {
          msgEl.textContent = outLang === "de"
            ? "Bitte zuerst ein Foto aufnehmen/hochladen oder Zutaten eingeben."
            : "Please capture/upload a photo or enter ingredients first.";
        }
        return;
      }

      const imageBase64 = capturedDataUrl
        ? capturedDataUrl.split(",")[1] || ""
        : (pickedFile ? await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || "").split(",")[1] || "");
            r.onerror = reject;
            r.readAsDataURL(pickedFile);
          }) : "");

      const mimeType = capturedDataUrl ? "image/jpeg" : (pickedFile?.type || "image/jpeg");

      if (!apiKey || !imageBase64) {
        await generateBatchForSource(baseSource, 3, false);
        closeModal();
        return;
      }

      try {
        if (msgEl) msgEl.textContent = outLang === "de" ? "KI analysiert Bild…" : "AI analyzing photo…";
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{
                parts: [
                  { inlineData: { mimeType, data: imageBase64 } },
                  { text: `Identify each food ingredient in this photo separately and create 3 distinct recipes in ${outLang === "de" ? "German" : "English"}. Return JSON: {"recipes":[{"title":"...","emoji":"🥗","time":20,"kcal":420,"cat":"Quick & easy","ingredients":["..."],"steps":["..."]}]}` }
                ]
              }]
            })
          }
        );
        const json = await res.json();
        const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
        const firstBrace = txt.indexOf("{");
        const lastBrace = txt.lastIndexOf("}");
        const parsed = firstBrace !== -1 && lastBrace !== -1 ? JSON.parse(txt.slice(firstBrace, lastBrace + 1)) : {};
        const list = Array.isArray(parsed.recipes) && parsed.recipes.length
          ? parsed.recipes.slice(0, 3).map((item, idx) => ({
              id: `ai_${Date.now()}_${idx}`,
              title: item.title || `${baseSource} #${idx + 1}`,
              lang: outLang,
              emoji: item.emoji || "🥗",
              time: Number(item.time) || (20 + idx * 5),
              kcal: Number(item.kcal) || (420 + idx * 30),
              cat: item.cat || "Quick & easy",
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
        await generateBatchForSource(baseSource, 3, false);
        closeModal();
      } catch {
        await generateBatchForSource(baseSource, 3, false);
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
          ? "Spracherkennung hier nicht verfügbar. Zutaten oder Beschreibung eingeben:"
          : "Voice recognition unavailable here. Enter ingredients or description:"
      );
      if (manual && manual.trim()) {
        const inp = $("ingredientInput");
        if (inp) inp.value = manual.trim();
        updateTypedCount();
        generateFromCurrentPrompt();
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
      rec.onerror = ev => {
        const reason = ev?.error ? ` (${ev.error})` : "";
        toast(
          lang === "de"
            ? `Mikrofon fehlgeschlagen${reason}. Prüfe Browser- & Windows-Mikrofonrechte.`
            : `Microphone failed${reason}. Check browser & Windows mic permissions.`
        );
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
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten oder eine Beschreibung eingeben." : "Please enter ingredients or a description first.");
        return;
      }
      generateBatchForSource(source, 3, true);
    });

    $("btnAddRecipe")?.addEventListener("click", e => {
      e.preventDefault();
      openCustomRecipeModal();
    });
    $("btnAskAi")?.addEventListener("click", e => {
      e.preventDefault();
      const q = window.prompt(
        currentLang() === "de"
          ? "Welche Zutaten oder Kochbeschreibung möchte die KI verarbeiten?"
          : "What ingredients or cooking description should the AI work with?"
      );
      if (q && q.trim()) {
        if ($("ingredientInput")) $("ingredientInput").value = q.trim();
        updateTypedCount();
        generateBatchForSource(q.trim(), 3, false);
      }
    });

    $("btnAddShop")?.addEventListener("click", e => {
      e.preventDefault();
      const name = String($("shopInput")?.value || "").trim();
      const cat = String($("shopCat")?.value || "General").trim() || "General";
      if (!name) return;
      addShoppingItem(name, cat);
      if ($("shopInput")) $("shopInput").value = "";
      renderShoppingTab();
    });
    $("shopInput")?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        $("btnAddShop")?.click();
      }
    });
    $("btnClearChecked")?.addEventListener("click", e => {
      e.preventDefault();
      state.shopping = state.shopping.filter(x => !x.done);
      store.set("mpd_shopping", state.shopping);
      renderShoppingTab();
    });
    $("btnCopyList")?.addEventListener("click", async e => {
      e.preventDefault();
      const txt = state.shopping.map(x => `${x.done ? "[x]" : "[ ]"} ${x.name} [${x.cat}]`).join("\n");
      try {
        await navigator.clipboard?.writeText(txt);
        toast(currentLang() === "de" ? "Kopiert" : "Copied");
      } catch {
        toast(txt || "Empty");
      }
    });

    $("btnPlanToShop")?.addEventListener("click", e => {
      e.preventDefault();
      const recs = allRecipes();
      Object.entries(state.plan || {}).forEach(([day, entry]) => {
        if (typeof entry === "string") {
          const rec = recs.find(x => x.id === entry);
          if (rec) (rec.ingredients || []).forEach(ing => addShoppingItem(ing, rec.cat || day));
          else addShoppingItem(entry, day);
        } else if (entry?.recipeId) {
          const rec = recs.find(x => x.id === entry.recipeId);
          (rec?.ingredients || []).forEach(ing => addShoppingItem(ing, rec?.cat || day));
        } else if (entry?.customMeal) {
          addShoppingItem(entry.customMeal, day);
        }
      });
      renderShoppingTab();
      toast(currentLang() === "de" ? "Einträge auf Einkaufsliste übertragen" : "Sent meal items to shopping list");
    });
    $("btnClearPlan")?.addEventListener("click", e => {
      e.preventDefault();
      state.plan = {};
      store.set("mpd_plan", state.plan);
      renderPlannerTab();
    });

    $("btnAddPantry")?.addEventListener("click", e => {
      e.preventDefault();
      openAddPantryModal();
    });
    $("btnAddPost")?.addEventListener("click", e => {
      e.preventDefault();
      openAddNoteModal();
    });

    $("btnTimer")?.addEventListener("click", e => {
      e.preventDefault();
      openTimerModal();
    });
    $("btnTheme")?.addEventListener("click", e => {
      e.preventDefault();
      document.documentElement.classList.toggle("dark");
      toast(currentLang() === "de" ? "Ansicht aktualisiert" : "Theme toggled");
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
    renderPlannerTab();
    renderShoppingTab();
    renderPantryTab();
    renderTipsTab();
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectIntenseDashboardStyles();
    try { bindEvents(); } catch {}
    try { refreshAll(); } catch {}
  });
})();
