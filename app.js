const GENERATED_POOL_KEY = "mpd_generated_recipes";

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

  const generateRecipeBatch = (count = 6) => {
    const existingIds = new Set([
      ...DEFAULT_RECIPES.map(r => r.id),
      ...state.extraRecipes.map(r => r.id),
      ...state.customRecipes.map(r => r.id),
      ...state.generatedRecipes.map(r => r.id)
    ]);

    const created = [];
    let attempt = 0;

    while (created.length < count && attempt < 200) {
      attempt += 1;
      const tpl = RECIPE_TEMPLATES[Math.floor(Math.random() * RECIPE_TEMPLATES.length)];
      const style = STYLES[Math.floor(Math.random() * STYLES.length)];
      const suffix = Math.floor(100 + Math.random() * 900);
      const id = `gen_${tpl.main.key}_${attempt}_${suffix}`;
      if (existingIds.has(id)) continue;
      existingIds.add(id);

      const titleObj = {};
      LANGS.forEach(lang => {
        const m = tpl.main.label[lang] || tpl.main.label.en;
        const s = tpl.side.label[lang] || tpl.side.label.en;
        const st = style[lang] || style.en;
        titleObj[lang] = `${m} & ${s} — ${st} #${created.length + state.generatedRecipes.length + 1}`;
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
          ],
          fr: [
            `Préparez ${tpl.main.label.fr}, ${tpl.side.label.fr} et ${tpl.accent.label.fr}.`,
            "Faites chauffer l'huile d'olive dans une poêle et cuisez jusqu'à tendreté.",
            "Assaisonnez de sel, poivre et herbes puis servez."
          ],
          it: [
            `Prepara ${tpl.main.label.it}, ${tpl.side.label.it} e ${tpl.accent.label.it}.`,
            "Scalda l'olio d'oliva in padella e cuoci gli ingredienti fino a cottura.",
            "Regola di sale, pepe ed erbe e servi."
          ],
          tr: [
            `${tpl.main.label.tr}, ${tpl.side.label.tr} ve ${tpl.accent.label.tr} malzemelerini hazırlayın.`,
            "Tavada zeytinyağını ısıtıp malzemeleri pişirin.",
            "Tuz, karabiber ve baharatlarla tatlandırıp servis edin."
          ],
          ar: [
            `جهّز ${tpl.main.label.ar} و${tpl.side.label.ar} و${tpl.accent.label.ar}.`,
            "سخّن زيت الزيتون في المقلاة واطهِ المكونات حتى تنضج.",
            "تبّل بالملح والفلفل والأعشاب ثم قدّمها."
          ]
        }
      });
    }

    return created;
  };
