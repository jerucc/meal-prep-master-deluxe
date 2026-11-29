const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let selectedFile = null;

    openModal(
      t("scanTitle"),
      `
      <form class="field" id="formCameraScan">
        <div class="hint">${lang === "de" ? "Wähle zwischen Kamera-Scan oder Foto-Upload, um ein Rezept zu erstellen." : "Choose between Camera Scan or Photo Upload to generate a recipe."}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="iconbtn" id="btnTriggerCamera" style="flex:1; justify-content:center;">
            ${lang === "de" ? "📷 Kamera-Scan" : "📷 Camera Scan"}
          </button>
          <button type="button" class="iconbtn" id="btnTriggerUpload" style="flex:1; justify-content:center;">
            ${lang === "de" ? "🖼️ Foto hochladen" : "🖼️ Photo Upload"}
          </button>
        </div>
        <input id="scanCameraInput" type="file" accept="image/*" capture="environment" style="display:none;">
        <input id="scanUploadInput" type="file" accept="image/*" style="display:none;">
        <div id="scanSelectedName" class="hint"></div>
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

    const handlePickedFile = file => {
      selectedFile = file || null;
      const nameEl = $("scanSelectedName");
      const box = $("scanPreviewBox");
      const img = $("scanPreviewImg");
      if (!selectedFile) {
        if (nameEl) nameEl.textContent = "";
        if (box) box.style.display = "none";
        return;
      }
      if (nameEl) {
        nameEl.textContent = lang === "de" ? `Ausgewählt: ${selectedFile.name}` : `Selected: ${selectedFile.name}`;
      }
      if (box && img) {
        img.src = URL.createObjectURL(selectedFile);
        box.style.display = "block";
      }
    };

    $("btnTriggerCamera")?.addEventListener("click", () => {
      $("scanCameraInput")?.click();
    });

    $("btnTriggerUpload")?.addEventListener("click", () => {
      $("scanUploadInput")?.click();
    });

    $("scanCameraInput")?.addEventListener("change", ev => {
      handlePickedFile(ev.target?.files?.[0]);
    });

    $("scanUploadInput")?.addEventListener("change", ev => {
      handlePickedFile(ev.target?.files?.[0]);
    });

    $("formCameraScan")?.addEventListener("submit", async ev => {
      ev.preventDefault();
      const btn = $("btnRunCameraScan");
      const statusEl = $("scanStatusMsg");
      const apiKey = String($("scanKeyInput")?.value || "").trim();

      if (!selectedFile) {
        toast(lang === "de" ? "Bitte zuerst Kamera-Scan oder Foto hochladen nutzen." : "Please use Camera Scan or Photo Upload first.");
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
