document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };
  const read = (k, fallback) => { try { return JSON.parse(store.get(k)) ?? fallback; } catch { return fallback; } };

  let langIndex = 0;
  const t = (key, ...args) => {
    const arr = typeof L !== "undefined" ? L[key] : null;
    let s = arr ? (arr[langIndex] ?? arr[0]) : key;
    args.forEach((v, i) => { s = s.replace(`{${i}}`, v); });
    return s;
  };
  const currentLang = () => (typeof LANGS !== "undefined" && LANGS[langIndex]) || "en";

  let customRecipes = read("mpd_custom_recipes", []);
  let generatedSuggestions = [];
  let genBatchCounter = 0;
  let selectedIngs = new Set(read("mpd_selected_ings", []));
  let plan = read("mpd_plan", {});
  let shopping = read("mpd_shopping", []);
  let pantry = read("mpd_pantry", [
    { id: "p1", name: "Olive oil", qty: "1 bottle", cat: "pantry" },
    { id: "p2", name: "Salt & pepper", qty: "1 set", cat: "spices" }
  ]);
  let posts = read("mpd_posts", [
    { id: "post1", title: "Batch-cook grains on Sunday", body: "Cooking a pot of rice or grains ahead saves 15–20 minutes on busy weeknights.", date: new Date().toISOString().slice(0, 10) }
  ]);

  let activeTab = store.get("mpd_tab") || "recipes";
  let showSuggestions = false;

  const toast = msg => {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.style.display = "none"; }, 2600);
  };

  const persist = (key, val) => {
    if (!store.set(key, JSON.stringify(val))) toast(t("saveFail"));
  };

  const allRecipes = () => [...customRecipes, ...(typeof RECIPES !== "undefined" ? RECIPES : [])];
  const recipeTitle = r => Array.isArray(r.title) ? (r.title[langIndex] ?? r.title[0]) : r.title;
  const recipeSteps = r => {
    if (Array.isArray(r.steps)) {
      const candidate = r.steps[langIndex] ?? r.steps[0];
      return Array.isArray(candidate) ? candidate : [candidate];
    }
    return [r.steps || t("defaultSteps")];
  };

  const formatIngredient = raw => {
    const clean = String(raw || "").trim();
    if (!clean) return "";
    const low = clean.toLowerCase();
    const entry = typeof INGREDIENT_LABELS !== "undefined" ? INGREDIENT_LABELS[low] : null;
    if (Array.isArray(entry)) return entry[langIndex] ?? entry[0];
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  };

  const calcRecipeNutrition = (ings = [], servings = 1) => {
    const mult = Math.max(1, Number(servings) || 1);
    const db = typeof NUTRITION_DB !== "undefined" ? NUTRITION_DB : {};
    let kcal = 0, p = 0, c = 0, f = 0;

    ings.forEach(raw => {
      const low = String(raw || "").trim().toLowerCase();
      if (!low) return;
      let match = db[low];
      if (!match) {
        const foundKey = Object.keys(db).find(k => low.includes(k) || k.includes(low));
        match = foundKey ? db[foundKey] : { kcal: 85, p: 3, c: 12, f: 2.5 };
      }
      kcal += match.kcal * mult;
      p += match.p * mult;
      c += match.c * mult;
      f += match.f * mult;
    });

    return {
      kcal: Math.round(kcal),
      p: Math.round(p * 10) / 10,
      c: Math.round(c * 10) / 10,
      f: Math.round(f * 10) / 10
    };
  };

  const applyTheme = dark => {
    document.documentElement.classList.toggle("dark", dark);
    if ($("btnTheme")) $("btnTheme").textContent = dark ? "☀️" : "🌙";
    store.set("mpd_dark", dark ? "1" : "0");
  };
  const savedDark = store.get("mpd_dark");
  applyTheme(savedDark === null ? true : savedDark === "1");
  $("btnTheme")?.addEventListener("click", () => applyTheme(!document.documentElement.classList.contains("dark")));

  const NAV_ITEMS = [
    { id: "recipes", icon: "🍽️", key: "nav_recipes" },
    { id: "weekly", icon: "📅", key: "nav_weekly" },
    { id: "shopping", icon: "🛒", key: "nav_shopping" },
    { id: "pantry", icon: "🗄️", key: "nav_pantry" },
    { id: "community", icon: "💡", key: "nav_community" }
  ];

  const switchTab = id => {
    activeTab = id;
    document.body.dataset.tab = id;
    store.set("mpd_tab", id);
    document.querySelectorAll(".tab").forEach(sec => sec.classList.toggle("active", sec.id === "tab-" + id));
    document.querySelectorAll(".bottom-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === id));
    if (id === "weekly") renderWeek();
    if (id === "shopping") renderShopping();
    if (id === "pantry") renderPantry();
    if (id === "community") renderPosts();
  };

  if ($("bottomNav")) {
    $("bottomNav").innerHTML = NAV_ITEMS.map(item =>
      `<button class="bottom-btn" data-tab="${item.id}" type="button"><span class="icon" aria-hidden="true">${item.icon}</span><span data-t="${item.key}"></span></button>`
    ).join("");
    $("bottomNav").addEventListener("click", e => {
      const btn = e.target.closest(".bottom-btn");
      if (btn) switchTab(btn.dataset.tab);
    });
  }

  let onModalClose = null;
  const openModal = (title, html, onClose = null) => {
    onModalClose = onClose;
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = html;
    $("modal").classList.add("open");
  };
  const closeModal = () => {
    if (typeof onModalClose === "function") {
      try { onModalClose(); } catch {}
      onModalClose = null;
    }
    $("modal").classList.remove("open");
  };
  $("btnCloseModal")?.addEventListener("click", closeModal);
  $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("modal")?.classList.contains("open")) closeModal(); });

  const populateSelects = () => {
    const prevDiet = $("diet")?.value || "";
    const prevTime = $("time")?.value || "";
    const prevCuisine = $("cuisine")?.value || "";
    const prevShopCat = $("shopCat")?.value || "";
    const langs = typeof LANGS !== "undefined" ? LANGS : ["en"];

    if ($("diet")) {
      $("diet").innerHTML = [
        ["", t("optAllDiets")],
        ["veg", t("diet_veg")],
        ["vegan", t("diet_vegan")],
        ["gf", t("diet_gf")],
        ["lowcarb", t("diet_lowcarb")]
      ].map(([v, lbl]) => `<option value="${v}">${lbl}</option>`).join("");
    }

    if ($("time")) {
      $("time").innerHTML = [
        ["", t("optAnyTime")],
        ["15", `≤ 15 ${t("min")}`],
        ["20", `≤ 20 ${t("min")}`],
        ["30", `≤ 30 ${t("min")}`]
      ].map(([v, lbl]) => `<option value="${v}">${lbl}</option>`).join("");
    }

    if ($("cuisine")) {
      $("cuisine").innerHTML = [
        ["", t("optAllCats")],
        ["italian", t("cu_italian")],
        ["med", t("cu_med")],
        ["asian", t("cu_asian")],
        ["classic", t("cu_classic")],
        ["dessert", t("cu_dessert")],
        ["quick", t("cu_quick")],
        ["creative", t("cu_creative")]
      ].map(([v, lbl]) => `<option value="${v}">${lbl}</option>`).join("");
    }

    if ($("shopCat") && typeof CATS !== "undefined") {
      $("shopCat").innerHTML = CATS.map(c => `<option value="${c}">${t("c_" + c)}</option>`).join("");
    }

    if ($("diet") && prevDiet) $("diet").value = prevDiet;
    if ($("time") && prevTime) $("time").value = prevTime;
    if ($("cuisine") && prevCuisine) $("cuisine").value = prevCuisine;
    if ($("shopCat") && prevShopCat) $("shopCat").value = prevShopCat;
    if ($("langSelect")) $("langSelect").value = langs[langIndex] || "en";
  };

  const applyLanguage = idx => {
    const langs = typeof LANGS !== "undefined" ? LANGS : ["en"];
    langIndex = (idx >= 0 && idx < langs.length) ? idx : 0;
    const code = langs[langIndex];
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
    if ($("langSelect")) $("langSelect").value = code;
    store.set("mpd_lang", code);

    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-t-ph]").forEach(el => { el.placeholder = t(el.dataset.tPh); });
    document.querySelectorAll("[data-t-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.tLabel)); });

    populateSelects();
    renderQuickTags();
    renderRecipes();
    if (activeTab === "weekly") renderWeek();
    if (activeTab === "shopping") renderShopping();
    if (activeTab === "pantry") renderPantry();
    if (activeTab === "community") renderPosts();
  };

  $("langSelect")?.addEventListener("change", e => {
    const langs = typeof LANGS !== "undefined" ? LANGS : ["en"];
    const idx = langs.indexOf(e.target.value);
    applyLanguage(idx >= 0 ? idx : 0);
  });

  const parseTypedIngredients = () =>
    ($("ingredientInput")?.value || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);

  const activeIngredients = () => {
    const set = new Set(selectedIngs);
    parseTypedIngredients().forEach(x => set.add(x));
    return [...set];
  };

  const updateSelectedCount = () => {
    if ($("selectedCount")) $("selectedCount").textContent = activeIngredients().length;
  };

  const renderQuickTags = () => {
    if (!$("quickTags")) return;
    const tags = typeof QUICK_TAGS !== "undefined" ? QUICK_TAGS : [];
    $("quickTags").innerHTML = tags.map(q => {
      const sel = selectedIngs.has(q.id);
      const lbl = q.labels[langIndex] ?? q.labels[0];
      return `<button type="button" class="chip ${sel ? "selected" : ""}" data-ing="${q.id}">${q.emoji} ${lbl}</button>`;
    }).join("");
    updateSelectedCount();
  };

  $("quickTags")?.addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const id = chip.dataset.ing;
    if (selectedIngs.has(id)) selectedIngs.delete(id);
    else selectedIngs.add(id);
    persist("mpd_selected_ings", [...selectedIngs]);
    renderQuickTags();
  });

  $("ingredientInput")?.addEventListener("input", updateSelectedCount);

  $("btnVoice")?.addEventListener("click", () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t("voiceUnsupported")); return; }
    try {
      const rec = new SR();
      const locs = typeof LOCALES !== "undefined" ? LOCALES : {};
      rec.lang = locs[currentLang()] || "en-US";
      rec.interimResults = false;
      rec.onresult = ev => {
        const spoken = Array.from(ev.results).map(r => r[0].transcript).join(", ");
        $("ingredientInput").value = $("ingredientInput").value ? `${$("ingredientInput").value}, ${spoken}` : spoken;
        updateSelectedCount();
      };
      rec.start();
    } catch {
      toast(t("voiceUnsupported"));
    }
  });

  const analyzeImageColors = imgEl => {
    try {
      const c = document.createElement("canvas");
      c.width = 56; c.height = 56;
      const ctx = c.getContext("2d");
      ctx.drawImage(imgEl, 0, 0, 56, 56);
      const data = ctx.getImageData(0, 0, 56, 56).data;
      let red = 0, green = 0, yellow = 0, orange = 0, light = 0, dark = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 150 && g < 95 && b < 95) red++;
        else if (r > 175 && g > 95 && g < 160 && b < 80) orange++;
        else if (g > r + 18 && g > b + 18) green++;
        else if (r > 165 && g > 135 && b < 110) yellow++;
        else if (r > 190 && g > 190 && b > 180) light++;
        else if (r < 75 && g < 75 && b < 85) dark++;
      }
      return [
        { color: "red", v: red },
        { color: "orange", v: orange },
        { color: "yellow", v: yellow },
        { color: "light", v: light },
        { color: "dark", v: dark },
        { color: "green", v: green }
      ].sort((a, b) => b.v - a.v).slice(0, 3).map(s => s.color);
    } catch {
      return ["red", "orange", "light"];
    }
  };

  const detectWithGeminiVision = async (apiKey, dataUrl) => {
    const scanItems = typeof KNOWN_SCAN_ITEMS !== "undefined" ? KNOWN_SCAN_ITEMS : [];
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl || "");
    if (!match || !apiKey) return null;
    const [, mimeType, base64Data] = match;
    const allowedKeys = scanItems.map(x => x.key);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                text: `Look at this image and identify which ingredients from this list are visibly present: ${allowedKeys.join(", ")}. Return ONLY a JSON array of matching keys from that list, e.g. ["carrots","garlic","onion"].`
              },
              {
                inlineData: { mimeType, data: base64Data }
              }
            ]
          }]
        })
      }
    );

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const jsonMatch = /\[[\s\S]*?\]/.exec(text);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    const valid = parsed.map(k => String(k || "").trim().toLowerCase()).filter(k => allowedKeys.includes(k));
    return [...new Set(valid)];
  };

  const openScanModal = () => {
    const scanItems = typeof KNOWN_SCAN_ITEMS !== "undefined" ? KNOWN_SCAN_ITEMS : [];
    let stream = null;
    const stopStream = () => {
      if (stream) {
        stream.getTracks().forEach(tr => tr.stop());
        stream = null;
      }
    };
    const savedKey = store.get("mpd_gemini_key") || "";

    openModal(
      t("scanTitle"),
      `
      <div class="field">
        <div class="hint">${t("scanHint")}</div>
        <label>${t("geminiKeyLbl")}
          <input id="scanGeminiKey" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}" autocomplete="off">
        </label>
        <div class="row">
          <button type="button" class="iconbtn" id="scanStartCam">${t("openCamera")}</button>
          <label class="iconbtn" style="cursor:pointer;">
            ${t("choosePhoto")}
            <input type="file" id="scanFile" accept="image/*" style="display:none;">
          </label>
        </div>
        <video id="scanVideo" playsinline autoplay style="display:none; width:100%; max-height:240px; border-radius:14px; background:#000;"></video>
        <button type="button" class="primary-btn inline" id="scanSnap" style="display:none;">${t("snapPhoto")}</button>
        <img id="scanPreview" alt="Preview" style="display:none; width:100%; max-height:240px; object-fit:cover; border-radius:14px; border:1px solid var(--line);">
        <canvas id="scanCanvas" style="display:none;"></canvas>
        <button type="button" class="primary-btn" id="scanDetect" disabled>${t("detectIngredients")}</button>
        <div id="scanResults" style="display:none;">
          <div class="hint" id="scanModeNote" style="margin-bottom:6px;"></div>
          <div class="hint" style="margin-bottom:8px;">${t("detectedLabel")}</div>
          <div class="chips" id="scanChips"></div>
          <button type="button" class="primary-btn" id="scanApply" style="margin-top:10px;">${t("applyDetected")}</button>
        </div>
      </div>
      `,
      stopStream
    );

    const video = $("scanVideo");
    const preview = $("scanPreview");
    const canvas = $("scanCanvas");
    const snapBtn = $("scanSnap");
    const detectBtn = $("scanDetect");
    const resultsBox = $("scanResults");
    const modeNote = $("scanModeNote");
    const chipsBox = $("scanChips");
    let pickedScan = new Set();

    const showImage = src => {
      stopStream();
      video.style.display = "none";
      snapBtn.style.display = "none";
      preview.src = src;
      preview.style.display = "block";
      detectBtn.disabled = false;
      resultsBox.style.display = "none";
    };

    $("scanStartCam")?.addEventListener("click", async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast(t("cameraUnavailable"));
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        preview.style.display = "none";
        resultsBox.style.display = "none";
        video.srcObject = stream;
        video.style.display = "block";
        snapBtn.style.display = "inline-flex";
        detectBtn.disabled = true;
      } catch {
        toast(t("cameraUnavailable"));
      }
    });

    snapBtn?.addEventListener("click", () => {
      if (!video.videoWidth) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
      showImage(canvas.toDataURL("image/jpeg", 0.85));
    });

    $("scanFile")?.addEventListener("change", e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => showImage(ev.target.result);
      reader.readAsDataURL(file);
    });

    const renderCandidates = (candidates, usedAi) => {
      pickedScan = new Set(candidates.map(c => c.key));
      detectBtn.textContent = t("detectIngredients");
      detectBtn.disabled = false;
      modeNote.textContent = usedAi ? "✨ Gemini Vision" : t("visionFallback");

      const renderScanChips = () => {
        chipsBox.innerHTML = candidates.map(c => {
          const active = pickedScan.has(c.key);
          const lbl = c.labels[langIndex] ?? c.labels[0];
          return `<button type="button" class="chip ${active ? "selected" : ""}" data-sk="${c.key}">${lbl}</button>`;
        }).join("");
      };
      renderScanChips();
      resultsBox.style.display = "block";

      chipsBox.onclick = ev => {
        const chip = ev.target.closest(".chip");
        if (!chip) return;
        const sk = chip.dataset.sk;
        if (pickedScan.has(sk)) pickedScan.delete(sk);
        else pickedScan.add(sk);
        renderScanChips();
      };
    };

    detectBtn?.addEventListener("click", async () => {
      const apiKey = String($("scanGeminiKey")?.value || "").trim();
      if (apiKey) store.set("mpd_gemini_key", apiKey);
      else store.del("mpd_gemini_key");

      detectBtn.disabled = true;
      detectBtn.textContent = t("analyzing");

      if (apiKey && preview.src.startsWith("data:image/")) {
        try {
          const keys = await detectWithGeminiVision(apiKey, preview.src);
          if (keys && keys.length) {
            const aiCandidates = keys.map(k => scanItems.find(x => x.key === k)).filter(Boolean);
            renderCandidates(aiCandidates, true);
            return;
          }
        } catch {}
      }

      setTimeout(() => {
        const nameSeed = ($("scanFile")?.files?.[0]?.name || "").toLowerCase();
        const byName = scanItems.filter(it => nameSeed.includes(it.key));
        const dominantColors = analyzeImageColors(preview);
        const byColor = scanItems.filter(it => dominantColors.includes(it.color));
        const merged = [...new Map([...byName, ...byColor].map(x => [x.key, x])).values()].slice(0, 5);
        const candidates = merged.length ? merged : scanItems.slice(0, 5);
        renderCandidates(candidates, false);
      }, 280);
    });

    $("scanApply")?.addEventListener("click", () => {
      pickedScan.forEach(sk => selectedIngs.add(sk));
      persist("mpd_selected_ings", [...selectedIngs]);
      renderQuickTags();
      showSuggestions = true;
      createBatchSuggestions(6);
      renderRecipes();
      closeModal();
      toast(t("sugUpdated"));
    });
  };

  $("btnScan")?.addEventListener("click", openScanModal);
  $("btnCameraInline")?.addEventListener("click", openScanModal);

  const buildLocalFoodAnswer = question => {
    const q = String(question || "").toLowerCase();
    const lang = currentLang();
    const pairs = [
      {
        keys: ["fridge", "kühlschrank", "keep", "haltbar", "store", "lagern", "réfrigérateur", "frigo", "buzdolabı", "ثلاجة"],
        en: "Cooked meat, poultry, rice, and pasta usually keep 3–4 days in the fridge (at ≤ 4°C / 39°F) in airtight containers. Cool hot food before sealing.",
        de: "Gegartes Fleisch, Geflügel, Reis und Nudeln halten im Kühlschrank (bei ≤ 4 °C) luftdicht verpackt meist 3–4 Tage. Heiße Speisen vor dem Verschließen abkühlen lassen.",
        fr: "Viandes, volailles, riz et pâtes cuits se conservent généralement 3 à 4 jours au réfrigérateur (≤ 4 °C) dans une boîte hermétique après refroidissement.",
        it: "Carne, pollame, riso e pasta cotti durano in genere 3–4 giorni in frigo (≤ 4 °C) in contenitori ermetici, dopo averli lasciati raffreddare.",
        tr: "Pişmiş et, tavuk, pilav ve makarna soğuduktan sonra hava almayan kapta buzdolabında (≤ 4 °C) genellikle 3–4 gün dayanır.",
        ar: "تبقى اللحوم والدواجن والأرز والمعكرونة المطبوخة في الثلاجة (≤ 4°م) في حاوية محكمة لمدة 3–4 أيام بعد أن تبرد."
      },
      {
        keys: ["egg", "ei", "œuf", "uovo", "yumurta", "بيض", "substitute", "ersatz", "substitut", "sostitu", "ikame", "بديل"],
        en: "For baking/binding, 1 egg can often be replaced by 1 tbsp ground flaxseed + 3 tbsp water (rest 5 min) or ~60 g mashed banana/applesauce depending on sweetness.",
        de: "Zum Binden beim Backen lässt sich 1 Ei oft durch 1 EL geschrotete Leinsamen + 3 EL Wasser (5 Min. quellen) oder ca. 60 g Apfelmus/Banane ersetzen.",
        fr: "Pour lier en pâtisserie, 1 œuf peut souvent être remplacé par 1 c. à s. de graines de lin moulues + 3 c. à s. d'eau (5 min) ou 60 g de compote.",
        it: "Per legare negli impasti, 1 uovo si può spesso sostituire con 1 cucchiaio di semi di lino macinati + 3 cucchiai d'acqua (5 min) o 60 g di purea di mela.",
        tr: "Bağlayıcı olarak 1 yumurta yerine 1 yemek kaşığı öğütülmüş keten tohumu + 3 yemek kaşığı su (5 dk bekletin) veya 60 g elma püresi kullanılabilir.",
        ar: "للربط في الخبز، يمكن غالباً تعويض بيضة واحدة بملعقة كبيرة بذور كتان مطحونة + 3 ملاعق كبيرة ماء (5 دقائق) أو 60 غرام تفاح مهروس."
      },
      {
        keys: ["spice", "gewürz", "herb", "kraut", "épice", "spezie", "baharat", "بهار", "توابل"],
        en: "Eggplant and tomatoes pair well with garlic, cumin, smoked paprika, oregano, basil, and olive oil; ginger and soy sauce fit quick stir-fries.",
        de: "Aubergine und Tomaten passen gut zu Knoblauch, Kreuzkümmel, Oregano, Basilikum und Olivenöl; Ingwer und Sojasoße passen ideal zu Wok-Gerichten.",
        fr: "L'aubergine et la tomate se marient très bien avec l'ail, le cumin, l'origan, le basilic et l'huile d'olive ; gingembre et soja conviennent aux sautés.",
        it: "Melanzane e pomodori si sposano bene con aglio, cumino, origano, basilico e olio extravergine; zenzero e salsa di soia sono ottimi in padella.",
        tr: "Patlıcan ve domates sarımsak, kimyon, kekik, fesleğen ve zeytinyağıyla; zencefil ve soya sosu ise tavada hızlı sotelemede çok iyi gider.",
        ar: "تتناسب الباذنجان والطماطم مع الثوم والكمون والأوريجانو والريحان وزيت الزيتون، بينما يلائم الزنجبيل والصويا القلي السريع."
      }
    ];
    const hit = pairs.find(p => p.keys.some(k => q.includes(k)));
    if (hit) return { text: hit[lang] || hit.en, isLocal: true };
    return { text: t("askAiLocalReply", question.trim()), isLocal: true };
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

  const buildDetailedSteps = (style, tokens) => {
    const rawSet = style.stepSets?.[langIndex] ?? style.stepSets?.[0];
    if (!Array.isArray(rawSet) || !rawSet.length) {
      return [t("defaultSteps")];
    }
    return rawSet.map(line =>
      line.replace(/\{(\d+)\}/g, (_, idx) => tokens[Number(idx)] ?? tokens[0] ?? "")
    );
  };

  const createBatchSuggestions = (count = 6) => {
    const styles = typeof GENERATOR_STYLES !== "undefined" ? GENERATOR_STYLES : [];
    if (!styles.length) return 0;
    const ings = activeIngredients();
    const pool = ings.length ? ings : ["pasta", "tomatoes", "chicken", "rice", "eggs", "spinach"];
    const selectedCuisine = $("cuisine")?.value || "";
    const batch = [];

    for (let i = 0; i < count; i++) {
      genBatchCounter++;
      const main = pool[(genBatchCounter + i) % pool.length];
      const second = pool[(genBatchCounter + i + 1) % pool.length];
      const style = styles[(genBatchCounter + i) % styles.length];
      const suffixLbl = style.suffix[langIndex] ?? style.suffix[0];
      const capMain = formatIngredient(main);
      const mergedIngs = [...new Set([main, second !== main ? second : null, ...style.extras].filter(Boolean))];
      const stepTokens = [
        formatIngredient(main),
        formatIngredient(second !== main ? second : style.extras[0] || main),
        formatIngredient(style.extras[0] || "olive oil"),
        formatIngredient(style.extras[1] || "garlic"),
        formatIngredient(style.extras[2] || "salt")
      ];

      batch.push({
        id: `sug_${genBatchCounter}_${i}_${Date.now()}`,
        title: `${capMain} ${suffixLbl}`,
        cuisine: selectedCuisine || style.cuisine,
        time: style.time,
        diets: style.diets,
        emoji: style.emoji,
        isSuggestion: true,
        ings: mergedIngs,
        steps: buildDetailedSteps(style, stepTokens)
      });
    }

    generatedSuggestions = [...batch, ...generatedSuggestions].slice(0, 24);
    return batch.length;
  };

  const getAllDisplayableRecipes = () => [...generatedSuggestions, ...allRecipes()];

  const renderRecipes = () => {
    if (!$("recipes")) return;
    const dietVal = $("diet")?.value || "";
    const maxTime = Number($("time")?.value) || 0;
    const cuisineVal = $("cuisine")?.value || "";
    const ings = activeIngredients();

    const sugs = showSuggestions ? generatedSuggestions : [];
    const combined = [...sugs, ...allRecipes()];

    const filtered = combined.filter(r => {
      if (dietVal && !(r.diets || []).includes(dietVal)) return false;
      if (maxTime && r.time > maxTime) return false;
      if (cuisineVal && r.cuisine !== cuisineVal) return false;
      if (showSuggestions && ings.length && !r.isSuggestion) {
        const rIngs = (r.ings || []).map(x => x.toLowerCase());
        const hasMatch = ings.some(i => rIngs.some(ri => ri.includes(i) || i.includes(ri)));
        if (!hasMatch) return false;
      }
      return true;
    });

    if ($("recipeCount")) $("recipeCount").textContent = filtered.length;

    if (!filtered.length) {
      $("recipes").innerHTML = `<div class="card"><div class="hint">${t("noRecipes")} ${!ings.length ? t("noIngHint") : ""}</div></div>`;
      return;
    }

    $("recipes").innerHTML = filtered.map(r => {
      const title = recipeTitle(r);
      const n = calcRecipeNutrition(r.ings || [], 1);
      const badges = [
        r.isSuggestion ? `<span class="badge sug">${t("badgeSug")}</span>` : "",
        ...(r.diets || []).map(d => `<span class="badge" data-d="${d}">${t("diet_" + d)}</span>`)
      ].join("");
      const catLbl = t("cu_" + r.cuisine) || r.cuisine;
      const ingText = (r.ings || []).map(formatIngredient).join(", ");
      return `
        <article class="recipe-card" data-c="${r.cuisine}">
          <div class="noimg" aria-hidden="true">${r.emoji || "🍽️"}</div>
          <div class="recipe-body">
            <div class="badges">${badges}</div>
            <h3>${title}</h3>
            <div class="recipe-meta">⏱ ${r.time} ${t("min")} · 🔥 ~${n.kcal} kcal · ${catLbl}</div>
            <div class="recipe-meta" style="margin-top:-6px;">${t("proteinShort")}: ${n.p}g · ${t("carbsShort")}: ${n.c}g · ${t("fatShort")}: ${n.f}g</div>
            <div class="recipe-ings"><b>${t("ingredientsLbl")}</b> ${ingText}</div>
            <button type="button" class="primary-btn" data-open-recipe="${r.id}">${t("details")}</button>
          </div>
        </article>
      `;
    }).join("");
  };

  $("btnGenerate")?.addEventListener("click", () => {
    showSuggestions = true;
    createBatchSuggestions(6);
    renderRecipes();
    toast(t("sugUpdated"));
  });

  $("btnGenerateMore")?.addEventListener("click", () => {
    showSuggestions = true;
    const addedCount = createBatchSuggestions(6);
    renderRecipes();
    toast(t("moreGenerated", addedCount));
  });

  ["diet", "time", "cuisine"].forEach(id => $(id)?.addEventListener("change", renderRecipes));

  const addItemsToShopping = items => {
    const pantryNames = new Set(pantry.map(p => p.name.trim().toLowerCase()));
    const shopNames = new Set(shopping.map(s => s.name.trim().toLowerCase()));
    let added = 0;
    let skipped = 0;
    items.forEach(raw => {
      const clean = formatIngredient(raw);
      if (!clean) return;
      const low = clean.toLowerCase();
      if (pantryNames.has(low) || shopNames.has(low)) {
        skipped++;
        return;
      }
      shopNames.add(low);
      shopping.push({ id: "sh_" + Date.now() + "_" + added, name: clean, cat: "pantry", done: false });
      added++;
    });
    persist("mpd_shopping", shopping);
    if (activeTab === "shopping") renderShopping();
    toast(t("addedToShop", added, skipped));
  };

  $("recipes")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-open-recipe]");
    if (!btn) return;
    const id = btn.dataset.openRecipe;
    const r = getAllDisplayableRecipes().find(x => x.id === id);
    if (!r) return;

    const stepList = recipeSteps(r);
    const sugNotice = r.isSuggestion ? `<p class="hint">${t("sugNote")}</p>` : "";
    const initN = calcRecipeNutrition(r.ings || [], 1);

    openModal(
      recipeTitle(r),
      `
      ${sugNotice}
      <div class="recipe-meta">⏱ ${r.time} ${t("min")} · ${t("cu_" + r.cuisine) || r.cuisine}</div>
      <div class="field" style="margin:10px 0 14px;">
        <label>${t("servingsLbl")}
          <select id="modalServings" style="width:auto; min-width:110px;">
            ${[1, 2, 3, 4, 6].map(num => `<option value="${num}">${num}</option>`).join("")}
          </select>
        </label>
        <div id="modalNutritionBox" class="slot" style="margin:0;">
          <strong>🔥 ~${initN.kcal} kcal</strong> · ${t("proteinShort")}: <b>${initN.p}g</b> · ${t("carbsShort")}: <b>${initN.c}g</b> · ${t("fatShort")}: <b>${initN.f}g</b>
          <div class="hint" style="margin-top:4px;">${t("approxMacroNote")}</div>
        </div>
      </div>
      <h4>${t("ingredientsLbl")}</h4>
      <ul>${(r.ings || []).map(i => `<li>${formatIngredient(i)}</li>`).join("")}</ul>
      <h4>${t("stepsLbl")}</h4>
      <ol>${stepList.map(s => `<li>${s}</li>`).join("")}</ol>
      <button type="button" class="primary-btn" id="modalAddShop" style="margin-top:14px;">🛒 ${t("addToShop")}</button>
      `
    );

    $("modalServings")?.addEventListener("change", ev => {
      const n = calcRecipeNutrition(r.ings || [], Number(ev.target.value) || 1);
      $("modalNutritionBox").innerHTML = `
        <strong>🔥 ~${n.kcal} kcal</strong> · ${t("proteinShort")}: <b>${n.p}g</b> · ${t("carbsShort")}: <b>${n.c}g</b> · ${t("fatShort")}: <b>${n.f}g</b>
        <div class="hint" style="margin-top:4px;">${t("approxMacroNote")}</div>
      `;
    });

    $("modalAddShop")?.addEventListener("click", () => {
      addItemsToShopping(r.ings || []);
      closeModal();
    });
  });

  $("btnAddRecipe")?.addEventListener("click", () => {
    openModal(
      t("newRecipe"),
      `
      <form class="field" id="formCustomRecipe">
        <label>${t("rTitle")}<input name="title" required></label>
        <label>${t("rIngs")}<input name="ings" required placeholder="pasta, garlic, olive oil"></label>
        <label>${t("rTime")}<input name="time" type="number" min="1" max="300" value="20" required></label>
        <label>${t("catLabel")}
          <select name="cuisine">
            <option value="quick">${t("cu_quick")}</option>
            <option value="italian">${t("cu_italian")}</option>
            <option value="med">${t("cu_med")}</option>
            <option value="asian">${t("cu_asian")}</option>
            <option value="classic">${t("cu_classic")}</option>
            <option value="dessert">${t("cu_dessert")}</option>
            <option value="creative">${t("cu_creative")}</option>
          </select>
        </label>
        <label>${t("rSteps")}<textarea name="steps" placeholder="${t("defaultSteps")}"></textarea></label>
        <button type="submit" class="primary-btn">${t("save")}</button>
      </form>
      `
    );

    $("formCustomRecipe")?.addEventListener("submit", ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const title = String(fd.get("title") || "").trim();
      const ings = String(fd.get("ings") || "").split(",").map(s => s.trim()).filter(Boolean);
      const time = Number(fd.get("time")) || 20;
      const cuisine = String(fd.get("cuisine") || "quick");
      const rawSteps = String(fd.get("steps") || "").split("\n").map(s => s.trim()).filter(Boolean);
      if (!title || !ings.length) return;

      customRecipes.unshift({
        id: "cr_" + Date.now(),
        title,
        ings,
        time,
        cuisine,
        diets: [],
        emoji: "👩‍🍳",
        steps: rawSteps.length ? rawSteps : [t("defaultSteps")]
      });
      persist("mpd_custom_recipes", customRecipes);
      renderRecipes();
      closeModal();
      toast(t("saved"));
    });
  });

  const dayLabel = d => {
    const days = typeof DAYS !== "undefined" ? DAYS : ["monday"];
    const locs = typeof LOCALES !== "undefined" ? LOCALES : {};
    const idx = days.indexOf(d);
    const base = new Date(Date.UTC(2026, 10, 23 + (idx >= 0 ? idx : 0)));
    return base.toLocaleDateString(locs[currentLang()] || "en-US", { weekday: "long", timeZone: "UTC" });
  };

  const renderWeek = () => {
    if (!$("week")) return;
    const days = typeof DAYS !== "undefined" ? DAYS : [];
    const meals = typeof MEALS !== "undefined" ? MEALS : [];
    const pickerList = getAllDisplayableRecipes();
    $("week").innerHTML = days.map(d => {
      const dayPlan = plan[d] || {};
      const slotsHtml = meals.map(m => {
        const entry = dayPlan[m];
        const rec = entry?.recipeId ? pickerList.find(r => r.id === entry.recipeId) : null;
        const label = rec ? recipeTitle(rec) : (entry?.customText || t("none"));
        const hasVal = Boolean(rec || entry?.customText);
        const macroLine = rec ? (() => {
          const n = calcRecipeNutrition(rec.ings || [], 1);
          return `<div class="hint" style="margin-top:2px;">🔥 ~${n.kcal} kcal · ${t("proteinShort")}: ${n.p}g</div>`;
        })() : "";
        return `
          <div class="slot" data-m="${m}">
            <div class="row spread">
              <strong style="font-size:13px;">${t("m_" + m)}</strong>
              <button type="button" class="iconbtn small" data-edit-slot="${d}|${m}">${hasVal ? t("editSlot") : t("addSlot")}</button>
            </div>
            <div class="hint" style="margin-top:4px;">${label}</div>
            ${macroLine}
          </div>
        `;
      }).join("");
      return `<div class="card"><h3>${dayLabel(d)}</h3>${slotsHtml}</div>`;
    }).join("");
  };

  $("week")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-edit-slot]");
    if (!btn) return;
    const [d, m] = btn.dataset.editSlot.split("|");
    const cur = (plan[d] && plan[d][m]) || {};
    const opts = getAllDisplayableRecipes().map(r => `<option value="${r.id}" ${cur.recipeId === r.id ? "selected" : ""}>${recipeTitle(r)}</option>`).join("");

    openModal(
      t("mealTitle", dayLabel(d), t("m_" + m)),
      `
      <form class="field" id="formSlot">
        <label>${t("pickRecipe")}
          <select name="recipeId">
            <option value="">${t("none")}</option>
            ${opts}
          </select>
        </label>
        <label>${t("orOwn")}
          <input name="customText" value="${cur.customText || ""}">
        </label>
        <div class="row">
          <button type="submit" class="primary-btn" style="flex:1;">${t("save")}</button>
          <button type="button" class="iconbtn danger" id="btnRemoveSlot">${t("remove")}</button>
        </div>
      </form>
      `
    );

    $("formSlot")?.addEventListener("submit", ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const recipeId = String(fd.get("recipeId") || "");
      const customText = String(fd.get("customText") || "").trim();
      if (!plan[d]) plan[d] = {};
      if (!recipeId && !customText) delete plan[d][m];
      else plan[d][m] = { recipeId, customText };
      persist("mpd_plan", plan);
      renderWeek();
      closeModal();
      toast(t("saved"));
    });

    $("btnRemoveSlot")?.addEventListener("click", () => {
      if (plan[d]) delete plan[d][m];
      persist("mpd_plan", plan);
      renderWeek();
      closeModal();
      toast(t("saved"));
    });
  });

  $("btnClearPlan")?.addEventListener("click", () => {
    plan = {};
    persist("mpd_plan", plan);
    renderWeek();
    toast(t("planCleared"));
  });

  $("btnPlanToShop")?.addEventListener("click", () => {
    const days = typeof DAYS !== "undefined" ? DAYS : [];
    const meals = typeof MEALS !== "undefined" ? MEALS : [];
    const pickerList = getAllDisplayableRecipes();
    const collected = [];
    days.forEach(d => {
      meals.forEach(m => {
        const entry = plan[d]?.[m];
        if (!entry?.recipeId) return;
        const rec = pickerList.find(r => r.id === entry.recipeId);
        if (rec?.ings) collected.push(...rec.ings);
      });
    });
    if (!collected.length) {
      toast(t("planNoIngs"));
      return;
    }
    addItemsToShopping(collected);
    switchTab("shopping");
  });

  const renderShopping = () => {
    if (!$("shoppingList")) return;
    if (!shopping.length) {
      $("shoppingList").innerHTML = `<div class="hint" style="padding:14px 0;">${t("shopEmpty")}</div>`;
      return;
    }
    const cats = typeof CATS !== "undefined" ? CATS : ["other"];
    $("shoppingList").innerHTML = cats.map(c => {
      const items = shopping.filter(x => (x.cat || "other") === c);
      if (!items.length) return "";
      return `
        <div class="group-title" data-cat="${c}">${t("c_" + c)}</div>
        ${items.map(it => `
          <div class="shop-row ${it.done ? "done" : ""}" data-shop-id="${it.id}">
            <input type="checkbox" ${it.done ? "checked" : ""} aria-label="${it.name}">
            <label>${it.name}</label>
            <button type="button" class="iconbtn small danger" data-del-shop="${it.id}">✕</button>
          </div>
        `).join("")}
      `;
    }).join("");
  };

  const addShopItem = () => {
    const name = $("shopInput")?.value.trim() || "";
    if (!name) return;
    shopping.push({ id: "sh_" + Date.now(), name, cat: $("shopCat")?.value || "other", done: false });
    persist("mpd_shopping", shopping);
    if ($("shopInput")) $("shopInput").value = "";
    renderShopping();
  };

  $("btnAddShop")?.addEventListener("click", addShopItem);
  $("shopInput")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addShopItem(); } });

  $("shoppingList")?.addEventListener("change", e => {
    const row = e.target.closest(".shop-row");
    if (!row) return;
    const item = shopping.find(x => x.id === row.dataset.shopId);
    if (item) {
      item.done = e.target.checked;
      persist("mpd_shopping", shopping);
      renderShopping();
    }
  });

  $("shoppingList")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-del-shop]");
    if (!btn) return;
    shopping = shopping.filter(x => x.id !== btn.dataset.delShop);
    persist("mpd_shopping", shopping);
    renderShopping();
  });

  $("btnClearChecked")?.addEventListener("click", () => {
    shopping = shopping.filter(x => !x.done);
    persist("mpd_shopping", shopping);
    renderShopping();
  });

  $("btnCopyList")?.addEventListener("click", async () => {
    const text = shopping.map(x => `${x.done ? "[x]" : "[ ]"} ${x.name}`).join("\n");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast(t("copied"));
    } catch {
      toast(t("copyFail"));
    }
  });

  const renderPantry = () => {
    if (!$("pantryList")) return;
    $("pantryList").innerHTML = pantry.map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.qty || ""}</td>
        <td>${t("c_" + (p.cat || "other"))}</td>
        <td><button type="button" class="iconbtn small danger" data-del-pantry="${p.id}">✕</button></td>
      </tr>
    `).join("");
  };

  $("btnAddPantry")?.addEventListener("click", () => {
    const cats = typeof CATS !== "undefined" ? CATS : ["other"];
    const catOpts = cats.map(c => `<option value="${c}">${t("c_" + c)}</option>`).join("");
    openModal(
      t("addPantry"),
      `
      <form class="field" id="formPantry">
        <label>${t("itemName")}<input name="name" required></label>
        <label>${t("qty")}<input name="qty" value="1"></label>
        <label>${t("cat")}<select name="cat">${catOpts}</select></label>
        <button type="submit" class="primary-btn">${t("save")}</button>
      </form>
      `
    );
    $("formPantry")?.addEventListener("submit", ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const name = String(fd.get("name") || "").trim();
      if (!name) return;
      pantry.push({
        id: "p_" + Date.now(),
        name,
        qty: String(fd.get("qty") || "").trim(),
        cat: String(fd.get("cat") || "pantry")
      });
      persist("mpd_pantry", pantry);
      renderPantry();
      closeModal();
      toast(t("saved"));
    });
  });

  $("pantryList")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-del-pantry]");
    if (!btn) return;
    pantry = pantry.filter(x => x.id !== btn.dataset.delPantry);
    persist("mpd_pantry", pantry);
    renderPantry();
  });

  const renderPosts = () => {
    if (!$("posts")) return;
    $("posts").innerHTML = posts.map(p => `
      <article class="card" style="margin-bottom:0;">
        <div class="row spread">
          <h3 style="margin:0; color:var(--accent-fg);">${p.title}</h3>
          <span class="hint">${p.date || ""}</span>
        </div>
        <p style="margin:10px 0 0; line-height:1.55;">${p.body}</p>
      </article>
    `).join("");
  };

  $("btnAddPost")?.addEventListener("click", () => {
    openModal(
      t("addPost"),
      `
      <form class="field" id="formPost">
        <label>${t("postTitle")}<input name="title" required></label>
        <label>${t("postBody")}<textarea name="body" required></textarea></label>
        <button type="submit" class="primary-btn">${t("publish")}</button>
      </form>
      `
    );
    $("formPost")?.addEventListener("submit", ev => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const title = String(fd.get("title") || "").trim();
      const body = String(fd.get("body") || "").trim();
      if (!title || !body) return;
      posts.unshift({
        id: "post_" + Date.now(),
        title,
        body,
        date: new Date().toISOString().slice(0, 10)
      });
      persist("mpd_posts", posts);
      renderPosts();
      closeModal();
      toast(t("posted"));
    });
  });

  let timerSec = 10 * 60;
  let timerInterval = null;

  const fmtTimer = s => {
    const m = Math.floor(Math.max(0, s) / 60);
    const r = Math.max(0, s) % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  $("btnTimer")?.addEventListener("click", () => {
    openModal(
      t("timerTitle"),
      `
      <div class="field">
        <label>${t("timerMinutes")}
          <input id="timerMinsInput" type="number" min="1" max="180" value="${Math.max(1, Math.round(timerSec / 60))}">
        </label>
        <div class="timer-display" id="timerReadout">${fmtTimer(timerSec)}</div>
        <div class="row">
          <button type="button" class="primary-btn" id="timerStart" style="flex:1;">${t("start")}</button>
          <button type="button" class="iconbtn" id="timerPause">${t("pause")}</button>
          <button type="button" class="iconbtn" id="timerReset">${t("reset")}</button>
        </div>
      </div>
      `
    );

    const syncReadout = () => {
      const el = $("timerReadout");
      if (el) el.textContent = fmtTimer(timerSec);
    };

    $("timerMinsInput")?.addEventListener("change", e => {
      clearInterval(timerInterval);
      timerInterval = null;
      const mins = Math.max(1, Math.min(180, Number(e.target.value) || 10));
      timerSec = mins * 60;
      syncReadout();
    });

    $("timerStart")?.addEventListener("click", () => {
      if (timerInterval) return;
      if (timerSec <= 0) {
        const mins = Math.max(1, Number($("timerMinsInput")?.value) || 10);
        timerSec = mins * 60;
      }
      timerInterval = setInterval(() => {
        timerSec--;
        syncReadout();
        if (timerSec <= 0) {
          clearInterval(timerInterval);
          timerInterval = null;
          timerSec = 0;
          syncReadout();
          toast(t("timerDone"));
        }
      }, 1000);
    });

    $("timerPause")?.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
    });

    $("timerReset")?.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      const mins = Math.max(1, Number($("timerMinsInput")?.value) || 10);
      timerSec = mins * 60;
      syncReadout();
    });
  });

  const langs = typeof LANGS !== "undefined" ? LANGS : ["en"];
  const savedLang = store.get("mpd_lang");
  const initIdx = savedLang ? langs.indexOf(savedLang) : 1;
  applyLanguage(initIdx >= 0 ? initIdx : 1);
  switchTab(activeTab);
});
