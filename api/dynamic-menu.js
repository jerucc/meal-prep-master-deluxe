(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  function getLang() {
    const sel = $("langSelect") || document.querySelector("select[id*='lang' i]");
    const val = (sel?.value || localStorage.getItem("mpd_lang") || "de").toLowerCase();
    return val.startsWith("en") ? "en" : "de";
  }

  function generateDynamicMeals(rawIngredients = "", seed = Date.now(), count = 6) {
    const lang = getLang();
    const ingredients = String(rawIngredients)
      .split(/[,;\n]+/)
      .map(s => s.trim())
      .filter(Boolean);

    const pool = ingredients.length
      ? ingredients
      : (lang === "de" ? ["Kürbis", "Kartoffeln", "Brokkoli", "Zucchini"] : ["pumpkin", "potatoes", "broccoli", "zucchini"]);

    const wateryOrDelicate = /(zucchini|aubergine|eggplant|brokkoli|broccoli|blumenkohl|cauliflower|pilz|champignon|tomate|tomato|spinat|gurke|cucumber|salat|lettuce)/i;

    const bases = lang === "de"
      ? [
          { label: "Pasta", method: "al dente gekocht", isCrispy: false },
          { label: "Schupfnudeln", method: "goldbraun angebraten", isCrispy: true },
          { label: "Risotto", method: "cremig gerührt", isCrispy: false },
          { label: "Bulgur", method: "locker gedämpft", isCrispy: false },
          { label: "Kartoffelecken", method: "im heißen Ofen geröstet", isCrispy: true },
          { label: "Salzkartoffeln", method: "sanft gar gekocht", isCrispy: false },
          { label: "Ebly-Weizen", method: "bissfest gegart", isCrispy: false },
          { label: "Gemüse-Quiche", method: "im Ofen gebacken", isCrispy: false }
        ]
      : [
          { label: "Pasta", method: "cooked al dente", isCrispy: false },
          { label: "Potato wedges", method: "high-heat roasted", isCrispy: true },
          { label: "Creamy risotto", method: "slow-stirred", isCrispy: false },
          { label: "Bulgur", method: "fluffy steamed", isCrispy: false },
          { label: "Boiled potatoes", method: "gently simmered", isCrispy: false },
          { label: "Wheat berries", method: "tender-chewy cooked", isCrispy: false },
          { label: "Savory quiche", method: "oven-baked", isCrispy: false }
        ];

    const sauces = lang === "de"
      ? [
          "in cremiger Rahmsauce",
          "in Tomaten-Rahmsauce",
          "im roten Thai-Curry",
          "in würziger Erdnussbutter-Sauce",
          "mit pikanter Sauce überbacken",
          "in aromatischem Kürbis-Sugo",
          "in Kräuter-Butter geschwenkt",
          "mit Käse goldbraun überbacken"
        ]
      : [
          "in a creamy herb sauce",
          "in tomato cream sauce",
          "in a red Thai curry",
          "in a savory peanut sauce",
          "baked with a spicy sauce",
          "tossed in roasted vegetable sugo",
          "finished in garlic herb butter",
          "gratinated with melted cheese"
        ];

    const toppings = lang === "de"
      ? [
          "dazu Rucola und geröstete Mandeln",
          "dazu Knoblauch-Joghurt und frische Kräuter",
          "dazu Röstzwiebeln und Petersilie",
          "dazu frischer Salat und Schmand",
          "dazu Parmesan und Zitronenöl",
          "dazu Eisbergstreifen und Kräuter-Dip",
          "dazu Spiegelei und Gewürzgurke",
          "dazu Feldsalat und geröstete Kerne"
        ]
      : [
          "with wild arugula and toasted almonds",
          "with garlic yogurt and fresh herbs",
          "with crispy fried onions and parsley",
          "with crisp greens and sour cream",
          "with grated parmesan and lemon oil",
          "with shredded lettuce and herb dip",
          "with a fried egg and tangy pickles",
          "with lamb's lettuce and toasted seeds"
        ];

    const pick = (arr, idx) => arr[Math.abs(idx) % arr.length];
    const meals = [];

    for (let i = 0; i < count; i++) {
      const n = seed + i * 7;
      const ingA = pick(pool, n);
      const ingB = pick(pool, n + 1);
      const ingC = pick(pool, n + 2);
      const base = pick(bases, n + 3);
      const sauce = pick(sauces, n + 4);
      const topping = pick(toppings, n + 5);

      const vegPair = [ingA, ingB].filter(Boolean).join(" & ");
      const safeSauce =
        !base.isCrispy && wateryOrDelicate.test(vegPair) && /knusprig|crispy/i.test(sauce)
          ? (lang === "de" ? "in aromatischer Kräuter-Sauce" : "in an aromatic herb sauce")
          : sauce;

      const title = lang === "de"
        ? `${vegPair} auf ${base.label} ${safeSauce} ${topping}`
        : `${vegPair} with ${base.label} ${safeSauce} ${topping}`;

      meals.push({
        title,
        ingredients: [...new Set([ingA, ingB, ingC].filter(Boolean))],
        time: 25 + ((n % 4) * 5),
        kcal: 540 + ((n % 5) * 35),
        steps: lang === "de"
          ? [
              `${base.label} nach Packungsanleitung (${base.method}) zubereiten.`,
              `${vegPair} bei passender Hitze garen, damit Geschmack und Biss erhalten bleiben.`,
              `Alles ${safeSauce} verbinden und ${topping} anrichten.`
            ]
          : [
              `Prepare the ${base.label} (${base.method}).`,
              `Cook ${vegPair} over controlled heat to preserve texture and flavor.`,
              `Bring everything together ${safeSauce} and serve ${topping}.`
            ]
      });
    }
    return meals;
  }

  function renderMeals(meals, append = false) {
    const grid = $("recipes") || document.querySelector(".recipes-grid");
    if (!grid) return;
    if (!append) grid.innerHTML = "";

    const lang = getLang();
    meals.forEach(meal => {
      const card = document.createElement("div");
      card.className = "recipe-card";
      card.innerHTML = `
        <h3 style="margin:0 0 6px 0;font-size:16px;line-height:1.35;">${meal.title}</h3>
        <div style="font-size:12.5px;opacity:0.85;">⏱ ${meal.time} min · 🔥 ${meal.kcal} kcal</div>
        <div style="font-size:13px;"><strong>${lang === "de" ? "Zutaten" : "Ingredients"}:</strong> ${meal.ingredients.join(", ")}</div>
        <ol style="margin:6px 0 0 18px;padding:0;font-size:12.5px;opacity:0.9;">
          ${meal.steps.map(s => `<li style="margin-bottom:4px;">${s}</li>`).join("")}
        </ol>
      `;
      grid.appendChild(card);
    });
  }

  function getIngredientInput() {
    return (
      $("ingredientsInput") ||
      $("ingInput") ||
      document.querySelector(".hero input[type='text'], .search-hero input[type='text'], input[placeholder*='Zutaten' i], input[placeholder*='ingredients' i]")
    );
  }

  let currentSeed = Date.now();

  function triggerGenerate(append = false) {
    const input = getIngredientInput();
    const raw = input?.value || "";
    currentSeed += 13;
    const meals = generateDynamicMeals(raw, currentSeed, 6);
    renderMeals(meals, append);
  }

  // Override Generate & Generate More buttons cleanly
  ["btnGenerate", "btnGenerateMore"].forEach(id => {
    const btn = $(id);
    if (!btn) return;
    const clone = btn.cloneNode(true);
    btn.parentNode.replaceChild(clone, btn);
    clone.addEventListener("click", e => {
      e.preventDefault();
      e.stopImmediatePropagation();
      triggerGenerate(id === "btnGenerateMore");
    });
  });

  // Expose helper globally so AI Scan can feed scanned ingredients right into it
  window.mpdRenderDynamicFromIngredients = rawText => {
    const input = getIngredientInput();
    if (input) input.value = rawText;
    triggerGenerate(false);
  };
})();
