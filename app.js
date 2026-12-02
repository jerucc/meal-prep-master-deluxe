const buildAllInRecipe = (style, allIngredients, fin, outLang, cursor, forcedCat = null) => {
    const cleanAll = [...new Set(allIngredients.filter(Boolean))];
    const primary = cleanAll[0] || (outLang === "de" ? "Gemüse" : "Vegetables");
    const secondary = cleanAll[1] || primary;
    const third = cleanAll[2] || "";

    const title = third
      ? (outLang === "de"
          ? `${style.title(primary, secondary, fin)} & ${third}`
          : `${style.title(primary, secondary, fin)} with ${third}`)
      : style.title(primary, secondary, fin);

    const allListText = cleanAll.join(", ");
    const steps = outLang === "de"
      ? [
          `1. Vorbereitung: Alle ${cleanAll.length} Zutaten (${allListText}) sowie ${fin} bereitstellen, damit nichts verdirbt.`,
          `2. Zuschnitt: Alle Zutaten (${allListText}) in passende, gleichmäßige Stücke schneiden, damit alles gleichzeitig gar wird.`,
          `3. Zubereitung: ${style.cook(primary, secondary, fin)} und die übrigen Zutaten (${allListText}) gemeinsam einarbeiten.`,
          `4. Verfeinern: Mit ${fin} abschmecken, 1–2 Minuten ziehen lassen und die Würze prüfen.`,
          `5. Servieren & Aufbewahren: Heiß servieren; Reste luftdicht im Kühlschrank aufbewahren und innerhalb von 2 Tagen verbrauchen.`
        ]
      : [
          `1. Prep: Gather all ${cleanAll.length} ingredients (${allListText}) plus ${fin} so everything gets used before spoiling.`,
          `2. Cut evenly: Prep all ingredients (${allListText}) into even-sized pieces so they cook together uniformly.`,
          `3. Cook: ${style.cook(primary, secondary, fin)} while incorporating the full set (${allListText}).`,
          `4. Finish: Stir in ${fin}, let flavors meld for 1–2 minutes, and season to taste.`,
          `5. Serve & store: Serve hot and store leftovers in an airtight container in the fridge for up to 2 days.`
        ];

    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      title,
      emoji: style.emoji,
      time: style.time + ((cursor * 3) % 14),
      kcal: style.kcal + ((cursor * 19) % 110),
      cat: forcedCat || style.cat,
      ingredients: cleanAll,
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

      const rotated = pool.map((_, i) => pool[(i + cursor + safety) % pool.length]);
      const st = styles[(cursor * 5 + safety) % styles.length];
      const fin = finishes[(cursor * 7 + safety * 3) % finishes.length];
      const forcedCat = wantDessert ? "Dessert" : null;
      const recipe = buildAllInRecipe(st, rotated, fin, outLang, cursor, forcedCat);

      const sig = `${outLang}||${recipe.title.toLowerCase()}||${fin.toLowerCase()}`;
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
