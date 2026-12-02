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
