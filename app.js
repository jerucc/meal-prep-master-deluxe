(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const GENERATED_POOL_KEY = "mpd_generated_recipes";
  const CUSTOM_RECIPES_KEY = "mpd_custom_recipes";
  const STYLE_ID = "mpd_clean_ui_theme";

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach(trk => trk.stop());
      } catch {}
      activeCameraStream = null;
    }
  };

  const injectCleanStyles = () => {
    try {
      document.getElementById(STYLE_ID)?.remove();
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        :root, :root.dark, .dark {
          color-scheme: dark;
        }

        html, body {
          background-color: #06060b !important;
          background-image: radial-gradient(circle at top, #1b0d24 0%, #06060b 65%) !important;
          color: #f6f5fa !important;
          margin: 0 !important;
          padding-bottom: 76px !important;
          overflow-x: hidden !important;
        }

        .tab { display: none !important; }
        .tab.active { display: block !important; }

        header, .topbar, .app-header {
          background-color: rgba(10, 10, 18, 0.94) !important;
          border-bottom: 1px solid rgba(255, 77, 125, 0.35) !important;
          padding: 10px 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
        }

        .hero, .hero-card, .search-hero, .card {
          background: rgba(16, 15, 28, 0.92) !important;
          border: 1px solid rgba(255, 77, 125, 0.4) !important;
          border-radius: 16px !important;
          padding: 16px !important;
          color: #f6f5fa !important;
        }

        input[type="text"],
        input[type="number"],
        input[type="password"],
        select,
        textarea {
          background-color: #0b0b13 !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 92, 138, 0.55) !important;
          border-radius: 10px !important;
          padding: 9px 11px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }

        button, .iconbtn, .primary-btn, .suggest-btn {
          cursor: pointer !important;
          border-radius: 10px !important;
          font-weight: 600 !important;
        }

        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(90deg, #ff9f00 0%, #ffb703 100%) !important;
          color: #120b00 !important;
          border: none !important;
          padding: 9px 14px !important;
        }

        .iconbtn, #btnAddRecipe, #btnAskAi, #btnGenerateMore {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 77, 125, 0.45) !important;
          padding: 8px 12px !important;
        }

        .recipes-grid, #recipes {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)) !important;
          gap: 14px !important;
          margin-top: 12px !important;
        }

        .recipe-card {
          position: relative !important;
          background: rgba(15, 14, 26, 0.95) !important;
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
          border-radius: 16px !important;
          padding: 14px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }

        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 999px !important;
          background: rgba(255, 59, 92, 0.2) !important;
          color: #ff8da3 !important;
          border: 1px solid rgba(255, 77, 125, 0.5) !important;
        }

        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(3, 3, 7, 0.84) !important;
          backdrop-filter: blur(8px) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }

        .modal-card {
          background: rgba(15, 14, 25, 0.97) !important;
          color: #f7f6fb !important;
          border: 1px solid rgba(255, 77, 125, 0.45) !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 460px !important;
          width: 100% !important;
          max-height: 88vh !important;
          overflow-y: auto !important;
        }

        .modal-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 12px !important;
          padding-bottom: 10px !important;
          margin-bottom: 14px !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
        }

        .scan-stack {
          display: flex !important;
          flex-direction: column !important;
          gap: 12px !important;
        }

        .scan-section {
          background: rgba(255, 255, 255, 0.03) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          border-radius: 12px !important;
          padding: 12px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }

        .scan-field-label {
          display: flex !important;
          flex-direction: column !important;
          gap: 6px !important;
          font-size: 12.5px !important;
          font-weight: 600 !important;
          color: #d8d2e8 !important;
        }

        .scan-toolbar {
          display: flex !important;
          align-items: center !important;
          gap: 8px !important;
          flex-wrap: wrap !important;
        }

        .scan-btn-secondary {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 77, 125, 0.45) !important;
          padding: 8px 12px !important;
          font-size: 12.5px !important;
        }

        .scan-btn-primary {
          background: linear-gradient(90deg, #ff9f00 0%, #ffb703 100%) !important;
          color: #110b00 !important;
          border: none !important;
          padding: 9px 14px !important;
          font-size: 13px !important;
          font-weight: 800 !important;
          flex: 1 !important;
        }

        .scan-btn-ghost {
          background: transparent !important;
          color: #c8c0dc !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          padding: 9px 12px !important;
          font-size: 12.5px !important;
        }

        .scan-footer {
          display: flex !important;
          align-items: center !important;
          gap: 10px !important;
          margin-top: 4px !important;
        }

        .scan-status {
          font-size: 12px !important;
          color: #b7aed0 !important;
          min-height: 16px !important;
        }

        .mpd-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .mpd-list { display: flex; flex-direction: column; gap: 10px; }
        .mpd-item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(14, 13, 24, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .mpd-cancel-btn {
          background: rgba(255, 59, 92, 0.2) !important;
          color: #ff94a8 !important;
          border: 1px solid #ff4d7d !important;
          padding: 6px 10px !important;
          font-size: 12px !important;
        }

        #bottomNav {
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          background: rgba(9, 9, 15, 0.96) !important;
          border-top: 1px solid rgba(255, 77, 125, 0.4) !important;
          display: flex !important;
          justify-content: space-around !important;
          padding: 8px 6px !important;
          z-index: 50 !important;
        }

        .bottom-btn {
          background: transparent !important;
          border: none !important;
          color: #b9b0cf !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          font-size: 11.5px !important;
          padding: 4px 8px !important;
        }

        .bottom-btn.active {
          color: #ff5c8a !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {}
  };

  injectCleanStyles();
  document.documentElement.classList.add("dark");

  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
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

  const LANGS = ["en", "de", "fr", "it", "tr", "ar"];

  const TEXTS = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "ASSISTANT CUISINE INTELLIGENT", "ASSISTENTE CUCINA", "AKILLI MUTFAK ASİSTANI", "مساعد الطبخ الذكي"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تريد أن تطبخ اليوم؟"],
    ingPh: ["Enter ingredients or a cooking description (e.g. chicken, garlic, or Minestrone)", "Zutaten oder Kochbeschreibung eingeben (z. B. Hähnchen, Knoblauch oder Minestrone)", "Entrez des ingrédients ou une description...", "Inserisci ingredienti o una descrizione...", "Malzeme veya tarif açıklaması girin...", "أدخل المكونات أو وصف الطبخ..."],
    suggestBtn: ["Show recipe suggestions", "Rezeptvorschläge anzeigen", "Voir des suggestions", "Mostra suggerimenti", "Tarif önerilerini göster", "عرض الاقتراحات"],
    dietLabel: ["Diet", "Ernährung", "Régime", "Dieta", "Diyet", "النظام الغذائي"],
    timeLabel: ["Max time", "Max. Zeit", "Temps max.", "Tempo max.", "Maks. süre", "الحد الأقصى للوقت"],
    catLabel: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    recipesTitle: ["Recipes & meals", "Rezepte & Gerichte", "Recettes et plats", "Ricette e piatti", "Tarifler ve yemekler", "الوصفات والأطباق"],
    askAiBtn: ["Ask AI", "KI fragen", "Demander à l'IA", "Chiedi all'IA", "Yapay Zekaya Sor", "اسأل الذكاء"],
    generateMore: ["Generate More", "Mehr generieren", "Générer plus", "Genera altre", "Daha fazla üret", "توليد المزيد"],
    addCustomRecipe: ["+ Custom recipe", "+ Eigenes Rezept", "+ Recette perso", "+ Ricetta", "+ Özel tarif", "+ وصفة مخصصة"],
    detailsCook: ["Details & cook", "Details & kochen", "Détails et cuisiner", "Dettagli e cucina", "Detaylar ve pişir", "التفاصيل والطهي"],
    ingredientsLbl: ["Ingredients", "Zutaten", "Ingrédients", "Ingredienti", "Malzemeler", "المكونات"],
    stepsLbl: ["Preparation", "Zubereitung", "Préparation", "Preparazione", "Hazırlanışı", "طريقة التحضير"],
    scanTitle: ["AI Scan", "KI-Scan", "Scan IA", "Scansione IA", "YZ Tarama", "مسح ذكي"],
    timerTitle: ["Timers", "Timer", "Minuteurs", "Timer", "Zamanlayıcı", "المؤقتات"],
    shoppingTitle: ["Shopping List", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş Listesi", "قائمة التسوق"],
    shopPh: ["Add item (e.g. onions, 2 kg potatoes)", "Artikel eingeben (z. B. Zwiebeln, 2 kg Kartoffeln)", "Ajouter un article...", "Aggiungi articolo...", "Ürün ekleyin...", "أضف عنصراً..."],
    copy: ["Copy", "Kopieren", "Copier", "Copia", "Kopyala", "نسخ"],
    clearDone: ["Clear done", "Erledigte löschen", "Supprimer faits", "Rimuovi completati", "Tamamlananları sil", "حذف المكتمل"],
    clear: ["Clear", "Leeren", "Effacer", "Svuota", "Temizle", "مسح"],
    plannerTitle: ["Meal Plan", "Wochenplan", "Planning repas", "Piano pasti", "Yemek Planı", "خطة الوجبات"],
    plannerDesc: ["Type a custom meal or select a recipe for any day.", "Gib ein eigenes Gericht ein oder wähle ein Rezept für jeden Tag.", "Saisissez un repas ou choisissez une recette.", "Inserisci un pasto o scegli una ricetta.", "Her gün bir yemek yazın veya tarif seçin.", "اكتب وجبة أو اختر وصفة لأي يوم."],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    action: ["Action", "Aktion", "Action", "Azione", "İşlem", "إجراء"],
    communityHint: ["Save your own cooking notes and tips.", "Speichere eigene Kochtipps und Notizen.", "Enregistrez vos notes de cuisine.", "Salva i tuoi appunti di cucina.", "Kendi pişirme notlarınızı kaydedin.", "احفظ ملاحظاتك ونصائحك."],
    add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
    item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
    qty: ["Qty", "Menge", "Qté", "Qtà", "Miktar", "الكمية"],
    cat: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    addPantry: ["+ Add item", "+ Eintrag", "+ Ajouter", "+ Aggiungi", "+ Ekle", "+ إضافة"],
    addPost: ["+ New note", "+ Neue Notiz", "+ Nouvelle note", "+ Nuova nota", "+ Yeni not", "+ ملاحظة جديدة"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (saved locally)", "Gemini API-Key (lokal gespeichert)", "Clé API Gemini", "Chiave API Gemini", "Gemini API Anahtarı", "مفتاح Gemini API"],
    geminiKeyPh: ["AIzaSy... (optional)", "AIzaSy... (optional)", "AIzaSy...", "AIzaSy...", "AIzaSy...", "AIzaSy..."]
  };

  const GERMAN_WORDS = new Set([
    "moehren", "möhren", "karotten", "zucchini", "aubergine", "champignons", "pilze",
    "zwiebeln", "zwiebel", "knoblauch", "kartoffeln", "kartoffel", "tomaten", "tomate",
    "spinat", "haehnchen", "hähnchen", "rindfleisch", "reis", "nudeln", "paprika",
    "gurke", "brokkoli", "linsen", "bohnen", "kraeuter", "kräuter", "olivenoel",
    "olivenöl", "pfeffer", "salz", "kaese", "käse", "milch", "eier", "butter",
    "minestrone", "gulasch", "was", "brauche", "ich", "zum", "kochen", "fuer", "für",
    "rezept", "wie", "macht", "man", "mit", "und"
  ]);

  const currentLang = () => {
    const val = $("langSelect")?.value || store.get("mpd_lang") || "en";
    return LANGS.includes(val) ? val : "en";
  };

  const langIdx = () => Math.max(0, LANGS.indexOf(currentLang()));

  const t = key => {
    const arr = TEXTS[key];
    return Array.isArray(arr) ? (arr[langIdx()] ?? arr[0]) : key;
  };

  const detectLang = text => {
    const low = String(text || "").trim().toLowerCase();
    if (!low) return currentLang();
    if (/[äöüß]/.test(low)) return "de";
    const tokens = low.replace(/[^\p{L}\s]+/gu, " ").split(/\s+/).filter(Boolean);
    if (tokens.some(w => GERMAN_WORDS.has(w))) return "de";
    return currentLang();
  };

  let toastTimer = null;
  const toast = msg => {
    const el = $("toast");
    if (!el) return;
    el.textContent = String(msg || "");
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 2400);
  };

  const openModal = (title, html) => {
    stopCameraStream();
    const modal = $("modal");
    if (!modal) return;
    if ($("modalTitle")) $("modalTitle").textContent = String(title || "");
    if ($("modalBody")) $("modalBody").innerHTML = String(html || "");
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

  const parseIngredients = raw => {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return [];
    const parts = cleaned
      .replace(/\s+(?:and|und|with|mit)\s+/gi, ", ")
      .replace(/[\n\r;/]+/g, ",")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
    const seen = new Set();
    return parts.filter(p => {
      const low = p.toLowerCase();
      if (seen.has(low)) return false;
      seen.add(low);
      return true;
    }).map(p => p.charAt(0).toUpperCase() + p.slice(1));
  };

  const updateCount = () => {
    const el = $("selectedCount");
    if (!el) return;
    const raw = String($("ingredientInput")?.value || "").trim();
    el.textContent = raw ? String(parseIngredients(raw).length) : "0";
  };

  const callGeminiRecipes = async (promptText, outLang, count = 3, avoidTitles = []) => {
    const apiKey = String(store.get("mpd_gemini_key") || "").trim();
    if (!apiKey) return null;

    const langLabel = outLang === "de" ? "German" : "English";
    const avoidStr = avoidTitles.length ? `Avoid these titles: ${avoidTitles.join(", ")}.` : "";
    const prompt = `Create ${count} distinct, realistic recipes in ${langLabel} for: "${promptText}". Treat each ingredient separately and match any dish name or cooking description accurately. ${avoidStr} Return valid JSON only: {"recipes":[{"title":"...","emoji":"🍽️","time":25,"kcal":450,"cat":"Quick & easy","ingredients":["..."],"steps":["..."]}]}`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const rawTxt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
      const i0 = rawTxt.indexOf("{");
      const i1 = rawTxt.lastIndexOf("}");
      if (i0 === -1 || i1 === -1) return null;
      const parsed = JSON.parse(rawTxt.slice(i0, i1 + 1));
      if (!Array.isArray(parsed.recipes) || !parsed.recipes.length) return null;

      return parsed.recipes.slice(0, count).map((item, i) => ({
        id: `ai_${Date.now()}_${i}_${Math.floor(Math.random() * 9999)}`,
        title: String(item.title || `${promptText} #${i + 1}`).trim(),
        emoji: String(item.emoji || "🍽️").trim(),
        time: Number(item.time) || 25,
        kcal: Number(item.kcal) || 450,
        cat: String(item.cat || "Quick & easy").trim(),
        ingredients: Array.isArray(item.ingredients) && item.ingredients.length ? item.ingredients.map(String) : parseIngredients(promptText),
        steps: Array.isArray(item.steps) && item.steps.length ? item.steps.map(String) : []
      }));
    } catch {
      return null;
    }
  };

  const composeTailoredRecipes = (sourceText, outLang, batchSize = 3, offset = 0, existingTitles = new Set()) => {
    const items = parseIngredients(sourceText);
    const list = items.length ? items : [sourceText.trim()];
    const main = list[0];
    const second = list[1] || (outLang === "de" ? "Zwiebel & Knoblauch" : "Onion & garlic");

    const modes = outLang === "de"
      ? [
          {
            emoji: "🍳",
            title: `${main} mit ${second} angebraten`,
            time: 20,
            kcal: 430,
            cat: "Quick & easy",
            ings: [...list, "Salz", "Pfeffer"],
            steps: [
              `${list.join(", ")} einzeln vorbereiten und passend zerkleinern.`,
              `${main} zuerst anbraten, dann die übrigen Zutaten nacheinander zugeben.`,
              `Mit Salz und Pfeffer abschmecken und warm servieren.`
            ]
          },
          {
            emoji: "🍲",
            title: `Sämiger Eintopf mit ${list.slice(0, 3).join(", ")}`,
            time: 35,
            kcal: 500,
            cat: "Comfort",
            ings: [...list, "Brühe", "Kräuter"],
            steps: [
              `Zutaten (${list.join(", ")}) vorbereiten und in einem Topf ansetzen.`,
              `Mit Brühe aufgießen und sanft köcheln lassen, bis alles gar ist.`,
              `Mit Kräutern verfeinern und anrichten.`
            ]
          },
          {
            emoji: "🥗",
            title: `Leichte Pfanne mit ${main} & ${second}`,
            time: 15,
            kcal: 370,
            cat: "Quick & easy",
            ings: [...list, "Gewürze"],
            steps: [
              `${list.join(", ")} schonend garen, damit jede Zutat ihre Struktur behält.`,
              `Nach Geschmack würzen und sofort servieren.`
            ]
          }
        ]
      : [
          {
            emoji: "🍳",
            title: `Pan-Seared ${main} with ${second}`,
            time: 20,
            kcal: 430,
            cat: "Quick & easy",
            ings: [...list, "Salt", "Black pepper"],
            steps: [
              `Prep ${list.join(", ")} individually according to how each item cooks.`,
              `Sear ${main} first, then add remaining ingredients in stages.`,
              `Season with salt and pepper and serve warm.`
            ]
          },
          {
            emoji: "🍲",
            title: `Simmered Pot with ${list.slice(0, 3).join(", ")}`,
            time: 35,
            kcal: 500,
            cat: "Comfort",
            ings: [...list, "Broth", "Herbs"],
            steps: [
              `Prepare ${list.join(", ")} and start the base in a pot.`,
              `Add broth and simmer gently until tender.`,
              `Finish with herbs and serve.`
            ]
          },
          {
            emoji: "🥗",
            title: `Light Skillet with ${main} & ${second}`,
            time: 15,
            kcal: 370,
            cat: "Quick & easy",
            ings: [...list, "Seasoning"],
            steps: [
              `Cook ${list.join(", ")} lightly so each ingredient keeps its texture.`,
              `Season to taste and serve.`
            ]
          }
        ];

    const out = [];
    let idx = offset;
    let guard = 0;
    while (out.length < batchSize && guard < 15) {
      guard++;
      const m = modes[idx % modes.length];
      const round = Math.floor(idx / modes.length);
      const title = round > 0 ? `${m.title} (${round + 1})` : m.title;
      idx++;
      if (existingTitles.has(title.toLowerCase())) continue;
      existingTitles.add(title.toLowerCase());
      out.push({
        id: `rec_${Date.now()}_${out.length}_${Math.floor(Math.random() * 9999)}`,
        title,
        emoji: m.emoji,
        time: m.time + round * 5,
        kcal: m.kcal + round * 25,
        cat: m.cat,
        ingredients: m.ings,
        steps: m.steps
      });
    }
    return out;
  };

  const getShownRecipes = () => {
    const all = allRecipes();
    if (!all.length) return [];
    if (Array.isArray(state.activeRecipeIds)) {
      const set = new Set(state.activeRecipeIds);
      const found = all.filter(r => set.has(r.id));
      if (found.length) return found;
    }
    const q = String($("ingredientInput")?.value || "").trim().toLowerCase();
    if (!q) return all;
    const tokens = parseIngredients(q).map(x => x.toLowerCase());
    return all.filter(r => {
      const hay = `${r.title || ""} ${(r.ingredients || []).join(" ")}`.toLowerCase();
      return tokens.some(tok => hay.includes(tok));
    });
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    if (!grid) return;
    const list = getShownRecipes();
    if ($("recipeCount")) $("recipeCount").textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben Zutaten oder eine Kochbeschreibung ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients or a cooking description above and click Show recipe suggestions."}</div></div>`;
      return;
    }

    grid.innerHTML = list.map(r => `
      <article class="recipe-card">
        <button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>
        <div style="font-size:28px;">${r.emoji || "🍽️"}</div>
        <h3 style="margin:0;">${r.title}</h3>
        <div style="font-size:12.5px; opacity:0.8;">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal</div>
        <div style="font-size:13px;"><b>${t("ingredientsLbl")}:</b> ${(r.ingredients || []).join(", ")}</div>
        <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
      </article>
    `).join("");

    grid.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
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
        const stepsList = Array.isArray(rec.steps) ? rec.steps.map(s => `<li>${s}</li>`).join("") : "";
        openModal(
          `${rec.emoji || "🍽️"} ${rec.title}`,
          `
          <div class="mpd-list">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).join(", ")}</div>
            ${stepsList ? `<div><b>${t("stepsLbl")}:</b><ol style="margin:6px 0 0; padding-left:20px;">${stepsList}</ol></div>` : ""}
          </div>
          `
        );
      });
    });
  };

  const generateRecipesForText = async (source, append = false) => {
    const outLang = detectLang(source);
    const current = append ? getShownRecipes() : [];
    const existing = new Set(current.map(r => String(r.title || "").toLowerCase()));
    const offset = append ? current.length + state.customRecipes.length + state.generatedRecipes.length : 0;

    toast(outLang === "de" ? "Rezepte werden erstellt…" : "Generating recipes…");

    const ai = await callGeminiRecipes(source, outLang, 3, [...existing]);
    let batch = ai ? ai.filter(r => {
      const low = String(r.title || "").toLowerCase();
      if (existing.has(low)) return false;
      existing.add(low);
      return true;
    }) : [];

    if (batch.length < 3) {
      batch = [...batch, ...composeTailoredRecipes(source, outLang, 3 - batch.length, offset + batch.length, existing)];
    }

    if (append) {
      state.generatedRecipes = [...batch, ...state.generatedRecipes];
      store.set(GENERATED_POOL_KEY, state.generatedRecipes);
      state.activeRecipeIds = [...current.map(r => r.id), ...batch.map(r => r.id)];
    } else {
      state.customRecipes = [...batch, ...state.customRecipes];
      store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
      state.activeRecipeIds = batch.map(r => r.id);
    }

    renderRecipes();
    renderPlannerTab();
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let pickedFile = null;
    let capturedDataUrl = "";

    openModal(
      t("scanTitle"),
      `
      <div class="scan-stack">
        <div class="scan-section">
          <div class="scan-toolbar">
            <button type="button" class="scan-btn-secondary" id="btnToggleCam">${lang === "de" ? "Kamera starten" : "Start Camera"}</button>
            <button type="button" class="scan-btn-secondary" id="btnSnapCam" style="display:none;">${lang === "de" ? "Foto aufnehmen" : "Capture Photo"}</button>
            <button type="button" class="scan-btn-secondary" id="btnPickFile">${lang === "de" ? "Bilddatei wählen" : "Choose Image"}</button>
            <input id="scanFileInput" type="file" accept="image/*" style="display:none;">
          </div>
          <div id="scanFileName" class="scan-status"></div>
          <video id="scanVideo" autoplay playsinline muted style="display:none; width:100%; max-height:190px; border-radius:10px; background:#050509; object-fit:cover;"></video>
          <canvas id="scanCanvas" style="display:none;"></canvas>
          <div id="scanPreviewWrap" style="display:none;">
            <img id="scanPreviewImg" alt="Preview" style="width:100%; max-height:170px; border-radius:10px; object-fit:cover; display:block;">
          </div>
        </div>

        <label class="scan-field-label">
          <span>${lang === "de" ? "Zutaten oder Kochbeschreibung (optional)" : "Ingredients or cooking description (optional)"}</span>
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Tomaten, Knoblauch, Basilikum" : "e.g. tomatoes, garlic, basil"}">
        </label>

        <label class="scan-field-label">
          <span>${t("geminiKeyLbl")}</span>
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>

        <div id="scanMsg" class="scan-status"></div>

        <div class="scan-footer">
          <button type="button" class="scan-btn-primary" id="btnRunScan">${lang === "de" ? "3 Rezepte erstellen" : "Create 3 Recipes"}</button>
          <button type="button" class="scan-btn-ghost" id="btnCancelScan">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );

    const msgEl = $("scanMsg");
    const fileNameEl = $("scanFileName");
    const fileInputEl = $("scanFileInput");
    const toggleCamBtn = $("btnToggleCam");
    const snapCamBtn = $("btnSnapCam");
    const wrapEl = $("scanPreviewWrap");
    const imgEl = $("scanPreviewImg");
    const vidEl = $("scanVideo");
    const canEl = $("scanCanvas");

    const setCamActive = active => {
      if (toggleCamBtn) toggleCamBtn.textContent = active ? (lang === "de" ? "Kamera stoppen" : "Stop Camera") : (lang === "de" ? "Kamera starten" : "Start Camera");
      if (snapCamBtn) snapCamBtn.style.display = active ? "inline-flex" : "none";
      if (vidEl) vidEl.style.display = active ? "block" : "none";
    };

    toggleCamBtn?.addEventListener("click", async () => {
      if (activeCameraStream) {
        stopCameraStream();
        setCamActive(false);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        if (msgEl) msgEl.textContent = lang === "de" ? "Keine Kamera verfügbar; wähle eine Bilddatei." : "No camera available; choose an image file.";
        return;
      }
      try {
        activeCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (vidEl) vidEl.srcObject = activeCameraStream;
        setCamActive(true);
      } catch {
        stopCameraStream();
        setCamActive(false);
        if (msgEl) msgEl.textContent = lang === "de" ? "Kamera blockiert oder nicht vorhanden." : "Camera blocked or unavailable.";
      }
    });

    snapCamBtn?.addEventListener("click", () => {
      if (!vidEl || !canEl || !activeCameraStream) return;
      canEl.width = vidEl.videoWidth || 640;
      canEl.height = vidEl.videoHeight || 480;
      canEl.getContext("2d")?.drawImage(vidEl, 0, 0, canEl.width, canEl.height);
      capturedDataUrl = canEl.toDataURL("image/jpeg", 0.85);
      pickedFile = null;
      if (fileNameEl) fileNameEl.textContent = lang === "de" ? "Foto aufgenommen" : "Photo captured";
      if (imgEl && wrapEl) { imgEl.src = capturedDataUrl; wrapEl.style.display = "block"; }
      stopCameraStream();
      setCamActive(false);
    });

    $("btnPickFile")?.addEventListener("click", () => fileInputEl?.click());
    $("btnCancelScan")?.addEventListener("click", closeModal);

    fileInputEl?.addEventListener("change", ev => {
      pickedFile = ev.target?.files?.[0] || null;
      capturedDataUrl = "";
      if (!pickedFile) return;
      stopCameraStream();
      setCamActive(false);
      if (fileNameEl) fileNameEl.textContent = pickedFile.name;
      if (wrapEl && imgEl) { imgEl.src = URL.createObjectURL(pickedFile); wrapEl.style.display = "block"; }
    });

    $("btnRunScan")?.addEventListener("click", async () => {
      const key = String($("scanKeyInput")?.value || "").trim();
      if (key) store.set("mpd_gemini_key", key);
      else store.del("mpd_gemini_key");

      const manual = String($("scanManualIngs")?.value || "").trim();
      const fileStem = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const source = manual || fileStem || (capturedDataUrl ? (lang === "de" ? "Zutaten vom Foto" : "Photo ingredients") : "");

      if (!source && !pickedFile && !capturedDataUrl) {
        if (msgEl) msgEl.textContent = lang === "de" ? "Bitte Bild wählen/aufnehmen oder Zutaten eingeben." : "Choose/capture an image or enter ingredients.";
        return;
      }

      const b64 = capturedDataUrl
        ? capturedDataUrl.split(",")[1] || ""
        : (pickedFile ? await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || "").split(",")[1] || "");
            r.onerror = reject;
            r.readAsDataURL(pickedFile);
          }) : "");

      if (key && b64) {
        try {
          if (msgEl) msgEl.textContent = lang === "de" ? "KI analysiert Foto…" : "AI analyzing photo…";
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { inlineData: { mimeType: capturedDataUrl ? "image/jpeg" : (pickedFile?.type || "image/jpeg"), data: b64 } },
                    { text: `Identify ingredients in this photo and create 3 recipes in ${detectLang(source) === "de" ? "German" : "English"}. Return JSON: {"recipes":[{"title":"...","emoji":"🥗","time":20,"kcal":420,"cat":"Quick & easy","ingredients":["..."],"steps":["..."]}]}` }
                  ]
                }]
              })
            }
          );
          const json = await res.json();
          const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
          const i0 = txt.indexOf("{");
          const i1 = txt.lastIndexOf("}");
          const parsed = i0 !== -1 && i1 !== -1 ? JSON.parse(txt.slice(i0, i1 + 1)) : {};
          if (Array.isArray(parsed.recipes) && parsed.recipes.length) {
            const list = parsed.recipes.slice(0, 3).map((item, idx) => ({
              id: `ai_${Date.now()}_${idx}`,
              title: item.title || `${source} #${idx + 1}`,
              emoji: item.emoji || "🥗",
              time: Number(item.time) || 20,
              kcal: Number(item.kcal) || 420,
              cat: item.cat || "Quick & easy",
              ingredients: Array.isArray(item.ingredients) ? item.ingredients : parseIngredients(source),
              steps: Array.isArray(item.steps) ? item.steps : []
            }));
            state.customRecipes = [...list, ...state.customRecipes];
            store.set(CUSTOM_RECIPES_KEY, state.customRecipes);
            state.activeRecipeIds = list.map(r => r.id);
            renderRecipes();
            closeModal();
            return;
          }
        } catch {}
      }

      await generateRecipesForText(source, false);
      closeModal();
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
    const opts = `<option value="">${lang === "de" ? "— Rezept wählen —" : "— Select recipe —"}</option>` +
      recs.map(r => `<option value="${r.id}">${r.title}</option>`).join("");

    grid.innerHTML = days.map(day => {
      const entry = state.plan?.[day];
      const custom = typeof entry === "string" && !recs.some(r => r.id === entry) ? entry : (entry?.customMeal || "");
      const rec = typeof entry === "string" ? recs.find(r => r.id === entry) : recs.find(r => r.id === entry?.recipeId);
      const shown = custom || (rec ? `${rec.emoji || "🍽️"} ${rec.title}` : "");
      return `
        <div class="card" style="margin-bottom:10px;">
          <div class="mpd-row" style="justify-content:space-between;">
            <b>${day}</b>
            ${shown ? `<button type="button" class="mpd-cancel-btn" data-pdel="${day}">${lang === "de" ? "Abbrechen" : "Cancel"}</button>` : ""}
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <input type="text" data-pinp="${day}" value="${custom}" placeholder="${lang === "de" ? "Eigenes Gericht..." : "Custom meal..."}" style="flex:1;">
            <button type="button" class="primary-btn" data-psave="${day}">${lang === "de" ? "Speichern" : "Save"}</button>
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <select data-psel="${day}" style="flex:1;">${opts}</select>
          </div>
          ${shown ? `<div class="hint" style="margin-top:6px;">${shown}</div>` : ""}
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-psave]").forEach(btn => {
      btn.addEventListener("click", () => {
        const day = btn.getAttribute("data-psave");
        const val = String(grid.querySelector(`[data-pinp="${day}"]`)?.value || "").trim();
        if (!val) return;
        state.plan[day] = { customMeal: val, recipeId: "" };
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });

    grid.querySelectorAll("[data-psel]").forEach(sel => {
      const day = sel.getAttribute("data-psel");
      const entry = state.plan?.[day];
      sel.value = typeof entry === "string" ? entry : (entry?.recipeId || "");
      sel.addEventListener("change", () => {
        if (sel.value) state.plan[day] = { customMeal: "", recipeId: sel.value };
        else delete state.plan[day];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });

    grid.querySelectorAll("[data-pdel]").forEach(btn => {
      btn.addEventListener("click", () => {
        delete state.plan[btn.getAttribute("data-pdel")];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });
  };

  const renderShoppingTab = () => {
    const el = $("shoppingList");
    if (!el) return;
    el.className = "mpd-list";
    if (!state.shopping.length) {
      el.innerHTML = `<div class="hint">${currentLang() === "de" ? "Noch keine Einträge." : "No items yet."}</div>`;
      return;
    }
    el.innerHTML = state.shopping.map(x => `
      <div class="mpd-item-card">
        <label style="display:flex; gap:8px; align-items:center; flex:1;">
          <input type="checkbox" data-stog="${x.id}" ${x.done ? "checked" : ""}>
          <span style="${x.done ? "text-decoration:line-through; opacity:0.65;" : ""}"><b>${x.name}</b> <small>[${x.cat}]</small></span>
        </label>
        <button type="button" class="mpd-cancel-btn" data-sdel="${x.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button>
      </div>
    `).join("");
    el.querySelectorAll("[data-stog]").forEach(cb => cb.addEventListener("change", () => {
      state.shopping = state.shopping.map(i => i.id === cb.getAttribute("data-stog") ? { ...i, done: cb.checked } : i);
      store.set("mpd_shopping", state.shopping);
      renderShoppingTab();
    }));
    el.querySelectorAll("[data-sdel]").forEach(btn => btn.addEventListener("click", () => {
      state.shopping = state.shopping.filter(i => i.id !== btn.getAttribute("data-sdel"));
      store.set("mpd_shopping", state.shopping);
      renderShoppingTab();
    }));
  };

  const renderPantryTab = () => {
    const tb = $("pantryList");
    if (!tb) return;
    if (!state.pantry.length) {
      tb.innerHTML = `<tr><td colspan="4" class="hint">${currentLang() === "de" ? "Noch keine Vorräte." : "No pantry items."}</td></tr>`;
      return;
    }
    tb.innerHTML = state.pantry.map(p => `
      <tr>
        <td><b>${p.name}</b></td>
        <td>${p.qty}</td>
        <td>${p.cat}</td>
        <td><button type="button" class="mpd-cancel-btn" data-ndel="${p.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button></td>
      </tr>
    `).join("");
    tb.querySelectorAll("[data-ndel]").forEach(btn => btn.addEventListener("click", () => {
      state.pantry = state.pantry.filter(i => i.id !== btn.getAttribute("data-ndel"));
      store.set("mpd_pantry", state.pantry);
      renderPantryTab();
    }));
  };

  const renderTipsTab = () => {
    const box = $("posts");
    if (!box) return;
    if (!state.posts.length) {
      box.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Noch keine Notizen." : "No notes yet."}</div></div>`;
      return;
    }
    box.innerHTML = state.posts.map(n => `
      <div class="mpd-item-card">
        <span>${n.text}</span>
        <button type="button" class="mpd-cancel-btn" data-tdel="${n.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button>
      </div>
    `).join("");
    box.querySelectorAll("[data-tdel]").forEach(btn => btn.addEventListener("click", () => {
      state.posts = state.posts.filter(i => i.id !== btn.getAttribute("data-tdel"));
      store.set("mpd_posts", state.posts);
      renderTipsTab();
    }));
  };

  const applyTranslations = () => {
    const lang = currentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(el => {
      const k = el.getAttribute("data-t");
      if (k && TEXTS[k]) el.textContent = t(k);
    });
    document.querySelectorAll("[data-t-ph]").forEach(el => {
      const k = el.getAttribute("data-t-ph");
      if (k && TEXTS[k]) el.setAttribute("placeholder", t(k));
    });
  };

  const populateFilters = () => {
    const lang = currentLang();
    const fill = (sel, items) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = items.map(o => `<option value="${o.v}">${o.l}</option>`).join("");
      if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
    };
    fill($("diet"), [
      { v: "all", l: lang === "de" ? "Alle" : "All diets" },
      { v: "Vegetarian", l: lang === "de" ? "Vegetarisch" : "Vegetarian" },
      { v: "Vegan", l: "Vegan" }
    ]);
    fill($("time"), [
      { v: "all", l: lang === "de" ? "Beliebig" : "Any time" },
      { v: "15", l: "≤ 15 min" },
      { v: "30", l: "≤ 30 min" }
    ]);
    fill($("cuisine"), [
      { v: "all", l: lang === "de" ? "Alle" : "All categories" },
      { v: "Quick & easy", l: lang === "de" ? "Schnell" : "Quick & easy" },
      { v: "Comfort", l: "Comfort" }
    ]);
  };

  const switchTab = tab => {
    document.body.setAttribute("data-tab", tab);
    document.querySelectorAll(".tab").forEach(sec => sec.classList.toggle("active", sec.id === `tab-${tab}`));
    renderBottomNav();
    renderPlannerTab();
    renderShoppingTab();
    renderPantryTab();
    renderTipsTab();
  };

  const renderBottomNav = () => {
    const nav = $("bottomNav");
    if (!nav) return;
    const active = document.body.getAttribute("data-tab") || "recipes";
    const tabs = [
      ["recipes", "🍽️", t("navRecipes")],
      ["weekly", "📅", t("navPlan")],
      ["shopping", "🛒", t("navShop")],
      ["pantry", "🥫", t("navPantry")],
      ["community", "💡", t("navTips")]
    ];
    nav.innerHTML = tabs.map(([id, icon, lbl]) => `
      <button type="button" class="bottom-btn ${id === active ? "active" : ""}" data-nav="${id}">
        <span>${icon}</span>
        <span>${lbl}</span>
      </button>
    `).join("");
    nav.querySelectorAll("[data-nav]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.getAttribute("data-nav"))));
  };

  const bindEvents = () => {
    $("langSelect")?.addEventListener("change", () => {
      store.set("mpd_lang", $("langSelect").value);
      refreshAll();
    });
    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });

    $("ingredientInput")?.addEventListener("input", () => {
      updateCount();
      state.activeRecipeIds = null;
      renderRecipes();
    });
    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        const src = String($("ingredientInput")?.value || "").trim();
        if (src) generateRecipesForText(src, false);
      }
    });
    $("btnGenerate")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim();
      if (!src) {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten oder eine Beschreibung eingeben." : "Please enter ingredients or a description first.");
        return;
      }
      generateRecipesForText(src, false);
    });
    $("btnGenerateMore")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim();
      if (!src) return;
      generateRecipesForText(src, true);
    });

    $("btnAskAi")?.addEventListener("click", () => {
      const q = window.prompt(currentLang() === "de" ? "Zutaten oder Kochbeschreibung eingeben:" : "Enter ingredients or cooking description:");
      if (q && q.trim()) {
        if ($("ingredientInput")) $("ingredientInput").value = q.trim();
        updateCount();
        generateRecipesForText(q.trim(), false);
      }
    });

    $("btnScan")?.addEventListener("click", openScanModal);
    $("btnCameraInline")?.addEventListener("click", openScanModal);

    $("btnAddShop")?.addEventListener("click", () => {
      const name = String($("shopInput")?.value || "").trim();
      if (!name) return;
      state.shopping.unshift({ id: `s_${Date.now()}`, name, cat: $("shopCat")?.value || "General", done: false });
      store.set("mpd_shopping", state.shopping);
      if ($("shopInput")) $("shopInput").value = "";
      renderShoppingTab();
    });

    $("btnAddPantry")?.addEventListener("click", () => {
      const name = window.prompt(currentLang() === "de" ? "Artikelname:" : "Item name:");
      if (!name || !name.trim()) return;
      state.pantry.unshift({ id: `p_${Date.now()}`, name: name.trim(), qty: "1", cat: "Pantry" });
      store.set("mpd_pantry", state.pantry);
      renderPantryTab();
    });

    $("btnAddPost")?.addEventListener("click", () => {
      const text = window.prompt(currentLang() === "de" ? "Kochtipp oder Notiz:" : "Cooking tip or note:");
      if (!text || !text.trim()) return;
      state.posts.unshift({ id: `t_${Date.now()}`, text: text.trim() });
      store.set("mpd_posts", state.posts);
      renderTipsTab();
    });
  };

  const refreshAll = () => {
    injectCleanStyles();
    applyTranslations();
    populateFilters();
    updateCount();
    renderRecipes();
    renderBottomNav();
    renderPlannerTab();
    renderShoppingTab();
    renderPantryTab();
    renderTipsTab();
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectCleanStyles();
    bindEvents();
    refreshAll();
  });
})();
