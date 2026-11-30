(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const GENERATED_POOL_KEY = "mpd_generated_recipes";
  const INTENSE_STYLE_ID = "mpd_intense_dashboard_theme";

  const injectIntenseDashboardStyles = () => {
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

      header .brand, .topbar .brand, .logo-wrap {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        min-width: 0 !important;
        flex-shrink: 1 !important;
      }

      header .controls, header .actions, .topbar-actions, .header-right {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 5px !important;
        flex-wrap: nowrap !important;
        flex-shrink: 0 !important;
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
      }

      @media (max-width: 480px) {
        header, .topbar, .app-header {
          padding: 8px 10px !important;
          gap: 6px !important;
        }
        header h1, header .title, .brand-name {
          font-size: 14px !important;
          line-height: 1.15 !important;
        }
        header #langSelect,
        header #btnScan,
        header #btnTimer,
        header #btnTheme {
          padding: 5px 7px !important;
          font-size: 11px !important;
          min-height: 30px !important;
        }
      }

      .hero, .hero-card, .search-hero, header .hero-box, .card {
        background: linear-gradient(135deg, #240818 0%, #310b22 52%, #190929 100%) !important;
        border: 1.5px solid #ff4d7d !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.85) !important;
        border-radius: 16px !important;
      }

      .hero h1, .hero-title, h1 {
        color: #ffffff !important;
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
        box-shadow: 0 3px 12px rgba(255, 30, 66, 0.4) !important;
      }
      #quickTags .chip:nth-child(6n+2) {
        background: linear-gradient(135deg, #ff7b00, #d45500) !important;
        color: #fff !important;
        border: 1px solid #ffb703 !important;
        box-shadow: 0 3px 12px rgba(255, 123, 0, 0.4) !important;
      }
      #quickTags .chip:nth-child(6n+3) {
        background: linear-gradient(135deg, #00c896, #008c66) !important;
        color: #fff !important;
        border: 1px solid #5cf2c7 !important;
        box-shadow: 0 3px 12px rgba(0, 200, 150, 0.4) !important;
      }
      #quickTags .chip:nth-child(6n+4) {
        background: linear-gradient(135deg, #00b4d8, #006da6) !important;
        color: #fff !important;
        border: 1px solid #90e0ef !important;
        box-shadow: 0 3px 12px rgba(0, 180, 216, 0.4) !important;
      }
      #quickTags .chip:nth-child(6n+5) {
        background: linear-gradient(135deg, #3a86ff, #1942bd) !important;
        color: #fff !important;
        border: 1px solid #93c5fd !important;
        box-shadow: 0 3px 12px rgba(58, 134, 255, 0.4) !important;
      }
      #quickTags .chip:nth-child(6n+6) {
        background: linear-gradient(135deg, #9b5de5, #5d00d6) !important;
        color: #fff !important;
        border: 1px solid #d8b4fe !important;
        box-shadow: 0 3px 12px rgba(155, 93, 229, 0.4) !important;
      }

      #btnGenerate, .suggest-btn {
        background: linear-gradient(90deg, #ff9f00 0%, #ffb703 50%, #ff8800 100%) !important;
        color: #090600 !important;
        font-weight: 800 !important;
        border: none !important;
        box-shadow: 0 4px 18px rgba(255, 159, 0, 0.45) !important;
      }

      #btnGenerateMore {
        background: linear-gradient(135deg, #ff2a85, #a3128c) !important;
        color: #ffffff !important;
        border: 1px solid #ff70a6 !important;
        box-shadow: 0 3px 14px rgba(255, 42, 133, 0.42) !important;
      }

      #btnAddRecipe, #btnAskAi {
        background-color: #14111f !important;
        color: #ffffff !important;
        border: 1.5px solid #9d4edd !important;
        box-shadow: none !important;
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
        padding: 0 !important;
        line-height: 1 !important;
      }

      .recipe-del-btn:hover {
        background: #ff1e42 !important;
        color: #ffffff !important;
        border-color: #ffffff !important;
      }

      .recipe-card:nth-child(3n+1) .noimg {
        background: linear-gradient(135deg, #0d9488 0%, #059669 55%, #047857 100%) !important;
        border-bottom: 3px solid #10b981 !important;
      }
      .recipe-card:nth-child(3n+1) {
        border-color: #10b981 !important;
      }

      .recipe-card:nth-child(3n+2) .noimg {
        background: linear-gradient(135deg, #ea580c 0%, #c2410c 55%, #7c2d12 100%) !important;
        border-bottom: 3px solid #fb923c !important;
      }
      .recipe-card:nth-child(3n+2) {
        border-color: #fb923c !important;
      }

      .recipe-card:nth-child(3n+3) .noimg {
        background: linear-gradient(135deg, #7e22ce 0%, #581c87 55%, #3b0764 100%) !important;
        border-bottom: 3px solid #c084fc !important;
      }
      .recipe-card:nth-child(3n+3) {
        border-color: #c084fc !important;
      }

      .recipe-card .primary-btn {
        background: linear-gradient(90deg, #ff3b6b, #ff7b00) !important;
        color: #ffffff !important;
        font-weight: 700 !important;
        border: none !important;
        box-shadow: 0 3px 12px rgba(255, 59, 107, 0.4) !important;
      }

      #bottomNav, .bottom-nav, nav.bottom {
        background-color: #08080d !important;
        border-top: 1.5px solid #ff4d7d !important;
        box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.9) !important;
      }

      .bottom-btn.active {
        color: #ff4d8d !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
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
      } catch {
        try {
          localStorage.setItem(key, String(value));
        } catch {}
      }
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
    askAiTitle: ["Food & Cooking AI", "Lebensmittel- & Koch-KI", "IA Cuisine & Aliments", "IA Cibo e Cucina", "Yemek & Mutfak Yapay Zekası", "ذكاء الطعام والطبخ"],
    askAiHint: ["Ask about substitutions, storage times, spice pairings, or cooking methods.", "Frage nach Ersatzprodukten, Haltbarkeit, Gewürzen oder Zubereitung.", "Posez vos questions sur les substituts, la conservation, les épices ou la cuisson.", "Chiedi su sostituzioni, conservazione, spezie o metodi di cottura.", "İkame ürünler, saklama süresi, baharatlar veya pişirme yöntemleri hakkında sorun.", "اسأل عن البدائل أو مدة الحفظ أو التوابل أو طرق الطهي."],
    askAiQuestionLbl: ["Your food question", "Deine Frage rund ums Essen", "Votre question culinaire", "La tua domanda sul cibo", "Yemek sorunuz", "سؤالك حول الطعام"],
    askAiPh: ["e.g. How long does cooked chicken keep in the fridge?", "z. B. Wie bereite ich Rindergulasch zu?", "ex. Comment préparer un goulasch de bœuf ?", "es. Come preparare lo spezzatino di manzo?", "ör. Dana gulaş nasıl yapılır?", "مثال: كيف أعد غولاش اللحم البقري؟"],
    askAiSend: ["✨ Ask", "✨ Fragen", "✨ Envoyer", "✨ Chiedi", "✨ Sor", "✨ اسأل"],
    askAiThinking: ["Thinking…", "Antwort wird erstellt…", "Réflexion…", "Sto pensando…", "Düşünülüyor…", "جارٍ التفكير…"],
    askAiEmpty: ["Please enter a food or cooking question first.", "Bitte gib zuerst eine Frage zum Thema Essen oder Kochen ein.", "Veuillez saisir une question sur la cuisine ou les aliments.", "Inserisci prima una domanda su cibo o cucina.", "Lütfen önce yemek veya pişirme ile ilgili bir soru yazın.", "يرجى كتابة سؤال حول الطعام أو الطهي أولاً."],
    askAiLocalNote: ["Local kitchen guide (add a Gemini API key for live AI answers).", "Lokale Küchenhilfe (für Live-KI-Antworten Gemini API-Key eintragen).", "Guide cuisine local (ajoutez une clé API Gemini pour des réponses IA en direct).", "Guida locale (aggiungi una chiave API Gemini per risposte IA in tempo reale).", "Yerel mutfak rehberi (canlı yapay zeka için Gemini API anahtarı ekleyin).", "دليل المطبخ المحلي (أضف مفتاح Gemini API لإجابات الذكاء الاصطناعي المباشرة)."],
    askAiLocalReply: ["For {0}: keep ingredients well-chilled or sealed, season gradually, and balance rich flavors with acidity (lemon/vinegar) and fresh herbs.", "Zu „{0}“: Zutaten gut gekühlt oder luftdicht lagern, schrittweise abschmecken und kräftige Gerichte mit etwas Säure (Zitrone/Essig) und frischen Kräutern abrunden.", "Pour « {0} » : conservez au frais ou hermétiquement, assaisonnez progressivement et équilibrez avec de l'acidité et des herbes fraîches.", "Per « {0} »: conserva al fresco o in contenitori chiusi, regola di sale gradualmente e bilancia con acidità ed erbe fresche.", "„{0}” için: malzemeleri serin veya kapalı saklayın, tadına bakarak baharatlayın ve asitlik ile taze otlarla dengeleyin.", "بخصوص «{0}»: احفظ المكونات مبردة أو محكمة الإغلاق، وتذوّق أثناء التتبيل، ووازن النكهات الغنية بالحموضة والأعشاب الطازجة."],
    geminiKeyLbl: ["Gemini API Key (optional, saved locally)", "Gemini API-Key (optional, lokal gespeichert)", "Clé API Gemini (optionnelle, enregistrée localement)", "Chiave API Gemini (opzionale, salvata in locale)", "Gemini API Anahtarı (isteğe bağlı, yerel kaydedilir)", "مفتاح Gemini API (اختياري، يُحفظ محلياً)"],
    geminiKeyPh: ["AIzaSy... (leave blank for local guide)", "AIzaSy... (leer lassen für lokale Küchenhilfe)", "AIzaSy... (laisser vide pour le guide local)", "AIzaSy... (lascia vuoto per la guida locale)", "AIzaSy... (yerel rehber için boş bırakın)", "AIzaSy... (اتركه فارغاً للدليل المحلي)"],
    generateMore: ["⚡ Generate More", "⚡ Mehr generieren", "⚡ Générer plus", "⚡ Genera altre", "⚡ Daha fazla üret", "⚡ توليد المزيد"],
    addCustomRecipe: ["+ Custom recipe", "+ Eigenes Rezept", "+ Recette perso", "+ Ricetta personale", "+ Özel tarif", "+ وصفة مخصصة"],
    detailsCook: ["Details & cook", "Details & kochen", "Détails et cuisiner", "Dettagli e cucina", "Detaylar ve pişir", "التفاصيل والطهي"],
    ingredientsLbl: ["Ingredients", "Zutaten", "Ingrédients", "Ingredienti", "Malzemeler", "المكونات"],
    stepsLbl: ["Preparation", "Zubereitung", "Préparation", "Preparazione", "Hazırlanışı", "طريقة التحضير"],
    suggestionBadge: ["Suggestion", "Vorschlag", "Suggestion", "Suggerimento", "Öneri", "اقتراح"],
    scanTitle: ["AI Scan", "KI-Scan", "Scan IA", "Scansione IA", "YZ Tarama", "مسح ذكي"],
    timerTitle: ["Timers", "Timer", "Minuteurs", "Timer", "Zamanlayıcı", "المؤقتات"],
    theme: ["Theme", "Design", "Thème", "Tema", "Tema", "المظهر"],
    voice: ["Voice", "Sprache", "Voix", "Voce", "Ses", "الصوت"],
    close: ["Close", "Schließen", "Fermer", "Chiudi", "Kapat", "إغلاق"],
    plannerTitle: ["Weekly Meal Plan", "Wochenplan", "Planning hebdomadaire", "Piano settimanale", "Haftalık Plan", "الخطة الأسبوعية"],
    plannerDesc: ["Plan meals for the week and turn them into a shopping list.", "Plane deine Mahlzeiten für die Woche und übertrage sie auf die Einkaufsliste.", "Planifiez vos repas de la semaine et créez une liste de courses.", "Pianifica i pasti della settimana e crea la lista della spesa.", "Haftalık öğünleri planlayın ve alışveriş listesine aktarın.", "خطط لوجبات الأسبوع وحولها إلى قائمة تسوق."],
    toShopping: ["To Shopping List", "Auf Einkaufsliste", "Vers liste de courses", "Alla lista spesa", "Alışveriş Listesine", "إلى قائمة التسوق"],
    clear: ["Clear", "Leeren", "Effacer", "Svuota", "Temizle", "مسح"],
    shoppingTitle: ["Shopping List", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş Listesi", "قائمة التسوق"],
    shopPh: ["Add item...", "Zutat hinzufügen...", "Ajouter un article...", "Aggiungi articolo...", "Ürün ekle...", "أضف عنصراً..."],
    add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
    copy: ["Copy", "Kopieren", "Copier", "Copia", "Kopyala", "نسخ"],
    clearDone: ["Clear done", "Erledigte löschen", "Supprimer cochés", "Rimuovi completati", "Tamamlananları sil", "حذف المكتمل"],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    addPantry: ["+ Add item", "+ Eintrag", "+ Ajouter", "+ Aggiungi", "+ Ekle", "+ إضافة"],
    item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
    qty: ["Qty", "Menge", "Qté", "Qtà", "Miktar", "الكمية"],
    cat: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    action: ["Action", "Aktion", "Action", "Azione", "İşlem", "إجراء"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات المطبخ"],
    communityHint: ["Save cooking notes, meal-prep ideas, or tips.", "Halte Koch-Notizen, Meal-Prep-Ideen oder Tipps fest.", "Notez vos idées de meal-prep ou astuces.", "Salva note di cucina o idee meal-prep.", "Pişirme notlarını veya fikirlerini kaydedin.", "احفظ ملاحظات الطهي أو أفكار تحضير الوجبات."],
    addPost: ["+ New note", "+ Neue Notiz", "+ Nouvelle note", "+ Nuova nota", "+ Yeni not", "+ ملاحظة جديدة"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"]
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
    yogurt: { en: "Yogurt", de: "Joghurt", fr: "Yaourt", it: "Yogurt", tr: "Yoğurt", ar: "زبادي" },
    honey: { en: "Honey", de: "Honig", fr: "Miel", it: "Miele", tr: "Bal", ar: "عسل" },
    berries: { en: "Berries", de: "Beeren", fr: "Baies", it: "Frutti di bosco", tr: "Meyveler", ar: "توت" },
    garlic: { en: "Garlic", de: "Knoblauch", fr: "Ail", it: "Aglio", tr: "Sarımsak", ar: "ثوم" },
    basil: { en: "Basil", de: "Basilikum", fr: "Basilic", it: "Basilico", tr: "Fesleğen", ar: "ريحان" },
    cream: { en: "Cream", de: "Sahne", fr: "Crème", it: "Panna", tr: "Krema", ar: "كريمة" },
    chickpeas: { en: "Chickpeas", de: "Kichererbsen", fr: "Pois chiches", it: "Ceci", tr: "Nohut", ar: "حمص" },
    cucumber: { en: "Cucumber", de: "Gurke", fr: "Concombre", it: "Cetriolo", tr: "Salatalık", ar: "خيار" },
    peas: { en: "Peas", de: "Erbsen", fr: "Petits pois", it: "Piselli", tr: "Bezelye", ar: "بازلاء" },
    salmon: { en: "Salmon", de: "Lachs", fr: "Saumon", it: "Salmone", tr: "Somon", ar: "سلمون" },
    asparagus: { en: "Asparagus", de: "Spargel", fr: "Asperges", it: "Asparagi", tr: "Kuşkonmaz", ar: "هليون" },
    lentils: { en: "Lentils", de: "Linsen", fr: "Lentilles", it: "Lenticchie", tr: "Mercimek", ar: "عدس" },
    "sweet potato": { en: "Sweet potato", de: "Süßkartoffel", fr: "Patate douce", it: "Patata dolce", tr: "Tatlı patates", ar: "بطاطا حلوة" },
    tofu: { en: "Tofu", de: "Tofu", fr: "Tofu", it: "Tofu", tr: "Tofu", ar: "توفو" },
    broccoli: { en: "Broccoli", de: "Brokkoli", fr: "Brocoli", it: "Broccoli", tr: "Brokoli", ar: "بروكلي" },
    pepper: { en: "Bell pepper", de: "Paprika", fr: "Poivron", it: "Peperone", tr: "Biber", ar: "فلفل" },
    eggplant: { en: "Eggplant", de: "Aubergine", fr: "Aubergine", it: "Melanzana", tr: "Patlıcan", ar: "باذنجان" }
  };

  const currentLang = () => {
    const sel = $("langSelect");
    const val = sel?.value || store.get("mpd_lang") || document.documentElement.lang || "de";
    return LANGS.includes(val) ? val : "de";
  };

  const langIdx = () => {
    const idx = LANGS.indexOf(currentLang());
    return idx >= 0 ? idx : 1;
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
    if (!entry) return raw;
    return entry[currentLang()] || entry.en || raw;
  };

  const localizeSteps = steps => {
    if (!steps) return [];
    const lang = currentLang();
    if (Array.isArray(steps)) return steps;
    if (typeof steps === "object") {
      return steps[lang] || steps.de || steps.en || [];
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
    toastTimer = setTimeout(() => {
      el.style.display = "none";
    }, 2600);
  };

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      activeCameraStream.getTracks().forEach(tr => tr.stop());
      activeCameraStream = null;
    }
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
      title: { en: "Pasta Crispy Pan Roast", de: "Knusprige Pfannen-Pasta", fr: "Pâtes poêlées croustillantes", it: "Pasta croccante in padella", tr: "Tavada Çıtır Makarna", ar: "معكرونة مقرمشة في المقلاة" },
      emoji: "🍝",
      time: 15,
      kcal: 480,
      cat: "Quick & easy",
      diet: ["Gluten-free"],
      isSuggestion: true,
      ingredients: ["Pasta", "Tomatoes", "Olive oil", "Onion", "Lemon"],
      macros: { protein: "12.8g", carbs: "74g", fat: "15.5g" },
      steps: {
        de: [
          "Nudeln in reichlich Salzwasser bissfest kochen, abgießen und ca. 3 EL Kochwasser auffangen.",
          "Zwiebel fein würfeln und Tomaten in Stücke schneiden; in einer großen Pfanne mit Olivenöl 3–4 Minuten glasig anbraten.",
          "Nudeln und einen Schuss Kochwasser zugeben, bei mittlerer bis hoher Hitze 2–3 Minuten anrösten, bis leichte Röststellen entstehen.",
          "Mit frisch gepresstem Zitronensaft, Salz, Pfeffer und nach Wunsch Kräutern abschmecken und sofort servieren."
        ],
        en: [
          "Cook pasta in salted boiling water until al dente, drain, and reserve about 3 tbsp of pasta water.",
          "Dice the onion and chop the tomatoes, then sauté in olive oil over medium heat for 3–4 minutes until softened.",
          "Add the pasta and a splash of cooking water, tossing over medium-high heat for 2–3 minutes until lightly crisp.",
          "Finish with fresh lemon juice, salt, pepper, and herbs, then serve warm."
        ]
      }
    },
    {
      id: "r2",
      title: { en: "Chicken Golden Wok Stir", de: "Goldener Hähnchen-Wok", fr: "Wok doré au poulet", it: "Wok dorato al pollo", tr: "Altın Tavuk Wok", ar: "ووك دجاج ذهبي" },
      emoji: "🥢",
      time: 18,
      kcal: 497,
      cat: "Asian",
      diet: ["Vegan"],
      isSuggestion: true,
      ingredients: ["Chicken", "Rice", "Ginger", "Soy sauce", "Carrots"],
      macros: { protein: "40.5g", carbs: "55.5g", fat: "9.8g" },
      steps: {
        de: [
          "Reis nach Packungsanweisung gar kochen und lockern; Karotten in dünne Streifen oder Scheiben schneiden und Ingwer fein reiben.",
          "Fleisch bzw. Zutaten in mundgerechte Stücke schneiden und im heißen Wok oder einer Pfanne mit wenig Öl scharf anbraten.",
          "Karotten und geriebenen Ingwer zugeben und 2–3 Minuten unter Rühren knackig braten.",
          "Mit Sojasoße ablöschen, kurz einkochen lassen und direkt über dem heißen Reis anrichten."
        ],
        en: [
          "Cook rice until tender and fluff with a fork; slice carrots thinly and grate the fresh ginger.",
          "Cut ingredients into bite-sized pieces and sear over high heat in a wok or skillet with a little oil.",
          "Toss in the carrots and grated ginger, stir-frying for 2–3 minutes until crisp-tender.",
          "Pour in soy sauce, toss briefly to coat, and serve immediately over hot rice."
        ]
      }
    },
    {
      id: "r3",
      title: { en: "Eggs Sweet Morning Cup", de: "Süßer Frühstücks-Cup", fr: "Bol matinal gourmand", it: "Coppa dolce del mattino", tr: "Tatlı Sabah Kasesi", ar: "كوب صباح حلو" },
      emoji: "🥣",
      time: 10,
      kcal: 400,
      cat: "Desserts",
      diet: ["Vegetarian", "Gluten-free"],
      isSuggestion: true,
      ingredients: ["Eggs", "Spinach", "Yogurt", "Honey", "Berries"],
      macros: { protein: "23.4g", carbs: "41g", fat: "15.3g" },
      steps: {
        de: [
          "Beeren und Spinat gründlich waschen und abtropfen lassen.",
          "Joghurt in eine Schale oder ein Glas füllen und mit einem Teil der Beeren schichten.",
          "Mit Honig verfeinern und die restlichen Beeren obenauf verteilen.",
          "Direkt zum Frühstück genießen oder gut gekühlt im Kühlschrank aufbewahren."
        ],
        en: [
          "Wash and drain the berries and greens thoroughly.",
          "Spoon yogurt into a bowl or jar and layer with part of the berries.",
          "Drizzle with honey and top with the remaining berries.",
          "Serve right away for breakfast or keep chilled in the refrigerator."
        ]
      }
    },
    {
      id: "r4",
      title: { en: "Creamy Tomato Basil Pasta", de: "Cremige Tomaten-Basilikum-Pasta", fr: "Pâtes crémeuses tomate basilic", it: "Pasta cremosa pomodoro e basilico", tr: "Kremalı Domates Fesleğen Makarna", ar: "معكرونة بالطماطم والريحان" },
      emoji: "🍅",
      time: 20,
      kcal: 475,
      cat: "Italian",
      diet: ["Vegetarian"],
      isSuggestion: false,
      ingredients: ["Pasta", "Tomatoes", "Garlic", "Basil", "Cream"],
      macros: { protein: "14g", carbs: "67.6g", fat: "17g" },
      steps: {
        de: [
          "Nudeln in Salzwasser bissfest kochen; Knoblauch fein hacken und Basilikumblätter bereitstellen.",
          "Knoblauch kurz in Olivenöl anschwitzen (nicht braun werden lassen) und Tomaten 6–8 Minuten sanft einkochen.",
          "Sahne unterrühren, kurz aufwallen lassen und mit Salz, Pfeffer sowie frischem Basilikum abschmecken.",
          "Abgetropfte Nudeln in die Soße geben, gut vermengen und sofort servieren."
        ],
        en: [
          "Cook pasta in salted water until al dente; finely chop garlic and tear fresh basil leaves.",
          "Gently warm garlic in olive oil without browning, then simmer tomatoes for 6–8 minutes.",
          "Stir in cream, warm through gently, and season with salt, pepper, and fresh basil.",
          "Toss drained pasta into the sauce until coated and serve hot."
        ]
      }
    },
    {
      id: "r5",
      title: { en: "Herb Garlic Chicken & Rice", de: "Kräuter-Knoblauch-Hähnchen & Reis", fr: "Poulet ail & herbes et riz", it: "Pollo aglio ed erbe con riso", tr: "Sarımsaklı Otlu Tavuk ve Pilav", ar: "دجاج بالثوم والأعشاب مع أرز" },
      emoji: "🍗",
      time: 30,
      kcal: 615,
      cat: "Classic",
      diet: ["Gluten-free"],
      isSuggestion: false,
      ingredients: ["Chicken", "Rice", "Garlic", "Onion", "Olive oil"],
      macros: { protein: "39.6g", carbs: "57g", fat: "23.2g" },
      steps: {
        de: [
          "Reis gar kochen und warm halten; Zwiebel und Knoblauch fein schneiden.",
          "Hähnchenstücke in einer Pfanne mit Olivenöl von allen Seiten goldbraun anbraten.",
          "Zwiebel und Knoblauch zugeben, einige Minuten mitbraten und bei mittlerer Hitze fertig garen, bis das Fleisch durchgegart ist.",
          "Mit Salz, Pfeffer und Kräutern abschmecken und zusammen mit dem Reis servieren."
        ],
        en: [
          "Cook rice until tender and keep warm; dice onion and mince garlic.",
          "Sear chicken in olive oil over medium-high heat until golden on all sides.",
          "Add onion and garlic, cook for a few minutes, then simmer until the chicken is cooked through.",
          "Season with salt, pepper, and herbs, and serve alongside the rice."
        ]
      }
    },
    {
      id: "r6",
      title: { en: "Spinach & Egg Skillet", de: "Spinat-Eier-Pfanne", fr: "Poêlée épinards et œufs", it: "Padella spinaci e uova", tr: "Ispanaklı ve Yumurtalı Tava", ar: "مقلاة السبانخ والبيض" },
      emoji: "🥬",
      time: 15,
      kcal: 330,
      cat: "Quick & easy",
      diet: ["Vegetarian", "Gluten-free", "Low-carb"],
      isSuggestion: false,
      ingredients: ["Eggs", "Spinach", "Onion", "Olive oil"],
      macros: { protein: "16.3g", carbs: "12g", fat: "24g" },
      steps: {
        de: [
          "Zwiebel würfeln und Spinat waschen; in einer Pfanne Olivenöl erhitzen.",
          "Zwiebel glasig dünsten, dann den Spinat portionsweise zugeben, bis er zusammenfällt.",
          "Kleine Mulden formen, Eier hineinschlagen und mit Salz und Pfeffer würzen.",
          "Zugedeckt bei niedriger bis mittlerer Hitze 4–6 Minuten stocken lassen, bis das Eiweiß fest ist."
        ],
        en: [
          "Dice the onion, wash the spinach, and heat olive oil in a skillet.",
          "Sauté onion until translucent, then add spinach in batches until wilted.",
          "Make small wells, crack in the eggs, and season with salt and pepper.",
          "Cover and cook over low-medium heat for 4–6 minutes until the egg whites are set."
        ]
      }
    }
  ];

  const EXTRA_RECIPES = [
    {
      id: "r7",
      title: { en: "Lemon Herb Baked Salmon & Asparagus", de: "Zitronen-Kräuter-Lachs mit Spargel", fr: "Saumon rôti au citron, herbes et asperges", it: "Salmone al forno con limone, erbe e asparagi", tr: "Limonlu Otlu Fırında Somon ve Kuşkonmaz", ar: "سلمون مشوي بالليمون والأعشاب مع الهليون" },
      emoji: "🐟",
      time: 20,
      kcal: 510,
      cat: "Mediterranean",
      diet: ["Gluten-free", "Low-carb"],
      isSuggestion: false,
      ingredients: ["Salmon", "Asparagus", "Lemon", "Olive oil", "Garlic"],
      macros: { protein: "38.4g", carbs: "9.2g", fat: "34.6g" },
      steps: {
        de: ["Backofen auf 200 °C vorheizen.", "Spargel mit Olivenöl, Salz, Pfeffer und Knoblauch auf ein Blech geben.", "Lachs mit Zitronensaft und Kräutern danebenlegen und 12–15 Minuten backen."],
        en: ["Preheat the oven to 200°C.", "Toss asparagus with olive oil, salt, pepper, and garlic on a baking sheet.", "Place salmon beside it with lemon juice and herbs, then bake 12–15 minutes."]
      }
    },
    {
      id: "r8",
      title: { en: "Smoky Lentil & Sweet Potato Skillet", de: "Rauchige Linsen-Süßkartoffel-Pfanne", fr: "Poêlée fumée aux lentilles et patate douce", it: "Padella affumicata di lenticchie e patata dolce", tr: "İsli Mercimek ve Tatlı Patates Tavası", ar: "مقلاة العدس والبطاطا الحلوة المدخنة" },
      emoji: "🍠",
      time: 25,
      kcal: 445,
      cat: "Quick & easy",
      diet: ["Vegan", "Gluten-free"],
      isSuggestion: false,
      ingredients: ["Lentils", "Sweet potato", "Tomatoes", "Onion", "Olive oil"],
      macros: { protein: "18.5g", carbs: "64.0g", fat: "11.4g" },
      steps: {
        de: ["Süßkartoffel und Zwiebel würfeln und in Olivenöl 5–6 Minuten anbraten.", "Linsen und Tomaten zugeben und 12–15 Minuten sanft köcheln lassen.", "Mit Salz und Pfeffer abschmecken."],
        en: ["Dice sweet potato and onion and sauté in olive oil for 5–6 minutes.", "Stir in lentils and tomatoes and simmer gently for 12–15 minutes.", "Season to taste and serve warm."]
      }
    },
    {
      id: "r9",
      title: { en: "Crispy Tofu & Broccoli Teriyaki Bowl", de: "Knusprige Tofu-Brokkoli-Teriyaki-Bowl", fr: "Bol teriyaki au tofu croustillant et brocoli", it: "Bowl teriyaki con tofu croccante e broccoli", tr: "Çıtır Tofu ve Brokoli Teriyaki Kasesi", ar: "وعاء توفو مقرمش وبروكلي بصلصة الترياكي" },
      emoji: "🥦",
      time: 20,
      kcal: 460,
      cat: "Asian",
      diet: ["Vegan"],
      isSuggestion: false,
      ingredients: ["Tofu", "Broccoli", "Rice", "Soy sauce", "Ginger"],
      macros: { protein: "24.8g", carbs: "52.0g", fat: "16.2g" },
      steps: {
        de: ["Reis kochen; Tofu würfeln und knusprig anbraten.", "Brokkoli und Ingwer kurz mitbraten, dann Tofu und Sojasoße zugeben.", "Über dem Reis servieren."],
        en: ["Cook rice; dice tofu and pan-sear until crispy.", "Stir-fry broccoli and ginger briefly, then return tofu with soy sauce.", "Serve over cooked rice."]
      }
    },
    {
      id: "r10",
      title: { en: "Creamy Garlic Tuscan Chicken Pasta", de: "Cremige Knoblauch-Toskana-Hähnchen-Pasta", fr: "Pâtes crémeuses au poulet façon toscane et ail", it: "Pasta cremosa al pollo alla toscana e aglio", tr: "Kremalı Sarımsaklı Toskana Tavuklu Makarna", ar: "معكرونة الدجاج التوسكانية الكريمية بالثوم" },
      emoji: "🍝",
      time: 25,
      kcal: 585,
      cat: "Italian",
      diet: [],
      isSuggestion: false,
      ingredients: ["Pasta", "Chicken", "Garlic", "Spinach", "Cream"],
      macros: { protein: "36.2g", carbs: "61.0g", fat: "21.5g" },
      steps: {
        de: ["Nudeln bissfest kochen; Hähnchen und Knoblauch in der Pfanne anbraten.", "Spinat und Sahne unterrühren und kurz einkochen lassen.", "Nudeln untermischen und servieren."],
        en: ["Cook pasta al dente; sear chicken and garlic in a skillet.", "Fold in spinach and cream and simmer briefly.", "Toss with pasta and serve warm."]
      }
    }
  ];

  const RECIPE_TEMPLATES = [
    {
      main: { key: "chicken", label: { en: "Chicken", de: "Hähnchen", fr: "Poulet", it: "Pollo", tr: "Tavuk", ar: "دجاج" } },
      side: { key: "rice", label: { en: "Rice", de: "Reis", fr: "Riz", it: "Riso", tr: "Pirinç", ar: "أرز" } },
      accent: { key: "garlic", label: { en: "Garlic", de: "Knoblauch", fr: "Ail", it: "Aglio", tr: "Sarımsak", ar: "ثوم" } },
      emoji: "🍗",
      cat: "Quick & easy",
      diet: ["Gluten-free"],
      kcal: 510,
      time: 22
    },
    {
      main: { key: "pasta", label: { en: "Pasta", de: "Nudeln", fr: "Pâtes", it: "Pasta", tr: "Makarna", ar: "معكرونة" } },
      side: { key: "tomatoes", label: { en: "Tomatoes", de: "Tomaten", fr: "Tomates", it: "Pomodori", tr: "Domates", ar: "طماطم" } },
      accent: { key: "basil", label: { en: "Basil", de: "Basilikum", fr: "Basilic", it: "Basilico", tr: "Fesleğen", ar: "ريحان" } },
      emoji: "🍝",
      cat: "Italian",
      diet: ["Vegetarian"],
      kcal: 475,
      time: 18
    },
    {
      main: { key: "tofu", label: { en: "Tofu", de: "Tofu", fr: "Tofu", it: "Tofu", tr: "Tofu", ar: "توفو" } },
      side: { key: "broccoli", label: { en: "Broccoli", de: "Brokkoli", fr: "Brocoli", it: "Broccoli", tr: "Brokoli", ar: "بروكلي" } },
      accent: { key: "ginger", label: { en: "Ginger", de: "Ingwer", fr: "Gingembre", it: "Zenzero", tr: "Zencefil", ar: "زنجبيل" } },
      emoji: "🥦",
      cat: "Asian",
      diet: ["Vegan"],
      kcal: 440,
      time: 20
    },
    {
      main: { key: "lentils", label: { en: "Lentils", de: "Linsen", fr: "Lentilles", it: "Lenticchie", tr: "Mercimek", ar: "عدس" } },
      side: { key: "sweet potato", label: { en: "Sweet potato", de: "Süßkartoffel", fr: "Patate douce", it: "Patata dolce", tr: "Tatlı patates", ar: "بطاطا حلوة" } },
      accent: { key: "onion", label: { en: "Onion", de: "Zwiebel", fr: "Oignon", it: "Cipolla", tr: "Soğan", ar: "بصل" } },
      emoji: "🍠",
      cat: "Mediterranean",
      diet: ["Vegan", "Gluten-free"],
      kcal: 455,
      time: 25
    },
    {
      main: { key: "salmon", label: { en: "Salmon", de: "Lachs", fr: "Saumon", it: "Salmone", tr: "Somon", ar: "سلمون" } },
      side: { key: "asparagus", label: { en: "Asparagus", de: "Spargel", fr: "Asperges", it: "Asparagi", tr: "Kuşkonmaz", ar: "هليون" } },
      accent: { key: "lemon", label: { en: "Lemon", de: "Zitrone", fr: "Citron", it: "Limone", tr: "Limon", ar: "ليمون" } },
      emoji: "🐟",
      cat: "Mediterranean",
      diet: ["Gluten-free", "Low-carb"],
      kcal: 520,
      time: 20
    },
    {
      main: { key: "chickpeas", label: { en: "Chickpeas", de: "Kichererbsen", fr: "Pois chiches", it: "Ceci", tr: "Nohut", ar: "حمص" } },
      side: { key: "spinach", label: { en: "Spinach", de: "Spinat", fr: "Épinards", it: "Spinaci", tr: "Ispanak", ar: "سبانخ" } },
      accent: { key: "cucumber", label: { en: "Cucumber", de: "Gurke", fr: "Concombre", it: "Cetriolo", tr: "Salatalık", ar: "خيار" } },
      emoji: "🥗",
      cat: "Quick & easy",
      diet: ["Vegan", "Gluten-free"],
      kcal: 390,
      time: 15
    }
  ];

  const STYLES = [
    { en: "Crispy Skillet", de: "Knusprige Pfanne", fr: "Poêlée croustillante", it: "Padella croccante", tr: "Çıtır Tava", ar: "مقلاة مقرمشة" },
    { en: "Herb Bowl", de: "Kräuter-Bowl", fr: "Bol aux herbes", it: "Bowl alle erbe", tr: "Otlu Kase", ar: "وعاء بالأعشاب" },
    { en: "Savory Meal-Prep", de: "Meal-Prep-Klassiker", fr: "Meal-prep savoureux", it: "Meal-prep gustoso", tr: "Lezzetli Meal-Prep", ar: "وجبة تحضير شهية" },
    { en: "Golden Pan", de: "Goldene Pfanne", fr: "Poêlée dorée", it: "Padella dorata", tr: "Altın Tava", ar: "مقلاة ذهبية" },
    { en: "Light Everyday", de: "Leichtes Alltagsgericht", fr: "Plat léger du jour", it: "Piatto leggero", tr: "Hafif Günlük", ar: "طبق يومي خفيف" }
  ];

  const state = {
    selectedIngs: new Set(store.get("mpd_selected_ings", []) || []),
    extraRecipes: store.get("mpd_extra_recipes", []) || [],
    generatedRecipes: store.get(GENERATED_POOL_KEY, []) || [],
    customRecipes: store.get("mpd_custom_recipes", []) || [],
    plan: store.get("mpd_plan", {}) || {},
    shopping: store.get("mpd_shopping", []) || [],
    pantry: store.get("mpd_pantry", [
      { id: "p1", name: "Olive oil", qty: "500 ml", cat: "Pantry" },
      { id: "p2", name: "Rice", qty: "1 kg", cat: "Grains" }
    ]) || [],
    posts: store.get("mpd_posts", [
      { id: "n1", text: "Meal-prep Sunday: cook rice & roast veggies in batches for fast weeknight bowls." }
    ]) || []
  };

  const DEFAULT_RECIPE_IDS = new Set(DEFAULT_RECIPES.map(r => r.id));

  const allRecipes = () => [
    ...DEFAULT_RECIPES,
    ...state.extraRecipes,
    ...state.generatedRecipes,
    ...state.customRecipes
  ];

  const recipeTitle = r => {
    if (!r) return "";
    if (typeof r.title === "string") return r.title;
    return r.title?.[currentLang()] || r.title?.en || r.title?.de || "";
  };

  const getFilteredRecipes = () => {
    const searchText = String($("ingredientInput")?.value || "").trim().toLowerCase();
    const searchTokens = searchText ? searchText.split(/[\s,;]+/).filter(Boolean) : [];
    const dietVal = $("diet")?.value || "all";
    const timeVal = $("time")?.value || "all";
    const catVal = $("cuisine")?.value || "all";

    return allRecipes().filter(r => {
      if (dietVal !== "all" && !(r.diet || []).includes(dietVal)) return false;
      if (timeVal !== "all" && Number(r.time || 0) > Number(timeVal)) return false;
      if (catVal !== "all" && r.cat !== catVal) return false;

      const localizedIngs = (r.ingredients || []).map(localizeIng).join(" ");
      const rawIngs = (r.ingredients || []).join(" ");
      const hay = `${recipeTitle(r)} ${rawIngs} ${localizedIngs} ${r.cat || ""}`.toLowerCase();
      if (state.selectedIngs.size > 0) {
        const matchesChip = [...state.selectedIngs].some(ing => hay.includes(ing));
        if (!matchesChip) return false;
      }
      if (searchTokens.length > 0) {
        const matchesSearch = searchTokens.every(tok => hay.includes(tok));
        if (!matchesSearch) return false;
      }
      return true;
    });
  };

  const createRecipeFromInputText = rawText => {
    const clean = String(rawText || "").trim();
    if (!clean) return null;
    const parts = clean.split(/[,;/]+/).map(s => s.trim()).filter(Boolean);
    const mainLabel = parts[0] || clean;
    const ings = parts.length > 1
      ? parts
      : clean.split(/\s+/).filter(w => w.length > 2).slice(0, 4);
    const finalIngs = ings.length ? ings : [clean];
    const lang = currentLang();

    return {
      id: `typed_${Date.now()}`,
      title: lang === "de" ? `${clean} — Rezept` : `${clean} Recipe`,
      emoji: "🍳",
      time: 20,
      kcal: 450,
      cat: "Quick & easy",
      diet: [],
      ingredients: finalIngs,
      steps: lang === "de"
        ? [
            `${finalIngs.join(", ")} vorbereiten und bei Bedarf waschen oder schneiden.`,
            "In einer Pfanne oder im Ofen mit etwas Öl bei mittlerer Hitze garen, bis alles aromatisch und gar ist.",
            "Mit Salz, Pfeffer und Gewürzen abschmecken und sofort servieren."
          ]
        : [
            `Prep and chop ${finalIngs.join(", ")} as needed.`,
            "Cook with a little oil over medium heat until tender, flavorful, and cooked through.",
            "Season with salt, pepper, and herbs, then serve warm."
          ]
    };
  };

  const deleteRecipeById = id => {
    if (!id || DEFAULT_RECIPE_IDS.has(id)) return false;
    const beforeTotal = allRecipes().length;

    state.extraRecipes = state.extraRecipes.filter(r => r.id !== id);
    state.generatedRecipes = state.generatedRecipes.filter(r => r.id !== id);
    state.customRecipes = state.customRecipes.filter(r => r.id !== id);

    store.set("mpd_extra_recipes", state.extraRecipes);
    store.set(GENERATED_POOL_KEY, state.generatedRecipes);
    store.set("mpd_custom_recipes", state.customRecipes);

    return allRecipes().length < beforeTotal;
  };

  const generateRecipeBatch = (count = 6) => {
    const existingIds = new Set([
      ...DEFAULT_RECIPES.map(r => r.id),
      ...state.extraRecipes.map(r => r.id),
      ...state.generatedRecipes.map(r => r.id),
      ...state.customRecipes.map(r => r.id)
    ]);

    const created = [];
    let attempt = 0;

    while (created.length < count && attempt < 250) {
      attempt += 1;
      const tpl = RECIPE_TEMPLATES[Math.floor(Math.random() * RECIPE_TEMPLATES.length)];
      const style = STYLES[Math.floor(Math.random() * STYLES.length)];
      const suffix = Math.floor(100 + Math.random() * 900);
      const id = `gen_${tpl.main.key}_${attempt}_${suffix}`;
      if (existingIds.has(id)) continue;
      existingIds.add(id);

      const num = created.length + state.generatedRecipes.length + 1;
      const titleObj = {};
      LANGS.forEach(lang => {
        const m = tpl.main.label[lang] || tpl.main.label.en;
        const s = tpl.side.label[lang] || tpl.side.label.en;
        const st = style[lang] || style.en;
        titleObj[lang] = `${m} & ${s} — ${st} #${num}`;
      });

      const protein = (14 + Math.random() * 28).toFixed(1) + "g";
      const carbs = (16 + Math.random() * 52).toFixed(1) + "g";
      const fat = (8 + Math.random() * 22).toFixed(1) + "g";

      created.push({
        id,
        title: titleObj,
        emoji: tpl.emoji,
        time: tpl.time,
        kcal: tpl.kcal + Math.floor(Math.random() * 70) - 35,
        cat: tpl.cat,
        diet: tpl.diet,
        isSuggestion: false,
        ingredients: [tpl.main.label.en, tpl.side.label.en, tpl.accent.label.en, "Olive oil"],
        macros: { protein, carbs, fat },
        steps: {
          de: [
            `${tpl.main.label.de}, ${tpl.side.label.de} und ${tpl.accent.label.de} vorbereiten und schneiden.`,
            "Olivenöl in einer Pfanne erhitzen und die Zutaten schrittweise anbraten bzw. garen.",
            "Mit Salz, Pfeffer und Gewürzen abschmecken und portionsweise anrichten."
          ],
          en: [
            `Prep and chop ${tpl.main.label.en}, ${tpl.side.label.en}, and ${tpl.accent.label.en}.`,
            "Heat olive oil in a pan and cook the ingredients until tender and flavorful.",
            "Season with salt, pepper, and herbs, then serve or portion for meal prep."
          ]
        }
      });
    }

    return created;
  };

  const applyTranslations = () => {
    const lang = currentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-t]").forEach(el => {
      const key = el.getAttribute("data-t");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-t-ph]").forEach(el => {
      const key = el.getAttribute("data-t-ph");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-t-label]").forEach(el => {
      const key = el.getAttribute("data-t-label");
      if (key) el.setAttribute("aria-label", t(key));
    });
  };

  const populateFilters = () => {
    const lang = currentLang();
    const dietSel = $("diet");
    const timeSel = $("time");
    const catSel = $("cuisine");
    const shopCatSel = $("shopCat");

    const setOptions = (sel, items, keepVal) => {
      if (!sel) return;
      sel.innerHTML = items.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join("");
      if (keepVal && [...sel.options].some(o => o.value === keepVal)) sel.value = keepVal;
    };

    setOptions(dietSel, [
      { value: "all", label: lang === "de" ? "Alle Ernährungsformen" : "All diets" },
      { value: "Vegetarian", label: lang === "de" ? "Vegetarisch" : "Vegetarian" },
      { value: "Vegan", label: "Vegan" },
      { value: "Gluten-free", label: lang === "de" ? "Glutenfrei" : "Gluten-free" },
      { value: "Low-carb", label: "Low-carb" }
    ], dietSel?.value);

    setOptions(timeSel, [
      { value: "all", label: lang === "de" ? "Beliebige Zeit" : "Any time" },
      { value: "15", label: lang === "de" ? "Bis 15 Min." : "Up to 15 min" },
      { value: "20", label: lang === "de" ? "Bis 20 Min." : "Up to 20 min" },
      { value: "30", label: lang === "de" ? "Bis 30 Min." : "Up to 30 min" }
    ], timeSel?.value);

    setOptions(catSel, [
      { value: "all", label: lang === "de" ? "Alle Kategorien" : "All categories" },
      { value: "Quick & easy", label: lang === "de" ? "Schnell & einfach" : "Quick & easy" },
      { value: "Asian", label: lang === "de" ? "Asiatisch" : "Asian" },
      { value: "Italian", label: lang === "de" ? "Italienisch" : "Italian" },
      { value: "Mediterranean", label: lang === "de" ? "Mediterran" : "Mediterranean" },
      { value: "Classic", label: lang === "de" ? "Klassisch" : "Classic" },
      { value: "Desserts", label: "Desserts" }
    ], catSel?.value);

    setOptions(shopCatSel, [
      { value: "Produce", label: lang === "de" ? "Frische Zutaten" : "Produce" },
      { value: "Pantry", label: lang === "de" ? "Vorrat" : "Pantry" },
      { value: "Dairy & Eggs", label: lang === "de" ? "Kühlregal & Eier" : "Dairy & Eggs" },
      { value: "Meat", label: lang === "de" ? "Fleisch" : "Meat" }
    ], shopCatSel?.value);
  };

  const renderQuickTags = () => {
    const wrap = $("quickTags");
    if (!wrap) return;
    const lang = currentLang();
    wrap.innerHTML = QUICK_INGREDIENTS.map(item => {
      const selected = state.selectedIngs.has(item.key.toLowerCase()) ? "selected" : "";
      const text = item.label[lang] || item.label.en;
      return `<button type="button" class="chip ${selected}" data-ing="${item.key.toLowerCase()}">${item.emoji} ${text}</button>`;
    }).join("");

    wrap.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = (btn.getAttribute("data-ing") || "").toLowerCase();
        if (!key) return;
        if (state.selectedIngs.has(key)) state.selectedIngs.delete(key);
        else state.selectedIngs.add(key);
        store.set("mpd_selected_ings", [...state.selectedIngs]);
        updateSelectedCount();
        renderQuickTags();
        renderRecipes();
      });
    });
  };

  const updateSelectedCount = () => {
    const el = $("selectedCount");
    if (el) el.textContent = String(state.selectedIngs.size);
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    const countEl = $("recipeCount");
    if (!grid) return;

    const filtered = getFilteredRecipes();
    if (countEl) countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Keine passenden Rezepte gefunden. Eingabetaste drücken, um ein Rezept zu erstellen, oder „Mehr generieren“ klicken." : "No matching recipes found. Press Enter to create a recipe or click Generate More."}</div></div>`;
      return;
    }

    const delLabel = currentLang() === "de" ? "Rezept löschen" : "Delete recipe";

    grid.innerHTML = filtered.map(r => {
      const isDeletable = !DEFAULT_RECIPE_IDS.has(r.id);
      const badges = [
        r.isSuggestion ? `<span class="badge sug">${t("suggestionBadge")}</span>` : "",
        ...(r.diet || []).map(d => `<span class="badge">${d}</span>`)
      ].filter(Boolean).join("");

      const ingList = (r.ingredients || []).map(localizeIng).join(", ");
      const macros = r.macros ? `Protein: ${r.macros.protein} · Carbs: ${r.macros.carbs} · Fat: ${r.macros.fat}` : "";

      return `
        <article class="recipe-card" data-id="${r.id}">
          ${isDeletable ? `<button type="button" class="recipe-del-btn" data-del-recipe="${r.id}" title="${delLabel}" aria-label="${delLabel}">✕</button>` : ""}
          <div class="noimg" aria-hidden="true">${r.emoji || "🍽️"}</div>
          <div class="recipe-body">
            <div class="badges">${badges}</div>
            <h3>${recipeTitle(r)}</h3>
            <div class="recipe-meta">⏱ ${r.time || 15} min · 🔥 ~${r.kcal || 400} kcal · ${r.cat || ""}</div>
            ${macros ? `<div class="recipe-meta">${macros}</div>` : ""}
            <div class="recipe-ings"><b>${t("ingredientsLbl")}:</b> ${ingList}</div>
            <button type="button" class="primary-btn" data-open-recipe="${r.id}">${t("detailsCook")}</button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-del-recipe]").forEach(btn => {
      btn.addEventListener("click", ev => {
        ev.stopPropagation();
        const id = btn.getAttribute("data-del-recipe");
        if (deleteRecipeById(id)) {
          renderRecipes();
          renderWeek();
          toast(currentLang() === "de" ? "Rezept gelöscht" : "Recipe deleted");
        }
      });
    });

    grid.querySelectorAll("[data-open-recipe]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-open-recipe");
        const recipe = allRecipes().find(item => item.id === id);
        if (!recipe) return;
        const isDeletable = !DEFAULT_RECIPE_IDS.has(recipe.id);
        const localizedIngs = (recipe.ingredients || []).map(localizeIng).join(", ");
        const stepList = localizeSteps(recipe.steps);
        const stepsHtml = stepList.map(s => `<li>${s}</li>`).join("");
        openModal(
          `${recipe.emoji || "🍽️"} ${recipeTitle(recipe)}`,
          `
          <div class="field">
            <div class="hint">⏱ ${recipe.time || 15} min · 🔥 ~${recipe.kcal || 400} kcal</div>
            <div><b>${t("ingredientsLbl")}:</b> ${localizedIngs}</div>
            ${stepsHtml ? `<div><b>${t("stepsLbl")}:</b><ol style="margin:6px 0 0; padding-left:20px; line-height:1.6;">${stepsHtml}</ol></div>` : ""}
            <button type="button" class="primary-btn" id="btnAddRecipeToShop">${t("toShopping")}</button>
            ${isDeletable ? `<button type="button" class="iconbtn danger" id="btnDeleteRecipeModal" style="width:100%; justify-content:center;">🗑️ ${delLabel}</button>` : ""}
          </div>
          `
        );
        $("btnAddRecipeToShop")?.addEventListener("click", () => {
          (recipe.ingredients || []).forEach(ing => {
            state.shopping.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, text: localizeIng(ing), cat: "Pantry", done: false });
          });
          store.set("mpd_shopping", state.shopping);
          renderShopping();
          closeModal();
          toast(currentLang() === "de" ? "Zutaten zur Einkaufsliste hinzugefügt" : "Ingredients added to shopping list");
        });
        $("btnDeleteRecipeModal")?.addEventListener("click", () => {
          if (deleteRecipeById(recipe.id)) {
            renderRecipes();
            renderWeek();
            closeModal();
            toast(currentLang() === "de" ? "Rezept gelöscht" : "Recipe deleted");
          }
        });
      });
    });
  };

  const DAYS = {
    en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    fr: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    it: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
    tr: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"],
    ar: ["الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"]
  };

  const renderWeek = () => {
    const wrap = $("week");
    if (!wrap) return;
    const days = DAYS[currentLang()] || DAYS.en;
    const recipes = allRecipes();
    wrap.innerHTML = days.map((day, idx) => {
      const key = `d${idx}`;
      const chosenId = state.plan[key] || recipes[idx % recipes.length]?.id || "";
      const options = recipes.map(r => `<option value="${r.id}" ${r.id === chosenId ? "selected" : ""}>${recipeTitle(r)}</option>`).join("");
      return `
        <div class="card" style="margin-bottom:0;">
          <h3 style="margin:0 0 8px;">${day}</h3>
          <div class="slot">
            <select data-plan-day="${key}" style="width:100%;">${options}</select>
          </div>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-plan-day]").forEach(sel => {
      sel.addEventListener("change", () => {
        state.plan[sel.getAttribute("data-plan-day")] = sel.value;
        store.set("mpd_plan", state.plan);
      });
    });
  };

  const renderShopping = () => {
    const wrap = $("shoppingList");
    if (!wrap) return;
    if (!state.shopping.length) {
      wrap.innerHTML = `<div class="hint">${currentLang() === "de" ? "Noch keine Einträge auf der Einkaufsliste." : "Your shopping list is empty."}</div>`;
      return;
    }
    wrap.innerHTML = state.shopping.map(item => `
      <div class="shop-row ${item.done ? "done" : ""}">
        <input type="checkbox" id="chk_${item.id}" ${item.done ? "checked" : ""}>
        <label for="chk_${item.id}">${item.text} <span class="hint">(${item.cat || "Pantry"})</span></label>
        <button type="button" class="iconbtn small danger" data-del-shop="${item.id}">✕</button>
      </div>
    `).join("");

    wrap.querySelectorAll("input[type='checkbox']").forEach((chk, i) => {
      chk.addEventListener("change", () => {
        state.shopping[i].done = chk.checked;
        store.set("mpd_shopping", state.shopping);
        renderShopping();
      });
    });

    wrap.querySelectorAll("[data-del-shop]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-shop");
        state.shopping = state.shopping.filter(x => x.id !== id);
        store.set("mpd_shopping", state.shopping);
        renderShopping();
      });
    });
  };

  const renderPantry = () => {
    const tbody = $("pantryList");
    if (!tbody) return;
    tbody.innerHTML = state.pantry.map(p => `
      <tr>
        <td>${p.name}</td>
        <td>${p.qty || ""}</td>
        <td>${p.cat || ""}</td>
        <td><button type="button" class="iconbtn small danger" data-del-pantry="${p.id}">✕</button></td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-del-pantry]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-pantry");
        state.pantry = state.pantry.filter(x => x.id !== id);
        store.set("mpd_pantry", state.pantry);
        renderPantry();
      });
    });
  };

  const renderPosts = () => {
    const wrap = $("posts");
    if (!wrap) return;
    wrap.innerHTML = state.posts.map(p => `
      <div class="card" style="margin-bottom:0;">
        <div>${p.text}</div>
      </div>
    `).join("");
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
    const activeTab = document.body.getAttribute("data-tab") || "recipes";

    nav.innerHTML = items.map(it => `
      <button type="button" class="bottom-btn ${it.tab === activeTab ? "active" : ""}" data-tab-btn="${it.tab}">
        <span class="icon" aria-hidden="true">${it.icon}</span>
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

  const buildLocalFoodAnswer = question => {
    const rawQ = String(question || "").trim();
    const q = rawQ.toLowerCase();
    const lang = currentLang();
    const hasWord = words =>
      words.some(w => {
        const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(^|[^a-zA-ZäöüßÄÖÜçğıİöşüء-ي])${escaped}([^a-zA-ZäöüßÄÖÜçğıİöşüء-ي]|$)`, "i").test(q);
      });

    const pairs = [
      {
        match: () => hasWord(["gulasch", "goulash", "rindergulasch", "schmoren", "stew", "ragoût", "spezzatino", "yahni", "يخنة"]),
        en: "For beef goulash: sear diced beef in batches in hot oil/fat, remove, sauté diced onions (and garlic) until golden, stir in paprika powder briefly without burning, return beef with broth/tomatoes, and simmer gently covered for 90–120 minutes until tender.",
        de: "Für Rindergulasch: Rindfleischwürfel portionsweise in heißem Fett scharf anbraten und herausnehmen. Gewürfelte Zwiebeln (und Knoblauch) goldbraun dünsten, Paprikapulver kurz einrühren (nicht anbrennen lassen), Fleisch mit Brühe/etwas Tomatenmark zugeben und zugedeckt ca. 90–120 Minuten sanft schmoren, bis es zart ist."
      },
      {
        match: () => hasWord(["fridge", "kühlschrank", "haltbar", "haltbarkeit", "lagern", "réfrigérateur", "frigo", "buzdolabı", "ثلاجة"]),
        en: "Cooked meat, poultry, rice, and pasta usually keep 3–4 days in the fridge (at ≤ 4°C / 39°F) in airtight containers. Cool hot food before sealing.",
        de: "Gegartes Fleisch, Geflügel, Reis und Nudeln halten im Kühlschrank (bei ≤ 4 °C) luftdicht verpackt meist 3–4 Tage. Heiße Speisen vor dem Verschließen abkühlen lassen."
      },
      {
        match: () => hasWord(["ei", "eier", "egg", "eggs", "œuf", "œufs", "uovo", "uova", "yumurta", "بيض", "ersatz", "substitute", "substitut", "sostitu", "ikame", "بديل"]),
        en: "For baking/binding, 1 egg can often be replaced by 1 tbsp ground flaxseed + 3 tbsp water (rest 5 min) or ~60 g mashed banana/applesauce depending on sweetness.",
        de: "Zum Binden beim Backen lässt sich 1 Ei oft durch 1 EL geschrotete Leinsamen + 3 EL Wasser (5 Min. quellen) oder ca. 60 g Apfelmus/Banane ersetzen."
      }
    ];

    const hit = pairs.find(p => p.match());
    if (hit) return { text: hit[lang] || hit.en, isLocal: true };
    return { text: t("askAiLocalReply", rawQ), isLocal: true };
  };

  const askFoodAi = async (question, apiKey) => {
    const cleanQ = String(question || "").trim();
    if (!apiKey) return buildLocalFoodAnswer(cleanQ);

    const langNames = {
      en: "English",
      de: "German",
      fr: "French",
      it: "Italian",
      tr: "Turkish",
      ar: "Arabic"
    };
    const targetLang = langNames[currentLang()] || "English";

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a helpful culinary and food safety assistant inside a meal-prep app. Reply concisely and clearly in ${targetLang}. Question: ${cleanQ}`
            }]
          }]
        })
      }
    );

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const json = await res.json();
    const answer = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!answer) throw new Error("Empty AI response");
    return { text: answer, isLocal: false };
  };

  const fileToBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const base64 = res.includes(",") ? res.split(",")[1] : res;
      resolve({ base64, mimeType: file.type || "image/jpeg" });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const detectIngredientsFromFilename = filename => {
    const lower = String(filename || "").toLowerCase();
    const keywordMap = [
      { keys: ["paprika", "pepper", "peperone", "poivron", "biber", "فلفل"], ing: "Pepper" },
      { keys: ["karotte", "karotten", "carrot", "carrots", "möhre", "mohr", "havuç", "جزر"], ing: "Carrots" },
      { keys: ["knoblauch", "garlic", "ail", "aglio", "sarımsak", "ثوم"], ing: "Garlic" },
      { keys: ["zwiebel", "zwiebeln", "onion", "onions", "oignon", "cipolla", "soğan", "بصل"], ing: "Onion" },
      { keys: ["aubergine", "eggplant", "melanzana", "patlıcan", "باذنجان"], ing: "Eggplant" },
      { keys: ["tomate", "tomaten", "tomato", "tomatoes", "domates", "طماطم"], ing: "Tomatoes" },
      { keys: ["spinat", "spinach", "épinards", "spinaci", "ıspanak", "سبانخ"], ing: "Spinach" },
      { keys: ["reis", "rice", "riz", "riso", "pirinç", "أرز"], ing: "Rice" },
      { keys: ["hähnchen", "haehnchen", "chicken", "poulet", "pollo", "tavuk", "دجاج"], ing: "Chicken" },
      { keys: ["nudel", "nudeln", "pasta", "pâtes", "makarna", "معكرونة"], ing: "Pasta" },
      { keys: ["ei", "eier", "egg", "eggs", "yumurta", "بيض"], ing: "Eggs" }
    ];

    const found = [];
    keywordMap.forEach(entry => {
      if (entry.keys.some(k => lower.includes(k))) {
        const localized = localizeIng(entry.ing);
        if (!found.includes(localized)) found.push(localized);
      }
    });

    if (found.length) return found;
    return currentLang() === "de"
      ? ["Paprika", "Karotten", "Knoblauch", "Zwiebeln"]
      : ["Bell pepper", "Carrots", "Garlic", "Onion"];
  };

  const recognizeIngredientsFromFile = async (file, apiKey) => {
    const lang = currentLang();
    const langNames = {
      en: "English",
      de: "German",
      fr: "French",
      it: "Italian",
      tr: "Turkish",
      ar: "Arabic"
    };

    if (!apiKey || !file) {
      return {
        ingredients: detectIngredientsFromFilename(file?.name),
        isAi: false
      };
    }

    const { base64, mimeType } = await fileToBase64(file);
    const targetLang = langNames[lang] || "German";
    const prompt = `Inspect this uploaded image carefully and identify all visible food ingredients, vegetables, fruits, meats, grains, or pantry items in it. Return ONLY a valid JSON array of short ingredient names in ${targetLang}, with no markdown code fences and no extra text. Example: ["Paprika", "Karotten", "Knoblauch", "Zwiebeln", "Aubergine"]`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inlineData: { mimeType, data: base64 } },
              { text: prompt }
            ]
          }]
        })
      }
    );

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    const parsed = JSON.parse(cleaned);
    const list = (Array.isArray(parsed) ? parsed : [])
      .map(x => String(x || "").trim())
      .filter(Boolean);

    if (!list.length) {
      return {
        ingredients: detectIngredientsFromFilename(file.name),
        isAi: false
      };
    }

    return {
      ingredients: [...new Set(list)],
      isAi: true
    };
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let selectedFile = null;
    let detectedItems = [];
    let activeScanItems = new Set();

    openModal(
      t("scanTitle"),
      `
      <div class="field" id="formCameraScan">
        <div class="hint">${lang === "de" ? "Lade ein Foto deiner Zutaten hoch oder nutze die Live-Kamera, um die Zutaten im Bild zu erkennen." : "Upload an ingredient photo or use Live Camera to detect the ingredients shown in the image."}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="iconbtn" id="btnTriggerCamera" style="flex:1; justify-content:center;">
            ${lang === "de" ? "📷 Live-Kamera" : "📷 Live Camera"}
          </button>
          <button type="button" class="iconbtn" id="btnTriggerUpload" style="flex:1; justify-content:center;">
            ${lang === "de" ? "🖼️ Foto hochladen" : "🖼️ Upload Photo"}
          </button>
        </div>
        <div id="liveCamBox" style="display:none; text-align:center;">
          <video id="liveCamVideo" autoplay playsinline style="width:100%; max-height:220px; border-radius:10px; background:#000; object-fit:cover;"></video>
          <div style="display:flex; gap:8px; justify-content:center; margin-top:8px;">
            <button type="button" class="primary-btn" id="btnSnapPhoto">${lang === "de" ? "📸 Foto aufnehmen" : "📸 Snap Photo"}</button>
            <button type="button" class="iconbtn" id="btnStopCam">${lang === "de" ? "Kamera aus" : "Stop Camera"}</button>
          </div>
        </div>
        <input id="scanUploadInput" type="file" accept="image/*" style="display:none;">
        <div id="scanSelectedName" class="hint"></div>
        <div id="scanPreviewBox" style="display:none; text-align:center;">
          <img id="scanPreviewImg" alt="Preview" style="max-width:100%; max-height:200px; border-radius:10px; object-fit:cover;">
        </div>
        <label>${t("geminiKeyLbl")}
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}" autocomplete="off">
        </label>
        <button type="button" class="primary-btn" id="btnAnalyzeUpload">${lang === "de" ? "✨ Zutaten aus Foto erkennen" : "✨ Detect Ingredients from Photo"}</button>
        <div id="scanStatusMsg" class="hint"></div>

        <div id="detectedWrap" style="display:none; margin-top:6px;">
          <div class="hint" style="margin-bottom:6px;">${lang === "de" ? "Erkannte Zutaten (zum Umschalten tippen):" : "Detected ingredients (tap to toggle):"}</div>
          <div id="detectedChips" style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;"></div>
          <div style="display:flex; gap:6px; margin-bottom:10px;">
            <input id="manualDetectedIng" type="text" placeholder="${lang === "de" ? "Zutat ergänzen (z. B. Paprika)..." : "Add ingredient..."}" style="flex:1;">
            <button type="button" class="iconbtn" id="btnAddDetectedIng">${lang === "de" ? "+ Hinzufügen" : "+ Add"}</button>
          </div>
          <button type="button" class="primary-btn" id="btnApplyDetectedToSearch" style="width:100%;">
            ${lang === "de" ? "Ausgewählte Zutaten übernehmen & Rezepte zeigen" : "Use Selected Ingredients & Show Recipes"}
          </button>
        </div>
      </div>
      `
    );

    const renderDetectedChips = () => {
      const wrap = $("detectedWrap");
      const chipsBox = $("detectedChips");
      if (!wrap || !chipsBox) return;
      wrap.style.display = "block";
      chipsBox.innerHTML = detectedItems.map(item => {
        const isOn = activeScanItems.has(item);
        return `<button type="button" class="chip ${isOn ? "selected" : ""}" data-scan-ing="${item.replace(/"/g, "&quot;")}">${isOn ? "✓ " : ""}${item}</button>`;
      }).join("");

      chipsBox.querySelectorAll("[data-scan-ing]").forEach(btn => {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-scan-ing");
          if (!val) return;
          if (activeScanItems.has(val)) activeScanItems.delete(val);
          else activeScanItems.add(val);
          renderDetectedChips();
        });
      });
    };

    const runDetection = async () => {
      const btn = $("btnAnalyzeUpload");
      const statusEl = $("scanStatusMsg");
      const apiKey = String($("scanKeyInput")?.value || "").trim();

      if (!selectedFile) {
        toast(lang === "de" ? "Bitte zuerst ein Foto hochladen oder aufnehmen." : "Please upload or snap a photo first.");
        return;
      }

      if (apiKey) store.set("mpd_gemini_key", apiKey);
      else store.del("mpd_gemini_key");

      if (btn) btn.disabled = true;
      if (statusEl) {
        statusEl.textContent = apiKey
          ? (lang === "de" ? "KI analysiert die Zutaten im Bild…" : "AI is analyzing ingredients in the image…")
          : (lang === "de" ? "Kein API-Key eingetragen – prüfe Dateiname & Vorschläge…" : "No API key entered — checking filename & suggestions…");
      }

      try {
        const result = await recognizeIngredientsFromFile(selectedFile, apiKey);
        detectedItems = result.ingredients;
        activeScanItems = new Set(detectedItems);
        renderDetectedChips();
        if (statusEl) {
          statusEl.textContent = result.isAi
            ? (lang === "de" ? `Erkannt (${detectedItems.length}): ${detectedItems.join(", ")}` : `Detected (${detectedItems.length}): ${detectedItems.join(", ")}`)
            : (lang === "de" ? `Vorschläge (${detectedItems.length}) – für Bildanalyse Gemini API-Key eintragen oder Zutaten antippen/ergänzen.` : `Suggestions (${detectedItems.length}) — enter a Gemini API key for visual photo recognition or tap/add items.`);
        }
      } catch {
        const fallback = detectIngredientsFromFilename(selectedFile.name);
        detectedItems = fallback;
        activeScanItems = new Set(detectedItems);
        renderDetectedChips();
        if (statusEl) {
          statusEl.textContent = lang === "de"
            ? `Fallback-Zutaten geladen: ${detectedItems.join(", ")}`
            : `Fallback ingredients loaded: ${detectedItems.join(", ")}`;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    };

    const handlePickedFile = file => {
      selectedFile = file || null;
      const nameEl = $("scanSelectedName");
      const box = $("scanPreviewBox");
      const img = $("scanPreviewImg");
      if (!selectedFile) {
        if (nameEl) nameEl.textContent = "";
        if (box) box.style.display = "none";
        return;
      }
      if (nameEl) {
        nameEl.textContent = lang === "de" ? `Datei: ${selectedFile.name}` : `File: ${selectedFile.name}`;
      }
      if (box && img) {
        img.src = URL.createObjectURL(selectedFile);
        box.style.display = "block";
      }
      runDetection();
    };

    const startLiveCamera = async () => {
      const camBox = $("liveCamBox");
      const videoEl = $("liveCamVideo");
      const statusEl = $("scanStatusMsg");
      if (!navigator.mediaDevices?.getUserMedia || !camBox || !videoEl) {
        toast(lang === "de" ? "Live-Kamera hier nicht verfügbar – nutze Foto hochladen." : "Live camera unavailable here — use Photo Upload.");
        return;
      }
      try {
        stopCameraStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
        activeCameraStream = stream;
        videoEl.srcObject = stream;
        camBox.style.display = "block";
        if (statusEl) statusEl.textContent = lang === "de" ? "Live-Kamera aktiv." : "Live camera active.";
      } catch {
        toast(lang === "de" ? "Kamera-Zugriff nicht möglich – nutze Foto hochladen." : "Could not access camera — use Photo Upload.");
      }
    };

    $("btnTriggerCamera")?.addEventListener("click", startLiveCamera);

    $("btnStopCam")?.addEventListener("click", () => {
      stopCameraStream();
      const camBox = $("liveCamBox");
      if (camBox) camBox.style.display = "none";
    });

    $("btnSnapPhoto")?.addEventListener("click", () => {
      const videoEl = $("liveCamVideo");
      if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
      const canvas = document.createElement("canvas");
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        if (!blob) return;
        const shotFile = new File([blob], `camera-scan-${Date.now()}.jpg`, { type: "image/jpeg" });
        stopCameraStream();
        const camBox = $("liveCamBox");
        if (camBox) camBox.style.display = "none";
        handlePickedFile(shotFile);
      }, "image/jpeg", 0.9);
    });

    $("btnTriggerUpload")?.addEventListener("click", () => {
      stopCameraStream();
      const camBox = $("liveCamBox");
      if (camBox) camBox.style.display = "none";
      $("scanUploadInput")?.click();
    });

    $("scanUploadInput")?.addEventListener("change", ev => {
      handlePickedFile(ev.target?.files?.[0]);
    });

    $("btnAnalyzeUpload")?.addEventListener("click", runDetection);

    $("btnAddDetectedIng")?.addEventListener("click", () => {
      const inp = $("manualDetectedIng");
      const val = String(inp?.value || "").trim();
      if (!val) return;
      if (!detectedItems.includes(val)) detectedItems.push(val);
      activeScanItems.add(val);
      if (inp) inp.value = "";
      renderDetectedChips();
    });

    $("btnApplyDetectedToSearch")?.addEventListener("click", () => {
      const chosen = [...activeScanItems];
      const inp = $("ingredientInput");
      if (inp) inp.value = chosen.join(", ");
      const created = chosen.length ? createRecipeFromInputText(chosen.join(", ")) : null;
      if (created && getFilteredRecipes().length === 0) {
        state.customRecipes.unshift(created);
        store.set("mpd_custom_recipes", state.customRecipes);
      }
      renderRecipes();
      renderWeek();
      closeModal();
      toast(
        lang === "de"
          ? `Zutaten übernommen: ${chosen.join(", ") || "alle"}`
          : `Applied ingredients: ${chosen.join(", ") || "all"}`
      );
    });
  };

  const bindEvents = () => {
    const langSel = $("langSelect");
    const savedLang = store.get("mpd_lang");
    if (langSel) {
      if (savedLang && LANGS.includes(savedLang)) langSel.value = savedLang;
      langSel.addEventListener("change", () => {
        store.set("mpd_lang", langSel.value);
        refreshAll();
      });
    }

    $("btnTheme")?.addEventListener("click", () => {
      document.documentElement.classList.toggle("dark");
      store.set("mpd_dark", document.documentElement.classList.contains("dark"));
    });

    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => {
      if (e.target === $("modal")) closeModal();
    });

    $("ingredientInput")?.addEventListener("input", renderRecipes);
    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key !== "Enter") return;
      ev.preventDefault();
      const raw = String($("ingredientInput")?.value || "").trim();
      if (!raw) {
        renderRecipes();
        return;
      }
      if (getFilteredRecipes().length === 0) {
        const created = createRecipeFromInputText(raw);
        if (created) {
          state.customRecipes.unshift(created);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderWeek();
          toast(currentLang() === "de" ? `Neues Rezept erstellt: ${recipeTitle(created)}` : `New recipe created: ${recipeTitle(created)}`);
        }
      }
      renderRecipes();
    });

    $("btnGenerate")?.addEventListener("click", () => {
      const raw = String($("ingredientInput")?.value || "").trim();
      if (raw && getFilteredRecipes().length === 0) {
        const created = createRecipeFromInputText(raw);
        if (created) {
          state.customRecipes.unshift(created);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderWeek();
          toast(currentLang() === "de" ? `Neues Rezept erstellt: ${recipeTitle(created)}` : `New recipe created: ${recipeTitle(created)}`);
        }
      }
      renderRecipes();
    });

    $("diet")?.addEventListener("change", renderRecipes);
    $("time")?.addEventListener("change", renderRecipes);
    $("cuisine")?.addEventListener("change", renderRecipes);

    $("btnGenerateMore")?.addEventListener("click", () => {
      const remainingStatic = EXTRA_RECIPES.filter(
        ex => !state.extraRecipes.some(cur => cur.id === ex.id)
      );

      if (remainingStatic.length > 0) {
        const batch = remainingStatic.slice(0, 6);
        state.extraRecipes.push(...batch);
        store.set("mpd_extra_recipes", state.extraRecipes);
      } else {
        const generated = generateRecipeBatch(6);
        state.generatedRecipes.push(...generated);
        store.set(GENERATED_POOL_KEY, state.generatedRecipes);
      }

      renderRecipes();
      renderWeek();
      toast(
        currentLang() === "de"
          ? `Neue Rezepte hinzugefügt (${allRecipes().length} gesamt)`
          : `Added new recipes (${allRecipes().length} total)`
      );
    });

    $("btnAddRecipe")?.addEventListener("click", () => {
      openModal(
        t("addCustomRecipe"),
        `
        <form class="field" id="formCustomRecipe">
          <label>${currentLang() === "de" ? "Rezeptname" : "Recipe name"}
            <input id="crTitle" type="text" required>
          </label>
          <label>${t("ingredientsLbl")} (${currentLang() === "de" ? "durch Komma getrennt" : "comma separated"})
            <input id="crIngs" type="text" placeholder="Nudeln, Knoblauch, Olivenöl" required>
          </label>
          <label>${t("stepsLbl")} (${currentLang() === "de" ? "ein Schritt pro Zeile" : "one step per line"})
            <textarea id="crSteps"></textarea>
          </label>
          <button type="submit" class="primary-btn">${t("add")}</button>
        </form>
        `
      );
      $("formCustomRecipe")?.addEventListener("submit", ev => {
        ev.preventDefault();
        const title = String($("crTitle")?.value || "").trim();
        const ings = String($("crIngs")?.value || "").split(",").map(s => s.trim()).filter(Boolean);
        const steps = String($("crSteps")?.value || "").split("\n").map(s => s.trim()).filter(Boolean);
        if (!title) return;
        state.customRecipes.push({
          id: `c_${Date.now()}`,
          title,
          emoji: "🍳",
          time: 20,
          kcal: 420,
          cat: "Quick & easy",
          diet: [],
          ingredients: ings,
          steps
        });
        store.set("mpd_custom_recipes", state.customRecipes);
        renderRecipes();
        closeModal();
        toast(currentLang() === "de" ? "Rezept gespeichert" : "Recipe saved");
      });
    });

    $("btnAskAi")?.addEventListener("click", () => {
      const savedKey = store.get("mpd_gemini_key") || "";
      openModal(
        t("askAiTitle"),
        `
        <form class="field" id="formAskAi">
          <div class="hint">${t("askAiHint")}</div>
          <label>${t("geminiKeyLbl")}
            <input id="aiQaKey" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}" autocomplete="off">
          </label>
          <label>${t("askAiQuestionLbl")}
            <textarea id="aiQaInput" placeholder="${t("askAiPh")}" required></textarea>
          </label>
          <button type="submit" class="primary-btn" id="aiQaSubmit">${t("askAiSend")}</button>
          <div id="aiQaResult" class="slot" style="display:none; margin-top:4px;"></div>
        </form>
        `
      );

      $("formAskAi")?.addEventListener("submit", async ev => {
        ev.preventDefault();
        const qEl = $("aiQaInput");
        const btn = $("aiQaSubmit");
        const box = $("aiQaResult");
        const question = String(qEl?.value || "").trim();
        if (!question) { toast(t("askAiEmpty")); return; }

        const apiKey = String($("aiQaKey")?.value || "").trim();
        if (apiKey) store.set("mpd_gemini_key", apiKey);
        else store.del("mpd_gemini_key");

        btn.disabled = true;
        btn.textContent = t("askAiThinking");
        box.style.display = "block";
        box.innerHTML = `<div class="hint">${t("askAiThinking")}</div>`;

        try {
          const res = await askFoodAi(question, apiKey);
          const formatted = res.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
          box.innerHTML = `
            <div style="line-height:1.55; font-size:14px;">${formatted}</div>
            <div class="hint" style="margin-top:8px;">${res.isLocal ? t("askAiLocalNote") : "✨ Gemini"}</div>
          `;
        } catch {
          const fallback = buildLocalFoodAnswer(question);
          const formatted = fallback.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
          box.innerHTML = `
            <div style="line-height:1.55; font-size:14px;">${formatted}</div>
            <div class="hint" style="margin-top:8px;">${t("askAiLocalNote")}</div>
          `;
        } finally {
          btn.disabled = false;
          btn.textContent = t("askAiSend");
        }
      });
    });

    $("btnTimer")?.addEventListener("click", () => {
      openModal(t("timerTitle"), `<div class="timer-display" id="timerClock">10:00</div><div class="hint" style="text-align:center; margin-top:8px;">${currentLang() === "de" ? "Küchentimer bereit" : "Kitchen timer ready"}</div>`);
    });

    $("btnScan")?.addEventListener("click", openScanModal);
    $("btnCameraInline")?.addEventListener("click", openScanModal);

    $("btnVoice")?.addEventListener("click", () => {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        toast(currentLang() === "de" ? "Spracheingabe wird in diesem Browser nicht unterstützt." : "Voice input is not supported in this browser.");
        return;
      }
      const rec = new SpeechRec();
      rec.lang = currentLang() === "de" ? "de-DE" : "en-US";
      rec.onresult = ev => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        const inp = $("ingredientInput");
        if (inp) {
          inp.value = transcript;
          renderRecipes();
        }
      };
      rec.start();
    });

    $("btnAddShop")?.addEventListener("click", () => {
      const inp = $("shopInput");
      const text = String(inp?.value || "").trim();
      if (!text) return;
      state.shopping.push({ id: String(Date.now()), text, cat: $("shopCat")?.value || "Pantry", done: false });
      store.set("mpd_shopping", state.shopping);
      inp.value = "";
      renderShopping();
    });

    $("btnClearChecked")?.addEventListener("click", () => {
      state.shopping = state.shopping.filter(x => !x.done);
      store.set("mpd_shopping", state.shopping);
      renderShopping();
    });

    $("btnCopyList")?.addEventListener("click", () => {
      const lines = state.shopping.map(x => `${x.done ? "[x]" : "[ ]"} ${x.text}`).join("\n");
      navigator.clipboard?.writeText(lines).then(() => toast(currentLang() === "de" ? "Kopiert" : "Copied")).catch(() => {});
    });

    $("btnPlanToShop")?.addEventListener("click", () => {
      const recipes = allRecipes();
      Object.values(state.plan).forEach(rId => {
        const rec = recipes.find(r => r.id === rId);
        (rec?.ingredients || []).forEach(ing => {
          state.shopping.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, text: localizeIng(ing), cat: "Pantry", done: false });
        });
      });
      store.set("mpd_shopping", state.shopping);
      renderShopping();
      toast(currentLang() === "de" ? "Wochenplan auf Einkaufsliste übertragen" : "Plan added to shopping list");
    });

    $("btnClearPlan")?.addEventListener("click", () => {
      state.plan = {};
      store.set("mpd_plan", state.plan);
      renderWeek();
    });

    $("btnAddPantry")?.addEventListener("click", () => {
      openModal(
        t("addPantry"),
        `
        <form class="field" id="formPantry">
          <label>${t("item")}<input id="pName" type="text" required></label>
          <label>${t("qty")}<input id="pQty" type="text" placeholder="1 kg"></label>
          <button type="submit" class="primary-btn">${t("add")}</button>
        </form>
        `
      );
      $("formPantry")?.addEventListener("submit", ev => {
        ev.preventDefault();
        const name = String($("pName")?.value || "").trim();
        if (!name) return;
        state.pantry.push({ id: String(Date.now()), name, qty: String($("pQty")?.value || "").trim(), cat: "Pantry" });
        store.set("mpd_pantry", state.pantry);
        renderPantry();
        closeModal();
      });
    });

    $("btnAddPost")?.addEventListener("click", () => {
      openModal(
        t("addPost"),
        `
        <form class="field" id="formPost">
          <label>${t("communityTitle")}<textarea id="postText" required></textarea></label>
          <button type="submit" class="primary-btn">${t("add")}</button>
        </form>
        `
      );
      $("formPost")?.addEventListener("submit", ev => {
        ev.preventDefault();
        const text = String($("postText")?.value || "").trim();
        if (!text) return;
        state.posts.unshift({ id: String(Date.now()), text });
        store.set("mpd_posts", state.posts);
        renderPosts();
        closeModal();
      });
    });
  };

  const refreshAll = () => {
    injectIntenseDashboardStyles();
    applyTranslations();
    populateFilters();
    updateSelectedCount();
    renderQuickTags();
    renderRecipes();
    renderWeek();
    renderShopping();
    renderPantry();
    renderPosts();
    renderBottomNav();
  };

  document.addEventListener("DOMContentLoaded", () => {
    injectIntenseDashboardStyles();
    if (store.get("mpd_dark") === false) {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
    bindEvents();
    refreshAll();
  });
})();
