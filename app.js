(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v10";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v10";
  const SEED_STORE_KEY = "mpd_recipe_seed_v10";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v10";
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
    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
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
    ingPh: ["Enter ingredients, sauce, or dessert (e.g. zucchini, sauce, cake)", "Zutaten, Soße oder Dessert eingeben (z. B. Zucchini, Soße, Kuchen)", "Entrez des ingrédients, une sauce ou un dessert...", "Inserisci ingredienti, salsa o dolce...", "Malzeme, sos veya tatlı girin...", "أدخل المكونات أو صلصة أو حلوى..."],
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
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Preheat the oven to 180 °C (350 °F). Prepare ${a} smoothly, bake 15–18 minutes until set on the edges and tender inside, then spoon ${b} alongside and finish with ${f}.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Chilled ${a} & ${b} (${f})`, cook: (a, b, f) => `Gently fold ${a} and ${b} together in a chilled bowl so the texture stays light and creamy, portion into glasses, and top with ${f}.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, title: (a, b, f) => `Warm ${a} Dessert with ${f}`, cook: (a, b, f) => `Warm ${a} and ${b} over low heat for 6–8 minutes, stirring continuously so sugars melt smoothly without scorching, then serve warm with ${f}.` },
        { emoji: "🥧", cat: "Dessert", time: 28, kcal: 410, title: (a, b, f) => `Golden Baked ${a} & ${b} Crisp`, cook: (a, b, f) => `Layer ${a} and ${b} in a small baking dish, bake at 185 °C (365 °F) for 20 minutes until bubbling, and finish with ${f}.` }
      ]
    },
    de: {
      mains: ["Schokoladen-Küchlein", "Warmer Apfel-Zimt-Crumble", "Beeren-Mascarpone-Dessert", "Vanille-Panna-Cotta", "Karamellisierte Bananen-Crêpes", "Honig-Mandel-Tarte"],
      finishes: ["Vanille & Zimt", "Puderzucker & Minze", "Warmem Blütenhonig", "Dunklem Kakao", "Zitronenschale & Beeren", "Gerösteten Mandeln"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `Backofen auf 180 °C vorheizen. ${a} glatt anrühren, 15–18 Minuten backen, bis der Rand fest und das Innere zart ist, und mit ${b} sowie ${f} servieren.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Cremiges ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} locker unterheben, damit die Creme luftig bleibt, in Gläser füllen, kurz kühlen und mit ${f} verfeinern.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, title: (a, b, f) => `Warmes ${a}-Dessert mit ${f}`, cook: (a, b, f) => `${a} und ${b} bei niedriger Hitze 6–8 Minuten unter Rühren sanft erwärmen, bis alles glänzt und nichts ansetzt, und mit ${f} anrichten.` },
        { emoji: "🥧", cat: "Dessert", time: 28, kcal: 410, title: (a, b, f) => `Goldbrauner ${a}-${b}-Auflauf`, cook: (a, b, f) => `${a} und ${b} in eine kleine Form schichten, bei 185 °C 20 Minuten backen und mit ${f} garnieren.` }
      ]
    }
  };

  const SAUCE_PACK = {
    en: {
      mains: ["Roasted Garlic & Herb Sauce", "Creamy Lemon Tahini Sauce", "Smoky Tomato & Pepper Sauce", "Ginger Soy Glaze Sauce", "Herb Yogurt Dip", "Charred Onion Pan Sauce"],
      finishes: ["Fresh Herbs & Lemon", "Cracked Pepper & Garlic", "Smoked Paprika", "Fresh Ginger & Herbs", "Toasted Sesame", "Chives & Parsley"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Simmer ${a} and ${b} gently over low-medium heat for 6–8 minutes, stirring frequently until smooth, then stir in ${f}.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Velvety ${a} & ${b} (${f})`, cook: (a, b, f) => `Warm ${a} with ${b} for 5 minutes until glossy, adjust thickness with 1–2 tbsp warm broth or water, and finish with ${f}.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Zesty ${a} Sauce with ${f}`, cook: (a, b, f) => `Whisk or blend ${a} and ${b} over gentle heat for 4–6 minutes until cohesive, then fold in ${f}.` }
      ]
    },
    de: {
      mains: ["Knoblauch-Kräuter-Soße", "Cremige Zitronen-Tahini-Soße", "Rauchige Tomaten-Paprika-Soße", "Ingwer-Soja-Soße", "Kräuter-Joghurt-Dip", "Geschmorte Zwiebel-Bratensoße"],
      finishes: ["Frischen Kräutern & Zitrone", "Schwarzem Pfeffer & Knoblauch", "Geräuchertem Paprika", "Frischem Ingwer & Kräutern", "Geröstetem Sesam", "Schnittlauch & Petersilie"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} bei niedriger bis mittlerer Hitze 6–8 Minuten sanft einkochen lassen, bis die Soße sämig wird, und ${f} unterrühren.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Sämige ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} mit ${b} 5 Minuten sanft erwärmen, bei Bedarf mit etwas Brühe verdünnen und mit ${f} abschmecken.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Frische ${a}-Soße mit ${f}`, cook: (a, b, f) => `${a} und ${b} 4–6 Minuten behutsam verrühren und erwärmen, bis eine glatte Soße entsteht, und mit ${f} verfeinern.` }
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
    brokkoli: "Broccoli", blumenkohl: "Cauliflower", blubenkohl: "Cauliflower",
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
      const hasDataT = genBtn.hasAttribute("data-t");
      if (!hasDataT) {
        genBtn.textContent = `${t("suggestBtn")} ( ${count} )`;
      }
    }
  };

  const getStyleDefinitions = outLang => outLang === "de"
    ? [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `Pfannengericht mit ${a}, ${b} & ${f}`, cook: (a, b, f) => `1–2 EL Öl in einer weiten Pfanne bei mittlerer bis hoher Hitze erhitzen. ${a} und ${b} hineingeben und 6–8 Minuten unter Wenden goldbraun anbraten.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Ofengeröstetes ${a} & ${b} mit ${f}`, cook: (a, b, f) => `Backofen auf 200 °C vorheizen. ${a} und ${b} auf einem Blech verteilen, leicht mit Öl beträufeln und 18–22 Minuten rösten, bis die Ränder goldbraun sind.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Herzhafter ${a}-${b}-Eintopf mit ${f}`, cook: (a, b, f) => `${a} und ${b} im Topf 3 Minuten anrösten, ca. 250 ml Brühe angießen und bei sanfter Hitze 12–15 Minuten köcheln lassen.` },
        { emoji: "🥗", cat: "Quick & easy", time: 15, kcal: 340, title: (a, b, f) => `Warme ${a}-${b}-Bowl mit ${f}`, cook: (a, b, f) => `${a} und ${b} bissfest dünsten oder anbraten, in einer Schüssel anrichten und direkt mit ${f} vermengen.` },
        { emoji: "🥘", cat: "Comfort", time: 32, kcal: 460, title: (a, b, f) => `Überbackenes ${a} & ${b} mit ${f}`, cook: (a, b, f) => `${a} und ${b} in eine Auflaufform geben, bei 190 °C 20 Minuten backen und mit ${f} abrunden.` },
        { emoji: "🥢", cat: "Quick & easy", time: 16, kcal: 375, title: (a, b, f) => `Wok-Gemüsepfanne mit ${a}, ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} bei starker Hitze 5–6 Minuten knackig pfannenrühren und zum Schluss mit ${f} schwenken.` },
        { emoji: "🌿", cat: "Quick & easy", time: 20, kcal: 385, title: (a, b, f) => `Mediterranes ${a} & ${b} mit ${f}`, cook: (a, b, f) => `${a} und ${b} in Olivenöl 8–10 Minuten sanft schmoren und mit ${f} verfeinern.` },
        { emoji: "🍛", cat: "Comfort", time: 28, kcal: 455, title: (a, b, f) => `Würzige ${a}-${b}-Pfanne mit ${f}`, cook: (a, b, f) => `${a} und ${b} 10 Minuten schmoren, bis eine aromatische Basis entsteht, und mit ${f} abschmecken.` }
      ]
    : [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `Skillet ${a} & ${b} with ${f}`, cook: (a, b, f) => `Heat 1–2 tbsp oil in a wide skillet over medium-high heat. Sear ${a} and ${b} for 6–8 minutes, stirring occasionally until tender and lightly browned.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Oven-Roasted ${a} & ${b} with ${f}`, cook: (a, b, f) => `Preheat the oven to 200 °C (400 °F). Toss ${a} and ${b} lightly with oil on a baking sheet and roast 18–22 minutes until tender inside and golden on the edges.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Simmered ${a} & ${b} Stew with ${f}`, cook: (a, b, f) => `Sauté ${a} and ${b} in a pot for 3 minutes, pour in about 1 cup (250 ml) broth or water, and simmer gently for 12–15 minutes.` },
        { emoji: "🥗", cat: "Quick & easy", time: 15, kcal: 340, title: (a, b, f) => `Warm ${a} & ${b} Harvest Bowl (${f})`, cook: (a, b, f) => `Sauté or steam ${a} and ${b} until crisp-tender, arrange in bowls, and toss with ${f}.` },
        { emoji: "🥘", cat: "Comfort", time: 32, kcal: 460, title: (a, b, f) => `Baked ${a} & ${b} Gratin with ${f}`, cook: (a, b, f) => `Layer ${a} and ${b} in a baking dish, bake at 190 °C (375 °F) for 20 minutes until bubbling, and finish with ${f}.` },
        { emoji: "🥢", cat: "Quick & easy", time: 16, kcal: 375, title: (a, b, f) => `High-Heat Wok ${a} & ${b} (${f})`, cook: (a, b, f) => `Stir-fry ${a} and ${b} in a hot pan or wok for 5–6 minutes until crisp-tender, then toss with ${f}.` },
        { emoji: "🌿", cat: "Quick & easy", time: 20, kcal: 385, title: (a, b, f) => `Mediterranean Braised ${a} & ${b} (${f})`, cook: (a, b, f) => `Braise ${a} and ${b} gently in olive oil for 8–10 minutes until aromatic and finish with ${f}.` },
        { emoji: "🍛", cat: "Comfort", time: 28, kcal: 455, title: (a, b, f) => `Spiced ${a} & ${b} Sauté with ${f}`, cook: (a, b, f) => `Simmer ${a} and ${b} together for 10 minutes until rich and tender, then finish with ${f}.` }
      ];

  const getFinishes = outLang => outLang === "de"
    ? ["Knoblauchbutter", "Frischen Kräutern", "Schwarzem Pfeffer", "Zitronenschale", "Mildem Curry", "Geröstetem Sesam", "Olivenöl & Thymian", "Frischer Petersilie", "Geräuchertem Paprika", "Balsamico-Glanz"]
    : ["Garlic butter", "Fresh herbs", "Cracked pepper", "Lemon zest", "Mild curry", "Toasted sesame", "Olive oil & thyme", "Fresh parsley", "Smoked paprika", "Balsamic glaze"];

  const buildSubsetRecipe = (style, subsetIngredients, fin, outLang, cursor, forcedCat = null) => {
    const cleanSubset = [...new Set(subsetIngredients.filter(Boolean))];
    const primary = cleanSubset[0] || (outLang === "de" ? "Gemüse" : "Vegetables");
    const secondary = cleanSubset[1] || primary;
    const third = cleanSubset[2] || "";

    const title = third
      ? (outLang === "de"
          ? `${style.title(primary, secondary, fin)} & ${third}`
          : `${style.title(primary, secondary, fin)} with ${third}`)
      : style.title(primary, secondary, fin);

    const usedSummary = cleanSubset.join(", ");
    const steps = outLang === "de"
      ? [
          `1. Vorbereitung: Nur die für dieses Gericht benötigten Zutaten (${usedSummary}) und ${fin} bereitstellen.`,
          `2. Zuschnitt: ${cleanSubset.join(" sowie ")} gleichmäßig zerkleinern, damit alles gleichmäßig gart.`,
          `3. Zubereitung: ${style.cook(primary, secondary, fin)}`,
          `4. Verfeinern: ${fin} unterheben, 1–2 Minuten ziehen lassen und abschmecken.`,
          `5. Servieren: Frisch servieren; Reste luftdicht gekühlt innerhalb von 2 Tagen aufbrauchen.`
        ]
      : [
          `1. Prep: Gather only the ingredients used in this recipe (${usedSummary}) plus ${fin}.`,
          `2. Cut evenly: Prep ${cleanSubset.join(" and ")} in similar sizes so they cook evenly.`,
          `3. Cook: ${style.cook(primary, secondary, fin)}`,
          `4. Finish: Stir in ${fin}, let flavors meld for 1–2 minutes, and season to taste.`,
          `5. Serve: Serve warm and store any leftovers in an airtight container for up to 2 days.`
        ];

    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      title,
      emoji: style.emoji,
      time: style.time + ((cursor * 2) % 10),
      kcal: style.kcal + ((cursor * 13) % 75),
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

    const pack = wantDessert
      ? DESSERT_PACK[outLang]
      : wantSauce
        ? SAUCE_PACK[outLang]
        : null;

    const pool = rawParsed.length
      ? rawParsed
      : (wantDessert
          ? pack.mains
          : wantSauce
            ? pack.mains
            : [outLang === "de" ? "Gemüse" : "Vegetables"]);

    const styles = (pack ? pack.styles : getStyleDefinitions(outLang)).map((s, idx) => ({ ...s, _idx: idx }));
    const finishes = pack ? pack.finishes : getFinishes(outLang);

    const out = [];
    let cursor = startSeed;
    let safety = 0;

    while (out.length < batchSize && safety < 900) {
      safety++;
      cursor++;

      const maxGroup = Math.min(pool.length, 4);
      const minGroup = pool.length >= 2 ? 2 : 1;
      const groupSize = minGroup + ((cursor + safety * 2) % (maxGroup - minGroup + 1));

      const startIdx = (cursor * 3 + safety) % pool.length;
      const picked = [];
      for (let k = 0; k < groupSize; k++) {
        const idx = (startIdx + k * ((cursor % 2) + 1)) % pool.length;
        const candidate = pool[idx];
        if (!picked.includes(candidate)) picked.push(candidate);
      }

      const st = styles[(cursor * 5 + safety) % styles.length];
      const fin = finishes[(cursor * 7 + safety * 3) % finishes.length];
      const forcedCat = wantDessert ? "Dessert" : null;
      const recipe = buildSubsetRecipe(st, picked, fin, outLang, cursor, forcedCat);

      const sig = `${outLang}||${recipe.title.toLowerCase()}||${picked.map(x => x.toLowerCase()).sort().join(",")}`;
      if (state.seenKeys.has(sig) && safety < 700) {
        continue;
      }

      state.seenKeys.add(sig);
      if (safety >= 700) {
        recipe.title = `${recipe.title} #${cursor}`;
      }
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
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben Zutaten, Soße oder Dessert ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients, a sauce, or a dessert above and click Show recipe suggestions."}</div></div>`;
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
      toast(outLang === "de" ? "Bitte zuerst Zutaten, Soße oder Dessert eingeben." : "Please enter ingredients, a sauce, or a dessert first.");
      return;
    }

    if (!append) {
      state.seenKeys.clear();
      state.seed = 0;
    }

    state.lastQuery = effectiveSource;
    store.set(LAST_QUERY_STORE_KEY, state.lastQuery);

    const apiKey = String(store.get("mpd_gemini_key") || "").trim();
    if (apiKey && !append) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Create 3 distinct, non-repeating detailed recipes in ${outLang === "de" ? "German" : "English"} for "${effectiveSource}"${wantDessert ? " (all desserts with cat: \"Dessert\")" : ""}. Each recipe should only list the ingredients it actually uses from the prompt, and include 5 clear step-by-step cooking instructions. Return JSON only: {"recipes":[{"title":"...","emoji":"🍽️","time":20,"kcal":420,"cat":"${wantDessert ? "Dessert" : "Quick & easy"}","ingredients":["..."],"steps":["...","...","...","...","..."]}]}`
                }]
              }]
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const rawTxt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
          const i0 = rawTxt.indexOf("{");
          const i1 = rawTxt.lastIndexOf("}");
          if (i0 !== -1 && i1 !== -1) {
            const parsed = JSON.parse(rawTxt.slice(i0, i1 + 1));
            if (Array.isArray(parsed.recipes) && parsed.recipes.length) {
              const aiList = parsed.recipes.slice(0, 3).map((item, idx) => ({
                id: `ai_${Date.now()}_${idx}_${Math.floor(Math.random() * 999999)}`,
                lang: outLang,
                title: String(item.title || `${effectiveSource} #${idx + 1}`).trim(),
                emoji: String(item.emoji || (wantDessert ? "🍰" : "🍽️")).trim(),
                time: Number(item.time) || 20,
                kcal: Number(item.kcal) || 420,
                cat: wantDessert ? "Dessert" : String(item.cat || "Quick & easy").trim(),
                ingredients: Array.isArray(item.ingredients) && item.ingredients.length ? item.ingredients.map(String) : parseIngredients(effectiveSource, outLang),
                steps: Array.isArray(item.steps) && item.steps.length ? item.steps.map(String) : []
              }));
              aiList.forEach(r => state.seenKeys.add(`${outLang}||ai||${r.title.toLowerCase()}`));
              state.recipes = aiList;
              state.seed = aiList.length;
              store.set(RECIPES_STORE_KEY, state.recipes);
              store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-1500));
              store.set(SEED_STORE_KEY, state.seed);
              renderRecipes();
              renderPlannerTab();
              return;
            }
          }
        }
      } catch {}
    }

    const composed = composeDiverseRecipes(effectiveSource, outLang, 3, state.seed);
    state.seed = composed.nextSeed;
    store.set(SEED_STORE_KEY, state.seed);
    state.recipes = append ? [...state.recipes, ...composed.batch] : composed.batch;
    store.set(RECIPES_STORE_KEY, state.recipes);

    renderRecipes();
    renderPlannerTab();
  };

  const formatTimerSec = sec => {
    const safe = Math.max(0, Number(sec) || 0);
    const mm = String(Math.floor(safe / 60)).padStart(2, "0");
    const ss = String(safe % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const openTimerModal = () => {
    const lang = currentLang();
    const initialMin = Math.max(1, Math.round(timerRemainingSec / 60) || 10);

    openModal(
      t("timerTitle"),
      `
      <div class="scan-stack">
        <div class="scan-section" style="align-items:center; text-align:center;">
          <div id="mpdTimerClock" style="font-size:38px; font-weight:800; letter-spacing:2px; padding:8px 0;">${formatTimerSec(timerRemainingSec)}</div>
          <label class="scan-field-label" style="width:100%; max-width:200px;">
            <span>${lang === "de" ? "Minuten" : "Minutes"}</span>
            <input id="mpdTimerMinInput" type="number" min="1" max="180" value="${initialMin}" style="text-align:center;">
          </label>
        </div>
        <div class="mpd-row" style="justify-content:center;">
          <button type="button" class="primary-btn" id="mpdTimerStart">${lang === "de" ? "Start" : "Start"}</button>
          <button type="button" class="scan-btn-secondary" id="mpdTimerPause">${lang === "de" ? "Pause" : "Pause"}</button>
          <button type="button" class="scan-btn-ghost" id="mpdTimerReset">${lang === "de" ? "Reset" : "Reset"}</button>
        </div>
      </div>
      `
    );

    const syncClock = () => {
      const el = $("mpdTimerClock");
      if (el) el.textContent = formatTimerSec(timerRemainingSec);
    };

    const startTick = () => {
      if (timerInterval) clearInterval(timerInterval);
      timerRunning = true;
      timerInterval = setInterval(() => {
        if (timerRemainingSec > 0) {
          timerRemainingSec -= 1;
          syncClock();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          timerRunning = false;
          syncClock();
          toast(lang === "de" ? "Timer abgelaufen!" : "Timer finished!");
        }
      }, 1000);
    };

    $("mpdTimerStart")?.addEventListener("click", () => {
      if (!timerRunning) {
        const mins = Math.max(1, Math.min(180, Number($("mpdTimerMinInput")?.value) || 10));
        if (timerRemainingSec <= 0) timerRemainingSec = mins * 60;
        startTick();
      }
    });

    $("mpdTimerPause")?.addEventListener("click", () => {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
    });

    $("mpdTimerReset")?.addEventListener("click", () => {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
      const mins = Math.max(1, Math.min(180, Number($("mpdTimerMinInput")?.value) || 10));
      timerRemainingSec = mins * 60;
      syncClock();
    });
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
          <span>${lang === "de" ? "Zutaten, Soße oder Dessert (optional)" : "Ingredients, sauce, or dessert (optional)"}</span>
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Zucchini, Soße, Kuchen" : "e.g. zucchini, sauce, cake"}">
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

      const outLang = resolveOutputLang();
      const manual = String($("scanManualIngs")?.value || "").trim();
      const fileStem = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const source = manual || fileStem || (capturedDataUrl ? (outLang === "de" ? "Zutaten vom Foto" : "Photo ingredients") : "");

      if (!source && !pickedFile && !capturedDataUrl) {
        if (msgEl) msgEl.textContent = outLang === "de" ? "Bitte Bild wählen/aufnehmen oder Zutaten eingeben." : "Choose/capture an image or enter ingredients.";
        return;
      }

      if (source) {
        state.lastQuery = source;
        store.set(LAST_QUERY_STORE_KEY, state.lastQuery);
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
          if (msgEl) msgEl.textContent = outLang === "de" ? "KI analysiert Foto…" : "AI analyzing photo…";
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { inlineData: { mimeType: capturedDataUrl ? "image/jpeg" : (pickedFile?.type || "image/jpeg"), data: b64 } },
                    { text: `Identify ingredients in this photo and create 3 distinct, non-repeating detailed recipes strictly in ${outLang === "de" ? "German" : "English"} with 5 clear cooking steps each. Return JSON: {"recipes":[{"title":"...","emoji":"🥗","time":20,"kcal":420,"cat":"Quick & easy","ingredients":["..."],"steps":["...","...","...","...","..."]}]}` }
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
              lang: outLang,
              title: item.title || `${source} #${idx + 1}`,
              emoji: item.emoji || "🥗",
              time: Number(item.time) || 20,
              kcal: Number(item.kcal) || 420,
              cat: item.cat || "Quick & easy",
              ingredients: Array.isArray(item.ingredients) ? item.ingredients.map(x => translateIngredient(x, outLang)) : parseIngredients(source, outLang),
              steps: Array.isArray(item.steps) ? item.steps.map(String) : []
            }));
            state.recipes = list;
            state.seed = list.length;
            store.set(RECIPES_STORE_KEY, state.recipes);
            store.set(SEED_STORE_KEY, state.seed);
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

  const mountDashboardScanBanner = () => {
    const hero = document.querySelector("#tab-recipes .hero, #tab-recipes .hero-card, #tab-recipes .search-hero, #tab-recipes .card, .hero, .hero-card, .search-hero");
    if (!hero) return;
    document.getElementById(SCAN_BANNER_ID)?.remove();
    const banner = document.createElement("div");
    banner.id = SCAN_BANNER_ID;
    banner.innerHTML = `
      <div style="flex:1; min-width:210px;">
        <div style="font-weight:800; font-size:14.5px;">${t("scanBannerTitle")}</div>
        <div style="font-size:12.5px; margin-top:3px;">${t("scanBannerSub")}</div>
      </div>
      <button type="button" class="mpd-scan-cta" id="btnDashboardScan">${t("scanBannerBtn")}</button>
    `;
    hero.appendChild(banner);
    $("btnDashboardScan")?.addEventListener("click", openScanModal);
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

    grid.querySelectorAll("[data-psave]").forEach(btn => btn.addEventListener("click", () => {
      const day = btn.getAttribute("data-psave");
      const val = String(grid.querySelector(`[data-pinp="${day}"]`)?.value || "").trim();
      if (!val) return;
      state.plan[day] = { customMeal: val, recipeId: "" };
      store.set("mpd_plan", state.plan);
      renderPlannerTab();
    }));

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

    grid.querySelectorAll("[data-pdel]").forEach(btn => btn.addEventListener("click", () => {
      delete state.plan[btn.getAttribute("data-pdel")];
      store.set("mpd_plan", state.plan);
      renderPlannerTab();
    }));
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

    const inp = $("ingredientInput");
    if (inp && !inp.hasAttribute("data-t-ph")) {
      inp.setAttribute("placeholder", t("ingPh"));
    }
    const shopInp = $("shopInput");
    if (shopInp && !shopInp.hasAttribute("data-t-ph")) {
      shopInp.setAttribute("placeholder", t("shopPh"));
    }
    const genMore = $("btnGenerateMore");
    if (genMore && !genMore.hasAttribute("data-t")) {
      genMore.textContent = t("generateMore");
    }
    const askAi = $("btnAskAi");
    if (askAi && !askAi.hasAttribute("data-t")) {
      askAi.textContent = t("askAiBtn");
    }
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
      { v: "Comfort", l: "Comfort" },
      { v: "Dessert", l: "Dessert" }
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
    $("cuisine")?.addEventListener("change", () => {
      renderRecipes();
    });
    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
    themeBtn?.addEventListener("click", () => toggleTheme());
    $("btnTimer")?.addEventListener("click", openTimerModal);
    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });

    $("ingredientInput")?.addEventListener("input", () => updateCount());
    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        const src = String($("ingredientInput")?.value || "").trim();
        if (src) generateRecipesForText(src, false);
      }
    });
    $("btnGenerate")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim();
      if (!src && !isDessertSelected()) {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten, Soße oder Dessert eingeben." : "Please enter ingredients, a sauce, or a dessert first.");
        return;
      }
      generateRecipesForText(src, false);
    });
    $("btnGenerateMore")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "") || (isDessertSelected() ? "Dessert" : "");
      if (!src) {
        toast(currentLang() === "de" ? "Bitte zuerst etwas eingeben." : "Enter ingredients, a sauce, or a dessert first.");
        return;
      }
      generateRecipesForText(src, true);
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

  const runSafe = fn => {
    try { fn(); } catch {}
  };

  const refreshAll = () => {
    runSafe(injectVibrantStyles);
    runSafe(applyTranslations);
    runSafe(populateFilters);
    runSafe(mountDashboardScanBanner);
    runSafe(updateCount);
    runSafe(renderRecipes);
    runSafe(renderBottomNav);
    runSafe(renderPlannerTab);
    runSafe(renderShoppingTab);
    runSafe(renderPantryTab);
    runSafe(renderTipsTab);
  };

  const init = () => {
    runSafe(() => applyThemeClass(getSavedTheme()));
    runSafe(injectVibrantStyles);
    runSafe(bindEvents);
    refreshAll();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
