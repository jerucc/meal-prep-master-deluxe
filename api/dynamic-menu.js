(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const BANNED_STARTERS = /\b(knusprig\w*|bunt\w*|würzig\w*|frisch\w*|crispy|colorful|spicy|fresh)\b/gi;

  function cleanMenuText(str) {
    return String(str || "")
      .replace(BANNED_STARTERS, "")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([,.;:])/g, "$1")
      .trim();
  }

  function getLang() {
    const sel = $("langSelect") || document.querySelector("select[id*='lang' i]");
    const val = (sel?.value || localStorage.getItem("mpd_lang") || "de").toLowerCase();
    return val.startsWith("en") ? "en" : "de";
  }

  function generateDynamicMeals(rawIngredients = "", seed = Date.now(), count = 6) {
    const lang = getLang();
    const ingredients = String(rawIngredients)
      .split(/[,;\n]+/)
      .map(s => cleanMenuText(s))
      .filter(Boolean);

    const pool = ingredients.length
      ? ingredients
      : (lang === "de" ? ["Kürbis", "Kartoffeln", "Brokkoli", "Zucchini"] : ["pumpkin", "potatoes", "broccoli", "zucchini"]);

    const bases = lang === "de"
      ? [
          { label: "Pasta", method: "al dente gekocht" },
          { label: "Schupfnudeln", method: "goldbraun in der Pfanne gebraten" },
          { label: "Risotto", method: "cremig gerührt" },
          { label: "Bulgur", method: "locker gedämpft" },
          { label: "Kartoffelecken", method: "im heißen Ofen geröstet" },
          { label: "Salzkartoffeln", method: "sanft gar gekocht" },
          { label: "Ebly-Weizen", method: "bissfest gegart" },
          { label: "Gemüse-Quiche", method: "im Ofen gebacken" },
          { label: "Kartoffel-Puffer", method: "in der Pfanne ausgebacken" }
        ]
      : [
          { label: "Pasta", method: "cooked al dente" },
          { label: "Potato wedges", method: "high-heat roasted" },
          { label: "Creamy risotto", method: "slow-stirred" },
          { label: "Bulgur", method: "fluffy steamed" },
          { label: "Boiled potatoes", method: "gently simmered" },
          { label: "Wheat berries", method: "tender-chewy cooked" },
          { label: "Savory quiche", method: "oven-baked" },
          { label: "Potato patties", method: "pan-seared" }
        ];

    const sauces = lang === "de"
      ? [
          "in Rahmsauce",
          "in Tomaten-Rahmsauce",
          "im roten Thai-Curry",
          "in Erdnussbutter-Sauce",
          "mit pikanter Sauce überbacken",
          "in Kürbis-Sugo",
          "in Kräuter-Butter geschwenkt",
          "mit Käse überbacken"
        ]
      : [
          "in cream sauce",
          "in tomato cream sauce",
          "in red Thai curry",
          "in peanut sauce",
          "baked with spicy sauce",
          "in roasted vegetable sugo",
          "tossed in herb butter",
          "baked with cheese"
        ];

    const toppings = lang === "de"
      ? [
          "dazu Rucola und Mandel",
          "dazu Knoblauch-Joghurt und Kräuter",
          "dazu Röstzwiebeln und Petersilie",
          "dazu Salat und Schmand",
          "dazu Parmesan und Zitronenöl",
          "dazu Eisbergstreifen und Dip",
          "dazu Spiegelei und Gewürzgurke",
          "dazu Feldsalat und Kerne"
        ]
      : [
          "with arugula and almonds",
          "with garlic yogurt and herbs",
          "with fried onions and parsley",
          "with salad and sour cream",
          "with parmesan and lemon oil",
          "with shredded lettuce and dip",
          "with fried egg and pickles",
          "with lamb's lettuce and seeds"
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

      const mainCombo = [ingA, ingB].filter((v, idx, arr) => v && arr.indexOf(v) === idx).join(" & ");

      // Lead directly with the main ingredient + dish base (no starter adjectives like "Knusprig" or "Bunte")
      const rawTitle = lang === "de"
        ? `${mainCombo} auf ${base.label} ${sauce} ${topping}`
        : `${mainCombo} with ${base.label} ${sauce} ${topping}`;

      const title = cleanMenuText(rawTitle);

      meals.push({
        title,
        ingredients: [...new Set([ingA, ingB, ingC].filter(Boolean))],
        time: 25 + ((n % 4) * 5),
        kcal: 540 + ((n % 5) * 35),
        steps: lang === "de"
          ? [
              `${base.label} (${base.method}) vorbereiten.`,
              `${mainCombo} mit passender Hitze und Garzeit zubereiten.`,
              `Mit ${sauce.replace(/^in |^im |^mit /, "")} verbinden und ${topping} servieren.`
            ]
          : [
              `Prepare the ${base.label} (${base.method}).`,
              `Cook ${mainCombo} using a suitable cooking method and timing.`,
              `Combine ${sauce} and serve ${topping}.`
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

  // Also run once on load if #recipes already has cards so old template cards are replaced right away
  window.addEventListener("DOMContentLoaded", () => {
    const grid = $("recipes") || document.querySelector(".recipes-grid");
    if (grid && grid.children.length > 0) {
      triggerGenerate(false);
    }
  });

  window.mpdRenderDynamicFromIngredients = rawText => {
    const input = getIngredientInput();
    if (input) input.value = rawText;
    triggerGenerate(false);
  };
})();
