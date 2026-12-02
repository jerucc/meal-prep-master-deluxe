(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v14";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v14";
  const SEED_STORE_KEY = "mpd_recipe_seed_v14";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v14";
  const THEME_STORE_KEY = "mpd_theme";
  const STYLE_ID = "mpd_vibrant_glass_theme";
  const SCAN_BANNER_ID = "mpd_dashboard_scan_banner";

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach(trk => trk.stop());
      } catch {}
      activeCameraStream = null;
    }
  };

  let timerInterval = null;
  let timerRemainingSec = 10 * 60;
  let timerRunning = false;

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

  const getSavedTheme = () => {
    const saved = store.get(THEME_STORE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  };

  const applyThemeClass = theme => {
    const isDark = theme !== "light";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.classList.toggle("light", !isDark);
    document.body?.classList?.toggle("dark", isDark);
    document.body?.classList?.toggle("light", !isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const themeBtn = $("btnTheme") \vert{}\vert{} $("themeToggle") || document.querySelector("[data-theme-toggle]");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(!isDark));
    }
  };

  const toggleTheme = () => {
    const next = getSavedTheme() === "dark" ? "light" : "dark";
    store.set(THEME_STORE_KEY, next);
    applyThemeClass(next);
    injectVibrantStyles();
  };

  const injectVibrantStyles = () => {
    try {
      const isDark = getSavedTheme() === "dark";
      applyThemeClass(isDark ? "dark" : "light");
      document.getElementById(STYLE_ID)?.remove();
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = isDark
        ? `
        :root, :root.dark, .dark { color-scheme: dark; }
        html, body {
          background-color: #05050a !important;
          background-image:
            radial-gradient(circle at 12% 8%, rgba(255, 59, 129, 0.24) 0%, transparent 42%),
            radial-gradient(circle at 88% 14%, rgba(157, 78, 221, 0.25) 0%, transparent 45%),
            radial-gradient(circle at 50% 85%, rgba(255, 159, 0, 0.14) 0%, transparent 50%) !important;
          color: #f8f7fc !important;
          margin: 0 !important;
          padding-bottom: 84px !important;
          overflow-x: hidden !important;
        }
        .tab { display: none !important; }
        .tab.active { display: block !important; }
        header, .topbar, .app-header {
          background: rgba(11, 10, 20, 0.86) !important;
          backdrop-filter: blur(14px) !important;
          border-bottom: 1px solid rgba(255, 77, 136, 0.35) !important;
          padding: 10px 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          flex-wrap: wrap !important;
        }
        .hero, .hero-card, .search-hero, .card {
          background: linear-gradient(145deg, rgba(28, 12, 38, 0.88) 0%, rgba(15, 14, 28, 0.92) 65%, rgba(36, 12, 28, 0.88) 100%) !important;
          backdrop-filter: blur(14px) !important;
          border: 1px solid rgba(255, 77, 136, 0.42) !important;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
          border-radius: 18px !important;
          padding: 16px !important;
          color: #f8f7fc !important;
        }
        #${SCAN_BANNER_ID} {
          margin-top: 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 14px !important;
          flex-wrap: wrap !important;
          background: linear-gradient(125deg, rgba(255, 59, 129, 0.22) 0%, rgba(157, 78, 221, 0.22) 55%, rgba(255, 183, 3, 0.16) 100%) !important;
          border: 1px solid rgba(255, 110, 165, 0.55) !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
        }
        .mpd-scan-cta {
          background: linear-gradient(95deg, #ff3b7f 0%, #9d4edd 100%) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 175, 210, 0.55) !important;
          padding: 10px 16px !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          border-radius: 12px !important;
          white-space: nowrap !important;
        }
        input[type="text"], input[type="number"], input[type="password"], select, textarea {
          background-color: rgba(8, 8, 16, 0.88) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 92, 147, 0.55) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }
        button, .iconbtn, .primary-btn, .suggest-btn {
          cursor: pointer !important;
          border-radius: 11px !important;
          font-weight: 600 !important;
        }
        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #0b0704 !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 10px 16px !important;
        }
        .iconbtn, #btnAddRecipe, #btnAskAi {
          background: linear-gradient(135deg, rgba(157, 78, 221, 0.24), rgba(255, 59, 129, 0.18)) !important;
          color: #ffffff !important;
          border: 1px solid rgba(199, 125, 255, 0.5) !important;
          padding: 8px 12px !important;
        }
        #btnGenerateMore {
          background: linear-gradient(135deg, #ff2a85 0%, #7b2cbf 100%) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 133, 179, 0.6) !important;
          padding: 8px 13px !important;
        }
        .recipes-grid, #recipes {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)) !important;
          gap: 14px !important;
          margin-top: 12px !important;
        }
        .recipe-card {
          position: relative !important;
          background: linear-gradient(160deg, rgba(22, 16, 36, 0.92) 0%, rgba(11, 11, 20, 0.95) 100%) !important;
          border: 1px solid rgba(255, 92, 147, 0.32) !important;
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }
        .recipe-card:nth-child(3n + 1) { border-top: 3px solid #ff4d8d !important; }
        .recipe-card:nth-child(3n + 2) { border-top: 3px solid #ffb703 !important; }
        .recipe-card:nth-child(3n) { border-top: 3px solid #9d4edd !important; }
        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 999px !important;
          background: rgba(255, 59, 92, 0.2) !important;
          color: #ff94a8 !important;
          border: 1px solid rgba(255, 77, 125, 0.5) !important;
        }
        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(3, 3, 8, 0.85) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }
        .modal-card {
          background: linear-gradient(155deg, rgba(26, 13, 38, 0.98), rgba(12, 12, 22, 0.98)) !important;
          color: #f7f6fb !important;
          border: 1px solid rgba(255, 77, 136, 0.5) !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 520px !important;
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
          border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
        }
        .scan-stack { display: flex !important; flex-direction: column !important; gap: 12px !important; }
        .scan-section {
          background: rgba(255, 255, 255, 0.04) !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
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
          color: #e4def2 !important;
        }
        .scan-toolbar { display: flex !important; align-items: center !important; gap: 8px !important; flex-wrap: wrap !important; }
        .scan-btn-secondary {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 77, 136, 0.45) !important;
          padding: 8px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-btn-primary {
          background: linear-gradient(95deg, #ff3b7f 0%, #ffb703 100%) !important;
          color: #0b0704 !important;
          border: none !important;
          padding: 9px 14px !important;
          font-size: 13px !important;
          font-weight: 800 !important;
          flex: 1 !important;
        }
        .scan-btn-ghost {
          background: transparent !important;
          color: #d2cae6 !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          padding: 9px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-footer { display: flex !important; align-items: center !important; gap: 10px !important; margin-top: 4px !important; }
        .scan-status { font-size: 12px !important; color: #c4badb !important; min-height: 16px !important; }
        .mpd-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .mpd-list { display: flex; flex-direction: column; gap: 10px; }
        .mpd-item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(15, 14, 28, 0.9);
          border: 1px solid rgba(255, 92, 147, 0.25);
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
          background: rgba(10, 9, 18, 0.92) !important;
          border-top: 1px solid rgba(255, 77, 136, 0.45) !important;
          display: flex !important;
          justify-content: space-around !important;
          padding: 8px 6px !important;
          z-index: 50 !important;
        }
        .bottom-btn {
          background: transparent !important;
          border: none !important;
          color: #c2b8da !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          font-size: 11.5px !important;
          padding: 4px 8px !important;
        }
        .bottom-btn.active { color: #ff5c93 !important; }
        #toast {
          position: fixed !important;
          bottom: 72px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          background: #1a1228 !important;
          color: #fff !important;
          border: 1px solid #ff4d8d !important;
          padding: 8px 16px !important;
          border-radius: 12px !important;
          z-index: 1000 !important;
        }
      `
        : `
        :root, :root.light, .light { color-scheme: light; }
        html, body {
          background-color: #f6f7fb !important;
          color: #181824 !important;
          margin: 0 !important;
          padding-bottom: 84px !important;
          overflow-x: hidden !important;
        }
        .tab { display: none !important; }
        .tab.active { display: block !important; }
        header, .topbar, .app-header {
          background: rgba(255, 255, 255, 0.92) !important;
          border-bottom: 1px solid rgba(24, 24, 36, 0.12) !important;
          padding: 10px 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          color: #181824 !important;
        }
        .hero, .hero-card, .search-hero, .card {
          background: #ffffff !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          border-radius: 18px !important;
          padding: 16px !important;
          color: #181824 !important;
        }
        #${SCAN_BANNER_ID} {
          margin-top: 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 14px !important;
          flex-wrap: wrap !important;
          background: #f3e8ff !important;
          border: 1px solid rgba(157, 78, 221, 0.28) !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
        }
        .mpd-scan-cta {
          background: linear-gradient(95deg, #ff3b7f 0%, #9d4edd 100%) !important;
          color: #ffffff !important;
          border: none !important;
          padding: 10px 16px !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          border-radius: 12px !important;
        }
        input[type="text"], input[type="number"], input[type="password"], select, textarea {
          background-color: #ffffff !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.22) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }
        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #ffffff !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 10px 16px !important;
          border-radius: 11px !important;
        }
        .iconbtn, #btnAddRecipe, #btnAskAi, #btnGenerateMore {
          background: #f1f2f8 !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.18) !important;
          padding: 8px 12px !important;
          border-radius: 11px !important;
        }
        .recipes-grid, #recipes {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)) !important;
          gap: 14px !important;
          margin-top: 12px !important;
        }
        .recipe-card {
          position: relative !important;
          background: #ffffff !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
          color: #181824 !important;
        }
        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 999px !important;
          background: rgba(239, 68, 68, 0.12) !important;
          color: #dc2626 !important;
          border: 1px solid rgba(220, 38, 38, 0.3) !important;
        }
        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(15, 23, 42, 0.45) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }
        .modal-card {
          background: #ffffff !important;
          color: #181824 !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 520px !important;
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
          border-bottom: 1px solid rgba(24, 24, 36, 0.1) !important;
        }
        #bottomNav {
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          background: rgba(255, 255, 255, 0.95) !important;
          border-top: 1px solid rgba(24, 24, 36, 0.12) !important;
          display: flex !important;
          justify-content: space-around !important;
          padding: 8px 6px !important;
          z-index: 50 !important;
        }
        .bottom-btn {
          background: transparent !important;
          border: none !important;
          color: #52526b !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          font-size: 11.5px !important;
          padding: 4px 8px !important;
        }
        .bottom-btn.active { color: #db2777 !important; }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {}
  };

  injectVibrantStyles();

  const LANGS = ["en", "de", "fr", "it", "tr", "ar"];

  const TEXTS = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "ASSISTANT CUISINE INTELLIGENT", "ASSISTENTE CUCINA", "AKILLI MUTFAK ASİSTANI", "مساعد الطبخ الذكي"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تريد أن تطبخ اليوم؟"],
    ingPh: ["Enter ingredients (e.g. pumpkin, leek, carrots, zucchini)", "Zutaten eingeben (z. B. Kürbis, Lauch, Möhren)", "Entrez des ingrédients...", "Inserisci ingredienti...", "Malzemeleri girin...", "أدخل المكونات..."],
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
    scanBannerTitle: ["AI Ingredient & Dish Scan", "KI-Zutaten- & Gericht-Scan", "Scan IA Ingrédients & Plats", "Scansione IA Ingredienti", "YZ Malzeme & Yemek Tarama", "المسح الذكي للمكونات والأطباق"],
    scanBannerSub: ["Snap a photo or pick an image to spot ingredients and generate recipes right away.", "Mache ein Foto oder wähle ein Bild, um Zutaten zu erkennen und Rezepte zu erstellen.", "Prenez une photo ou choisissez une image pour générer des recettes.", "Scatta o scegli una foto per generare ricette.", "Fotoğraf çekin veya görsel seçerek tarif oluşturun.", "التقط صورة أو اختر ملفاً لإنشاء وصفات فوراً."],
    scanBannerBtn: ["📷 Open AI Scan", "📷 KI-Scan öffnen", "📷 Ouvrir Scan IA", "📷 Apri Scansione IA", "📷 YZ Taramayı Aç", "📷 فتح المسح الذكي"],
    timerTitle: ["Timers", "Timer", "Minuteurs", "Timer", "Zamanlayıcı", "المؤقتات"],
    shoppingTitle: ["Shopping List", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş Listesi", "قائمة التسوق"],
    shopPh: ["Add item (e.g. onions, 2 kg potatoes)", "Artikel eingeben (z. B. Zwiebeln, 2 kg Kartoffeln)", "Ajouter un article...", "Aggiungi articolo...", "Ürün ekleyin...", "أضف عنصراً..."],
    plannerTitle: ["Meal Plan", "Wochenplan", "Planning repas", "Piano pasti", "Yemek Planı", "خطة الوجبات"],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (saved locally)", "Gemini API-Key (lokal gespeichert)", "Clé API Gemini", "Chiave API Gemini", "Gemini API Anahtarı", "مفتاح Gemini API"],
    geminiKeyPh: ["AIzaSy... (optional)", "AIzaSy... (optional)", "AIzaSy...", "AIzaSy...", "AIzaSy...", "AIzaSy..."]
  };

  const DESSERT_MATCH = /\b(dessert|desserts|nachtisch|süß|suess|sweet|sweets|cake|kuchen|torte|tart|pie|pudding|brownie|brownies|cookie|cookies|keks|kekse|tiramisu|baklava|pancake|pancakes|pfannkuchen|crepe|crepes|crêpe|mousse|pastry|gebäck|ice cream|eis|parfait|cheesecake|käsekuchen|churros|flan|gelato|sorbet)\b/i;
  const SAUCE_MATCH = /\b(sauce|sauces|soße|soßen|sos|soslar|dip|dips|dressing|dressings|gravy|bratensoße|salsa|pesto|marinade|aioli|vinaigrette|bechamel|béchamel)\b/i;

  const isDessertSelected = () => ($("cuisine")?.value || "") === "Dessert";
  const isDessertRequest = text => isDessertSelected() || DESSERT_MATCH.test(String(text || ""));
  const isSauceRequest = text => !isDessertSelected() && SAUCE_MATCH.test(String(text || ""));

  const DESSERT_PACK = {
    en: {
      mains: ["Dark Chocolate Fondant", "Warm Apple Cinnamon Crumble", "Berry Mascarpone Parfait", "Vanilla Bean Panna Cotta", "Caramelized Banana Crepes", "Honey Almond Tart"],
      finishes: ["Vanilla Bean & Cinnamon", "Powdered Sugar & Mint", "Warm Honey Drizzle", "Dark Cocoa & Sea Salt", "Lemon Zest & Berry Compote", "Toasted Almonds"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, label: "Baked Dessert", cook: (list, fin) => `Preheat the oven to 180 °C (350 °F). Combine ${list.join(", ")}, bake 15–18 minutes until tender, and finish with ${fin}.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, label: "Chilled Parfait", cook: (list, fin) => `Gently fold ${list.join(", ")} together in a chilled bowl, portion into glasses, and top with ${fin}.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, label: "Warm Sweet Skillet", cook: (list, fin) => `Warm ${list.join(", ")} over low heat for 6–8 minutes, stirring smoothly, and serve warm with ${fin}.` }
      ]
    },
    de: {
      mains: ["Schokoladen-Küchlein", "Warmer Apfel-Zimt-Crumble", "Beeren-Mascarpone-Dessert", "Vanille-Panna-Cotta", "Karamellisierte Bananen-Crêpes", "Honig-Mandel-Tarte"],
      finishes: ["Vanille & Zimt", "Puderzucker & Minze", "Warmem Blütenhonig", "Dunklem Kakao", "Zitronenschale & Beeren", "Gerösteten Mandeln"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, label: "Gebackenes Dessert", cook: (list, fin) => `Backofen auf 180 °C vorheizen. ${list.join(", ")} glatt anrühren, 15–18 Minuten backen und mit ${fin} servieren.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, label: "Cremiges Schicht-Dessert", cook: (list, fin) => `${list.join(", ")} locker unterheben, in Gläser füllen, kurz kühlen und mit ${fin} verfeinern.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, label: "Warmes Dessert", cook: (list, fin) => `${list.join(", ")} bei niedriger Hitze 6–8 Minuten sanft erwärmen und mit ${fin} anrichten.` }
      ]
    }
  };

  const SAUCE_PACK = {
    en: {
      mains: ["Roasted Garlic & Herb Sauce", "Creamy Lemon Tahini Sauce", "Smoky Tomato & Pepper Sauce", "Ginger Soy Glaze Sauce", "Herb Yogurt Dip", "Charred Onion Pan Sauce"],
      finishes: ["Fresh Herbs & Lemon", "Cracked Pepper & Garlic", "Smoked Paprika", "Fresh Ginger & Herbs", "Toasted Sesame", "Chives & Parsley"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, label: "Simmered Sauce", cook: (list, fin) => `Simmer ${list.join(", ")} gently over low-medium heat for 6–8 minutes until smooth, then stir in ${fin}.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, label: "Velvety Pan Sauce", cook: (list, fin) => `Warm ${list.join(", ")} for 5 minutes until glossy, adjust thickness as needed, and finish with ${fin}.` }
      ]
    },
    de: {
      mains: ["Knoblauch-Kräuter-Soße", "Cremige Zitronen-Tahini-Soße", "Rauchige Tomaten-Paprika-Soße", "Ingwer-Soja-Soße", "Kräuter-Joghurt-Dip", "Geschmorte Zwiebel-Bratensoße"],
      finishes: ["Frischen Kräutern & Zitrone", "Schwarzem Pfeffer & Knoblauch", "Geräuchertem Paprika", "Frischem Ingwer & Kräutern", "Geröstetem Sesam", "Schnittlauch & Petersilie"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, label: "Eingekochte Soße", cook: (list, fin) => `${list.join(", ")} bei niedriger bis mittlerer Hitze 6–8 Minuten sanft einkochen lassen und ${fin} unterrühren.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, label: "Sämige Pfannensoße", cook: (list, fin) => `${list.join(", ")} 5 Minuten sanft erwärmen und mit ${fin} abschmecken.` }
      ]
    }
  };

  const DE_TO_EN = {
    lauch: "Leek", knoblauch: "Garlic", zwiebeln: "Onions", zwiebel: "Onion",
    champignon: "Mushroom", champignons: "Mushrooms", pilze: "Mushrooms",
    paprika: "Bell pepper", tomaten: "Tomatoes", tomate: "Tomato", nudeln: "Pasta",
    kuerbis: "Pumpkin", kurbis: "Pumpkin", kürbis: "Pumpkin",
    kartoffeln: "Potatoes", kartoffel: "Potato", zucchini: "Zucchini",
    sellery: "Celery", sellerie: "Celery", karotten: "Carrots", karotte: "Carrot",
    moehren: "Carrots", mohren: "Carrots", möhren: "Carrots",
    haehnchen: "Chicken", hahnchen: "Chicken", hähnchen: "Chicken",
    rindfleisch: "Beef", reis: "Rice", spinat: "Spinach", gurke: "Cucumber",
    brokkoli: "Broccoli", brokolli: "Broccoli", blumenkohl: "Cauliflower", blubenkohl: "Cauliflower",
    aubergine: "Eggplant", auberginen: "Eggplant",
    linsen: "Lentils", bohnen: "Beans", kraeuter: "Herbs", kräuter: "Herbs",
    kaese: "Cheese", kase: "Cheese", käse: "Cheese", milch: "Milk",
    eier: "Eggs", butter: "Butter", gemüse: "Vegetables", gemuese: "Vegetables",
    soße: "Sauce", sosse: "Sauce", dessert: "Dessert",
    schokolade: "Chocolate", äpfel: "Apples", apfel: "Apple",
    banane: "Banana", bananen: "Bananas", erdbeeren: "Strawberries",
    zimt: "Cinnamon", honig: "Honey", vanille: "Vanilla"
  };

  const EN_TO_DE = {
    leek: "Lauch", garlic: "Knoblauch", onions: "Zwiebeln", onion: "Zwiebel",
    mushroom: "Champignon", mushrooms: "Champignons", "bell pepper": "Paprika",
    tomatoes: "Tomaten", tomato: "Tomate", pasta: "Nudeln", pumpkin: "Kürbis",
    potatoes: "Kartoffeln", potato: "Kartoffel", zucchini: "Zucchini",
    celery: "Sellerie", carrots: "Möhren", carrot: "Möhre", chicken: "Hähnchen",
    beef: "Rindfleisch", rice: "Reis", spinach: "Spinat", cucumber: "Gurke",
    broccoli: "Brokkoli", cauliflower: "Blumenkohl", eggplant: "Auberginen",
    lentils: "Linsen", beans: "Bohnen", herbs: "Kräuter", cheese: "Käse",
    milk: "Milch", eggs: "Eier", butter: "Butter", vegetables: "Gemüse",
    sauce: "Soße", dessert: "Dessert", chocolate: "Schokolade", apples: "Äpfel",
    apple: "Apfel", banana: "Banane", bananas: "Bananen",
    strawberries: "Erdbeeren", cinnamon: "Zimt", honey: "Honig", vanilla: "Vanille"
  };

  const currentLang = () => {
    const val = $("langSelect")?.value || store.get("mpd_lang") || "en";
    return LANGS.includes(val) ? val : "en";
  };

  const langIdx = () => Math.max(0, LANGS.indexOf(currentLang()));
  const t = key => {
    const arr = TEXTS[key];
    return Array.isArray(arr) ? (arr[langIdx()] ?? arr[0]) : key;
  };
  const resolveOutputLang = () => (currentLang() === "de" ? "de" : "en");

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
    recipes: store.get(RECIPES_STORE_KEY, []) || [],
    seenKeys: new Set(store.get(SEEN_KEYS_STORE_KEY, []) || []),
    seed: Number(store.get(SEED_STORE_KEY, 0)) || 0,
    lastQuery: String(store.get(LAST_QUERY_STORE_KEY, "") || ""),
    plan: store.get("mpd_plan", {}) || {},
    shopping: store.get("mpd_shopping", []) || [],
    pantry: store.get("mpd_pantry", []) || [],
    posts: store.get("mpd_posts", []) || []
  };

  const allRecipes = () => {
    const selectedCat = $("cuisine")?.value || "all";
    if (selectedCat === "all") return state.recipes;
    if (selectedCat === "Dessert") {
      return state.recipes.filter(r => r.cat === "Dessert" || DESSERT_MATCH.test(`${r.title || ""} ${(r.ingredients || []).join(" ")}`));
    }
    return state.recipes.filter(r => r.cat === selectedCat);
  };

  const translateIngredient = (rawItem, outLang = resolveOutputLang()) => {
    const trimmed = String(rawItem || "").trim();
    if (!trimmed) return "";
    const low = trimmed.toLowerCase();
    if (outLang === "de") return EN_TO_DE[low] || (trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
    return DE_TO_EN[low] || (trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
  };

  const parseIngredients = (raw, outLang = resolveOutputLang()) => {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return [];
    const chunks = cleaned.split(/\s*(?:,|;|\n|\r|\b(?:and|und|with|mit)\b)\s*/gi).map(s => s.trim()).filter(Boolean);
    const expanded = [];
    for (const chunk of chunks) {
      const words = chunk.split(/\s+/).filter(Boolean);
      const isDishPhrase = /\b(wie|how|cook|kochen|machen|make|recipe|rezept|soup|suppe|stew|eintopf|pasta|salad|salat)\b/i.test(chunk);
      if (words.length >= 2 && !isDishPhrase) expanded.push(...words);
      else expanded.push(chunk);
    }
    const seen = new Set();
    return expanded.map(item => translateIngredient(item, outLang)).filter(p => {
      if (!p) return false;
      const low = p.toLowerCase();
      if (seen.has(low)) return false;
      seen.add(low);
      return true;
    });
  };

  const updateCount = () => {
    const el = $("selectedCount");
    const raw = String($("ingredientInput")?.value || "").trim();
    const count = raw ? parseIngredients(raw).length : 0;
    if (el) el.textContent = String(count);

    const genBtn = $("btnGenerate");
    if (genBtn) {
      genBtn.textContent = `${t("suggestBtn")} ( ${count} )`;
    }
  };

  const getStyleDefinitions = outLang => outLang === "de"
    ? [
        { emoji: "🍳", cat: "Quick & easy", time: 20, kcal: 410, label: "Pfannengericht", cook: (list, fin) => `Öl in einer weiten Pfanne erhitzen, ${list.join(", ")} darin 10–12 Minuten braten und mit ${fin} verfeinern.` },
        { emoji: "🔥", cat: "Comfort", time: 28, kcal: 450, label: "Ofenblech", cook: (list, fin) => `Backofen auf 200 °C vorheizen, ${list.join(", ")} auf ein Blech geben, leicht ölen und 20 Minuten rösten.` },
        { emoji: "🍲", cat: "Comfort", time: 30, kcal: 475, label: "Eintopf", cook: (list, fin) => `${list.join(", ")} kurz anrösten, mit Brühe bedecken und 15 Minuten sanft köcheln lassen.` },
        { emoji: "🥗", cat: "Quick & easy", time: 18, kcal: 370, label: "Bowl", cook: (list, fin) => `${list.join(", ")} bissfest garen, in einer Schüssel anrichten und mit ${fin} abschmecken.` }
      ]
    : [
        { emoji: "🍳", cat: "Quick & easy", time: 20, kcal: 410, label: "Skillet", cook: (list, fin) => `Heat oil in a skillet, cook ${list.join(", ")} for 10–12 minutes until tender, and finish with ${fin}.` },
        { emoji: "🔥", cat: "Comfort", time: 28, kcal: 450, label: "Sheet-Pan", cook: (list, fin) => `Preheat oven to 200 °C (400 °F), arrange ${list.join(", ")} on a baking sheet, drizzle with oil, and roast 20 minutes.` },
        { emoji: "🍲", cat: "Comfort", time: 30, kcal: 475, label: "Pot Stew", cook: (list, fin) => `Sauté ${list.join(", ")} briefly, add broth to cover, and simmer gently for 15 minutes.` },
        { emoji: "🥗", cat: "Quick & easy", time: 18, kcal: 370, label: "Bowl", cook: (list, fin) => `Cook ${list.join(", ")} until crisp-tender, plate in a bowl, and toss with ${fin}.` }
      ];

  const getFinishes = outLang => outLang === "de"
    ? ["Knoblauchbutter", "Frischen Kräutern", "Schwarzem Pfeffer", "Zitronenschale", "Mildem Curry", "Geröstetem Sesam", "Olivenöl & Thymian", "Frischer Petersilie"]
    : ["Garlic butter", "Fresh herbs", "Cracked pepper", "Lemon zest", "Mild curry", "Toasted sesame", "Olive oil & thyme", "Fresh parsley"];

  const buildExactSubsetRecipe = (style, subsetIngredients, fin, outLang, cursor, forcedCat = null) => {
    const cleanSubset = [...new Set(subsetIngredients.filter(Boolean))];
    const primary = cleanSubset[0] || (outLang === "de" ? "Gemüse" : "Vegetables");
    const secondary = cleanSubset[1] || primary;
    const third = cleanSubset[2] || "";

    const title = third
      ? `${style.label}: ${primary}, ${secondary} & ${third} (${fin})`
      : `${style.label}: ${primary} & ${secondary} (${fin})`;

    const usedText = cleanSubset.join(", ");
    const steps = outLang === "de"
      ? [
          `1. Vorbereitung: Nur die ${cleanSubset.length} ausgewählten Zutaten (${usedText}) sowie ${fin} bereitstellen.`,
          `2. Zuschnitt: ${usedText} in gleichmäßige Stücke schneiden.`,
          `3. Zubereitung: ${style.cook(cleanSubset, fin)}`,
          `4. Verfeinern: Mit ${fin} abschmecken, kurz ziehen lassen und servieren.`
        ]
      : [
          `1. Prep: Gather only the ${cleanSubset.length} chosen ingredients (${usedText}) plus ${fin}.`,
          `2. Cut evenly: Chop ${usedText} into even, bite-sized pieces.`,
          `3. Cook: ${style.cook(cleanSubset, fin)}`,
          `4. Finish: Stir in ${fin}, let flavors meld for 1–2 minutes, and serve.`
        ];

    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      title,
      emoji: style.emoji,
      time: style.time + ((cursor * 3) % 12),
      kcal: style.kcal + ((cursor * 17) % 95),
      cat: forcedCat || style.cat,
      ingredients: cleanSubset,
      steps
    };
  };

  const composeDiverseRecipes = (sourceText, outLang, batchSize = 3, startSeed = 0) => {
    const src = String(sourceText || "");
    const wantDessert = isDessertRequest(src);
    const wantSauce = isSauceRequest(src);

    const rawParsed = parseIngredients(src, outLang).filter(item => {
      if (wantDessert) {
        return !/\b(sauce|soße|sos|dip|dressing|gravy|bratensoße|salsa|pesto)\b/i.test(item);
      }
      return true;
    });

    const pack = wantDessert ? DESSERT_PACK[outLang] : wantSauce ? SAUCE_PACK[outLang] : null;
    const pool = rawParsed.length
      ? rawParsed
      : (wantDessert || wantSauce ? pack.mains : [outLang === "de" ? "Gemüse" : "Vegetables"]);

    const styles = (pack ? pack.styles : getStyleDefinitions(outLang)).map((s, idx) => ({ ...s, _idx: idx }));
    const finishes = pack ? pack.finishes : getFinishes(outLang);

    const out = [];
    let cursor = startSeed;
    let safety = 0;

    while (out.length < batchSize && safety < 900) {
      safety++;
      cursor++;

      const pickCount = Math.min(pool.length, 3);
      const startIdx = (cursor * 3 + safety) % pool.length;
      const chosen = [];
      for (let k = 0; k < pickCount; k++) {
        const item = pool[(startIdx + k) % pool.length];
        if (!chosen.includes(item)) chosen.push(item);
      }

      const st = styles[(cursor * 5 + safety) % styles.length];
      const fin = finishes[(cursor * 7 + safety * 3) % finishes.length];
      const forcedCat = wantDessert ? "Dessert" : null;
      const recipe = buildExactSubsetRecipe(st, chosen, fin, outLang, cursor, forcedCat);

      const sig = `${outLang}||${st.label}||${chosen.map(x => x.toLowerCase()).sort().join(",")}`;
      if (state.seenKeys.has(sig) && safety < 700) continue;

      state.seenKeys.add(sig);
      if (safety >= 700) recipe.title = `${recipe.title} #${cursor}`;
      out.push(recipe);
    }

    store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-1500));
    return { batch: out, nextSeed: cursor };
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    if (!grid) return;
    const list = allRecipes();
    if ($("recipeCount")) $("recipeCount").textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben Zutaten ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients above and click Show recipe suggestions."}</div></div>`;
      return;
    }

    const isDe = currentLang() === "de";
    grid.innerHTML = list.map(r => {
      const ings = Array.isArray(r.ingredients) ? r.ingredients : [];
      const countBadge = isDe ? `${ings.length} Zutaten kombiniert` : `${ings.length} ingredients combined`;
      return `
      <article class="recipe-card">
        <button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>
        <div style="font-size:28px;">${r.emoji || "🍽️"}</div>
        <h3 style="margin:0;">${r.title}</h3>
        <div style="font-size:12px; color:#ffb703; font-weight:700;">✓ ${countBadge}</div>
        <div style="font-size:12.5px; opacity:0.8;">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal · ${r.cat || ""}</div>
        <div style="font-size:13px;"><b>${t("ingredientsLbl")}:</b> ${ings.join(", ")}</div>
        <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
      </article>
    `;
    }).join("");

    grid.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del");
        state.recipes = state.recipes.filter(x => x.id !== id);
        store.set(RECIPES_STORE_KEY, state.recipes);
        renderRecipes();
      });
    });

    grid.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = allRecipes().find(x => x.id === btn.getAttribute("data-open"));
        if (!rec) return;
        const stepsList = Array.isArray(rec.steps)
          ? rec.steps.map(s => `<li style="margin-bottom:8px; line-height:1.5;">${s}</li>`).join("")
          : "";
        openModal(
          `${rec.emoji || "🍽️"} ${rec.title}`,
          `
          <div class="mpd-list">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).join(", ")}</div>
            ${stepsList ? `<div><b>${t("stepsLbl")}:</b><ul style="list-style:none; margin:8px 0 0; padding:0;">${stepsList}</ul></div>` : ""}
          </div>
          `
        );
      });
    });
  };

  const generateRecipesForText = async (source, append = false) => {
    const outLang = resolveOutputLang();
    const wantDessert = isDessertSelected();
    const effectiveSource =
      String(source || "").trim() ||
      state.lastQuery ||
      store.get(LAST_QUERY_STORE_KEY, "") ||
      (wantDessert ? (outLang === "de" ? "Schokolade, Äpfel, Vanille" : "Chocolate, Apples, Vanilla") : "");

    if (!effectiveSource) {
      toast(outLang === "de" ? "Bitte zuerst Zutaten eingeben." : "Please enter ingredients first.");
      return;
    }

    if (!append) {
      state.seenKeys.clear();
      state.seed = 0;
    }

    state.lastQuery = effectiveSource;
    store.set(LAST_QUERY_STORE_KEY, state.lastQuery);

    const composed = composeDiverseRecipes(effectiveSource, outLang, 3, state.seed);
    state.seed = composed.nextSeed;
    store.set(SEED_STORE_KEY, state.seed);
    state.recipes = append ? [...state.recipes, ...composed.batch] : composed.batch;
    store.set(RECIPES_STORE_KEY, state
