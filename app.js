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
