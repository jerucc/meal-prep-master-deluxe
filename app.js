const getStyleDefinitions = outLang => outLang === "de"
    ? [
        { emoji: "🍳", cat: "Quick & easy", time: 20, kcal: 410, title: (a, b, f, c) => `Pfannengericht mit ${a}, ${b}${c ? ` & ${c}` : ""} (${f})`, cook: (a, b, f) => `Öl in einer weiten Pfanne erhitzen, ${a} und ${b} anbraten und alle übrigen Zutaten nacheinander zugeben, damit alles gleichmäßig gart.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 460, title: (a, b, f, c) => `Ofen-Blech mit ${a}, ${b}${c ? ` & ${c}` : ""} – ${f}`, cook: (a, b, f) => `Backofen auf 200 °C vorheizen, ${a}, ${b} und die restlichen Zutaten auf einem Blech verteilen und 20–25 Minuten rösten.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 485, title: (a, b, f, c) => `Gemüsetopf aus ${a}, ${b}${c ? ` & ${c}` : ""} verfeinert mit ${f}`, cook: (a, b, f) => `${a} und ${b} anrösten, alle weiteren Zutaten zugeben, mit Brühe bedecken und 15 Minuten sanft köcheln lassen.` },
        { emoji: "🥗", cat: "Quick & easy", time: 18, kcal: 365, title: (a, b, f, c) => `Knackige Bowl mit ${a}, ${b}${c ? ` & ${c}` : ""} (${f})`, cook: (a, b, f) => `${a}, ${b} und alle anderen Zutaten knackig garen, in Schüsseln anrichten und mit ${f} verfeinern.` }
      ]
    : [
        { emoji: "🍳", cat: "Quick & easy", time: 20, kcal: 410, title: (a, b, f, c) => `Skillet ${a} & ${b}${c ? ` with ${c}` : ""} (${f})`, cook: (a, b, f) => `Heat oil in a wide skillet, sear ${a} and ${b} first, then fold in the rest of your ingredients so every piece cooks evenly.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 460, title: (a, b, f, c) => `Sheet-Pan ${a} & ${b}${c ? ` + ${c}` : ""} – ${f}`, cook: (a, b, f) => `Preheat oven to 200 °C (400 °F), spread ${a}, ${b}, and all remaining ingredients on a baking sheet, and roast 20–25 minutes.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 485, title: (a, b, f, c) => `Simmered ${a}, ${b}${c ? ` & ${c}` : ""} Pot with ${f}`, cook: (a, b, f) => `Sauté ${a} and ${b}, add all remaining ingredients with broth, and simmer 15 minutes until tender.` },
        { emoji: "🥗", cat: "Quick & easy", time: 18, kcal: 365, title: (a, b, f, c) => `Crisp ${a} & ${b} Bowl${c ? ` with ${c}` : ""} (${f})`, cook: (a, b, f) => `Cook ${a}, ${b}, and all remaining ingredients until tender-crisp, bowl them up, and toss with ${f}.` }
      ];

  const buildAllInRecipe = (style, allIngredients, fin, outLang, cursor, forcedCat = null) => {
    const cleanAll = [...new Set(allIngredients.filter(Boolean))];
    const primary = cleanAll[0] || (outLang === "de" ? "Gemüse" : "Vegetables");
    const secondary = cleanAll[1] || primary;
    const third = cleanAll.length >= 3 ? cleanAll[2] : "";

    const title = style.title(primary, secondary, fin, third);
    const allListText = cleanAll.join(", ");
    const steps = outLang === "de"
      ? [
          `1. Vorbereitung: Alle ${cleanAll.length} Zutaten (${allListText}) sowie ${fin} bereitstellen, damit nichts verdirbt.`,
          `2. Zuschnitt: Alle ${cleanAll.length} Zutaten (${allListText}) in gleichmäßige Stücke schneiden.`,
          `3. Zubereitung: ${style.cook(primary, secondary, fin)}`,
          `4. Verfeinern: Mit ${fin} abschmecken, kurz durchziehen lassen und prüfen.`,
          `5. Servieren & Aufbewahren: Heiß servieren; Reste luftdicht gekühlt innerhalb von 2 Tagen verbrauchen.`
        ]
      : [
          `1. Prep: Gather all ${cleanAll.length} ingredients (${allListText}) plus ${fin} so nothing goes to waste.`,
          `2. Cut evenly: Chop all ${cleanAll.length} ingredients (${allListText}) into even-sized pieces.`,
          `3. Cook: ${style.cook(primary, secondary, fin)}`,
          `4. Finish: Toss with ${fin}, let flavors meld for 1–2 minutes, and season to taste.`,
          `5. Serve & store: Serve hot and store leftovers in an airtight container for up to 2 days.`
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
      ingredients: cleanAll,
      steps
    };
  };
