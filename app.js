const resetRestrictiveFiltersIfEmpty = () => {
      if (getFilteredRecipes().length === 0) {
        if ($("diet")) $("diet").value = "all";
        if ($("time")) $("time").value = "all";
        if ($("cuisine")) $("cuisine").value = "all";
      }
    };

    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key !== "Enter") return;
      ev.preventDefault();

      const raw = String($("ingredientInput")?.value || "").trim();
      const selectedLabels = [...state.selectedIngs].map(key => localizeIng(key));
      const combinedSource = raw || selectedLabels.join(", ");

      if (!combinedSource) {
        renderRecipes();
        return;
      }

      resetRestrictiveFiltersIfEmpty();

      if (getFilteredRecipes().length === 0) {
        const created = createRecipeFromInputText(combinedSource);
        if (created) {
          state.customRecipes.unshift(created);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderWeek();
          toast(
            currentLang() === "de"
              ? `Neues Rezept erstellt: ${recipeTitle(created)}`
              : `New recipe created: ${recipeTitle(created)}`
          );
        }
      }

      renderRecipes();
    });

    $("btnGenerate")?.addEventListener("click", () => {
      const raw = String($("ingredientInput")?.value || "").trim();
      const selectedLabels = [...state.selectedIngs].map(key => localizeIng(key));
      const combinedSource = raw || selectedLabels.join(", ");

      resetRestrictiveFiltersIfEmpty();

      if (combinedSource && getFilteredRecipes().length === 0) {
        const created = createRecipeFromInputText(combinedSource);
        if (created) {
          state.customRecipes.unshift(created);
          store.set("mpd_custom_recipes", state.customRecipes);
          renderWeek();
          toast(
            currentLang() === "de"
              ? `Neues Rezept erstellt: ${recipeTitle(created)}`
              : `New recipe created: ${recipeTitle(created)}`
          );
        }
      }

      renderRecipes();
    });
