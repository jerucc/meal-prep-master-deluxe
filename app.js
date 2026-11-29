const fileToBase64 = file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        const base64 = res.includes(",") ? res.split(",")[1] : res;
        resolve({ base64, mimeType: file.type || "image/jpeg" });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const detectIngredientsFromFilename = filename => {
      const lower = String(filename || "").toLowerCase();
      const known = Object.keys(ING_LABELS);
      const found = known.filter(k => lower.includes(k));
      if (found.length) return found.map(k => ING_LABELS[k].en);
      return ["Tomatoes", "Onion", "Garlic", "Olive oil"];
    };

    const generateRecipeFromScan = async (file, apiKey) => {
      const fallbackIngs = detectIngredientsFromFilename(file?.name);
      const lang = currentLang();

      if (!apiKey || !file) {
        const titleMap = {
          de: `Kamera-Scan Rezept mit ${fallbackIngs.slice(0, 2).map(localizeIng).join(" & ")}`,
          en: `Camera Scan Recipe with ${fallbackIngs.slice(0, 2).join(" & ")}`,
          fr: `Recette Scan Caméra : ${fallbackIngs.slice(0, 2).join(" & ")}`,
          it: `Ricetta Scan Fotocamera : ${fallbackIngs.slice(0, 2).join(" & ")}`,
          tr: `Kamera Tarama Tarifi : ${fallbackIngs.slice(0, 2).join(" & ")}`,
          ar: `وصفة مسح الكاميرا مع ${fallbackIngs.slice(0, 2).join(" و ")}`
        };
        return {
          id: `scan_${Date.now()}`,
          title: titleMap[lang] || titleMap.en,
          emoji: "📸",
          time: 20,
          kcal: 450,
          cat: "Quick & easy",
          diet: [],
          ingredients: fallbackIngs,
          steps: lang === "de"
            ? [
                `Gescannte Zutaten (${fallbackIngs.map(localizeIng).join(", ")}) waschen und schneiden.`,
                "In einer Pfanne mit etwas Öl 10–15 Minuten anbraten und garen.",
                "Mit Salz, Pfeffer und Gewürzen abschmecken und servieren."
              ]
            : [
                `Wash and prep scanned ingredients (${fallbackIngs.join(", ")}).`,
                "Cook in a pan with a little oil for 10–15 minutes until tender.",
                "Season with salt, pepper, and herbs and serve warm."
              ]
        };
      }

      const { base64, mimeType } = await fileToBase64(file);
      const prompt = `Look at this food or ingredient photo. Return ONLY valid JSON (no markdown fences) with this exact shape:
{"title":"Short recipe title","time":20,"kcal":450,"cat":"Quick & easy","ingredients":["ing1","ing2"],"steps":["step 1","step 2","step 3"]}
Write the title and steps in language code "${lang}".`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inlineData: { mimeType, data: base64 } },
                { text: prompt }
              ]
            }]
          })
        }
      );

      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const cleaned = rawText.replace(/```json|```/gi, "").trim();
      const parsed = JSON.parse(cleaned);

      return {
        id: `scan_${Date.now()}`,
        title: String(parsed.title || (lang === "de" ? "KI-Kamera-Rezept" : "AI Camera Recipe")).trim(),
        emoji: "📸",
        time: Number(parsed.time) || 20,
        kcal: Number(parsed.kcal) || 450,
        cat: String(parsed.cat || "Quick & easy"),
        diet: [],
        ingredients: Array.isArray(parsed.ingredients) && parsed.ingredients.length ? parsed.ingredients : fallbackIngs,
        steps: Array.isArray(parsed.steps) && parsed.steps.length ? parsed.steps : []
      };
    };

    const openScanModal = () => {
      const savedKey = store.get("mpd_gemini_key") || "";
      const lang = currentLang();
      let selectedFile = null;

      openModal(
        t("scanTitle"),
        `
        <form class="field" id="formCameraScan">
          <div class="hint">${lang === "de" ? "Foto aufnehmen oder ein Bild auswählen, um daraus ein Rezept zu erstellen." : "Take a photo or choose an image to generate a recipe."}</div>
          <label>${lang === "de" ? "Foto / Kamera" : "Photo / Camera"}
            <input id="scanFileInput" type="file" accept="image/*" capture="environment" required>
          </label>
          <div id="scanPreviewBox" style="display:none; text-align:center;">
            <img id="scanPreviewImg" alt="Preview" style="max-width:100%; max-height:200px; border-radius:10px; object-fit:cover;">
          </div>
          <label>${t("geminiKeyLbl")}
            <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}" autocomplete="off">
          </label>
          <button type="submit" class="primary-btn" id="btnRunCameraScan">${lang === "de" ? "📸 Rezept aus Foto erstellen" : "📸 Generate Recipe from Photo"}</button>
          <div id="scanStatusMsg" class="hint"></div>
        </form>
        `
      );

      $("scanFileInput")?.addEventListener("change", ev => {
        const file = ev.target?.files?.[0] || null;
        selectedFile = file;
        const box = $("scanPreviewBox");
        const img = $("scanPreviewImg");
        if (file && box && img) {
          img.src = URL.createObjectURL(file);
          box.style.display = "block";
        }
      });

      $("formCameraScan")?.addEventListener("submit", async ev => {
        ev.preventDefault();
        const btn = $("btnRunCameraScan");
        const statusEl = $("scanStatusMsg");
        const apiKey = String($("scanKeyInput")?.value || "").trim();

        if (!selectedFile) {
          toast(lang === "de" ? "Bitte zuerst ein Foto auswählen." : "Please select a photo first.");
          return;
        }

        if (apiKey) store.set("mpd_gemini_key", apiKey);
        else store.del("mpd_gemini_key");

        btn.disabled = true;
        const origLabel = btn.textContent;
        btn.textContent = t("askAiThinking");
        if (statusEl) statusEl.textContent = lang === "de" ? "Foto wird analysiert…" : "Analyzing photo…";

        try {
          const newRecipe = await generateRecipeFromScan(selectedFile, apiKey);
          state.customRecipes.unshift(newRecipe);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderRecipes();
          renderWeek();
          closeModal();
          toast(lang === "de" ? `Rezept erstellt: ${recipeTitle(newRecipe)}` : `Recipe created: ${recipeTitle(newRecipe)}`);
        } catch {
          const fallbackRecipe = await generateRecipeFromScan(selectedFile, "");
          state.customRecipes.unshift(fallbackRecipe);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderRecipes();
          renderWeek();
          closeModal();
          toast(lang === "de" ? `Rezept erstellt: ${recipeTitle(fallbackRecipe)}` : `Recipe created: ${recipeTitle(fallbackRecipe)}`);
        } finally {
          btn.disabled = false;
          btn.textContent = origLabel;
        }
      });
    };
