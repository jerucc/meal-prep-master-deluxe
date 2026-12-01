const SAUCE_MATCH = /\b(sauce|sauces|soße|soßen|sos|soslar|dip|dips|dressing|dressings|gravy|bratensoße|salsa|pesto|marinade|aioli|vinaigrette|bechamel|béchamel)\b/i;

  const isSauceRequest = text => SAUCE_MATCH.test(String(text || ""));

  const SAUCE_PACK = {
    en: {
      mains: ["Roasted Garlic & Herb Sauce", "Creamy Lemon Tahini Sauce", "Smoky Tomato & Pepper Sauce", "Ginger Soy Glaze Sauce", "Herb Yogurt & Dill Sauce", "Charred Onion Pan Sauce"],
      sides: ["Extra Virgin Olive Oil Base", "Savory Vegetable Broth Base", "Crème Fraîche / Yogurt Base", "Roasted Tomato & Garlic Base", "Citrus & Herb Base", "Warm Spice & Broth Base"],
      finishes: ["Fresh Herbs & Lemon Zest", "Cracked Black Pepper & Garlic", "Smoked Paprika & Cumin", "Fresh Ginger & Sesame", "Roasted Garlic & Thyme", "Fresh Parsley & Chives"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Simmer ${a} and ${b} gently over low-medium heat for 6–8 minutes, stirring until smooth and emulsified, then stir in ${f}.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Velvety ${a} & ${b} (${f})`, cook: (a, b, f) => `Warm ${a} with ${b} for 5 minutes until glossy, adjust thickness with a splash of warm water or broth, and finish with ${f}.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Zesty ${a} Sauce with ${f}`, cook: (a, b, f) => `Whisk or blend ${a} and ${b} briefly over gentle heat for 4–6 minutes until cohesive, then fold in ${f}.` }
      ]
    },
    de: {
      mains: ["Knoblauch-Kräuter-Soße", "Cremige Zitronen-Tahini-Soße", "Rauchige Tomaten-Paprika-Soße", "Ingwer-Soja-Soße", "Kräuter-Joghurt-Dip", "Geschmorte Zwiebel-Bratensoße"],
      sides: ["Kräuterbrühe-Basis", "Olivenöl-Basis", "Joghurt- oder Schmand-Basis", "Tomaten-Knoblauch-Basis", "Zitrus-Kräuter-Basis", "Würzige Brühe-Basis"],
      finishes: ["Frischen Kräutern & Zitronenschale", "Schwarzem Pfeffer & Knoblauch", "Geräuchertem Paprika & Kreuzkümmel", "Frischem Ingwer & Sesam", "Geröstetem Knoblauch & Thymian", "Frischer Petersilie & Schnittlauch"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} bei niedriger bis mittlerer Hitze 6–8 Minuten sanft einkochen lassen, bis eine sämige Soße entsteht, und ${f} unterrühren.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, title: (a, b, f) => `Sämige ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} mit ${b} 5 Minuten sanft erwärmen, bei Bedarf mit etwas Brühe oder Wasser verdünnen und mit ${f} abschmecken.` },
        { emoji: "🍋", cat: "Quick & easy", time: 12, kcal: 155, title: (a, b, f) => `Frische ${a}-Soße mit ${f}`, cook: (a, b, f) => `${a} und ${b} 4–6 Minuten behutsam verrühren und erwärmen, bis alles gut verbunden ist, und mit ${f} verfeinern.` }
      ]
    }
  };
