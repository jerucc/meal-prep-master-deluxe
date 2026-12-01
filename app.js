(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v6";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v6";
  const SEED_STORE_KEY = "mpd_recipe_seed_v6";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v6";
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
          padding-bottom: 80px !important;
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
          padding: 9px 14px !important;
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
          max-width: 490px !important;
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
      `
        : `
        :root, :root.light, .light { color-scheme: light; }
        html, body {
          background-color: #f6f7fb !important;
          color: #181824 !important;
          margin: 0 !important;
          padding-bottom: 80px !important;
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
          padding: 9px 14px !important;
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
          max-width: 490px !important;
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
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"]
  };

  const DESSERT_MATCH = /\b(dessert|desserts|nachtisch|süß|suess|sweet|sweets|cake|kuchen|torte|tart|pie|pudding|brownie|brownies|cookie|cookies|keks|kekse|tiramisu|baklava|pancake|pancakes|pfannkuchen|crepe|crepes|crêpe|mousse|pastry|gebäck|ice cream|eis|parfait|cheesecake|käsekuchen|churros|flan|gelato|sorbet)\b/i;
  const SAUCE_MATCH = /\b(sauce|sauces|soße|soßen|sos|soslar|dip|dips|dressing|dressings|gravy|bratensoße|salsa|pesto|marinade|aioli|vinaigrette|bechamel|béchamel)\b/i;

  const isDessertRequest = text => {
    const selectedCat = $("cuisine")?.value || "";
    if (selectedCat === "Dessert") return true;
    return DESSERT_MATCH.test(String(text || ""));
  };

  const isSauceRequest = text => SAUCE_MATCH.test(String(text || ""));

  const DESSERT_PACK = {
    en: {
      mains: ["Dark Chocolate Fondant", "Warm Apple Cinnamon Crumble", "Berry Mascarpone Parfait", "Vanilla Bean Panna Cotta", "Caramelized Banana Crepes", "Honey Almond Tart"],
      sides: ["Sweet Berries & Cream", "Warm Honey & Vanilla", "Caramelized Fruit & Nuts", "Cocoa & Whipped Cream"],
      finishes: ["Vanilla & Cinnamon", "Powdered Sugar & Mint", "Warm Honey", "Dark Cocoa"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Bake or prepare ${a} until golden and tender, then layer with ${b} and finish with ${f}.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Chilled ${a} & ${b} (${f})`, cook: (a, b, f) => `Fold ${a} and ${b} together gently, chill briefly, and top with ${f}.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, title: (a, b, f) => `Warm ${a} Dessert with ${f}`, cook: (a, b, f) => `Warm ${a} and ${b} gently until glossy and fragrant, then serve with ${f}.` }
      ]
    },
    de: {
      mains: ["Schokoladen-Küchlein", "Warmer Apfel-Zimt-Crumble", "Beeren-Mascarpone-Dessert", "Vanille-Panna-Cotta", "Karamellisierte Bananen-Crêpes", "Honig-Mandel-Tarte"],
      sides: ["Süße Beeren & Creme", "Warmer Honig & Vanille", "Karamellisiertes Obst & Nüsse", "Kakao & Schlagsahne"],
      finishes: ["Vanille & Zimt", "Puderzucker & Minze", "Warmem Honig", "Dunklem Kakao"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} goldbraun backen oder zubereiten, mit ${b} anrichten und mit ${f} verfeinern.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Cremiges ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} locker verrühren, kurz kühlen und mit ${f} garnieren.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, title: (a, b, f) => `Warmes ${a}-Dessert mit ${f}`, cook: (a, b, f) => `${a} und ${b} sanft erwärmen, bis alles aromatisch ist, und mit ${f} servieren.` }
      ]
    }
  };

  const SAUCE_PACK = {
    en: {
      mains: ["Roasted Garlic & Herb Sauce", "Creamy Lemon Tahini Sauce", "Smoky Tomato & Pepper Sauce", "Ginger Soy Glaze Sauce", "Herb Yogurt Dip", "Charred Onion Pan Sauce"],
      sides: ["Olive Oil & Broth Base", "Savory Herb Base", "Creamy Yogurt Base", "Roasted Tomato Base"],
      finishes: ["Fresh Herbs & Lemon", "Cracked Pepper & Garlic", "Smoked Paprika", "Fresh Ginger & Herbs"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Simmer ${a} and ${b} gently over low-medium heat for 6–8 minutes until smooth, then stir in ${f}.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Velvety ${a} & ${b} (${f})`, cook: (a, b, f) => `Warm ${a} with ${b} for 5 minutes until glossy, adjust consistency if needed, and finish with ${f}.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Zesty ${a} Sauce with ${f}`, cook: (a, b, f) => `Whisk or blend ${a} and ${b} briefly over gentle heat for 4–6 minutes, then fold in ${f}.` }
      ]
    },
    de: {
      mains: ["Knoblauch-Kräuter-Soße", "Cremige Zitronen-Tahini-Soße", "Rauchige Tomaten-Paprika-Soße", "Ingwer-Soja-Soße", "Kräuter-Joghurt-Dip", "Geschmorte Zwiebel-Bratensoße"],
      sides: ["Olivenöl- & Brühe-Basis", "Kräuter-Basis", "Cremige Joghurt-Basis", "Tomaten-Knoblauch-Basis"],
      finishes: ["Frischen Kräutern & Zitrone", "Schwarzem Pfeffer & Knoblauch", "Geräuchertem Paprika", "Frischem Ingwer & Kräutern"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} bei niedriger bis mittlerer Hitze 6–8 Minuten sanft einkochen lassen und ${f} unterrühren.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Sämige ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} mit ${b} 5 Minuten sanft erwärmen, bei Bedarf etwas verdünnen und mit ${f} abschmecken.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Frische ${a}-Soße mit ${f}`, cook: (a, b, f) => `${a} und ${b} 4–6 Minuten behutsam verrühren und erwärmen und mit ${f} verfeinern.` }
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
    linsen: "Lentils", bohnen: "Beans", kraeuter: "Herbs", kräuter: "Herbs",
    kaese: "Cheese", kase: "Cheese", käse: "Cheese", milch: "Milk",
    eier: "Eggs", butter: "Butter", gemüse: "Vegetables", gemuese: "Vegetables",
    soße: "Sauce", sosse: "Sauce", dessert: "Dessert"
  };

  const EN_TO_DE = {
    leek: "Lauch", garlic: "Knoblauch", onions: "Zwiebeln", onion: "Zwiebel",
    mushroom: "Champignon", mushrooms: "Champignons", "bell pepper": "Paprika",
    tomatoes: "Tomaten", tomato: "Tomate", pasta: "Nudeln", pumpkin: "Kürbis",
    potatoes: "Kartoffeln", potato: "Kartoffel", zucchini: "Zucchini",
    celery: "Sellerie", carrots: "Möhren", carrot: "Möhre", chicken: "Hähnchen",
    beef: "Rindfleisch", rice: "Reis", spinach: "Spinat", cucumber: "Gurke",
    broccoli: "Brokkoli", cauliflower: "Blumenkohl", lentils: "Linsen",
    beans: "Bohnen", herbs: "Kräuter", cheese: "Käse", milk: "Milch",
    eggs: "Eier", butter: "Butter", vegetables: "Gemüse", sauce: "Soße", dessert: "Dessert"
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
      return state.recipes.filter(r => r.cat === "Dessert" || isDessertRequest(`${r.title || ""} ${(r.ingredients || []).join(" ")}`));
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
    if (!el) return;
    const raw = String($("ingredientInput")?.value || "").trim();
    el.textContent = raw ? String(parseIngredients(raw).length) : "0";
  };

  const buildDetailedSteps = (style, ingA, ingB, fin, pickedIngredients, outLang) => outLang === "de"
    ? [
        `1. Vorbereitung: Alle Zutaten (${pickedIngredients.join(", ")}) vorbereiten und griffbereit legen.`,
        `2. Schneiden & Basis: ${ingA} und ${ingB} gleichmäßig vorbereiten.`,
        `3. Zubereitung: ${style.cook(ingA, ingB, fin)}`,
        `4. Verfeinern: ${fin} unterheben und abschmecken.`,
        `5. Servieren: Frisch servieren und Reste gekühlt innerhalb von 2 Tagen verbrauchen.`
      ]
    : [
        `1. Prep: Prepare all ingredients (${pickedIngredients.join(", ")}) and keep them ready.`,
        `2. Base prep: Prep ${ingA} and ${ingB} evenly for consistent cooking.`,
        `3. Cook: ${style.cook(ingA, ingB, fin)}`,
        `4. Finish: Fold in ${fin} and adjust seasoning to taste.`,
        `5. Serve: Serve fresh and refrigerate any leftovers within 2 days.`
      ];

  const getStyleDefinitions = outLang => outLang === "de"
    ? [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `${a} & ${b} in der Pfanne (${f})`, cook: (a, b, f) => `${a} und ${b} in einer Pfanne 6–8 Minuten goldbraun anbraten.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Geröstetes ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} bei 200 °C im Ofen 18–22 Minuten rösten.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Sämiger ${a}-Eintopf mit ${b}`, cook: (a, b, f) => `${a} und ${b} mit Brühe 12–15 Minuten sanft köcheln lassen.` }
      ]
    : [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `Skillet ${a} & ${b} with ${f}`, cook: (a, b, f) => `Sear ${a} and ${b} in a skillet over medium-high heat for 6–8 minutes.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Roasted ${a} with ${b} & ${f}`, cook: (a, b, f) => `Roast ${a} and ${b} at 200 °C (400 °F) for 18–22 minutes until tender.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Simmered ${a} Stew with ${b}`, cook: (a, b, f) => `Simmer ${a} and ${b} gently in broth for 12–15 minutes until flavorful.` }
      ];

  const getFinishes = outLang => outLang === "de"
    ? ["Knoblauchbutter", "Frischen Kräutern", "Schwarzem Pfeffer", "Zitronenschale", "Mildem Curry"]
    : ["Garlic butter", "Fresh herbs", "Cracked pepper", "Lemon zest", "Mild curry"];

  const buildCombinedRecipe = (style, ingA, ingB, fin, allEntered, outLang, cursor) => {
    const combinedIngredients = allEntered.includes(fin) ? [...allEntered] : [...allEntered, fin];
    const togetherStep = outLang === "de"
      ? `Alle ausgewählten Zutaten (${allEntered.join(", ")}) gemeinsam verarbeiten, damit jede Zutat im Gericht enthalten ist.`
      : `Combine all selected ingredients (${allEntered.join(", ")}) together so every ingredient you entered is included.`;
    const steps = buildDetailedSteps(style, ingA, ingB, fin, combinedIngredients, outLang);
    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      ingA,
      ingB,
      fin,
      title: style.title(ingA, ingB, fin),
      emoji: style.emoji,
      time: style.time + ((cursor * 2) % 10),
      kcal: style.kcal + ((cursor * 13) % 75),
      cat: style.cat,
      ingredients: combinedIngredients,
      steps: [steps[0], togetherStep, ...steps.slice(1)]
    };
  };

  const composeDiverseRecipes = (sourceText, outLang, batchSize = 3, startSeed = 0) => {
    const src = String(sourceText || "");
    const wantDessert = isDessertRequest(src);
    const wantSauce = isSauceRequest(src);
    const items = parseIngredients(src, outLang);
    const fallback = wantDessert
      ? (outLang === "de" ? "Vanille & Beeren" : "Vanilla & Berries")
      : wantSauce
        ? (outLang === "de" ? "Knoblauch & Kräuter" : "Garlic & Herbs")
        : (outLang === "de" ? "Gemüse" : "Vegetables");
    const list = items.length ? items : [fallback];

    const pack = wantDessert
      ? DESSERT_PACK[outLang]
      : wantSauce
        ? SAUCE_PACK[outLang]
        : null;

    const styles = (pack ? pack.styles : getStyleDefinitions(outLang)).map((s, idx) => ({ ...s, _idx: idx }));
    const finishes = pack ? pack.finishes : getFinishes(outLang);

    const out = [];
    let cursor = startSeed;
    let safety = 0;

    while (out.length < batchSize && safety < 300) {
      safety++;
      const st = styles[(cursor + safety) % styles.length];
      const ingA = list[(cursor * 3 + safety) % list.length];
      const bOffset = list.length > 1 ? 1 + ((cursor + safety * 2) % (list.length - 1)) : 0;
      const ingB = list[((cursor * 3 + safety) + bOffset) % list.length];
      const fin = finishes[(cursor * 5 + safety * 3) % finishes.length];
      const title = st.title(ingA, ingB, fin);
      const uniqueKey = `${outLang}||${wantDessert ? "d" : wantSauce ? "s" : "r"}||${title.toLowerCase()}||${list.join(",").toLowerCase()}`;
      cursor++;
      if (state.seenKeys.has(uniqueKey)) continue;
      state.seenKeys.add(uniqueKey);
      out.push(buildCombinedRecipe(st, ingA, ingB, fin, list, outLang, cursor));
    }

    store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-800));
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
          ? rec.steps.map(s => `<li style="margin-bottom:6px; line-height:1.45;">${s}</li>`).join("")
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

  const generateRecipesForText = (source, append = false) => {
    const outLang = resolveOutputLang();
    const selectedCat = $("cuisine")?.value || "all";
    const effectiveSource = String(source || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "") || (selectedCat === "Dessert" ? "Dessert" : "");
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

    const composed = composeDiverseRecipes(effectiveSource, outLang, 3, state.seed);
    state.seed = composed.nextSeed;
    store.set(SEED_STORE_KEY, state.seed);
    state.recipes = append ? [...state.recipes, ...composed.batch] : composed.batch;
    store.set(RECIPES_STORE_KEY, state.recipes);

    renderRecipes();
    renderPlannerTab();
  };

  const openScanModal = () => {
    const lang = currentLang();
    openModal(
      t("scanTitle"),
      `
      <div class="mpd-list">
        <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Zucchini, Soße, Kuchen" : "e.g. zucchini, sauce, cake"}">
        <button type="button" class="primary-btn" id="btnRunScan">${lang === "de" ? "3 Rezepte erstellen" : "Create 3 Recipes"}</button>
      </div>
      `
    );
    $("btnRunScan")?.addEventListener("click", () => {
      const val = String($("scanManualIngs")?.value || "").trim() || state.lastQuery || "Vegetables";
      generateRecipesForText(val, false);
      closeModal();
    });
  };

  const mountDashboardScanBanner = () => {
    const hero = document.querySelector("#tab-recipes .hero, #tab-recipes .hero-card, #tab-recipes .search-hero, #tab-recipes .card");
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
    $("cuisine")?.addEventListener("change", () => renderRecipes());
    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
    themeBtn?.addEventListener("click", () => toggleTheme());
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
      const selectedCat = $("cuisine")?.value || "all";
      if (!src && selectedCat !== "Dessert") {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten, Soße oder Dessert eingeben." : "Please enter ingredients, a sauce, or a dessert first.");
        return;
      }
      generateRecipesForText(src, false);
    });
    $("btnGenerateMore")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "");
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
