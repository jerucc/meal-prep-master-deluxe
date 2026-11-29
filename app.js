(() => {
  "use strict";

  const $ = id => document.getElementById(id);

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
    cream: { en: "Cream", de: "Sahne", fr: "Crème", it: "Panna", it2: "Panna", tr: "Krema", ar: "كريمة" },
    chickpeas: { en: "Chickpeas", de: "Kichererbsen", fr: "Pois chiches", it: "Ceci", tr: "Nohut", ar: "حمص" },
    cucumber: { en: "Cucumber", de: "Gurke", fr: "Concombre", it: "Cetriolo", tr: "Salatalık", ar: "خيار" },
    peas: { en: "Peas", de: "Erbsen", fr: "Petits pois", it: "Piselli", tr: "Bezelye", ar: "بازلاء" }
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
        ],
        fr: [
          "Faites cuire les pâtes dans l'eau bouillante salée jusqu'à ce qu'elles soient al dente et gardez 3 c. à s. d'eau de cuisson.",
          "Émincez l'oignon et coupez les tomates, puis faites-les revenir 3–4 minutes dans l'huile d'olive.",
          "Ajoutez les pâtes et un peu d'eau de cuisson, puis saisissez 2–3 minutes à feu moyen-vif pour obtenir une légère croûte.",
          "Assaisonnez de jus de citron, sel et poivre avant de servir."
        ],
        it: [
          "Cuoci la pasta in acqua bollente salata al dente, scolala e tieni da parte 3 cucchiai di acqua di cottura.",
          "Trita la cipolla e taglia i pomodori a cubetti, poi rosolali in olio d'oliva per 3–4 minuti.",
          "Unisci la pasta e un goccio di acqua di cottura, saltandola a fiamma medio-alta per 2–3 minuti finché leggermente dorata.",
          "Completa con succo di limone fresco, sale e pepe."
        ],
        tr: [
          "Makarnayı tuzlu kaynar suda diri kalacak şekilde haşlayın, süzün ve 3 yemek kaşığı haşlama suyu ayırın.",
          "Soğanı ve domatesleri doğrayıp zeytinyağında 3–4 dakika kavurun.",
          "Makarnayı ve biraz haşlama suyunu ekleyip orta-yüksek ateşte 2–3 dakika hafif kızarana kadar çevirin.",
          "Taze limon suyu, tuz ve karabiberle tatlandırıp sıcak servis edin."
        ],
        ar: [
          "اسلق المعكرونة في ماء مملح حتى تصبح متماسكة، ثم صفّها واحتفظ بـ 3 ملاعق كبيرة من ماء السلق.",
          "قطّع البصل والطماطم وقلّبهما في زيت الزيتون لمدة 3–4 دقائق حتى يذبلا.",
          "أضف المعكرونة وقليلاً من ماء السلق وقلّب على نار متوسطة إلى عالية لمدة 2–3 دقائق حتى تتحمص قليلاً.",
          "تبّل بعصير الليمون الطازج والملح والفلفل وقدّمها ساخنة."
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
        ],
        fr: [
          "Faites cuire le riz et égrenez-le ; coupez les carottes en fines lamelles et râpez le gingembre.",
          "Coupez les ingrédients en bouchées et saisissez-les à feu vif dans un wok avec un peu d'huile.",
          "Ajoutez les carottes et le gingembre râpé, puis faites sauter 2–3 minutes.",
          "Versez la sauce soja, mélangez rapidement et servez chaud sur le riz."
        ],
        it: [
          "Cuoci il riso e sgranarlo; taglia le carote a rondelle sottili e grattugia lo zenzero.",
          "Taglia gli ingredienti a bocconcini e rosolali a fuoco vivo nel wok con poco olio.",
          "Aggiungi carote e zenzero e salta per 2–3 minuti mantenendo le verdure croccanti.",
          "Sfuma con salsa di soia, mescola velocemente e servi sul riso caldo."
        ],
        tr: [
          "Pirinci pişirip demlendirin; havuçları ince dilimleyin ve zencefili rendeleyin.",
          "Malzemeleri lokmalık doğrayıp wok veya tavada az yağla yüksek ateşte mühürleyin.",
          "Havuç ve rendelenmiş zencefili ekleyip 2–3 dakika diri kalacak şekilde soteleyin.",
          "Soya sosunu ekleyip kısa süre karıştırın ve sıcak pilavın üzerine servis edin."
        ],
        ar: [
          "اطبخ الأرز حتى ينضج، وقطّع الجزر شرائح رفيعة وابشر الزنجبيل.",
          "قطّع المكونات إلى قطع صغيرة وشوّحها على نار عالية في مقلاة ووك مع قليل من الزيت.",
          "أضف الجزر والزنجبيل المبشور وقلّب لمدة 2–3 دقائق مع الحفاظ على قوام الخضار.",
          "أضف صلصة الصويا وقلّب سريعاً ثم قدّمها فوراً فوق الأرز الساخن."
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
        ],
        fr: [
          "Lavez et égouttez soigneusement les baies et les feuilles.",
          "Versez le yaourt dans un bol ou une verrine et alternez avec une partie des baies.",
          "Ajoutez un filet de miel et parsemez du reste des baies.",
          "Dégustez aussitôt ou réservez au frais."
        ],
        it: [
          "Lava e sgocciola accuratamente i frutti di bosco e le foglie.",
          "Versa lo yogurt in una ciotola o bicchiere alternandolo con parte dei frutti di bosco.",
          "Completa con un filo di miele e il resto dei frutti di bosco.",
          "Servi subito a colazione oppure conserva in frigorifero."
        ],
        tr: [
          "Meyveleri ve yaprakları iyice yıkayıp süzün.",
          "Yoğurdu kaseye alın ve meyvelerin bir kısmıyla katman oluşturun.",
          "Üzerine bal gezdirip kalan meyvelerle süsleyin.",
          "Kahvaltıda hemen tüketin veya buzdolabında serin saklayın."
        ],
        ar: [
          "اغسل التوت والأوراق جيداً وصفّها من الماء.",
          "ضع الزبادي في وعاء أو كوب وطبّقه مع جزء من التوت.",
          "أضف رشة عسل وزيّن ببقية التوت على الوجه.",
          "قدّمه مباشرة للإفطار أو احفظه مبرداً في الثلاجة."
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
        ],
        fr: [
          "Faites cuire les pâtes al dente dans l'eau salée ; hachez l'ail et ciselez le basilic.",
          "Faites revenir brièvement l'ail dans l'huile d'olive puis laissez mijoter les tomates 6–8 minutes.",
          "Ajoutez la crème, salez, poivrez et incorporez le basilic frais.",
          "Mélangez les pâtes égouttées avec la sauce et servez aussitôt."
        ],
        it: [
          "Cuoci la pasta al dente in acqua salata; trita l'aglio e prepara il basilico fresco.",
          "Scalda dolcemente l'aglio in olio d'oliva e lascia sobbollire i pomodori per 6–8 minuti.",
          "Unisci la panna, regola di sale e pepe e aggiungi il basilico.",
          "Salta la pasta scolata nel condimento e servi subito."
        ],
        tr: [
          "Makarnayı tuzlu suda diri kalacak şekilde haşlayın; sarımsağı kıyıp fesleğen yapraklarını hazırlayın.",
          "Sarımsağı zeytinyağında yakmadan kokusu çıkana kadar çevirin ve domatesleri 6–8 dakika pişirin.",
          "Kremayı ekleyip ısıtın, tuz, karabiber ve taze fesleğenle tatlandırın.",
          "Süzülen makarnayı sosla harmanlayıp sıcak servis edin."
        ],
        ar: [
          "اسلق المعكرونة في ماء مملح حتى تنضج، وافرم الثوم وجهّز أوراق الريحان.",
          "قلّب الثوم في زيت الزيتون دون أن يحترق ثم أضف الطماطم واتركها تتسبك 6–8 دقائق.",
          "أضف الكريمة وتبّل بالملح والفلفل والريحان الطازج.",
          "اخلط المعكرونة المسفّاة مع الصلصة وقدّمها ساخنة."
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
        ],
        fr: [
          "Faites cuire le riz et gardez-le au chaud ; émincez l'oignon et hachez l'ail.",
          "Saisissez le poulet dans l'huile d'olive jusqu'à ce qu'il soit doré de tous côtés.",
          "Ajoutez l'oignon et l'ail, poursuivez la cuisson quelques minutes jusqu'à ce que le poulet soit cuit à cœur.",
          "Assaisonnez et servez avec le riz."
        ],
        it: [
          "Cuoci il riso e tienilo in caldo; trita cipolla e aglio.",
          "Rosola il pollo in olio d'oliva fino a doratura uniforme.",
          "Aggiungi cipolla e aglio e prosegui la cottura finché il pollo è ben cotto.",
          "Regola di sale e pepe e servi con il riso."
        ],
        tr: [
          "Pirinci pişirip sıcak tutun; soğan ve sarımsağı doğrayın.",
          "Tavuğu zeytinyağında her yanı kızarana kadar mühürleyin.",
          "Soğan ve sarımsağı ekleyip tavuk tamamen pişene kadar kısık-orta ateşte pişirin.",
          "Tuz ve karabiberle tatlandırıp pilav ile servis edin."
        ],
        ar: [
          "اطبخ الأرز واحتفظ به دافئاً، وقطّع البصل وافرم الثوم.",
          "شوّح الدجاج في زيت الزيتون حتى يكتسب لوناً ذهبياً من جميع الجهات.",
          "أضف البصل والثوم واستمر في الطهي حتى ينضج الدجاج تماماً.",
          "تبّل بالملح والفلفل وقدّمه بجانب الأرز."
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
        ],
        fr: [
          "Coupez l'oignon, lavez les épinards et chauffez l'huile d'olive dans une poêle.",
          "Faites revenir l'oignon puis ajoutez les épinards jusqu'à ce qu'ils tombent.",
          "Creusez des puits, cassez les œufs dedans, salez et poivrez.",
          "Couvrez et laissez cuire 4–6 minutes à feu doux-moyen jusqu'à ce que le blanc soit pris."
        ],
        it: [
          "Trita la cipolla, lava gli spinaci e scalda l'olio d'oliva in padella.",
          "Appassisci la cipolla e unisci gli spinaci finché si ammorbidiscono.",
          "Crea degli spazi, rompi le uova e regola di sale e pepe.",
          "Copri e cuoci a fuoco dolce-medio per 4–6 minuti finché l'albume è rappreso."
        ],
        tr: [
          "Soğanı doğrayın, ıspanağı yıkayın ve tavada zeytinyağını ısıtın.",
          "Soğanı kavurun, ardından ıspanağı ekleyip sönene kadar çevirin.",
          "Küçük yuvalar açıp yumurtaları kırın, tuz ve karabiber ekleyin.",
          "Kapağını kapatıp kısık-orta ateşte beyazları pişene kadar 4–6 dakika pişirin."
        ],
        ar: [
          "قطّع البصل واغسل السبانخ وسخّن زيت الزيتون في المقلاة.",
          "ذبّل البصل ثم أضف السبانخ حتى يذبل حجمه.",
          "اصنع فجوات صغيرة واكسر البيض فيها وتبّله بالملح والفلفل.",
          "غطّ المقلاة واتركه على نار هادئة إلى متوسطة لمدة 4–6 دقائق حتى يتماسك البياض."
        ]
      }
    }
  ];

  const EXTRA_RECIPES = [
    {
      id: "r7",
      title: { en: "Mediterranean Chickpea Bowl", de: "Mediterrane Kichererbsen-Bowl", fr: "Bol méditerranéen aux pois chiches", it: "Bowl mediterranea ai ceci", tr: "Akdeniz Nohut Kasesi", ar: "وعاء الحمص المتوسطي" },
      emoji: "🥗",
      time: 15,
      kcal: 350,
      cat: "Mediterranean",
      diet: ["Vegan", "Gluten-free"],
      isSuggestion: false,
      ingredients: ["Chickpeas", "Tomatoes", "Cucumber", "Olive oil", "Lemon"],
      macros: { protein: "12.1g", carbs: "66.5g", fat: "7.1g" },
      steps: {
        de: [
          "Kichererbsen abspülen und abtropfen lassen; Tomaten und Gurke in kleine Würfel schneiden.",
          "Kichererbsen, Tomaten und Gurke in einer Schüssel locker mischen.",
          "Aus Olivenöl, frischem Zitronensaft, Salz und Pfeffer ein Dressing verrühren und unterheben.",
          "Kurz durchziehen lassen und frisch servieren."
        ],
        en: [
          "Rinse and drain chickpeas; dice tomatoes and cucumber into bite-sized pieces.",
          "Combine chickpeas, tomatoes, and cucumber in a bowl.",
          "Whisk olive oil, fresh lemon juice, salt, and pepper, then toss through the bowl.",
          "Let rest briefly so flavors blend and serve fresh."
        ],
        fr: [
          "Rincez et égouttez les pois chiches ; coupez tomates et concombre en dés.",
          "Mélangez pois chiches, tomates et concombre dans un saladier.",
          "Fouettez huile d'olive, jus de citron, sel et poivre puis assaisonnez.",
          "Laissez reposer quelques minutes avant de servir."
        ],
        it: [
          "Sciacqua e scola i ceci; taglia pomodori e cetriolo a dadini.",
          "Riunisci ceci, pomodori e cetriolo in una ciotola.",
          "Emulsiona olio d'oliva, succo di limone, sale e pepe e condisci.",
          "Lascia insaporire qualche minuto e servi."
        ],
        tr: [
          "Nohutları yıkayıp süzün; domates ve salatalığı küp doğrayın.",
          "Nohut, domates ve salatalığı bir kasede birleştirin.",
          "Zeytinyağı, limon suyu, tuz ve karabiberi çırpıp üzerine gezdirin.",
          "Lezzetlerin oturması için kısa süre bekletip servis edin."
        ],
        ar: [
          "اشطف الحمص وصفّه، وقطّع الطماطم والخيار مكعبات صغيرة.",
          "اخلط الحمص والطماطم والخيار في وعاء.",
          "امزج زيت الزيتون مع عصير الليمون والملح والفلفل واسكبه فوق السلطة.",
          "اتركه بضع دقائق ليمتزج الطعم وقدّمه طازجاً."
        ]
      }
    },
    {
      id: "r8",
      title: { en: "Ginger Soy Veggie Fried Rice", de: "Gebratener Gemüse-Reis mit Ingwer", fr: "Riz sauté aux légumes et gingembre", it: "Riso saltato alle verdure e zenzero", tr: "Zencefilli Sebzeli Pilav", ar: "أرز مقلي بالخضار والزنجبيل" },
      emoji: "🍚",
      time: 20,
      kcal: 332,
      cat: "Asian",
      diet: ["Vegan"],
      isSuggestion: false,
      ingredients: ["Rice", "Carrots", "Peas", "Ginger", "Soy sauce"],
      macros: { protein: "11g", carbs: "66.5g", fat: "7.1g" },
      steps: {
        de: [
          "Gekochten Reis auflockern; Karotten fein würfeln und Ingwer reiben.",
          "Karotten, Erbsen und Ingwer in einer heißen Pfanne mit wenig Öl 3–4 Minuten anbraten.",
          "Den Reis zugeben und unter ständigem Wenden 3 Minuten mitbraten.",
          "Mit Sojasoße abschmecken, gut durchschwenken und heiß servieren."
        ],
        en: [
          "Fluff cooked rice; finely dice carrots and grate fresh ginger.",
          "Sauté carrots, peas, and ginger in a hot pan with a little oil for 3–4 minutes.",
          "Add the rice and toss continuously for about 3 minutes until heated through.",
          "Stir in soy sauce, mix well, and serve hot."
        ],
        fr: [
          "Égrenez le riz cuit ; coupez les carottes en petits dés et râpez le gingembre.",
          "Faites revenir carottes, petits pois et gingembre 3–4 minutes à feu vif.",
          "Ajoutez le riz et faites sauter environ 3 minutes en remuant.",
          "Incorporez la sauce soja et servez chaud."
        ],
        it: [
          "Sgrana il riso cotto; taglia le carote a dadini e grattugia lo zenzero.",
          "Rosola carote, piselli e zenzero in padella per 3–4 minuti.",
          "Unisci il riso e salta per circa 3 minuti mescolando.",
          "Sfuma con salsa di soia, amalgama e servi caldo."
        ],
        tr: [
          "Pişmiş pirinci tanelendirin; havuçları küçük doğrayıp zencefili rendeleyin.",
          "Havuç, bezelye ve zencefili sıcak tavada az yağla 3–4 dakika soteleyin.",
          "Pirinci ekleyip yaklaşık 3 dakika karıştırarak kavurun.",
          "Soya sosunu ekleyip harmanlayın ve sıcak servis edin."
        ],
        ar: [
          "فكّك الأرز المطبوخ، وقطّع الجزر مكعبات صغيرة وابشر الزنجبيل.",
          "قلّب الجزر والبازلاء والزنجبيل في مقلاة ساخنة مع قليل من الزيت لمدة 3–4 دقائق.",
          "أضف الأرز وقلّب باستمرار لمدة 3 دقائق حتى يسخن جيداً.",
          "أضف صلصة الصويا وقلّب جيداً ثم قدّمه ساخناً."
        ]
      }
    }
  ];

  const state = {
    selectedIngs: new Set(store.get("mpd_selected_ings", []) || []),
    extraRecipes: store.get("mpd_extra_recipes", []) || [],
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

  const allRecipes = () => [...DEFAULT_RECIPES, ...state.extraRecipes, ...state.customRecipes];

  const recipeTitle = r => {
    if (!r) return "";
    if (typeof r.title === "string") return r.title;
    return r.title?.[currentLang()] || r.title?.en || r.title?.de || "";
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

    const searchText = String($("ingredientInput")?.value || "").trim().toLowerCase();
    const searchTokens = searchText ? searchText.split(/[\s,;]+/).filter(Boolean) : [];
    const dietVal = $("diet")?.value || "all";
    const timeVal = $("time")?.value || "all";
    const catVal = $("cuisine")?.value || "all";

    const filtered = allRecipes().filter(r => {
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

    if (countEl) countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Keine passenden Rezepte gefunden. Filter zurücksetzen oder „Mehr generieren“ klicken." : "No matching recipes found. Reset filters or click Generate More."}</div></div>`;
      return;
    }

    grid.innerHTML = filtered.map(r => {
      const badges = [
        r.isSuggestion ? `<span class="badge sug">${t("suggestionBadge")}</span>` : "",
        ...(r.diet || []).map(d => `<span class="badge">${d}</span>`)
      ].filter(Boolean).join("");

      const ingList = (r.ingredients || []).map(localizeIng).join(", ");
      const macros = r.macros ? `Protein: ${r.macros.protein} · Carbs: ${r.macros.carbs} · Fat: ${r.macros.fat}` : "";

      return `
        <article class="recipe-card" data-id="${r.id}">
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

    grid.querySelectorAll("[data-open-recipe]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-open-recipe");
        const recipe = allRecipes().find(item => item.id === id);
        if (!recipe) return;
        const localizedIngs = (recipe.ingredients || []).map(localizeIng).join(", ");
        const stepList = localizeSteps(recipe.steps);
        const stepsHtml = stepList.map((s, idx) => `<li>${s}</li>`).join("");
        openModal(
          `${recipe.emoji || "🍽️"} ${recipeTitle(recipe)}`,
          `
          <div class="field">
            <div class="hint">⏱ ${recipe.time || 15} min · 🔥 ~${recipe.kcal || 400} kcal</div>
            <div><b>${t("ingredientsLbl")}:</b> ${localizedIngs}</div>
            ${stepsHtml ? `<div><b>${t("stepsLbl")}:</b><ol style="margin:6px 0 0; padding-left:20px; line-height:1.6;">${stepsHtml}</ol></div>` : ""}
            <button type="button" class="primary-btn" id="btnAddRecipeToShop">${t("toShopping")}</button>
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
        de: "Für Rindergulasch: Rindfleischwürfel portionsweise in heißem Fett scharf anbraten und herausnehmen. Gewürfelte Zwiebeln (und Knoblauch) goldbraun dünsten, Paprikapulver kurz einrühren (nicht anbrennen lassen), Fleisch mit Brühe/etwas Tomatenmark zugeben und zugedeckt ca. 90–120 Minuten sanft schmoren, bis es zart ist.",
        fr: "Pour un goulasch de bœuf : saisissez le bœuf en morceaux par petites quantités, réservez, faites revenir les oignons émincés, ajoutez le paprika brièvement sans le brûler, remettez la viande avec bouillon/tomate et laissez mijoter à couvert 90 à 120 minutes.",
        it: "Per lo spezzatino/gulasch di manzo: rosola i bocconcini a fuoco vivo a lotti, metti da parte, appassisci le cipolle tritate, unisci la paprika senza bruciarla, rimetti la carne con brodo/pomodoro e cuoci coperto per 90–120 minuti.",
        tr: "Dana gulaş için: kuşbaşı etleri sıcak yağda partiler halinde mühürleyip kenara alın. Doğranmış soğanları kavurun, toz biberi yakmadan kısa süre çevirin, etleri et suyu/salçayla ekleyip kapağı kapalı 90–120 dakika kısık ateşte pişirin.",
        ar: "لعمل غولاش اللحم البقري: شوّح مكعبات اللحم على دفعات في زيت ساخن ثم ارفعها، وذبّل البصل المفروم، وأضف الفلفل البابريكا بسرعة دون حرقه، ثم أعد اللحم مع المرق أو معجون الطماطم واتركه يطهى مغطى لمدة 90–120 دقيقة حتى يصبح طرياً."
      },
      {
        match: () => hasWord(["fridge", "kühlschrank", "haltbar", "haltbarkeit", "lagern", "réfrigérateur", "frigo", "buzdolabı", "ثلاجة"]),
        en: "Cooked meat, poultry, rice, and pasta usually keep 3–4 days in the fridge (at ≤ 4°C / 39°F) in airtight containers. Cool hot food before sealing.",
        de: "Gegartes Fleisch, Geflügel, Reis und Nudeln halten im Kühlschrank (bei ≤ 4 °C) luftdicht verpackt meist 3–4 Tage. Heiße Speisen vor dem Verschließen abkühlen lassen.",
        fr: "Viandes, volailles, riz et pâtes cuits se conservent généralement 3 à 4 jours au réfrigérateur (≤ 4 °C) dans une boîte hermétique après refroidissement.",
        it: "Carne, pollame, riso e pasta cotti durano in genere 3–4 giorni in frigo (≤ 4 °C) in contenitori ermetici, dopo averli lasciati raffreddare.",
        tr: "Pişmiş et, tavuk, pilav ve makarna soğuduktan sonra hava almayan kapta buzdolabında (≤ 4 °C) genellikle 3–4 gün dayanır.",
        ar: "تبقى اللحوم والدواجن والأرز والمعكرونة المطبوخة في الثلاجة (≤ 4°م) في حاوية محكمة لمدة 3–4 أيام بعد أن تبرد."
      },
      {
        match: () => hasWord(["ei", "eier", "egg", "eggs", "œuf", "œufs", "uovo", "uova", "yumurta", "بيض", "ersatz", "substitute", "substitut", "sostitu", "ikame", "بديل"]),
        en: "For baking/binding, 1 egg can often be replaced by 1 tbsp ground flaxseed + 3 tbsp water (rest 5 min) or ~60 g mashed banana/applesauce depending on sweetness.",
        de: "Zum Binden beim Backen lässt sich 1 Ei oft durch 1 EL geschrotete Leinsamen + 3 EL Wasser (5 Min. quellen) oder ca. 60 g Apfelmus/Banane ersetzen.",
        fr: "Pour lier en pâtisserie, 1 œuf peut souvent être remplacé par 1 c. à s. de graines de lin moulues + 3 c. à s. d'eau (5 min) ou 60 g de compote.",
        it: "Per legare negli impasti, 1 uovo si può spesso sostituire con 1 cucchiaio di semi di lino macinati + 3 cucchiai d'acqua (5 min) o 60 g di purea di mela.",
        tr: "Bağlayıcı olarak 1 yumurta yerine 1 yemek kaşığı öğütülmüş keten tohumu + 3 yemek kaşığı su (5 dk bekletin) veya 60 g elma püresi kullanılabilir.",
        ar: "للربط في الخبز، يمكن غالباً تعويض بيضة واحدة بملعقة كبيرة بذور كتان مطحونة + 3 ملاعق كبيرة ماء (5 دقائق) أو 60 غرام تفاح مهروس."
      },
      {
        match: () => hasWord(["gewürz", "gewürze", "kraut", "kräuter", "spice", "spices", "herb", "herbs", "épice", "spezie", "baharat", "بهار", "توابل"]),
        en: "Eggplant and tomatoes pair well with garlic, cumin, smoked paprika, oregano, basil, and olive oil; ginger and soy sauce fit quick stir-fries.",
        de: "Aubergine und Tomaten passen gut zu Knoblauch, Kreuzkümmel, Oregano, Basilikum und Olivenöl; Ingwer und Sojasoße passen ideal zu Wok-Gerichten.",
        fr: "L'aubergine et la tomate se marient très bien avec l'ail, le cumin, l'origan, le basilic et l'huile d'olive ; gingembre et soja conviennent aux sautés.",
        it: "Melanzane e pomodori si sposano bene con aglio, cumino, origano, basilico e olio extravergine; zenzero e salsa di soia sono ottimi in padella.",
        tr: "Patlıcan ve domates sarımsak, kimyon, kekik, fesleğen ve zeytinyağıyla; zencefil ve soya sosu ise tavada hızlı sotelemede çok iyi gider.",
        ar: "تتناسب الباذنجان والطماطم مع الثوم والكمون والأوريجانو والريحان وزيت الزيتون، بينما يلائم الزنجبيل والصويا القلي السريع."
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
    $("btnGenerate")?.addEventListener("click", renderRecipes);
    $("diet")?.addEventListener("change", renderRecipes);
    $("time")?.addEventListener("change", renderRecipes);
    $("cuisine")?.addEventListener("change", renderRecipes);

    $("btnGenerateMore")?.addEventListener("click", () => {
      const added = EXTRA_RECIPES.filter(ex => !state.extraRecipes.some(cur => cur.id === ex.id));
      if (!added.length) {
        toast(currentLang() === "de" ? "Alle Zusatzrezepte sind bereits geladen." : "All extra recipes are already loaded.");
        return;
      }
      state.extraRecipes.push(...added);
      store.set("mpd_extra_recipes", state.extraRecipes);
      renderRecipes();
      toast(currentLang() === "de" ? "Weitere Rezepte geladen" : "More recipes loaded");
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

    const openScanModal = () => {
      const savedKey = store.get("mpd_gemini_key") || "";
      openModal(
        t("scanTitle"),
        `
        <div class="field">
          <label>${t("geminiKeyLbl")}
            <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}" autocomplete="off">
          </label>
          <button type="button" class="primary-btn" id="btnSaveScanKey">${t("add")}</button>
        </div>
        `
      );
      $("btnSaveScanKey")?.addEventListener("click", () => {
        const val = String($("scanKeyInput")?.value || "").trim();
        if (val) store.set("mpd_gemini_key", val);
        else store.del("mpd_gemini_key");
        closeModal();
        toast(currentLang() === "de" ? "Gespeichert" : "Saved");
      });
    };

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
    if (store.get("mpd_dark") === false) {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
    bindEvents();
    refreshAll();
  });
})();
