const LANGS = ["en", "de", "fr", "it", "tr", "ar"];
const LOCALES = { en: "en-US", de: "de-DE", fr: "fr-FR", it: "it-IT", tr: "tr-TR", ar: "ar-SA" };

const L = {
  subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "VOTRE ASSISTANT DE CUISINE INTELLIGENT", "IL TUO ASSISTENTE DI CUCINA INTELLIGENTE", "AKILLI MUTFAK ASİSTANINIZ", "مساعد المطبخ الذكي الخاص بك"],
  heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner aujourd'hui ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تريد أن تطبخ اليوم؟"],
  ingPh: ["Enter ingredients (e.g. pasta, tomatoes)…", "Zutaten eingeben (z. B. Pasta, Tomaten)…", "Saisir des ingrédients (ex. pâtes, tomates)…", "Inserisci ingredienti (es. pasta, pomodori)…", "Malzeme girin (ör. makarna, domates)…", "أدخل المكونات (مثل: معكرونة، طماطم)…"],
  quickSelect: ["QUICK SELECT INGREDIENTS:", "SCHNELLAUSWAHL ZUTATEN:", "SÉLECTION RAPIDE D'INGRÉDIENTS :", "SELEZIONE RAPIDA INGREDIENTI:", "HIZLI MALZEME SEÇİMİ:", "اختيار سريع للمكونات:"],
  suggestBtn: ["Show recipe suggestions", "Rezeptvorschläge anzeigen", "Afficher des suggestions", "Mostra suggerimenti", "Tarif önerilerini göster", "عرض اقتراحات الوصفات"],
  generateMore: ["⚡ Generate More", "⚡ Mehr generieren", "⚡ Générer plus", "⚡ Genera altre", "⚡ Daha fazla üret", "⚡ توليد المزيد"],
  moreGenerated: ["Generated {0} new recipe ideas!", "{0} neue Rezeptideen generiert!", "{0} nouvelles idées générées !", "{0} nuove idee generate!", "{0} yeni tarif fikri üretildi!", "تم توليد {0} أفكار وصفات جديدة!"],
  sugUpdated: ["Suggestions updated", "Vorschläge aktualisiert", "Suggestions mises à jour", "Suggerimenti aggiornati", "Öneriler güncellendi", "تم تحديث الاقتراحات"],
  dietLabel: ["Diet", "Ernährung", "Régime", "Dieta", "Diyet", "النظام الغذائي"],
  timeLabel: ["Max time", "Max. Zeit", "Temps max", "Tempo max", "Maks süre", "الوقت الأقصى"],
  catLabel: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
  optAllDiets: ["All diets", "Alle Ernährungsformen", "Tous les régimes", "Tutte le diete", "Tüm diyetler", "جميع الأنظمة"],
  optAnyTime: ["Any time", "Egal wie lange", "Peu importe", "Qualsiasi", "Farketmez", "أي وقت"],
  optAllCats: ["All categories", "Alle Kategorien", "Toutes les catégories", "Tutte le categorie", "Tüm kategoriler", "جميع الفئات"],
  diet_veg: ["Vegetarian", "Vegetarisch", "Végétarien", "Vegetariano", "Vejetaryen", "نباتي"],
  diet_vegan: ["Vegan", "Vegan", "Végétalien", "Vegano", "Vegan", "نباتي صرف"],
  diet_gf: ["Gluten-free", "Glutenfrei", "Sans gluten", "Senza glutine", "Glutensiz", "خالي من الجلوتين"],
  diet_lowcarb: ["Low-carb", "Low-Carb", "Pauvre en glucides", "Low-carb", "Düşük karbonhidrat", "منخفض الكربوهيدرات"],
  cu_italian: ["Italian", "Italienisch", "Italien", "Italiano", "İtalyan", "إيطالي"],
  cu_med: ["Mediterranean", "Mediterran", "Méditerranéen", "Mediterraneo", "Akdeniz", "متوسطي"],
  cu_asian: ["Asian", "Asiatisch", "Asiatique", "Asiatico", "Asya", "آسيوي"],
  cu_classic: ["Classic", "Klassisch", "Classique", "Classico", "Klasik", "كلاسيكي"],
  cu_dessert: ["🍨 Desserts", "🍨 Desserts", "🍨 Desserts", "🍨 Dessert", "🍨 Tatlılar", "🍨 حلويات"],
  cu_quick: ["Quick & easy", "Schnell & einfach", "Rapide & facile", "Veloce e facile", "Hızlı ve kolay", "سريع وسهل"],
  cu_creative: ["Creative", "Kreativ", "Créatif", "Creativo", "Yaratıcı", "إبداعي"],
  min: ["min", "Min", "min", "min", "dk", "د"],
  recipesTitle: ["Recipes & desserts", "Rezepte & Desserts", "Recettes & desserts", "Ricette e dessert", "Tarifler ve tatlılar", "الوصفات والحلويات"],
  addCustomRecipe: ["＋ Custom recipe", "＋ Eigenes Rezept", "＋ Recette perso", "＋ Ricetta personale", "＋ Özel tarif", "＋ وصفة مخصصة"],
  noRecipes: ["No matching recipes found.", "Keine passenden Rezepte gefunden.", "Aucune recette correspondante.", "Nessuna ricetta trovata.", "Uygun tarif bulunamadı.", "لم يتم العثور على وصفات مطابقة."],
  noIngHint: ["Pick some ingredients above to get suggestions.", "Wähle oben Zutaten aus, um Vorschläge zu erhalten.", "Choisissez des ingrédients ci-dessus pour obtenir des suggestions.", "Scegli degli ingredienti per ottenere suggerimenti.", "Öneri almak için yukarıdan malzeme seçin.", "اختر بعض المكونات أعلاه للحصول على اقتراحات."],
  badgeSug: ["Suggestion", "Vorschlag", "Suggestion", "Suggerimento", "Öneri", "اقتراح"],
  sugNote: ["This is a template-based suggestion built from your ingredients, not a tested recipe. Adjust amounts and seasoning to taste.", "Dies ist ein vorlagenbasierter Vorschlag aus deinen Zutaten, kein geprüftes Rezept. Mengen und Gewürze bitte nach Geschmack anpassen.", "Suggestion basée sur un modèle à partir de vos ingrédients, pas une recette testée. Ajustez quantités et assaisonnement.", "Suggerimento basato su un modello con i tuoi ingredienti, non una ricetta testata. Regola quantità e condimenti.", "Bu, malzemelerinizden oluşturulmuş şablon tabanlı bir öneridir, denenmiş bir tarif değildir. Miktar ve baharatı tadınıza göre ayarlayın.", "هذا اقتراح قائم على قالب من مكوناتك وليس وصفة مجربة. عدّل الكميات والتوابل حسب ذوقك."],
  ingredientsLbl: ["Ingredients:", "Zutaten:", "Ingrédients :", "Ingredienti:", "Malzemeler:", "المكونات:"],
  stepsLbl: ["Preparation:", "Zubereitung:", "Préparation :", "Preparazione:", "Hazırlanış:", "طريقة التحضير:"],
  details: ["Details & cook", "Details & Kochen", "Détails & cuisine", "Dettagli e cucina", "Detaylar ve pişirme", "التفاصيل والطهي"],
  addToShop: ["Add ingredients to shopping list", "Zutaten zur Einkaufsliste hinzufügen", "Ajouter à la liste de courses", "Aggiungi alla lista della spesa", "Malzemeleri alışveriş listesine ekle", "أضف المكونات إلى قائمة التسوق"],
  addedToShop: ["{0} added, {1} skipped (already listed or in pantry)", "{0} hinzugefügt, {1} übersprungen (schon auf der Liste oder im Vorrat)", "{0} ajoutés, {1} ignorés (déjà listés ou en stock)", "{0} aggiunti, {1} saltati (già in lista o in dispensa)", "{0} eklendi, {1} atlandı (zaten listede veya kilerde)", "تمت إضافة {0}، وتخطي {1} (موجود في القائمة أو المخزن)"],
  plannerTitle: ["Weekly meal planner", "Wochenplaner", "Planificateur de repas", "Pianificatore settimanale", "Haftalık yemek planı", "مخطط الوجبات الأسبوعي"],
  plannerDesc: ["Plan your meals for the week.", "Plane deine Mahlzeiten für die Woche.", "Organisez vos repas de la semaine.", "Organizza i tuoi pasti.", "Haftalık öğünlerinizi düzenleyin.", "قم بتنظيم وجباتك الأسبوعية."],
  clear: ["Clear", "Leeren", "Effacer", "Svuota", "Temizle", "مسح"],
  planCleared: ["Plan cleared.", "Plan geleert.", "Plan effacé.", "Piano svuotato.", "Plan temizlendi.", "تم مسح الخطة."],
  toShopping: ["🛒 To shopping list", "🛒 Zur Einkaufsliste", "🛒 Liste de courses", "🛒 Lista della spesa", "🛒 Alışveriş listesi", "🛒 قائمة التسوق"],
  planNoIngs: ["No ingredients to transfer. Pick recipes in the planner first.", "Keine Zutaten zu übertragen. Wähle zuerst Rezepte im Planer.", "Aucun ingrédient à transférer. Choisissez d'abord des recettes.", "Nessun ingrediente da trasferire. Scegli prima delle ricette.", "Aktarılacak malzeme yok. Önce plandan tarif seçin.", "لا توجد مكونات للنقل. اختر وصفات أولاً."],
  m_breakfast: ["Breakfast", "Frühstück", "Petit-déjeuner", "Colazione", "Kahvaltı", "الفطور"],
  m_lunch: ["Lunch", "Mittagessen", "Déjeuner", "Pranzo", "Öğle yemeği", "الغداء"],
  m_dinner: ["Dinner", "Abendessen", "Dîner", "Cena", "Akşam yemeği", "العشاء"],
  mealTitle: ["Meal ({0} – {1})", "Mahlzeit ({0} – {1})", "Repas ({0} – {1})", "Pasto ({0} – {1})", "Öğün ({0} – {1})", "وجبة ({0} – {1})"],
  pickRecipe: ["Choose a recipe", "Rezept auswählen", "Choisir une recette", "Scegli una ricetta", "Tarif seç", "اختر وصفة"],
  orOwn: ["Or enter your own meal", "Oder eigene Mahlzeit eingeben", "Ou saisir votre repas", "Oppure inserisci un tuo pasto", "Veya kendi yemeğinizi girin", "أو أدخل وجبتك الخاصة"],
  none: ["— none —", "— keine —", "— aucune —", "— nessuna —", "— yok —", "— لا شيء —"],
  add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
  addSlot: ["＋ Add", "＋ Hinzufügen", "＋ Ajouter", "＋ Aggiungi", "＋ Ekle", "＋ إضافة"],
  editSlot: ["✏️ Change", "✏️ Ändern", "✏️ Modifier", "✏️ Modifica", "✏️ Değiştir", "✏️ تعديل"],
  save: ["Save", "Speichern", "Enregistrer", "Salva", "Kaydet", "حفظ"],
  remove: ["Remove", "Entfernen", "Retirer", "Rimuovi", "Kaldır", "إزالة"],
  saved: ["Saved!", "Gespeichert!", "Enregistré !", "Salvato!", "Kaydedildi!", "تم الحفظ!"],
  saveFail: ["Could not save data (storage full or blocked).", "Daten konnten nicht gespeichert werden (Speicher voll oder gesperrt).", "Échec de l'enregistrement (stockage plein ou bloqué).", "Impossibile salvare (memoria piena o bloccata).", "Kaydedilemedi (depolama dolu veya engelli).", "تعذر الحفظ (التخزين ممتلئ أو محظور)."],
  shoppingTitle: ["Shopping list", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş listesi", "قائمة التسوق"],
  copy: ["Copy", "Kopieren", "Copier", "Copia", "Kopyala", "نسخ"],
  copied: ["Copied!", "Kopiert!", "Copié !", "Copiato!", "Kopyalandı!", "تم النسخ!"],
  copyFail: ["Copy failed.", "Kopieren fehlgeschlagen.", "Échec de la copie.", "Copia non riuscita.", "Kopyalanamadı.", "فشل النسخ."],
  clearDone: ["Clear done", "Erledigte löschen", "Effacer faits", "Elimina fatti", "Tamamlananları sil", "حذف المكتمل"],
  shopPh: ["Add item…", "Artikel hinzufügen…", "Ajouter un article…", "Aggiungi articolo…", "Ürün ekle…", "أضف عنصراً…"],
  shopEmpty: ["Your shopping list is empty.", "Die Einkaufsliste ist leer.", "Votre liste est vide.", "La lista è vuota.", "Alışveriş listeniz boş.", "قائمة التسوق فارغة."],
  c_produce: ["Produce", "Gemüse & Obst", "Fruits & légumes", "Frutta e verdura", "Sebze & meyve", "خضار وفواكه"],
  c_dairy: ["Dairy & fridge", "Kühlregal", "Produits laitiers", "Latticini", "Süt ürünleri", "ألبان"],
  c_pantry: ["Pantry", "Vorratskammer", "Garde-manger", "Dispensa", "Kiler", "مخزن"],
  c_spices: ["Spices", "Gewürze", "Épices", "Spezie", "Baharatlar", "بهارات"],
  c_dessert: ["Dessert", "Dessert", "Dessert", "Dessert", "Tatlı", "حلويات"],
  c_other: ["Other", "Sonstiges", "Autre", "Altro", "Diğer", "أخرى"],
  pantryTitle: ["Pantry tracker", "Vorratskammer", "Garde-manger", "Dispensa", "Kiler takibi", "متتبع المخزن"],
  addPantry: ["＋ Add item", "＋ Vorrat hinzufügen", "＋ Ajouter", "＋ Aggiungi", "＋ Ürün ekle", "＋ إضافة عنصر"],
  item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
  qty: ["Qty", "Menge", "Qté", "Q.tà", "Miktar", "الكمية"],
  cat: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
  action: ["Action", "Aktion", "Action", "Azione", "İşlem", "إجراء"],
  itemName: ["Item name", "Artikelname", "Nom de l'article", "Nome articolo", "Ürün adı", "اسم العنصر"],
  communityTitle: ["Community & tips", "Community & Tipps", "Communauté & astuces", "Community e consigli", "Topluluk ve ipuçları", "المجتمع والنصائح"],
  communityHint: ["Posts are stored locally on this device only.", "Beiträge werden nur lokal auf diesem Gerät gespeichert.", "Les posts sont enregistrés uniquement sur cet appareil.", "I post sono salvati solo su questo dispositivo.", "Gönderiler yalnızca bu cihazda saklanır.", "تُحفظ المنشورات على هذا الجهاز فقط."],
  addPost: ["＋ Create post", "＋ Beitrag erstellen", "＋ Créer un post", "＋ Crea post", "＋ Gönderi oluştur", "＋ إنشاء منشور"],
  postTitle: ["Title", "Titel", "Titre", "Titolo", "Başlık", "العنوان"],
  postBody: ["Content", "Inhalt", "Contenu", "Contenuto", "İçerik", "المحتوى"],
  publish: ["Publish", "Veröffentlichen", "Publier", "Pubblica", "Yayınla", "نشر"],
  posted: ["Post published!", "Beitrag veröffentlicht!", "Post publié !", "Post pubblicato!", "Gönderi yayınlandı!", "تم النشر!"],
  newRecipe: ["Create custom recipe", "Eigenes Rezept erstellen", "Créer une recette", "Crea ricetta personale", "Özel tarif oluştur", "إنشاء وصفة مخصصة"],
  rTitle: ["Title", "Titel", "Titre", "Titolo", "Başlık", "العنوان"],
  rIngs: ["Ingredients (comma-separated)", "Zutaten (kommagetrennt)", "Ingrédients (séparés par des virgules)", "Ingredienti (separati da virgole)", "Malzemeler (virgülle ayırın)", "المكونات (مفصولة بفواصل)"],
  rTime: ["Time (minutes)", "Zeit (Minuten)", "Temps (minutes)", "Tempo (minuti)", "Süre (dakika)", "الوقت (دقائق)"],
  rSteps: ["Steps (one per line)", "Schritte (eine pro Zeile)", "Étapes (une par ligne)", "Passaggi (uno per riga)", "Adımlar (satır başına bir)", "الخطوات (واحدة في كل سطر)"],
  defaultSteps: ["Prepare and cook the ingredients, season and serve.", "Zutaten vorbereiten und garen, würzen und servieren.", "Préparer et cuire les ingrédients, assaisonner et servir.", "Preparare e cuocere gli ingredienti, condire e servire.", "Malzemeleri hazırlayıp pişirin, baharatlayın ve servis edin.", "حضّر المكونات واطبخها، ثم تبّل وقدّم."],
  timerTitle: ["Timer", "Timer", "Minuteur", "Timer", "Zamanlayıcı", "المؤقت"],
  timerMinutes: ["Minutes", "Minuten", "Minutes", "Minuti", "Dakika", "دقائق"],
  start: ["Start", "Start", "Démarrer", "Avvia", "Başlat", "بدء"],
  pause: ["Pause", "Pause", "Pause", "Pausa", "Duraklat", "إيقاف مؤقت"],
  reset: ["Reset", "Zurücksetzen", "Réinitialiser", "Ripristina", "Sıfırla", "إعادة ضبط"],
  timerDone: ["Timer finished!", "Timer abgelaufen!", "Minuteur terminé !", "Timer scaduto!", "Zamanlayıcı bitti!", "انتهى المؤقت!"],
  scanTitle: ["AI Camera Scan", "KI-Kamera-Scan", "Scan caméra IA", "Scansione fotocamera IA", "Yapay Zeka Kamera Taraması", "مسح الكاميرا الذكي"],
  scanHint: ["Snap a photo or upload an image. Add a Gemini API key for real AI vision, or use quick local detection.", "Lade ein Bild hoch oder mache ein Foto. Mit Gemini API-Key echte Bild-KI nutzen oder lokal schätzen.", "Importez ou prenez une photo. Ajoutez une clé API Gemini pour l'IA vision ou utilisez le mode local.", "Carica o scatta una foto. Aggiungi una chiave API Gemini per la visione IA o usa la stima locale.", "Fotoğraf yükleyin veya çekin. Gerçek yapay zeka için Gemini API anahtarı ekleyin veya yerel tahmini kullanın.", "ارفع صورة أو التقطها. أضف مفتاح Gemini API للرؤية الذكية أو استخدم التقدير المحلي."],
  geminiKeyLbl: ["Gemini API Key (optional, saved locally)", "Gemini API-Key (optional, lokal gespeichert)", "Clé API Gemini (optionnel, locale)", "Chiave API Gemini (opzionale, locale)", "Gemini API Anahtarı (isteğe bağlı, yerel)", "مفتاح Gemini API (اختياري، محلي)"],
  geminiKeyPh: ["AIzaSy… (leave empty for local guess)", "AIzaSy… (leer lassen für lokale Schätzung)", "AIzaSy… (vide pour estimation locale)", "AIzaSy… (vuoto per stima locale)", "AIzaSy… (yerel tahmin için boş bırakın)", "AIzaSy… (اتركه فارغاً للتقدير المحلي)"],
  visionFallback: ["Using local color estimate (add a Gemini API key for real photo recognition).", "Lokale Farbschätzung aktiv (für echte Foto-Erkennung Gemini API-Key eintragen).", "Estimation locale active (ajoutez une clé API Gemini pour la reconnaissance photo).", "Stima locale attiva (aggiungi una chiave API Gemini per il riconoscimento foto).", "Yerel renk tahmini aktif (gerçek fotoğraf tanıma için Gemini API anahtarı ekleyin).", "التقدير المحلي نشط (أضف مفتاح Gemini API للتعرف الحقيقي على الصور)."],
  openCamera: ["📸 Live camera", "📸 Live-Kamera", "📸 Caméra en direct", "📸 Fotocamera", "📸 Canlı kamera", "📸 كاميرا مباشرة"],
  choosePhoto: ["🖼️ Upload photo", "🖼️ Foto hochladen", "🖼️ Importer photo", "🖼️ Carica foto", "🖼️ Fotoğraf yükle", "🖼️ رفع صورة"],
  snapPhoto: ["📸 Capture photo", "📸 Foto aufnehmen", "📸 Capturer", "📸 Scatta", "📸 Fotoğraf çek", "📸 التقاط صورة"],
  detectIngredients: ["✨ Analyze ingredients", "✨ Zutaten analysieren", "✨ Analyser les ingrédients", "✨ Analizza ingredienti", "✨ Malzemeleri analiz et", "✨ تحليل المكونات"],
  analyzing: ["Analyzing image…", "Bild wird analysiert…", "Analyse de l'image…", "Analisi immagine…", "Görsel analiz ediliyor…", "جارٍ تحليل الصورة…"],
  detectedLabel: ["Detected ingredients (tap to toggle):", "Erkannte Zutaten (zum Umschalten tippen):", "Ingrédients détectés :", "Ingredienti rilevati :", "Algılanan malzemeler :", "المكونات المكتشفة:"],
  applyDetected: ["Use selected ingredients & find recipes", "Ausgewählte Zutaten übernehmen & Rezepte finden", "Utiliser et trouver des recettes", "Usa e trova ricette", "Seçilenleri kullan ve tarif bul", "استخدام المكونات والبحث عن وصفات"],
  cameraUnavailable: ["Camera unavailable on this device/browser. Please upload a photo instead.", "Kamera nicht verfügbar. Bitte lade stattdessen ein Foto hoch.", "Caméra indisponible. Importez une photo.", "Fotocamera non disponibile. Carica una foto.", "Kamera kullanılamıyor. Lütfen fotoğraf yükleyin.", "الكاميرا غير متاحة. يرجى رفع صورة."],
  theme: ["Theme", "Design", "Thème", "Tema", "Tema", "المظهر"],
  voice: ["Voice input", "Spracheingabe", "Commande vocale", "Input vocale", "Sesli giriş", "الإدخال الصوتي"],
  voiceUnsupported: ["Voice input is not supported in this browser.", "Spracheingabe wird in diesem Browser nicht unterstützt.", "La saisie vocale n'est pas prise en charge.", "Input vocale non supportato.", "Sesli giriş desteklenmiyor.", "الإدخال الصوتي غير مدعوم."],
  close: ["Close", "Schließen", "Fermer", "Chiudi", "Kapat", "إغلاق"],
  nav_recipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
  nav_weekly: ["Plan", "Plan", "Plan", "Piano", "Plan", "الجدول"],
  nav_shopping: ["Shop", "Einkauf", "Courses", "Spesa", "Liste", "التسوق"],
  nav_pantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزن"],
  nav_community: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
  servingsLbl: ["Servings", "Portionen", "Portions", "Porzioni", "Porsiyon", "الحصص"],
  proteinShort: ["Protein", "Eiweiß", "Protéines", "Proteine", "Protein", "بروتين"],
  carbsShort: ["Carbs", "Kohlenhydrate", "Glucides", "Carboidrati", "Karbonhidrat", "كربوهيدرات"],
  fatShort: ["Fat", "Fett", "Lipides", "Grassi", "Yağ", "دهون"],
  approxMacroNote: ["Approximate values per serving based on standard ingredient portions.", "Ungefähre Nährwerte pro Portion auf Basis üblicher Zutatenmengen.", "Valeurs approximatives par portion selon les quantités habituelles.", "Valori approssimativi per porzione in base alle quantità standard.", "Standart malzeme porsiyonlarına göre yaklaşık porsiyon değerleri.", "قيم تقريبية لكل حصة بناءً على كميات المكونات القياسية."]
};

const NUTRITION_DB = {
  pasta: { kcal: 280, p: 10, c: 56, f: 1.5 },
  tomatoes: { kcal: 30, p: 1.5, c: 6, f: 0.3 },
  garlic: { kcal: 15, p: 0.6, c: 3, f: 0.1 },
  basil: { kcal: 5, p: 0.4, c: 0.6, f: 0.1 },
  cream: { kcal: 145, p: 1.5, c: 2, f: 15 },
  chicken: { kcal: 230, p: 34, c: 0, f: 9 },
  rice: { kcal: 210, p: 4, c: 45, f: 0.5 },
  onion: { kcal: 40, p: 1, c: 9, f: 0.1 },
  eggplant: { kcal: 35, p: 1, c: 8, f: 0.2 },
  carrots: { kcal: 35, p: 0.8, c: 7.5, f: 0.2 },
  "olive oil": { kcal: 120, p: 0, c: 0, f: 13.5 },
  eggs: { kcal: 145, p: 12.5, c: 1, f: 10 },
  spinach: { kcal: 25, p: 2.8, c: 2, f: 0.4 },
  chickpeas: { kcal: 180, p: 9.5, c: 28, f: 3 },
  cucumber: { kcal: 20, p: 0.8, c: 4, f: 0.2 },
  lemon: { kcal: 10, p: 0.3, c: 3, f: 0.1 },
  peas: { kcal: 65, p: 4.5, c: 11, f: 0.3 },
  ginger: { kcal: 10, p: 0.2, c: 2, f: 0.1 },
  "soy sauce": { kcal: 12, p: 1.5, c: 1, f: 0 },
  yogurt: { kcal: 110, p: 7, c: 9, f: 4.5 },
  berries: { kcal: 55, p: 1, c: 12, f: 0.4 },
  honey: { kcal: 65, p: 0.1, c: 17, f: 0 },
  oats: { kcal: 150, p: 5.5, c: 25, f: 3 },
  salt: { kcal: 0, p: 0, c: 0, f: 0 }
};

const INGREDIENT_LABELS = {
  pasta: ["Pasta", "Pasta", "Pâtes", "Pasta", "Makarna", "معكرونة"],
  tomatoes: ["Tomatoes", "Tomaten", "Tomates", "Pomodori", "Domates", "طماطم"],
  garlic: ["Garlic", "Knoblauch", "Ail", "Aglio", "Sarımsak", "ثوم"],
  basil: ["Basil", "Basilikum", "Basilic", "Basilico", "Fesleğen", "ريحان"],
  cream: ["Cream", "Sahne", "Crème", "Panna", "Krema", "كريمة"],
  chicken: ["Chicken", "Hähnchen", "Poulet", "Pollo", "Tavuk", "دجاج"],
  rice: ["Rice", "Reis", "Riz", "Riso", "Pirinç", "أرز"],
  onion: ["Onion", "Zwiebel", "Oignon", "Cipolla", "Soğan", "بصل"],
  eggplant: ["Eggplant", "Aubergine", "Aubergine", "Melanzana", "Patlıcan", "باذنجان"],
  carrots: ["Carrots", "Karotten", "Carottes", "Carote", "Havuç", "جزر"],
  "olive oil": ["Olive oil", "Olivenöl", "Huile d'olive", "Olio d'oliva", "Zeytinyağı", "زيت الزيتون"],
  eggs: ["Eggs", "Eier", "Œufs", "Uova", "Yumurta", "بيض"],
  spinach: ["Spinach", "Spinat", "Épinards", "Spinaci", "Ispanak", "سبانخ"],
  chickpeas: ["Chickpeas", "Kichererbsen", "Pois chiches", "Ceci", "Nohut", "حمص"],
  cucumber: ["Cucumber", "Gurke", "Concombre", "Cetriolo", "Salatalık", "خيار"],
  lemon: ["Lemon", "Zitrone", "Citron", "Limone", "Limon", "ليمون"],
  peas: ["Peas", "Erbsen", "Petits pois", "Piselli", "Bezelye", "بازلاء"],
  ginger: ["Ginger", "Ingwer", "Gingembre", "Zenzero", "Zencefil", "زنجبيل"],
  "soy sauce": ["Soy sauce", "Sojasoße", "Sauce soja", "Salsa di soia", "Soya sosu", "صلصة الصويا"],
  yogurt: ["Yogurt", "Joghurt", "Yaourt", "Yogurt", "Yoğurt", "زبادي"],
  berries: ["Berries", "Beeren", "Baies", "Frutti di bosco", "Meyveler", "توت"],
  honey: ["Honey", "Honig", "Miel", "Miele", "Bal", "عسل"],
  oats: ["Oats", "Haferflocken", "Flocons d'avoine", "Fiocchi d'avena", "Yulaf", "شوفان"],
  salt: ["Salt", "Salz", "Sel", "Sale", "Tuz", "ملح"]
};

const GENERATOR_STYLES = [
  {
    suffix: ["Skillet Bowl", "Pfannen-Bowl", "Bol poêlé", "Bowl in padella", "Tava Kasesi", "وعاء المقلاة"],
    cuisine: "creative",
    time: 20,
    diets: ["veg"],
    emoji: "✨",
    extras: ["olive oil", "garlic", "salt"],
    stepSets: [
      ["Prep and chop {0} and {1} into bite-sized pieces.", "Heat {2} and {3} in a wide skillet over medium-high heat for 2 minutes.", "Sear {0} and {1} for 6–8 minutes, stirring occasionally until tender and lightly browned.", "Season with {4} and pepper, rest 1 minute, and serve warm."],
      ["{0} und {1} waschen und mundgerecht schneiden.", "{2} und {3} in einer großen Pfanne bei mittlerer Hitze kurz erwärmen.", "{0} und {1} ca. 6–8 Minuten unter gelegentlichem Wenden anbraten, bis alles gar ist.", "Mit {4} und Pfeffer abschmecken und heiß servieren."],
      ["Laver et couper {0} et {1} en morceaux réguliers.", "Faire chauffer {2} et {3} dans une poêle à feu moyen.", "Saisir {0} et {1} pendant 6 à 8 minutes en remuant jusqu'à légère coloration.", "Assaisonner de {4} et de poivre avant de servir."],
      ["Lava e taglia {0} e {1} a pezzetti.", "Scalda {2} e {3} in padella a fiamma media.", "Rosola {0} e {1} per 6–8 minuti mescolando fino a cottura uniforme.", "Regola di {4} e pepe e servi caldo."],
      ["{0} ve {1} malzemelerini yıkayıp lokmalık doğrayın.", "Geniş bir tavada {2} ve {3} malzemelerini orta ateşte ısıtın.", "{0} ve {1} malzemelerini ara sıra karıştırarak 6–8 dakika kavurun.", "{4} ve karabiber ile tatlandırıp sıcak servis edin."],
      ["اغسل {0} و{1} وقطّعهما إلى قطع مناسبة.", "سخّن {2} و{3} في مقلاة واسعة على نار متوسطة.", "شوّح {0} و{1} لمدة 6–8 دقائق مع التقليب حتى ينضجا.", "تبّل بـ{4} والفلفل الأسود وقدّمه ساخناً."]
    ]
  },
  {
    suffix: ["Crispy Pan Roast", "Knusprige Pfanne", "Rôti croustillant", "Arrostito in padella", "Çıtır Tava", "مقلاة مقرمشة"],
    cuisine: "quick",
    time: 15,
    diets: ["gf"],
    emoji: "🔥",
    extras: ["olive oil", "onion", "lemon"],
    stepSets: [
      ["Pat {0} dry, dice {1} and {2}, and halve {3}.", "Heat {4} in a skillet until shimmering, then cook {2} for 3 minutes until translucent.", "Add {0} and {1}; cook 7–9 minutes until crisp edges form.", "Squeeze fresh {3} juice over the pan right before serving."],
      ["{0} trocken tupfen, {1} und {2} würfeln, {3} halbieren.", "{4} in der Pfanne erhitzen und {2} ca. 3 Minuten glasig dünsten.", "{0} und {1} zugeben und 7–9 Minuten knusprig anbraten.", "Vor dem Servieren frischen {3}-Saft darüberträufeln."],
      ["Sécher {0}, couper {1} et {2} en dés, presser {3}.", "Chauffer {4} et faire revenir {2} 3 minutes.", "Ajouter {0} et {1}, cuire 7 à 9 minutes jusqu'à ce que ce soit doré.", "Ajouter un filet de jus de {3} juste avant de servir."],
      ["Asciuga {0}, taglia a dadini {1} e {2}, ricava il succo da {3}.", "Scalda {4} in padella e appassisci {2} per 3 minuti.", "Unisci {0} e {1} e rosola per 7–9 minuti fino a doratura.", "Sfuma con succo di {3} a fine cottura."],
      ["{0} malzemesini kurulayın, {1} ve {2} doğrayın, {3} suyunu hazırlayın.", "Tavada {4} ısıtıp {2} malzemesini 3 dakika soteleyin.", "{0} ve {1} ekleyip 7–9 dakika kızarana kadar pişirin.", "Servis öncesi {3} suyu gezdirin."],
      ["جفّف {0}، وقطّع {1} و{2} إلى مكعبات، وجهّز عصير {3}.", "سخّن {4} في المقلاة وذبّل {2} لمدة 3 دقائق.", "أضف {0} و{1} واطههما لمدة 7–9 دقائق حتى تكتسب قشرة مقرمشة.", "أضف عصير {3} الطازج قبل التقديم مباشرة."]
    ]
  },
  {
    suffix: ["Med Herb Toss", "Mediterrane Pfanne", "Poêlée méditerranéenne", "Saltata mediterranea", "Akdeniz Lezzeti", "خلطة متوسطية"],
    cuisine: "med",
    time: 20,
    diets: ["vegan"],
    emoji: "🌿",
    extras: ["olive oil", "tomatoes", "garlic"],
    stepSets: [
      ["Chop {0}, {1}, {2}, and finely mince {3}.", "Warm {4} over medium heat and sauté {3} for 1 minute without browning.", "Add {2} and cook 4 minutes until juices release, then fold in {0} and {1}.", "Simmer gently for 4–5 minutes until flavors blend and serve."],
      ["{0}, {1} und {2} schneiden, {3} fein hacken.", "{4} bei mittlerer Hitze erwärmen und {3} 1 Minute anschwitzen.", "{2} ca. 4 Minuten garen, dann {0} und {1} unterheben.", "Noch 4–5 Minuten ziehen lassen und servieren."],
      ["Couper {0}, {1} et {2}, hacher finement {3}.", "Faire revenir {3} dans {4} 1 minute à feu doux.", "Ajouter {2} pour 4 minutes, puis incorporer {0} et {1}.", "Laisser mijoter 4 à 5 minutes avant de servir."],
      ["Taglia {0}, {1} e {2}, trita finemente {3}.", "Scalda {4} e fai insaporire {3} per 1 minuto.", "Unisci {2} per 4 minuti, poi aggiungi {0} e {1}.", "Lascia insaporire per 4–5 minuti e servi."],
      ["{0}, {1}, {2} doğrayın; {3} malzemesini ince kıyın.", "{4} ile {3} malzemesini 1 dakika kokusu çıkana kadar kavurun.", "{2} ekleyip 4 dakika pişirin, ardından {0} ve {1} ilave edin.", "4–5 dakika daha pişirip servis edin."],
      ["قطّع {0} و{1} و{2}، وافرم {3} فرماً ناعماً.", "شوّح {3} في {4} لمدة دقيقة على نار هادئة.", "أضف {2} لمدة 4 دقائق ثم أضف {0} و{1}.", "اترك المزيج يتجانس لمدة 4–5 دقائق وقدّمه."]
    ]
  },
  {
    suffix: ["Golden Wok Stir", "Goldener Wok", "Wok doré", "Wok dorato", "Altın Wok", "ووك ذهبي"],
    cuisine: "asian",
    time: 18,
    diets: ["vegan"],
    emoji: "🥢",
    extras: ["ginger", "soy sauce", "carrots"],
    stepSets: [
      ["Slice {0} and {1}, grate {2}, and dice {3}.", "Heat oil in a wok or large pan over high heat and stir-fry {2} and {3} for 2 minutes.", "Toss in {0} and {1} for 4–5 minutes until crisp-tender.", "Splash in {4}, toss quickly for 1 minute, and serve immediately."],
      ["{0} und {1} schneiden, {2} reiben und {3} würfeln.", "Wok oder Pfanne stark erhitzen, {2} und {3} 2 Minuten pfannenrühren.", "{0} und {1} 4–5 Minuten bissfest mitbraten.", "Mit {4} ablöschen, 1 Minute schwenken und sofort servieren."],
      ["Émincer {0} et {1}, râper {2} et couper {3}.", "Saisir {2} et {3} à feu vif pendant 2 minutes.", "Ajouter {0} et {1} et faire sauter 4 à 5 minutes.", "Verser {4}, mélanger 1 minute et servir aussitôt."],
      ["Affetta {0} e {1}, grattugia {2} e taglia {3} a cubetti.", "Scalda bene il wok e salta {2} e {3} per 2 minuti.", "Aggiungi {0} e {1} e cuoci per 4–5 minuti.", "Sfuma con {4}, mescola 1 minuto e servi."],
      ["{0} ve {1} dilimleyin, {2} rendeleyin, {3} küp doğrayın.", "Yüksek ateşte {2} ve {3} malzemelerini 2 dakika çevirin.", "{0} ve {1} ekleyip 4–5 dakika soteleyin.", "{4} ekleyip 1 dakika karıştırın ve sıcak servis edin."],
      ["شرّح {0} و{1}، وابشر {2}، وقطّع {3} مكعبات.", "قلّب {2} و{3} على نار عالية لمدة دقيقتين.", "أضف {0} و{1} وقلّبهما لمدة 4–5 دقائق.", "أضف {4} وقلّب دقيقة واحدة وقدّمه فوراً."]
    ]
  },
  {
    suffix: ["Comfort Bake", "Herzhafter Auflauf", "Gratin réconfortant", "Gratin saporito", "Sıcak Fırın", "صينية دافئة"],
    cuisine: "classic",
    time: 30,
    diets: ["veg"],
    emoji: "🥘",
    extras: ["cream", "onion", "garlic"],
    stepSets: [
      ["Preheat oven to 190°C (375°F) and lightly grease an oven dish.", "Chop {0}, {1}, {2}, and {3}, then layer or mix them in the dish.", "Pour {4} evenly over the top so everything stays moist while baking.", "Bake for 20–25 minutes until bubbling and golden on top."],
      ["Backofen auf 190 °C vorheizen und eine Auflaufform leicht einfetten.", "{0}, {1}, {2} und {3} zerkleinern und in die Form geben.", "{4} gleichmäßig darübergeben, damit alles saftig bleibt.", "Ca. 20–25 Minuten backen, bis die Oberfläche goldbraun blubbert."],
      ["Préchauffer le four à 190 °C et huiler un plat à gratin.", "Couper {0}, {1}, {2} et {3} et les disposer dans le plat.", "Napper de {4} de manière homogène.", "Cuire 20 à 25 minutes jusqu'à ce que le dessus soit doré."],
      ["Preriscalda il forno a 190 °C e ungi una pirofila.", "Taglia {0}, {1}, {2} e {3} e sistemali nella pirofila.", "Versa {4} in modo uniforme sopra gli ingredienti.", "Inforna per 20–25 minuti fino a doratura."],
      ["Fırını 190 °C'ye ısıtın ve fırın kabını hafifçe yağlayın.", "{0}, {1}, {2} ve {3} malzemelerini hazırlayıp kaba alın.", "Üzerine {4} gezdirin.", "Üzeri kızarana kadar 20–25 dakika pişirin."],
      ["سخّن الفرن على 190°م وادهن صينية الفرن بقليل من الزيت.", "قطّع {0} و{1} و{2} و{3} وضعها في الصينية.", "اسكب {4} بالتساوي فوق المكونات.", "اخبزها لمدة 20–25 دقيقة حتى تتحمر وتصبح فقاعية."]
    ]
  },
  {
    suffix: ["Sweet Morning Cup", "Süßer Frühstücks-Cup", "Coupe sucrée", "Coppa dolce", "Tatlı Kase", "كوب حلو"],
    cuisine: "dessert",
    time: 10,
    diets: ["veg", "gf"],
    emoji: "🍨",
    extras: ["yogurt", "honey", "berries"],
    stepSets: [
      ["Rinse and prep {0} and {1}, and measure out {2}, {3}, and {4}.", "Spoon half of {2} and {4} into a serving bowl or glass.", "Add {0}, {1}, and the remaining {2} and {4} in layers.", "Finish with a drizzle of {3} and serve chilled or right away."],
      ["{0} und {1} waschen/vorbereiten, {2}, {3} und {4} bereitstellen.", "Die Hälfte von {2} und {4} in ein Glas oder eine Schale füllen.", "{0}, {1} sowie den Rest von {2} und {4} einschichten.", "Mit {3} verfeinern und direkt oder gekühlt genießen."],
      ["Préparer {0} et {1}, puis disposer {2}, {3} et {4}.", "Déposer la moitié de {2} et {4} au fond d'une coupe.", "Alterner avec {0}, {1} et le reste de {2} et {4}.", "Arroser de {3} et déguster frais."],
      ["Prepara {0} e {1} e tieni pronti {2}, {3} e {4}.", "Fai un primo strato con metà di {2} e {4}.", "Aggiungi {0}, {1} e il resto di {2} e {4}.", "Completa con un filo di {3} e servi."],
      ["{0} ve {1} hazırlayın; {2}, {3} ve {4} malzemelerini yanınıza alın.", "Kaseye {2} ve {4} yarısını koyun.", "Üzerine {0}, {1} ve kalan {2} ile {4} ekleyin.", "{3} gezdirip servis edin."],
      ["حضّر {0} و{1} وجهّز {2} و{3} و{4}.", "ضع نصف كمية {2} و{4} في كأس أو وعاء التقديم.", "أضف طبقات من {0} و{1} وبقية {2} و{4}.", "زيّن برشة {3} وقدّمه بارداً أو فوراً."]
    ]
  }
];

const QUICK_TAGS = [
  { id: "pasta", emoji: "🍝", labels: ["Pasta", "Pasta", "Pâtes", "Pasta", "Makarna", "معكرونة"] },
  { id: "tomatoes", emoji: "🍅", labels: ["Tomatoes", "Tomaten", "Tomates", "Pomodori", "Domates", "طماطم"] },
  { id: "chicken", emoji: "🍗", labels: ["Chicken", "Hähnchen", "Poulet", "Pollo", "Tavuk", "دجاج"] },
  { id: "rice", emoji: "🍚", labels: ["Rice", "Reis", "Riz", "Riso", "Pirinç", "أرز"] },
  { id: "eggs", emoji: "🥚", labels: ["Eggs", "Eier", "Œufs", "Uova", "Yumurta", "بيض"] },
  { id: "spinach", emoji: "🥬", labels: ["Spinach", "Spinat", "Épinards", "Spinaci", "Ispanak", "سبانخ"] }
];

const RECIPES = [
  {
    id: "r1",
    title: ["Creamy Tomato Basil Pasta", "Cremige Tomaten-Basilikum-Pasta", "Pâtes crémeuses tomate & basilic", "Pasta cremosa al pomodoro e basilico", "Kremalı Domatesli Fesleğenli Makarna", "معكرونة كريمية بالطماطم والريحان"],
    cuisine: "italian",
    time: 20,
    diets: ["veg"],
    emoji: "🍝",
    ings: ["pasta", "tomatoes", "garlic", "basil", "cream"],
    steps: [
      ["Bring a large pot of salted water to a boil and cook pasta until al dente; reserve a splash of pasta water before draining.", "Meanwhile, warm olive oil over medium heat and sauté minced garlic for 45–60 seconds until fragrant.", "Add chopped tomatoes and simmer for 6–7 minutes until saucy, then stir in cream and torn fresh basil.", "Toss drained pasta into the sauce for 1–2 minutes until glossy and season with salt and black pepper."],
      ["Einen großen Topf mit Salzwasser aufkochen und die Pasta bissfest garen; vor dem Abgießen etwas Kochwasser auffangen.", "Parallel Knoblauch in wenig Öl bei mittlerer Hitze ca. 45–60 Sekunden glasig dünsten, ohne ihn zu bräunen.", "Tomaten zugeben und 6–7 Minuten einkochen lassen, danach Sahne und grob gezupftes Basilikum einrühren.", "Abgetropfte Pasta in der Soße 1–2 Minuten schwenken, bei Bedarf mit Kochwasser binden und abschmecken."],
      ["Porter une grande casserole d'eau salée à ébullition et cuire les pâtes al dente en gardant un peu d'eau de cuisson.", "Faire revenir l'ail à feu moyen pendant 45 à 60 secondes jusqu'à ce qu'il dégage son arôme.", "Ajouter les tomates et laisser mijoter 6 à 7 minutes, puis incorporer la crème et le basilic ciselé.", "Mélanger les pâtes égouttées à la sauce pendant 1 à 2 minutes et assaisonner."],
      ["Porta a bollore abbondante acqua salata e cuoci la pasta al dente, tenendo da parte un po' di acqua di cottura.", "Nel frattempo rosola l'aglio a fuoco dolce per 45–60 secondi senza farlo scurire.", "Unisci i pomodori e cuoci per 6–7 minuti fino a ottenere una salsa, poi aggiungi panna e basilico.", "Salta la pasta scolata nel condimento per 1–2 minuti, regola di sale e pepe e servi."],
      ["Büyük bir tencerede tuzlu suyu kaynatıp makarnayı diri kalacak şekilde haşlayın; süzmeden önce biraz haşlama suyu ayırın.", "Ayrı tavada sarımsağı orta ateşte 45–60 saniye kokusu çıkana kadar kavurun.", "Domatesleri ekleyip 6–7 dakika sos kıvamına getirin, ardından krema ve taze fesleğen ekleyin.", "Süzülen makarnayı sosla 1–2 dakika harmanlayıp tuz ve karabiberle tatlandırın."],
      ["اسلق المعكرونة في ماء مملّح حتى تصبح متماسكة مع الاحتفاظ بقليل من ماء السلق قبل تصفيتها.", "في مقلاة على نار متوسطة، شوّح الثوم لمدة 45–60 ثانية حتى تظهر رائحته دون أن يحترق.", "أضف الطماطم واتركها تتسبك لمدة 6–7 دقائق، ثم أضف الكريمة وأوراق الريحان.", "قلّب المعكرونة المسلوقة مع الصلصة لمدة 1–2 دقيقة وتبّل بالملح والفلفل."]
    ]
  },
  {
    id: "r2",
    title: ["Herb Garlic Chicken & Rice", "Kräuter-Knoblauch-Hähnchen mit Reis", "Poulet à l'ail et aux herbes sur riz", "Pollo alle erbe e aglio con riso", "Sarımsaklı Otlu Tavuk ve Pirinç", "دجاج بالأعشاب والثوم مع الأرز"],
    cuisine: "classic",
    time: 30,
    diets: ["gf"],
    emoji: "🍗",
    ings: ["chicken", "rice", "garlic", "onion", "olive oil"],
    steps: [
      ["Rinse rice under cold water and cook with water and a pinch of salt until tender, then fluff with a fork.", "Season chicken pieces with salt, pepper, and herbs; dice onion and mince garlic.", "Sear chicken in olive oil for 5–6 minutes per side until golden and cooked through, then transfer to a plate.", "Sauté onion for 3 minutes and garlic for 30 seconds in the pan, spoon pan juices over chicken, and serve with rice."],
      ["Reis kalt abspülen, mit Wasser und einer Prise Salz gar kochen und mit einer Gabel auflockern.", "Hähnchen würzen, Zwiebel würfeln und Knoblauch fein hacken.", "Hähnchen in Olivenöl ca. 5–6 Minuten pro Seite goldbraun durchbraten und kurz beiseitestellen.", "Zwiebel 3 Minuten und Knoblauch 30 Sekunden in der Pfanne anbraten, Bratensaft darübergeben und mit Reis servieren."],
      ["Rincer le riz, le cuire à l'eau salée jusqu'à absorption puis l'égrener à la fourchette.", "Assaisonner le poulet, émincer l'oignon et hacher l'ail.", "Faire dorer le poulet dans l'huile d'olive 5 à 6 minutes par face jusqu'à cuisson complète.", "Faire revenir l'oignon 3 minutes puis l'ail 30 secondes, napper le poulet et servir avec le riz."],
      ["Sciacqua il riso e cuocilo in acqua salata fino a completo assorbimento, poi sgranalo.", "Condisci il pollo, trita l'aglio e affetta la cipolla.", "Rosola il pollo con olio d'oliva per 5–6 minuti per lato fino a doratura e cottura interna.", "Stufa la cipolla per 3 minuti e l'aglio per 30 secondi nella padella e servi con il riso."],
      ["Pirinci yıkayıp tuzlu suyla yumuşayana kadar pişirin ve çatalla kabartın.", "Tavuğu baharatlayın; soğan ve sarımsağı doğrayın.", "Zeytinyağında tavuğun her iki yüzünü 5–6 dakika pişirip tabağa alın.", "Aynı tavada soğanı 3 dakika, sarımsağı 30 saniye soteleyip tavukla ve pilavla servis edin."],
      ["اغسل الأرز واطهه في ماء مملّح حتى ينضج ثم فككه بالشوكة.", "تبّل الدجاج وقطّع البصل وافرم الثوم.", "حمّر الدجاج في زيت الزيتون لمدة 5–6 دقائق لكل جانب حتى ينضج تماماً.", "شوّح البصل 3 دقائق والثوم 30 ثانية في المقلاة وقدّمه مع الأرز."]
    ]
  },
  {
    id: "r3",
    title: ["Spinach & Egg Skillet", "Spinat-Ei-Pfanne", "Poêlée d'épinards et œufs", "Padellata di spinaci e uova", "Ispanaklı ve Yumurtalı Tava", "مقلاة السبانخ والبيض"],
    cuisine: "quick",
    time: 15,
    diets: ["veg", "gf", "lowcarb"],
    emoji: "🍳",
    ings: ["eggs", "spinach", "onion", "olive oil"],
    steps: [
      ["Finely chop onion and wash spinach leaves thoroughly.", "Warm olive oil in a skillet over medium heat and cook onion for 3–4 minutes until softened.", "Add spinach in handfuls and stir for 2 minutes until wilted and excess moisture cooks off.", "Make small wells in the spinach, crack in the eggs, cover for 3–4 minutes until whites set, and season."],
      ["Zwiebel fein würfeln und Spinat gründlich waschen.", "Olivenöl in einer Pfanne bei mittlerer Hitze erwärmen und die Zwiebel 3–4 Minuten weich dünsten.", "Spinat portionsweise zugeben und ca. 2 Minuten zusammenfallen lassen, bis überschüssige Flüssigkeit verdampft ist.", "Mulden formen, Eier hineinschlagen, zugedeckt 3–4 Minuten stocken lassen und würzen."],
      ["Émincer l'oignon et laver les épinards.", "Faire revenir l'oignon dans l'huile d'olive 3 à 4 minutes à feu moyen.", "Ajouter les épinards et remuer 2 minutes jusqu'à ce qu'ils tombent.", "Casser les œufs dans des puits, couvrir 3 à 4 minutes jusqu'à ce que le blanc soit pris et assaisonner."],
      ["Trita la cipolla e lava gli spinaci.", "Scalda l'olio in padella a fuoco medio e cuoci la cipolla per 3–4 minuti.", "Unisci gli spinaci e lasciali appassire per 2 minuti.", "Crea degli incavi, rompi le uova, copri per 3–4 minuti finché l'albume è rappreso e condisci."],
      ["Soğanı doğrayıp ıspanağı yıkayın.", "Zeytinyağında soğanı orta ateşte 3–4 dakika yumuşayana kadar kavurun.", "Ispanağı ekleyip 2 dakika suyunu çekene kadar çevirin.", "Açtığınız boşluklara yumurtaları kırıp kapağı kapalı 3–4 dakika pişirin."],
      ["افرم البصل واغسل السبانخ جيداً.", "شوّح البصل في زيت الزيتون على نار متوسطة لمدة 3–4 دقائق.", "أضف السبانخ وقلّبها لمدة دقيقتين حتى تذبل.", "اصنع فجوات واكسر البيض بداخلها، ثم غطّ المقلاة 3–4 دقائق حتى يتماسك البياض."]
    ]
  },
  {
    id: "r4",
    title: ["Mediterranean Chickpea Bowl", "Mediterrane Kichererbsen-Bowl", "Bol méditerranéen aux pois chiches", "Bowl mediterranea ai ceci", "Akdeniz Nohut Kasesi", "وعاء الحمص المتوسطي"],
    cuisine: "med",
    time: 15,
    diets: ["vegan", "gf"],
    emoji: "🥗",
    ings: ["chickpeas", "tomatoes", "cucumber", "olive oil", "lemon"],
    steps: [
      ["Drain and rinse chickpeas well; dice tomatoes and cucumber into even cubes.", "Whisk olive oil, fresh lemon juice, salt, and black pepper in a small bowl until emulsified.", "Spoon chickpeas into bowls and arrange diced tomatoes and cucumber on top.", "Drizzle the lemon dressing over everything and toss gently before eating."],
      ["Kichererbsen abgießen und abspülen; Tomaten und Gurke in gleichmäßige Würfel schneiden.", "Olivenöl, frischen Zitronensaft, Salz und Pfeffer in einer kleinen Schale verrühren.", "Kichererbsen in Schalen füllen und Tomaten sowie Gurke darauf anrichten.", "Mit dem Zitronen-Dressing beträufeln, kurz durchschwenken und servieren."],
      ["Égoutter et rincer les pois chiches ; couper tomates et concombres en dés.", "Fouetter l'huile d'olive, le jus de citron, le sel et le poivre.", "Répartir les pois chiches dans des bols avec les tomates et le concombre.", "Arroser de vinaigrette au citron, mélanger délicatement et servir."],
      ["Scola e sciacqua i ceci; riduci pomodori e cetrioli a cubetti.", "Emulsiona olio extravergine, succo di limone, sale e pepe.", "Componi le ciotole con ceci, pomodori e cetrioli.", "Condisci con l'emulsione al limone e mescola prima di servire."],
      ["Nohutları süzüp yıkayın; domates ve salatalığı küp doğrayın.", "Zeytinyağı, limon suyu, tuz ve karabiberi çırpın.", "Nohutları kaselere alıp üzerine domates ve salatalık ekleyin.", "Limonlu sosu gezdirip karıştırarak servis edin."],
      ["صفّ الحمص واشطفه جيداً، وقطّع الطماطم والخيار مكعبات.", "اخلط زيت الزيتون وعصير الليمون والملح والفلفل في وعاء صغير.", "ضع الحمص في الأطباق وأضف الطماطم والخيار فوقه.", "اسكب تتبيلة الليمون وقلّب برفق قبل التقديم."]
    ]
  },
  {
    id: "r5",
    title: ["Ginger Soy Veggie Fried Rice", "Ingwer-Soja-Gemüse-Bratreis", "Riz sauté aux légumes, gingembre et soja", "Riso saltato alle verdure, zenzero e soia", "Zencefilli Soya Soslu Sebzeli Pilav", "أرز مقلي بالخضار والزنجبيل والصويا"],
    cuisine: "asian",
    time: 20,
    diets: ["vegan"],
    emoji: "🍚",
    ings: ["rice", "carrots", "peas", "ginger", "soy sauce"],
    steps: [
      ["Dice carrots finely and grate fresh ginger; have cooked rice and peas ready.", "Heat a little oil in a wok or large skillet over high heat and stir-fry carrots and ginger for 3 minutes.", "Add peas and cold or room-temperature rice, breaking up clumps as you toss for 4–5 minutes.", "Pour soy sauce around the edge of the pan and stir-fry 1–2 minutes until hot and evenly coated."],
      ["Karotten fein würfeln und frischen Ingwer reiben; gegarten Reis und Erbsen bereitlegen.", "Wok oder große Pfanne stark erhitzen und Karotten mit Ingwer 3 Minuten anbraten.", "Erbsen und Reis zugeben, Klümpchen auflockern und 4–5 Minuten krümelig braten.", "Sojasoße an den Pfannenrand geben, 1–2 Minuten durchschwenken und heiß servieren."],
      ["Couper les carottes en petits dés et râper le gingembre ; préparer le riz cuit et les petits pois.", "Faire sauter carottes et gingembre à feu vif pendant 3 minutes.", "Ajouter les petits pois et le riz en détachant les grains pendant 4 à 5 minutes.", "Verser la sauce soja, mélanger 1 à 2 minutes et servir chaud."],
      ["Taglia le carote a dadini e grattugia lo zenzero; tieni pronti riso cotto e piselli.", "Salta carote e zenzero a fiamma viva per 3 minuti.", "Aggiungi piselli e riso sgranato e cuoci per 4–5 minuti.", "Sfuma con salsa di soia, mescola per 1–2 minuti e servi."],
      ["Havuçları küçük küp doğrayın ve taze zencefil rendeleyin; pişmiş pirinç ve bezelyeyi hazırlayın.", "Yüksek ateşte havuç ve zencefili 3 dakika soteleyin.", "Bezelye ve pirinci ekleyip topakları açarak 4–5 dakika kavurun.", "Soya sosunu ekleyip 1–2 dakika karıştırın ve sıcak servis edin."],
      ["قطّع الجزر مكعبات صغيرة وابشر الزنجبيل الطازج، وجهّز الأرز المطبوخ والبازلاء.", "قلّب الجزر والزنجبيل على نار عالية لمدة 3 دقائق.", "أضف البازلاء والأرز وقلّبهما لمدة 4–5 دقائق مع تفكيك التكتلات.", "أضف صلصة الصويا وقلّب لمدة 1–2 دقيقة وقدّمه ساخناً."]
    ]
  },
  {
    id: "r6",
    title: ["Berry Yogurt Parfait", "Beeren-Joghurt-Parfait", "Parfait yaourt et baies", "Parfait allo yogurt e frutti di bosco", "Çilekli Yoğurtlu Parfe", "بارفيه الزبادي والتوت"],
    cuisine: "dessert",
    time: 10,
    diets: ["veg", "gf"],
    emoji: "🍨",
    ings: ["yogurt", "berries", "honey", "oats"],
    steps: [
      ["Rinse berries gently and pat dry; stir yogurt until smooth.", "Spoon a base layer of yogurt into two glasses or bowls.", "Add a layer of oats and berries, then repeat with remaining yogurt, oats, and berries.", "Drizzle honey over the top and serve immediately for crunchy oats, or chill 15 minutes."],
      ["Beeren vorsichtig waschen und trocken tupfen; Joghurt glatt rühren.", "Eine erste Schicht Joghurt in Gläser oder Schalen füllen.", "Haferflocken und Beeren einschichten und den Vorgang mit dem Rest wiederholen.", "Mit Honig beträufeln und direkt knusprig oder nach 15 Minuten gekühlt servieren."],
      ["Rincer délicatement les baies et lisser le yaourt.", "Déposer une couche de yaourt au fond des verres.", "Ajouter des flocons d'avoine et des baies, puis répéter les couches.", "Napper de miel et déguster aussitôt ou après 15 minutes au frais."],
      ["Sciacqua delicatamente i frutti di bosco e mescola lo yogurt fino a renderlo cremoso.", "Fai uno strato di yogurt sul fondo di bicchieri o coppette.", "Aggiungi fiocchi d'avena e frutti di bosco e ripeti gli strati.", "Completa con miele e servi subito o dopo 15 minuti in frigorifero."],
      ["Çilek/meyveleri nazikçe yıkayıp kurulayın; yoğurdu pürüzsüz hale getirin.", "Bardak veya kaselerin tabanına yoğurt koyun.", "Yulaf ve meyveleri ekleyip katmanları tekrarlayın.", "Üzerine bal gezdirip hemen veya 15 dakika soğutup servis edin."],
      ["اشطف التوت برفق وجفّفه، وحرّك الزبادي حتى يصبح ناعماً.", "ضع طبقة من الزبادي في قاعدة أكواب أو أطباق التقديم.", "أضف طبقة من الشوفان والتوت ثم كرر الطبقات المتبقية.", "أضف رشة عسل وقدّمه فوراً أو بعد تبريده 15 دقيقة."]
    ]
  },
  {
    id: "r7",
    title: ["Garlic Lemon Chicken Skillet", "Knoblauch-Zitronen-Hähnchenpfanne", "Poêlée poulet citron & ail", "Padellata di pollo al limone e aglio", "Limonlu Sarımsaklı Tavuk Tava", "مقلاة الدجاج بالليمون والثوم"],
    cuisine: "med",
    time: 25,
    diets: ["gf", "lowcarb"],
    emoji: "🍋",
    ings: ["chicken", "lemon", "garlic", "spinach", "olive oil"],
    steps: [
      ["Cut chicken into bite-sized pieces, mince garlic, rinse spinach, and squeeze fresh lemon juice.", "Heat olive oil in a wide skillet over medium-high heat and sear chicken for 6–7 minutes until golden and cooked through.", "Add minced garlic and stir for 45 seconds until aromatic, then add spinach in batches until wilted.", "Pour in fresh lemon juice, season with salt and pepper, toss for 1 minute, and serve warm."],
      ["Hähnchen in mundgerechte Stücke schneiden, Knoblauch fein hacken, Spinat waschen und Zitrone auspressen.", "Olivenöl in einer großen Pfanne bei mittlerer bis hoher Hitze erhitzen und das Hähnchen 6–7 Minuten goldbraun durchbraten.", "Gehackten Knoblauch ca. 45 Sekunden mitbraten, danach den Spinat portionsweise unterheben, bis er zusammenfällt.", "Frischen Zitronensaft angießen, mit Salz und Pfeffer abschmecken, 1 Minute schwenken und heiß servieren."],
      ["Couper le poulet en morceaux, hacher l'ail, laver les épinards et presser le citron.", "Saisir le poulet dans l'huile d'olive à feu moyen-vif pendant 6 à 7 minutes jusqu'à ce qu'il soit cuit.", "Ajouter l'ail pendant 45 secondes, puis incorporer les épinards jusqu'à ce qu'ils tombent.", "Ajouter le jus de citron, assaisonner de sel et de poivre, mélanger 1 minute et servir chaud."],
      ["Taglia il pollo a bocconcini, trita l'aglio, lava gli spinaci e spremi il limone.", "Rosola il pollo con olio d'oliva a fiamma medio-alta per 6–7 minuti fino a cottura completa.", "Unisci l'aglio per 45 secondi, poi aggiungi gli spinaci finché appassiscono.", "Sfuma con succo di limone, regola di sale e pepe, mescola 1 minuto e servi caldo."],
      ["Tavuğu lokmalık doğrayın, sarımsağı kıyın, ıspanağı yıkayın ve limonun suyunu sıkın.", "Orta-yüksek ateşte zeytinyağında tavuğu 6–7 dakika kızarana kadar pişirin.", "Sarımsağı ekleyip 45 saniye kavurun, ardından ıspanağı ekleyip soldurun.", "Limon suyunu ekleyin, tuz ve karabiberle tatlandırıp 1 dakika çevirin ve sıcak servis edin."],
      ["قطّع الدجاج إلى مكعبات مناسبة، وافرم الثوم، واغسل السبانخ، واعصر الليمون.", "شوّح الدجاج في زيت الزيتون على نار متوسطة إلى عالية لمدة 6–7 دقائق حتى ينضج تماماً.", "أضف الثوم وقلّبه 45 ثانية، ثم أضف السبانخ وقلّبها حتى تذبل.", "أضف عصير الليمون وتبّل بالملح والفلفل، ثم قلّب لمدة دقيقة وقدّمه ساخناً."]
    ]
  },
  {
    id: "r8",
    title: ["Honey Oat Berry Bowl", "Honig-Hafer-Beeren-Bowl", "Bol avoine, miel et baies", "Bowl avena, miele e frutti di bosco", "Ballı Yulaflı Meyve Kasesi", "وعاء الشوفان والعسل والتوت"],
    cuisine: "dessert",
    time: 10,
    diets: ["veg"],
    emoji: "🍯",
    ings: ["oats", "yogurt", "berries", "honey"],
    steps: [
      ["Stir oats and yogurt together in a bowl until evenly combined.", "Let the mixture sit for 3–5 minutes if you prefer softer oats, or keep it creamy right away.", "Top with fresh berries and drizzle honey over the bowl.", "Serve immediately with a spoon."],
      ["Haferflocken und Joghurt in einer Schale verrühren, bis alles gleichmäßig vermengt ist.", "Für weichere Flocken 3–5 Minuten ruhen lassen oder direkt cremig genießen.", "Mit frischen Beeren belegen und Honig darüberträufeln.", "Sofort servieren."],
      ["Mélanger les flocons d'avoine et le yaourt dans un bol.", "Laisser reposer 3 à 5 minutes si souhaité pour une texture plus tendre.", "Ajouter les baies et verser un filet de miel.", "Servir immédiatement."],
      ["Mescola fiocchi d'avena e yogurt in una ciotola fino ad amalgamarli.", "Lascia riposare 3–5 minuti se preferisci i fiocchi più morbidi.", "Completa con frutti di bosco e miele.", "Servi subito."],
      ["Yulaf ve yoğurdu bir kasede karıştırın.", "Daha yumuşak doku isterseniz 3–5 dakika bekletin.", "Üzerine meyveleri ekleyin ve bal gezdirin.", "Hemen servis edin."],
      ["اخلط الشوفان والزبادي في وعاء حتى يتجانسا.", "اترك الخليط 3–5 دقائق إذا رغبت في قوام أطرى للشوفان.", "أضف التوت فوقه واسكب العسل.", "قدّمه فوراً."]
    ]
  }
];

const KNOWN_SCAN_ITEMS = [
  { key: "tomatoes", color: "red", labels: ["Tomatoes", "Tomaten", "Tomates", "Pomodori", "Domates", "طماطم"] },
  { key: "carrots", color: "orange", labels: ["Carrots", "Karotten", "Carottes", "Carote", "Havuç", "جزر"] },
  { key: "onion", color: "yellow", labels: ["Onion", "Zwiebel", "Oignon", "Cipolla", "Soğan", "بصل"] },
  { key: "garlic", color: "light", labels: ["Garlic", "Knoblauch", "Ail", "Aglio", "Sarımsak", "ثوم"] },
  { key: "eggplant", color: "dark", labels: ["Eggplant", "Aubergine", "Aubergine", "Melanzana", "Patlıcan", "باذنجان"] },
  { key: "spinach", color: "green", labels: ["Spinach", "Spinat", "Épinards", "Spinaci", "Ispanak", "سبانخ"] },
  { key: "eggs", color: "yellow", labels: ["Eggs", "Eier", "Œufs", "Uova", "Yumurta", "بيض"] },
  { key: "lemon", color: "yellow", labels: ["Lemon", "Zitrone", "Citron", "Limone", "Limon", "ليمون"] },
  { key: "rice", color: "light", labels: ["Rice", "Reis", "Riz", "Riso", "Pirinç", "أرز"] },
  { key: "pasta", color: "yellow", labels: ["Pasta", "Pasta", "Pâtes", "Pasta", "Makarna", "معكرونة"] },
  { key: "chicken", color: "light", labels: ["Chicken", "Hähnchen", "Poulet", "Pollo", "Tavuk", "دجاج"] }
];

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const MEALS = ["breakfast", "lunch", "dinner"];
const CATS = ["produce", "dairy", "pantry", "spices", "dessert", "other"];
