(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v6";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v6";
  const SEED_STORE_KEY = "mpd_recipe_seed_v6";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v6";
  const THEME_STORE_KEY = "mpd_theme";
  const STYLE_ID = "mpd_vibrant_glass_theme";
  const SCAN_BANNER_ID = "mpd_dashboard_scan_banner";

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach(trk => trk.stop());
      } catch {}
      activeCameraStream = null;
    }
  };

  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
    del(key) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  };

  const getSavedTheme = () => {
    const saved = store.get(THEME_STORE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  };

  const applyThemeClass = theme => {
    const isDark = theme !== "light";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.classList.toggle("light", !isDark);
    document.body?.classList?.toggle("dark", isDark);
    document.body?.classList?.toggle("light", !isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(!isDark));
    }
  };

  const toggleTheme = () => {
    const next = getSavedTheme() === "dark" ? "light" : "dark";
    store.set(THEME_STORE_KEY, next);
    applyThemeClass(next);
    injectVibrantStyles();
  };

  const injectVibrantStyles = () => {
    try {
      const isDark = getSavedTheme() === "dark";
      applyThemeClass(isDark ? "dark" : "light");
      document.getElementById(STYLE_ID)?.remove();
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = isDark
        ? `
        :root, :root.dark, .dark {
          color-scheme: dark;
        }

        html, body {
          background-color: #05050a !important;
          background-image:
            radial-gradient(circle at 12% 8%, rgba(255, 59, 129, 0.24) 0%, transparent 42%),
            radial-gradient(circle at 88% 14%, rgba(157, 78, 221, 0.25) 0%, transparent 45%),
            radial-gradient(circle at 50% 85%, rgba(255, 159, 0, 0.14) 0%, transparent 50%) !important;
          color: #f8f7fc !important;
          margin: 0 !important;
          padding-bottom: 80px !important;
          overflow-x: hidden !important;
        }

        .tab { display: none !important; }
        .tab.active { display: block !important; }

        header, .topbar, .app-header {
          background: rgba(11, 10, 20, 0.86) !important;
          backdrop-filter: blur(14px) !important;
          border-bottom: 1px solid rgba(255, 77, 136, 0.35) !important;
          padding: 10px 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
        }

        .hero, .hero-card, .search-hero, .card {
          background: linear-gradient(145deg, rgba(28, 12, 38, 0.88) 0%, rgba(15, 14, 28, 0.92) 65%, rgba(36, 12, 28, 0.88) 100%) !important;
          backdrop-filter: blur(14px) !important;
          border: 1px solid rgba(255, 77, 136, 0.42) !important;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
          border-radius: 18px !important;
          padding: 16px !important;
          color: #f8f7fc !important;
        }

        #${SCAN_BANNER_ID} {
          margin-top: 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 14px !important;
          flex-wrap: wrap !important;
          background: linear-gradient(125deg, rgba(255, 59, 129, 0.22) 0%, rgba(157, 78, 221, 0.22) 55%, rgba(255, 183, 3, 0.16) 100%) !important;
          border: 1px solid rgba(255, 110, 165, 0.55) !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
        }

        .mpd-scan-cta {
          background: linear-gradient(95deg, #ff3b7f 0%, #9d4edd 100%) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 175, 210, 0.55) !important;
          padding: 10px 16px !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          border-radius: 12px !important;
          white-space: nowrap !important;
          box-shadow: 0 6px 18px rgba(255, 59, 129, 0.32) !important;
        }

        input[type="text"],
        input[type="number"],
        input[type="password"],
        select,
        textarea {
          background-color: rgba(8, 8, 16, 0.88) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 92, 147, 0.55) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }

        button, .iconbtn, .primary-btn, .suggest-btn {
          cursor: pointer !important;
          border-radius: 11px !important;
          font-weight: 600 !important;
          transition: transform 0.14s ease, box-shadow 0.14s ease !important;
        }

        button:active {
          transform: scale(0.98) !important;
        }

        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #0b0704 !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 9px 14px !important;
          box-shadow: 0 6px 18px rgba(255, 106, 0, 0.28) !important;
        }

        .iconbtn, #btnAddRecipe, #btnAskAi {
          background: linear-gradient(135deg, rgba(157, 78, 221, 0.24), rgba(255, 59, 129, 0.18)) !important;
          color: #ffffff !important;
          border: 1px solid rgba(199, 125, 255, 0.5) !important;
          padding: 8px 12px !important;
        }

        #btnGenerateMore {
          background: linear-gradient(135deg, #ff2a85 0%, #7b2cbf 100%) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 133, 179, 0.6) !important;
          padding: 8px 13px !important;
          box-shadow: 0 6px 18px rgba(255, 42, 133, 0.3) !important;
        }

        .recipes-grid, #recipes {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)) !important;
          gap: 14px !important;
          margin-top: 12px !important;
        }

        .recipe-card {
          position: relative !important;
          background: linear-gradient(160deg, rgba(22, 16, 36, 0.92) 0%, rgba(11, 11, 20, 0.95) 100%) !important;
          backdrop-filter: blur(12px) !important;
          border: 1px solid rgba(255, 92, 147, 0.32) !important;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55) !important;
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }

        .recipe-card:nth-child(3n + 1) {
          border-top: 3px solid #ff4d8d !important;
        }
        .recipe-card:nth-child(3n + 2) {
          border-top: 3px solid #ffb703 !important;
        }
        .recipe-card:nth-child(3n) {
          border-top: 3px solid #9d4edd !important;
        }

        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 999px !important;
          background: rgba(255, 59, 92, 0.2) !important;
          color: #ff94a8 !important;
          border: 1px solid rgba(255, 77, 125, 0.5) !important;
        }

        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(3, 3, 8, 0.85) !important;
          backdrop-filter: blur(10px) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }

        .modal-card {
          background: linear-gradient(155deg, rgba(26, 13, 38, 0.98), rgba(12, 12, 22, 0.98)) !important;
          color: #f7f6fb !important;
          border: 1px solid rgba(255, 77, 136, 0.5) !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 490px !important;
          width: 100% !important;
          max-height: 88vh !important;
          overflow-y: auto !important;
        }

        .modal-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 12px !important;
          padding-bottom: 10px !important;
          margin-bottom: 14px !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
        }

        .scan-stack { display: flex !important; flex-direction: column !important; gap: 12px !important; }
        .scan-section {
          background: rgba(255, 255, 255, 0.04) !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          border-radius: 12px !important;
          padding: 12px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }
        .scan-field-label {
          display: flex !important;
          flex-direction: column !important;
          gap: 6px !important;
          font-size: 12.5px !important;
          font-weight: 600 !important;
          color: #e4def2 !important;
        }
        .scan-toolbar { display: flex !important; align-items: center !important; gap: 8px !important; flex-wrap: wrap !important; }
        .scan-btn-secondary {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 77, 136, 0.45) !important;
          padding: 8px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-btn-primary {
          background: linear-gradient(95deg, #ff3b7f 0%, #ffb703 100%) !important;
          color: #0b0704 !important;
          border: none !important;
          padding: 9px 14px !important;
          font-size: 13px !important;
          font-weight: 800 !important;
          flex: 1 !important;
        }
        .scan-btn-ghost {
          background: transparent !important;
          color: #d2cae6 !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          padding: 9px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-footer { display: flex !important; align-items: center !important; gap: 10px !important; margin-top: 4px !important; }
        .scan-status { font-size: 12px !important; color: #c4badb !important; min-height: 16px !important; }

        .mpd-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .mpd-list { display: flex; flex-direction: column; gap: 10px; }
        .mpd-item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(15, 14, 28, 0.9);
          border: 1px solid rgba(255, 92, 147, 0.25);
        }
        .mpd-cancel-btn {
          background: rgba(255, 59, 92, 0.2) !important;
          color: #ff94a8 !important;
          border: 1px solid #ff4d7d !important;
          padding: 6px 10px !important;
          font-size: 12px !important;
        }

        #bottomNav {
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          background: rgba(10, 9, 18, 0.92) !important;
          backdrop-filter: blur(14px) !important;
          border-top: 1px solid rgba(255, 77, 136, 0.45) !important;
          display: flex !important;
          justify-content: space-around !important;
          padding: 8px 6px !important;
          z-index: 50 !important;
        }

        .bottom-btn {
          background: transparent !important;
          border: none !important;
          color: #c2b8da !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          font-size: 11.5px !important;
          padding: 4px 8px !important;
        }

        .bottom-btn.active {
          color: #ff5c93 !important;
        }
      `
        : `
        :root, :root.light, .light {
          color-scheme: light;
        }

        html, body {
          background-color: #f6f7fb !important;
          background-image:
            radial-gradient(circle at 12% 8%, rgba(255, 59, 129, 0.10) 0%, transparent 42%),
            radial-gradient(circle at 88% 14%, rgba(123, 44, 191, 0.10) 0%, transparent 45%) !important;
          color: #181824 !important;
          margin: 0 !important;
          padding-bottom: 80px !important;
          overflow-x: hidden !important;
        }

        .tab { display: none !important; }
        .tab.active { display: block !important; }

        header, .topbar, .app-header {
          background: rgba(255, 255, 255, 0.92) !important;
          backdrop-filter: blur(12px) !important;
          border-bottom: 1px solid rgba(24, 24, 36, 0.12) !important;
          padding: 10px 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
          color: #181824 !important;
        }

        .hero, .hero-card, .search-hero, .card {
          background: #ffffff !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06) !important;
          border-radius: 18px !important;
          padding: 16px !important;
          color: #181824 !important;
        }

        #${SCAN_BANNER_ID} {
          margin-top: 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 14px !important;
          flex-wrap: wrap !important;
          background: linear-gradient(125deg, rgba(255, 59, 129, 0.12) 0%, rgba(157, 78, 221, 0.12) 55%, rgba(255, 183, 3, 0.14) 100%) !important;
          border: 1px solid rgba(157, 78, 221, 0.28) !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
        }

        #${SCAN_BANNER_ID} > div > div:first-child {
          color: #181824 !important;
        }

        #${SCAN_BANNER_ID} > div > div:last-child {
          color: #47475e !important;
        }

        .mpd-scan-cta {
          background: linear-gradient(95deg, #ff3b7f 0%, #9d4edd 100%) !important;
          color: #ffffff !important;
          border: none !important;
          padding: 10px 16px !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          border-radius: 12px !important;
          white-space: nowrap !important;
          box-shadow: 0 6px 16px rgba(157, 78, 221, 0.22) !important;
        }

        input[type="text"],
        input[type="number"],
        input[type="password"],
        select,
        textarea {
          background-color: #ffffff !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.22) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }

        button, .iconbtn, .primary-btn, .suggest-btn {
          cursor: pointer !important;
          border-radius: 11px !important;
          font-weight: 600 !important;
          transition: transform 0.14s ease, box-shadow 0.14s ease !important;
        }

        button:active {
          transform: scale(0.98) !important;
        }

        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #ffffff !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 9px 14px !important;
          box-shadow: 0 6px 16px rgba(255, 106, 0, 0.2) !important;
        }

        .iconbtn, #btnAddRecipe, #btnAskAi {
          background: #f1f2f8 !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.18) !important;
          padding: 8px 12px !important;
        }

        #btnGenerateMore {
          background: #ede9fe !important;
          color: #5b21b6 !important;
          border: 1px solid rgba(124, 58, 237, 0.3) !important;
          padding: 8px 13px !important;
        }

        .recipes-grid, #recipes {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)) !important;
          gap: 14px !important;
          margin-top: 12px !important;
        }

        .recipe-card {
          position: relative !important;
          background: #ffffff !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06) !important;
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
          color: #181824 !important;
        }

        .recipe-card:nth-child(3n + 1) {
          border-top: 3px solid #ff4d8d !important;
        }
        .recipe-card:nth-child(3n + 2) {
          border-top: 3px solid #ffb703 !important;
        }
        .recipe-card:nth-child(3n) {
          border-top: 3px solid #9d4edd !important;
        }

        .recipe-del-btn {
          position: absolute !important;
          top: 10px !important;
          right: 10px !important;
          width: 28px !important;
          height: 28px !important;
          border-radius: 999px !important;
          background: rgba(239, 68, 68, 0.12) !important;
          color: #dc2626 !important;
          border: 1px solid rgba(220, 38, 38, 0.3) !important;
        }

        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(15, 23, 42, 0.45) !important;
          backdrop-filter: blur(6px) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }

        .modal-card {
          background: #ffffff !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.15) !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 490px !important;
          width: 100% !important;
          max-height: 88vh !important;
          overflow-y: auto !important;
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.18) !important;
        }

        .modal-head {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 12px !important;
          padding-bottom: 10px !important;
          margin-bottom: 14px !important;
          border-bottom: 1px solid rgba(24, 24, 36, 0.1) !important;
        }

        .scan-stack { display: flex !important; flex-direction: column !important; gap: 12px !important; }
        .scan-section {
          background: #f8f9fc !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          border-radius: 12px !important;
          padding: 12px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }
        .scan-field-label {
          display: flex !important;
          flex-direction: column !important;
          gap: 6px !important;
          font-size: 12.5px !important;
          font-weight: 600 !important;
          color: #333348 !important;
        }
        .scan-toolbar { display: flex !important; align-items: center !important; gap: 8px !important; flex-wrap: wrap !important; }
        .scan-btn-secondary {
          background: #ffffff !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.22) !important;
          padding: 8px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-btn-primary {
          background: linear-gradient(95deg, #ff3b7f 0%, #ffb703 100%) !important;
          color: #ffffff !important;
          border: none !important;
          padding: 9px 14px !important;
          font-size: 13px !important;
          font-weight: 800 !important;
          flex: 1 !important;
        }
        .scan-btn-ghost {
          background: transparent !important;
          color: #47475e !important;
          border: 1px solid rgba(24, 24, 36, 0.2) !important;
          padding: 9px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-footer { display: flex !important; align-items: center !important; gap: 10px !important; margin-top: 4px !important; }
        .scan-status { font-size: 12px !important; color: #52526b !important; min-height: 16px !important; }

        .mpd-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .mpd-list { display: flex; flex-direction: column; gap: 10px; }
        .mpd-item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          background: #f8f9fc;
          border: 1px solid rgba(24, 24, 36, 0.12);
          color: #181824;
        }
        .mpd-cancel-btn {
          background: rgba(239, 68, 68, 0.12) !important;
          color: #dc2626 !important;
          border: 1px solid rgba(220, 38, 38, 0.35) !important;
          padding: 6px 10px !important;
          font-size: 12px !important;
        }

        #bottomNav {
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          background: rgba(255, 255, 255, 0.95) !important;
          backdrop-filter: blur(12px) !important;
          border-top: 1px solid rgba(24, 24, 36, 0.12) !important;
          display: flex !important;
          justify-content: space-around !important;
          padding: 8px 6px !important;
          z-index: 50 !important;
        }

        .bottom-btn {
          background: transparent !important;
          border: none !important;
          color: #52526b !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          font-size: 11.5px !important;
          padding: 4px 8px !important;
        }

        .bottom-btn.active {
          color: #db2777 !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {}
  };

  injectVibrantStyles();

  const LANGS = ["en", "de", "fr", "it", "tr", "ar"];

  const TEXTS = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "ASSISTANT CUISINE INTELLIGENT", "ASSISTENTE CUCINA", "AKILLI MUTFAK ASİSTANI", "مساعد الطبخ الذكي"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تريد أن تطبخ اليوم؟"],
    ingPh: ["Enter ingredients, a national cuisine, or a dessert (e.g. Ethiopian, Italian, chocolate cake)", "Zutaten, Landesküche oder Dessert eingeben (z. B. Äthiopisch, Italienisch, Schokokuchen)", "Entrez des ingrédients, une cuisine ou un dessert...", "Inserisci ingredienti, una cucina o un dolce...", "Malzeme, ülke mutfağı veya tatlı girin...", "أدخل المكونات أو مطبخ دولة أو حلوى..."],
    suggestBtn: ["Show recipe suggestions", "Rezeptvorschläge anzeigen", "Voir des suggestions", "Mostra suggerimenti", "Tarif önerilerini göster", "عرض الاقتراحات"],
    dietLabel: ["Diet", "Ernährung", "Régime", "Dieta", "Diyet", "النظام الغذائي"],
    timeLabel: ["Max time", "Max. Zeit", "Temps max.", "Tempo max.", "Maks. süre", "الحد الأقصى للوقت"],
    catLabel: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    recipesTitle: ["Recipes & meals", "Rezepte & Gerichte", "Recettes et plats", "Ricette e piatti", "Tarifler ve yemekler", "الوصفات والأطباق"],
    askAiBtn: ["Ask AI", "KI fragen", "Demander à l'IA", "Chiedi all'IA", "Yapay Zekaya Sor", "اسأل الذكاء"],
    generateMore: ["Generate More", "Mehr generieren", "Générer plus", "Genera altre", "Daha fazla üret", "توليد المزيد"],
    addCustomRecipe: ["+ Custom recipe", "+ Eigenes Rezept", "+ Recette perso", "+ Ricetta", "+ Özel tarif", "+ وصفة مخصصة"],
    detailsCook: ["Details & cook", "Details & kochen", "Détails et cuisiner", "Dettagli e cucina", "Detaylar ve pişir", "التفاصيل والطهي"],
    ingredientsLbl: ["Ingredients", "Zutaten", "Ingrédients", "Ingredienti", "Malzemeler", "المكونات"],
    stepsLbl: ["Preparation", "Zubereitung", "Préparation", "Preparazione", "Hazırlanışı", "طريقة التحضير"],
    scanTitle: ["AI Scan", "KI-Scan", "Scan IA", "Scansione IA", "YZ Tarama", "مسح ذكي"],
    scanBannerTitle: ["AI Ingredient & Dish Scan", "KI-Zutaten- & Gericht-Scan", "Scan IA Ingrédients & Plats", "Scansione IA Ingredienti", "YZ Malzeme & Yemek Tarama", "المسح الذكي للمكونات والأطباق"],
    scanBannerSub: ["Snap a photo or pick an image to spot ingredients and generate recipes right away.", "Mache ein Foto oder wähle ein Bild, um Zutaten zu erkennen und Rezepte zu erstellen.", "Prenez une photo ou choisissez une image pour générer des recettes.", "Scatta o scegli una foto per generare ricette.", "Fotoğraf çekin veya görsel seçerek tarif oluşturun.", "التقط صورة أو اختر ملفاً لإنشاء وصفات فوراً."],
    scanBannerBtn: ["📷 Open AI Scan", "📷 KI-Scan öffnen", "📷 Ouvrir Scan IA", "📷 Apri Scansione IA", "📷 YZ Taramayı Aç", "📷 فتح المسح الذكي"],
    timerTitle: ["Timers", "Timer", "Minuteurs", "Timer", "Zamanlayıcı", "المؤقتات"],
    shoppingTitle: ["Shopping List", "Einkaufsliste", "Liste de courses", "Lista della spesa", "Alışveriş Listesi", "قائمة التسوق"],
    shopPh: ["Add item (e.g. onions, 2 kg potatoes)", "Artikel eingeben (z. B. Zwiebeln, 2 kg Kartoffeln)", "Ajouter un article...", "Aggiungi articolo...", "Ürün ekleyin...", "أضف عنصراً..."],
    copy: ["Copy", "Kopieren", "Copier", "Copia", "Kopyala", "نسخ"],
    clearDone: ["Clear done", "Erledigte löschen", "Supprimer faits", "Rimuovi completati", "Tamamlananları sil", "حذف المكتمل"],
    clear: ["Clear", "Leeren", "Effacer", "Svuota", "Temizle", "مسح"],
    plannerTitle: ["Meal Plan", "Wochenplan", "Planning repas", "Piano pasti", "Yemek Planı", "خطة الوجبات"],
    plannerDesc: ["Type a custom meal or select a recipe for any day.", "Gib ein eigenes Gericht ein oder wähle ein Rezept für jeden Tag.", "Saisissez un repas ou choisissez une recette.", "Inserisci un pasto o scegli una ricetta.", "Her gün bir yemek yazın veya tarif seçin.", "اكتب وجبة أو اختر وصفة لأي يوم."],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    action: ["Action", "Aktion", "Action", "Azione", "İşlem", "إجراء"],
    communityHint: ["Save your own cooking notes and tips.", "Speichere eigene Kochtipps und Notizen.", "Enregistrez vos notes de cuisine.", "Salva i tuoi appunti di cucina.", "Kendi pişirme notlarınızı kaydedin.", "احفظ ملاحظاتك ونصائحك."],
    add: ["Add", "Hinzufügen", "Ajouter", "Aggiungi", "Ekle", "إضافة"],
    item: ["Item", "Artikel", "Article", "Articolo", "Ürün", "العنصر"],
    qty: ["Qty", "Menge", "Qté", "Qtà", "Miktar", "الكمية"],
    cat: ["Category", "Kategorie", "Catégorie", "Categoria", "Kategori", "الفئة"],
    addPantry: ["+ Add item", "+ Eintrag", "+ Ajouter", "+ Aggiungi", "+ Ekle", "+ إضافة"],
    addPost: ["+ New note", "+ Neue Notiz", "+ Nouvelle note", "+ Nuova nota", "+ Yeni not", "+ ملاحظة جديدة"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (saved locally)", "Gemini API-Key (lokal gespeichert)", "Clé API Gemini", "Chiave API Gemini", "Gemini API Anahtarı", "مفتاح Gemini API"],
    geminiKeyPh: ["AIzaSy... (optional)", "AIzaSy... (optional)", "AIzaSy...", "AIzaSy...", "AIzaSy...", "AIzaSy..."]
  };

  const DESSERT_MATCH = /\b(dessert|desserts|nachtisch|süß|suess|sweet|sweets|cake|kuchen|torte|tart|pie|pudding|brownie|brownies|cookie|cookies|keks|kekse|tiramisu|baklava|pancake|pancakes|pfannkuchen|crepe|crepes|crêpe|mousse|pastry|gebäck|ice cream|eis|parfait|cheesecake|käsekuchen|churros|flan|gelato|sorbet)\b/i;

  const isDessertRequest = text => {
    const selectedCat = $("cuisine")?.value || "";
    if (selectedCat === "Dessert") return true;
    return DESSERT_MATCH.test(String(text || ""));
  };

  const CUISINE_PACKS = {
    dessert: {
      match: DESSERT_MATCH,
      en: {
        mains: ["Dark Chocolate Fondant", "Vanilla Bean Panna Cotta", "Warm Apple Cinnamon Crumble", "Honey Pistachio Baklava", "Crispy Cinnamon Churros", "Berry Mascarpone Parfait", "Caramelized Banana Crepes", "Lemon Ricotta Tart"],
        sides: ["Fresh Strawberries & Blueberries", "Whipped Mascarpone Cream", "Roasted Almonds & Honey", "Warm Dark Chocolate Sauce", "Caramelized Apples & Raisins", "Toasted Pistachios & Orange Zest"],
        finishes: ["Vanilla Bean & Cinnamon", "Powdered Sugar & Mint", "Warm Honey Drizzle", "Dark Cocoa & Sea Salt", "Lemon Zest & Berry Compote", "Toasted Hazelnuts & Cream"],
        styles: [
          { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Prepare ${a} gently over medium heat or in a preheated 180 °C (350 °F) oven for 14–18 minutes until golden and fragrant, then layer with ${b} and ${f}.` },
          { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Chilled ${a} & ${b} (${f})`, cook: (a, b, f) => `Whisk and layer ${a} with ${b} into chilled serving glasses, let set for 10 minutes, and garnish with ${f}.` },
          { emoji: "🍫", cat: "Dessert", time: 20, kcal: 450, title: (a, b, f) => `Warm ${a} & ${b} Delight (${f})`, cook: (a, b, f) => `Warm ${a} and ${b} gently in a pan or baking dish for 8–12 minutes until glossy and tender, finishing with ${f}.` },
          { emoji: "🥞", cat: "Dessert", time: 18, kcal: 390, title: (a, b, f) => `Golden ${a} topped with ${b} & ${f}`, cook: (a, b, f) => `Cook ${a} in a lightly buttered pan over medium heat for 2–3 minutes per side until golden, then top with ${b} and ${f}.` }
        ]
      },
      de: {
        mains: ["Schokoladen-Küchlein", "Vanille-Panna-Cotta", "Warmer Apfel-Zimt-Crumble", "Honig-Pistazien-Baklava", "Knusprige Zimt-Churros", "Beeren-Mascarpone-Schichtdessert", "Karamellisierte Bananen-Crêpes", "Zitronen-Ricotta-Tarte"],
        sides: ["Frische Erdbeeren & Blaubeeren", "Aufgeschlagene Mascarpone-Creme", "Geröstete Mandeln & Honig", "Warme Zartbitterschokolade", "Karamellisierte Äpfel & Zimt", "Geröstete Pistazien & Orangenschale"],
        finishes: ["Vanille & Zimt", "Puderzucker & Frischer Minze", "Warmem Blütenhonig", "Dunklem Kakao & Meersalz", "Zitronenschale & Beerenkompott", "Gerösteten Haselnüssen"],
        styles: [
          { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} bei 180 °C im Ofen oder sanft in der Pfanne 14–18 Minuten goldbraun backen bzw. garen und mit ${b} sowie ${f} anrichten.` },
          { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, title: (a, b, f) => `Cremiges ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} locker verrühren, in Gläser schichten, kurz kalt stellen und mit ${f} verfeinern.` },
          { emoji: "🍫", cat: "Dessert", time: 20, kcal: 450, title: (a, b, f) => `Warmes ${a} mit ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} bei sanfter Hitze 8–12 Minuten erwärmen, bis alles zart und aromatisch ist, und mit ${f} servieren.` },
          { emoji: "🥞", cat: "Dessert", time: 18, kcal: 390, title: (a, b, f) => `Goldbraunes ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} in einer leicht gebutterten Pfanne von beiden Seiten 2–3 Minuten goldgelb ausbacken und mit ${b} sowie ${f} toppen.` }
        ]
      }
    },
    mexican: {
      match: /\b(mexican|mexikanisch|mexiko|taco|tacos|burrito|burritos|quesadilla|quesadillas|enchilada|enchiladas|fajita|fajitas|guacamole|salsa|nachos|tortilla|tortillas|jalapeno|jalapeño|chipotle)\b/i,
      en: {
        mains: ["Chicken Tacos", "Black Bean Quesadillas", "Beef Fajitas", "Crispy Potato Taquitos", "Chorizo & Pepper Skillet", "Corn & Bean Enchiladas", "Chipotle Rice Bowl", "Grilled Bell Pepper Tacos"],
        sides: ["Charred Corn & Lime Salsa", "Smoky Black Beans", "Cilantro Lime Rice", "Creamy Avocado & Tomato", "Spiced Pinto Beans", "Roasted Poblano & Onion"],
        finishes: ["Fresh Cilantro & Lime", "Smoked Paprika & Cumin", "Pickled Jalapeño & Salsa", "Crumbled Cheese & Lime", "Roasted Garlic & Oregano", "Green Salsa & Coriander"],
        styles: [
          { emoji: "🌮", cat: "Quick & easy", time: 20, kcal: 420, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Warm tortillas or a heavy skillet over medium-high heat, sear ${a} and ${b} for 6–8 minutes until lightly charred, and spoon over ${f}.` },
          { emoji: "🌯", cat: "Comfort", time: 25, kcal: 480, title: (a, b, f) => `Loaded ${a} & ${b} (${f})`, cook: (a, b, f) => `Cook ${a} and ${b} in a skillet for 7–9 minutes with warm spices, wrap or layer generously, and finish with ${f}.` },
          { emoji: "🔥", cat: "Comfort", time: 28, kcal: 450, title: (a, b, f) => `Char-Grilled ${a} with ${b} & ${f}`, cook: (a, b, f) => `Sear ${a} and ${b} on high heat for 5–7 minutes until smoky edges form, then toss with ${b} and ${f}.` },
          { emoji: "🥗", cat: "Quick & easy", time: 16, kcal: 360, title: (a, b, f) => `Zesty ${a} & ${b} Bowl (${f})`, cook: (a, b, f) => `Warm ${a} and ${b} in a pan for 4–6 minutes, then assemble in bowls topped with ${f}.` }
        ]
      },
      de: {
        mains: ["Hähnchen-Tacos", "Schwarze-Bohnen-Quesadillas", "Rindfleisch-Fajitas", "Knusprige Kartoffel-Taquitos", "Paprika- & Bohnen-Pfanne", "Mais- & Bohnen-Enchiladas", "Chipotle-Reis-Schale", "Geröstete Paprika-Tacos"],
        sides: ["Gerösteter Mais & Limette", "Würzige Schwarze Bohnen", "Koriander-Limetten-Reis", "Avocado-Tomaten-Salat", "Gewürzte Bohnen", "Geschmorte Zwiebeln & Paprika"],
        finishes: ["Frischem Koriander & Limette", "Geräuchertem Paprika & Kreuzkümmel", "Jalapeño & Salsa", "Frischem Käse & Limette", "Knoblauch & Oregano", "Grüner Salsa & Kräutern"],
        styles: [
          { emoji: "🌮", cat: "Quick & easy", time: 20, kcal: 420, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `Eine Pfanne bei mittelhoher Hitze erhitzen, ${a} und ${b} 6–8 Minuten anbraten, bis leichte Röstaromen entstehen, und mit ${f} verfeinern.` },
          { emoji: "🌯", cat: "Comfort", time: 25, kcal: 480, title: (a, b, f) => `Gefüllte ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} in der Pfanne 7–9 Minuten kräftig anbraten, Tortillas erwärmen und mit ${f} anrichten.` },
          { emoji: "🔥", cat: "Comfort", time: 28, kcal: 450, title: (a, b, f) => `Kräftig angebratene ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} 5–7 Minuten scharf anbraten, mit ${b} vermengen und mit ${f} abschmecken.` },
          { emoji: "🥗", cat: "Quick & easy", time: 16, kcal: 360, title: (a, b, f) => `Frische ${a}- & ${b}-Schale (${f})`, cook: (a, b, f) => `${a} und ${b} 4–6 Minuten in der Pfanne erwärmen und in Schalen mit ${f} servieren.` }
        ]
      }
    },
    asian: {
      match: /\b(asian|asiatisch|asien|thai|thailändisch|chinese|chinesisch|japanese|japanisch|korean|koreanisch|vietnamese|vietnamesisch|ramen|wok|teriyaki|pho|dim sum|noodles)\b/i,
      en: {
        mains: ["Ginger Garlic Stir-Fry", "Teriyaki Glazed Chicken", "Noodle Wok Skillet", "Crispy Tofu & Greens", "Coconut Curry Bowl", "Soy Garlic Beef & Peppers", "Jasmine Rice Wok Toss", "Sweet Chili Vegetable Pan"],
        sides: ["Bok Choy & Snap Peas", "Steamed Jasmine Rice", "Shredded Cabbage & Carrot", "Mushrooms & Scallions", "Edamame & Peppers", "Baby Spinach & Garlic"],
        finishes: ["Ginger, Garlic & Soy Glaze", "Fresh Lime & Chili Flakes", "Roasted Peanuts & Herbs", "Spring Onion & Garlic", "Mild Coconut & Lemongrass", "Cracked Pepper & Lime"],
        styles: [
          { emoji: "🍜", cat: "Quick & easy", time: 18, kcal: 410, title: (a, b, f) => `${a} with ${b} & ${f}`, cook: (a, b, f) => `Heat oil in a wok or large skillet over high heat, toss ${a} and ${b} briskly for 5–7 minutes, and finish with ${f}.` },
          { emoji: "🥢", cat: "Quick & easy", time: 20, kcal: 430, title: (a, b, f) => `Wok-Seared ${a} & ${b} (${f})`, cook: (a, b, f) => `Sear ${a} first for 3 minutes, add ${b} for another 4 minutes so it stays crisp-tender, and coat with ${f}.` },
          { emoji: "🍲", cat: "Comfort", time: 26, kcal: 460, title: (a, b, f) => `Savory ${a} & ${b} Bowl (${f})`, cook: (a, b, f) => `Sauté ${a} and ${b} briefly, add a splash of broth or sauce to simmer for 6–8 minutes, and top with ${f}.` }
        ]
      },
      de: {
        mains: ["Ingwer-Knoblauch-Wokpfanne", "Teriyaki-Hähnchenpfanne", "Nudel-Wokpfanne", "Knuspriges Tofu & Gemüse", "Kokos-Curry-Schale", "Soja-Knoblauch-Rindfleisch", "Jasminreis-Wokgericht", "Süß-würzige Gemüsepfanne"],
        sides: ["Pak Choi & Zuckerschoten", "Gedämpfter Jasminreis", "Karotten & Weißkohl", "Champignons & Frühlingszwiebeln", "Paprika & Lauchzwiebeln", "Spinat & Knoblauch"],
        finishes: ["Ingwer, Knoblauch & Soja", "Limette & milder Chili", "Gerösteten Erdnüssen & Kräutern", "Frühlingszwiebeln & Knoblauch", "Milder Kokosnote & Kräutern", "Schwarzem Pfeffer & Limette"],
        styles: [
          { emoji: "🍜", cat: "Quick & easy", time: 18, kcal: 410, title: (a, b, f) => `${a} mit ${b} & ${f}`, cook: (a, b, f) => `Wok oder Pfanne stark erhitzen, ${a} und ${b} 5–7 Minuten unter Rühren braten und mit ${f} verfeinern.` },
          { emoji: "🥢", cat: "Quick & easy", time: 20, kcal: 430, title: (a, b, f) => `Wok-Gebratenes ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} 3 Minuten anbraten, ${b} 4 Minuten bissfest mitgaren und mit ${f} abschmecken.` },
          { emoji: "🍲", cat: "Comfort", time: 26, kcal: 460, title: (a, b, f) => `Aromatische ${a}- & ${b}-Schale (${f})`, cook: (a, b, f) => `${a} und ${b} kurz anbraten, mit wenig Brühe 6–8 Minuten sanft garen und mit ${f} anrichten.` }
        ]
      }
    },
    italian: {
      match: /\b(italian|italienisch|italien|pasta|risotto|lasagna|lasagne|gnocchi|minestrone|caprese|pesto|marinara|bolognese|parmigiana|bruschetta)\b/i,
      en: {
        mains: ["Garlic Herb Spaghetti", "Creamy Mushroom Risotto", "Tomato Basil Penne", "Chicken Piccata Skillet", "Baked Eggplant Parmigiana", "Tuscan White Bean Stew", "Pan-Seared Gnocchi", "Roasted Pepper & Zucchini Pasta"],
        sides: ["San Marzano Tomatoes & Basil", "Roasted Garlic & Olive Oil", "Baby Spinach & Pine Nuts", "Caramelized Onions & Olives", "Cannellini Beans & Rosemary", "Cherry Tomatoes & Arugula"],
        finishes: ["Fresh Basil & Parmesan", "Extra Virgin Olive Oil & Garlic", "Oregano & Cracked Pepper", "Lemon Zest & Flat-Leaf Parsley", "Toasted Pine Nuts & Herbs", "Balsamic Glaze & Basil"],
        styles: [
          { emoji: "🍝", cat: "Comfort", time: 22, kcal: 490, title: (a, b, f) => `Tuscan ${a} with ${b} & ${f}`, cook: (a, b, f) => `Sauté ${a} and ${b} gently in olive oil for 7–9 minutes, toss with a splash of cooking water, and finish with ${f}.` },
          { emoji: "🍅", cat: "Quick & easy", time: 18, kcal: 420, title: (a, b, f) => `Rustic ${a} & ${b} (${f})`, cook: (a, b, f) => `Simmer ${a} with ${b} over medium heat for 8–10 minutes until rich and aromatic, then top with ${f}.` },
          { emoji: "🧀", cat: "Comfort", time: 30, kcal: 540, title: (a, b, f) => `Oven-Baked ${a} & ${b} (${f})`, cook: (a, b, f) => `Layer ${a} and ${b} in a baking dish and bake at 195 °C (385 °F) for 14–16 minutes until golden, garnished with ${f}.` }
        ]
      },
      de: {
        mains: ["Knoblauch-Kräuter-Spaghetti", "Cremiges Pilz-Risotto", "Tomaten-Basilikum-Penne", "Toskanische Hähnchenpfanne", "Überbackene Auberginen", "Toskanischer Bohneneintopf", "Gebratene Gnocchi-Pfanne", "Paprika-Zucchini-Pasta"],
        sides: ["Strauchtomaten & Basilikum", "Gerösteter Knoblauch & Olivenöl", "Blattspinat & Pinienkerne", "Geschmorte Zwiebeln & Oliven", "Weiße Bohnen & Rosmarin", "Kirschtomaten & Rucola"],
        finishes: ["Frischem Basilikum & Parmesan", "Olivenöl & Knoblauch", "Oregano & Schwarzem Pfeffer", "Zitronenschale & Petersilie", "Gerösteten Pinienkernen", "Balsamico & Basilikum"],
        styles: [
          { emoji: "🍝", cat: "Comfort", time: 22, kcal: 490, title: (a, b, f) => `Toskanische ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} in Olivenöl 7–9 Minuten sanft schwenken, etwas Kochwasser zugeben und mit ${f} verfeinern.` },
          { emoji: "🍅", cat: "Quick & easy", time: 18, kcal: 420, title: (a, b, f) => `Rustikales ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} mit ${b} bei mittlerer Hitze 8–10 Minuten aromareich köcheln lassen und mit ${f} anrichten.` },
          { emoji: "🧀", cat: "Comfort", time: 30, kcal: 540, title: (a, b, f) => `Überbackenes ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} in einer Form bei 195 °C ca. 14–16 Minuten goldbraun backen und mit ${f} servieren.` }
        ]
      }
    },
    indian: {
      match: /\b(indian|indisch|indien|masala|tikka|biryani|dal|dahl|korma|vindaloo|paneer|samosa|naan|tandoori|curry)\b/i,
      en: {
        mains: ["Chicken Tikka Skillet", "Red Lentil Tadka Dal", "Chickpea Chana Masala", "Spiced Potato & Pea Aloo", "Creamy Vegetable Korma", "Basmati Jeera Rice Pilaf", "Paneer & Pepper Kadai", "Spinach & Garlic Saag"],
        sides: ["Cumin Basmati Rice", "Spiced Chickpeas & Tomato", "Roasted Cauliflower & Peas", "Caramelized Onion & Ginger", "Warm Lentils & Turmeric", "Sautéed Spinach & Garlic"],
        finishes: ["Garam Masala & Fresh Cilantro", "Toasted Cumin & Ginger", "Fresh Lemon & Coriander", "Mild Curry & Fenugreek", "Garlic Tadka & Herbs", "Coconut & Crushed Pepper"],
        styles: [
          { emoji: "🍛", cat: "Comfort", time: 28, kcal: 470, title: (a, b, f) => `Aromatic ${a} with ${b} & ${f}`, cook: (a, b, f) => `Bloom warm spices in oil for 30 seconds, simmer ${a} and ${b} for 12–15 minutes until rich, and finish with ${f}.` },
          { emoji: "🥘", cat: "Comfort", time: 25, kcal: 440, title: (a, b, f) => `Spiced ${a} & ${b} Masala (${f})`, cook: (a, b, f) => `Sauté ${a} and ${b} over medium heat for 10–12 minutes with tomato and aromatics, garnished with ${f}.` },
          { emoji: "🍚", cat: "Quick & easy", time: 20, kcal: 410, title: (a, b, f) => `Fragrant ${a} & ${b} Bowl (${f})`, cook: (a, b, f) => `Toss ${a} and ${b} in a wide pan for 7–9 minutes until fragrant and tender, topped with ${f}.` }
        ]
      },
      de: {
        mains: ["Hähnchen-Tikka-Pfanne", "Rote-Linsen-Dal", "Kichererbsen-Chana-Masala", "Gewürzte Kartoffel-Erbsen-Pfanne", "Cremiges Gemüse-Korma", "Duftender Basmati-Pilaw", "Paprika-Gewürz-Pfanne", "Spinat-Knoblauch-Saag"],
        sides: ["Kreuzkümmel-Basmatireis", "Gewürzte Kichererbsen & Tomate", "Gerösteter Blumenkohl & Erbsen", "Zwiebeln, Ingwer & Knoblauch", "Gelbe Linsen & Kurkuma", "Geschmorter Spinat"],
        finishes: ["Garam Masala & Frischem Koriander", "Geröstetem Kreuzkümmel & Ingwer", "Zitrone & Koriander", "Mildem Curry & Kräutern", "Knoblauch-Gewürzöl", "Kokos & Schwarzem Pfeffer"],
        styles: [
          { emoji: "🍛", cat: "Comfort", time: 28, kcal: 470, title: (a, b, f) => `Würziges ${a} mit ${b} & ${f}`, cook: (a, b, f) => `Gewürze kurz in Öl anrösten, ${a} und ${b} 12–15 Minuten sanft köcheln lassen und mit ${f} abrunden.` },
          { emoji: "🥘", cat: "Comfort", time: 25, kcal: 440, title: (a, b, f) => `Aromatisches ${a}- & ${b}-Masala (${f})`, cook: (a, b, f) => `${a} und ${b} bei mittlerer Hitze 10–12 Minuten schmoren und mit ${f} servieren.` },
          { emoji: "🍚", cat: "Quick & easy", time: 20, kcal: 410, title: (a, b, f) => `Duftende ${a}- & ${b}-Schale (${f})`, cook: (a, b, f) => `${a} und ${b} in der Pfanne 7–9 Minuten anbraten und mit ${f} verfeinern.` }
        ]
      }
    },
    african: {
      match: /\b(african|afrikanisch|afrika|ethiopian|äthiopisch|eritrean|eritreisch|injera|berbere|mitmita|shiro|doro wat|kitfo|nigerian|nigeria|jollof|egusi|suya|plantain|ghana|ghanaian|moroccan|marokkanisch|tagine|tajine|couscous|peri peri)\b/i,
      en: {
        mains: ["Berbere Spiced Lentil Wat", "Spiced Chicken & Onion Stew", "Roasted Greens & Spiced Chickpeas", "Smoky Jollof Rice", "Sweet Fried Plantains & Beans", "Moroccan Chickpea Tagine", "Herbed Couscous & Roasted Veg", "Ginger Garlic Beef & Peppers"],
        sides: ["Spiced Collard Greens (Gomen)", "Caramelized Sweet Plantains", "Roasted Bell Peppers & Onions", "Stewed Lentils & Tomatoes", "Saffron & Herb Couscous", "Tomato & Onion Relish"],
        finishes: ["Berbere Spice & Fresh Ginger", "Garlic, Ginger & Cardamom", "Fresh Cilantro & Lemon", "Thyme, Bay Leaf & Smoked Paprika", "Cracked Pepper & Herbs", "Fresh Parsley & Olive Oil"],
        styles: [
          { emoji: "🍲", cat: "Comfort", time: 32, kcal: 495, title: (a, b, f) => `Rich ${a} with ${b} & ${f}`, cook: (a, b, f) => `Simmer ${a} and ${b} in a rich spiced onion-tomato base for 14–18 minutes until deeply flavorful, finished with ${f}.` },
          { emoji: "🔥", cat: "Comfort", time: 26, kcal: 460, title: (a, b, f) => `Spiced ${a} & ${b} (${f})`, cook: (a, b, f) => `Sear ${a} and ${b} over medium-high heat for 8–10 minutes until caramelized, and garnish with ${f}.` },
          { emoji: "🥘", cat: "Quick & easy", time: 22, kcal: 430, title: (a, b, f) => `Savory ${a} & ${b} Platter (${f})`, cook: (a, b, f) => `Cook ${a} and ${b} together in a wide skillet for 9–11 minutes, tossing with ${f} before serving.` }
        ]
      },
      de: {
        mains: ["Berbere-Gewürz-Linsentopf", "Würziger Hähnchen-Zwiebel-Eintopf", "Geschmorter Blattkohl & Kichererbsen", "Rauchiger Jollof-Reis", "Gebratene Kochbananen & Bohnen", "Marokkanische Kichererbsen-Tajine", "Kräuter-Couscous & Ofengemüse", "Ingwer-Knoblauch-Rindfleisch"],
        sides: ["Gewürzter Blattkohl", "Karamellisierte Kochbananen", "Geröstete Paprika & Zwiebeln", "Geschmorte Linsen & Tomaten", "Kräuter-Couscous", "Würzige Tomaten-Zwiebel-Sauce"],
        finishes: ["Berbere-Gewürz & Frischem Ingwer", "Knoblauch, Ingwer & Kardamom", "Frischem Koriander & Zitrone", "Thymian, Lorbeer & Paprika", "Schwarzem Pfeffer & Kräutern", "Petersilie & Olivenöl"],
        styles: [
          { emoji: "🍲", cat: "Comfort", time: 32, kcal: 495, title: (a, b, f) => `Aromatischer ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} in einer würzigen Zwiebel-Tomaten-Basis 14–18 Minuten schmoren und mit ${f} verfeinern.` },
          { emoji: "🔥", cat: "Comfort", time: 26, kcal: 460, title: (a, b, f) => `Gewürztes ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} bei mittelhoher Hitze 8–10 Minuten kräftig anbraten und mit ${f} anrichten.` },
          { emoji: "🥘", cat: "Quick & easy", time: 22, kcal: 430, title: (a, b, f) => `Herzhafte ${a}- & ${b}-Platte (${f})`, cook: (a, b, f) => `${a} und ${b} in der Pfanne 9–11 Minuten garen und vor dem Servieren mit ${f} abschmecken.` }
        ]
      }
    },
    mediterranean: {
      match: /\b(mediterranean|mediterran|greek|griechisch|griechenland|turkish|türkisch|türkei|lebanese|libanesisch|arab|arabisch|falafel|hummus|shawarma|kebab|tzatziki|souvlaki|halloumi|meze)\b/i,
      en: {
        mains: ["Herb-Grilled Chicken Souvlaki", "Crispy Chickpea Falafel Bowl", "Seared Halloumi & Roasted Veg", "Lemon Oregano Potatoes & Chicken", "Turkish Spiced Beef Skillet", "Stuffed Bell Peppers & Rice", "Mediterranean Lentil & Feta Salad", "Garlic Herb Zucchini & Chickpeas"],
        sides: ["Cucumber, Tomato & Olive Salad", "Lemon Herb Rice Pilaf", "Warm Chickpeas & Herbs", "Roasted Eggplant & Peppers", "Garlic Yogurt & Dill", "Caramelized Onions & Tomatoes"],
        finishes: ["Oregano, Lemon & Olive Oil", "Fresh Mint, Parsley & Sumac", "Crumbled Feta & Dill", "Garlic & Fresh Herbs", "Fresh Dill & Lemon Zest", "Lemon, Garlic & Parsley"],
        styles: [
          { emoji: "🥙", cat: "Quick & easy", time: 20, kcal: 420, title: (a, b, f) => `Mediterranean ${a} with ${b} & ${f}`, cook: (a, b, f) => `Grill or pan-sear ${a} and ${b} in olive oil for 7–9 minutes until golden, then finish with ${f}.` },
          { emoji: "🥗", cat: "Quick & easy", time: 16, kcal: 370, title: (a, b, f) => `Aegean ${a} & ${b} Bowl (${f})`, cook: (a, b, f) => `Warm ${a} and ${b} briefly for 5–6 minutes and toss in bowls with ${f}.` },
          { emoji: "🍆", cat: "Comfort", time: 28, kcal: 460, title: (a, b, f) => `Roasted ${a} & ${b} Platter (${f})`, cook: (a, b, f) => `Roast ${a} and ${b} at 200 °C (400 °F) for 16–18 minutes until tender, topped with ${f}.` }
        ]
      },
      de: {
        mains: ["Kräuter-Hähnchen-Souvlaki", "Knusprige Falafel-Schale", "Gebratener Halloumi & Gemüse", "Zitronen-Oregano-Kartoffeln", "Türkische Gewürz-Pfanne", "Gefüllte Paprika mit Reis", "Mediterraner Linsen-Salat", "Knoblauch-Zucchini & Kichererbsen"],
        sides: ["Gurken-Tomaten-Oliven-Salat", "Zitronen-Kräuter-Reis", "Warme Kichererbsen & Kräuter", "Geröstete Auberginen & Paprika", "Knoblauch-Joghurt & Dill", "Geschmorte Zwiebeln & Tomaten"],
        finishes: ["Oregano, Zitrone & Olivenöl", "Minze, Petersilie & Zitrone", "Feta & Frischem Dill", "Knoblauch & Frischen Kräutern", "Dill & Zitronenschale", "Zitrone, Knoblauch & Petersilie"],
        styles: [
          { emoji: "🥙", cat: "Quick & easy", time: 20, kcal: 420, title: (a, b, f) => `Mediterranes ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} in Olivenöl 7–9 Minuten goldbraun braten und mit ${f} verfeinern.` },
          { emoji: "🥗", cat: "Quick & easy", time: 16, kcal: 370, title: (a, b, f) => `Ägäische ${a}- & ${b}-Schale (${f})`, cook: (a, b, f) => `${a} und ${b} 5–6 Minuten erwärmen und in Schalen mit ${f} anrichten.` },
          { emoji: "🍆", cat: "Comfort", time: 28, kcal: 460, title: (a, b, f) => `Geröstetes ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} im Ofen bei 200 °C ca. 16–18 Minuten rösten und mit ${f} servieren.` }
        ]
      }
    }
  };

  const NATIONALITY_PATTERNS = [
    /\b(german|deutsch|deutsche|bavarian|bayrisch|austrian|österreichisch|swiss|schweizer|french|französisch|spanish|spanisch|portuguese|portugiesisch|polish|polnisch|hungarian|ungarisch|russian|russisch|ukrainian|ukrainisch|swedish|schwedisch|british|englisch|irish|irisch|american|amerikanisch|brazilian|brasilianisch|peruvian|peruanisch|argentinian|argentinisch|colombian|kolumbianisch|caribbean|karibisch|jamaican|jamaikanisch|filipino|philippinisch|indonesian|indonesisch|malaysian|malaysisch|persian|persisch|iranian|iranisch|egyptian|ägyptisch|kenyan|kenianisch|south african|südafrikanisch)\b/i
  ];

  const extractCustomNationalityLabel = text => {
    const src = String(text || "").trim();
    for (const rx of NATIONALITY_PATTERNS) {
      const m = src.match(rx);
      if (m && m[1]) {
        return m[1].charAt(0).toUpperCase() + m[1].slice(1);
      }
    }
    const phraseMatch = src.match(/^([A-Za-zÀ-ÿ-]{3,24})\s+(?:food|foods|cuisine|dish|dishes|meal|meals|recipe|recipes|küche|essen|gericht|gerichte|rezept|rezepte)$/i);
    if (phraseMatch && phraseMatch[1]) {
      return phraseMatch[1].charAt(0).toUpperCase() + phraseMatch[1].slice(1);
    }
    return null;
  };

  const detectCuisinePack = text => {
    const src = String(text || "");
    if (isDessertRequest(src)) {
      return { type: "pack", key: "dessert" };
    }
    for (const [key, pack] of Object.entries(CUISINE_PACKS)) {
      if (key === "dessert") continue;
      if (pack.match.test(src)) return { type: "pack", key };
    }
    const customLabel = extractCustomNationalityLabel(src);
    if (customLabel) return { type: "dynamic", label: customLabel };
    return null;
  };

  const buildDynamicNationalityPack = (label, outLang) => outLang === "de"
    ? {
        mains: [
          `Traditionelle ${label} Fleisch- & Gemüsepfanne`,
          `Hausgemachter ${label} Eintopf`,
          `Klassisches ${label} Ofengericht`,
          `Herzhafte ${label} Kartoffel- & Kräuterpfanne`,
          `Würziges ${label} Reis- & Gemüsegericht`,
          `Gebratene ${label} Spezialität`
        ],
        sides: [
          "Geschmorten Zwiebeln & Knoblauch",
          "Frischem Marktgemüse",
          "Kräuterkartoffeln",
          "Würzigem Reis",
          "Gerösteten Paprika & Karotten",
          "Frischen Gartenkräutern"
        ],
        finishes: [
          "Regionalen Gewürzen & Kräutern",
          "Knoblauch & Frischer Petersilie",
          "Geröstetem Pfeffer & Zitrone",
          "Aromatischer Kräuterbrühe",
          "Edelsüßpaprika & Thymian",
          "Frischen Kräutern & Butter"
        ],
        styles: [
          { emoji: "🍲", cat: "Comfort", time: 28, kcal: 460, title: (a, b, f) => `${a} mit ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} in einem Topf oder einer tiefen Pfanne 10–12 Minuten sanft schmoren und mit ${f} abschmecken.` },
          { emoji: "🍳", cat: "Quick & easy", time: 22, kcal: 420, title: (a, b, f) => `${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} bei mittelhoher Hitze 7–9 Minuten goldbraun anbraten und mit ${f} verfeinern.` },
          { emoji: "🥘", cat: "Comfort", time: 32, kcal: 485, title: (a, b, f) => `Festliche ${a} mit ${b} & ${f}`, cook: (a, b, f) => `${a} zusammen mit ${b} 12–15 Minuten garen, bis alle Aromen harmonieren, und mit ${f} servieren.` }
        ]
      }
    : {
        mains: [
          `Traditional ${label} Skillet`,
          `Homestyle ${label} Stew`,
          `Classic ${label} Roasted Platter`,
          `Hearty ${label} Potato & Herb Pan`,
          `Spiced ${label} Rice & Vegetable Dish`,
          `Pan-Seared ${label} Specialty`
        ],
        sides: [
          "Caramelized Onions & Garlic",
          "Seasonal Market Vegetables",
          "Herb-Roasted Potatoes",
          "Aromatic Steamed Rice",
          "Roasted Peppers & Carrots",
          "Sautéed Greens & Herbs"
        ],
        finishes: [
          "Regional Spices & Fresh Herbs",
          "Garlic & Flat-Leaf Parsley",
          "Cracked Pepper & Lemon Zest",
          "Savory Herb Broth",
          "Sweet Paprika & Thyme",
          "Fresh Garden Herbs"
        ],
        styles: [
          { emoji: "🍲", cat: "Comfort", time: 28, kcal: 460, title: (a, b, f) => `${a} with ${b} (${f})`, cook: (a, b, f) => `Simmer ${a} and ${b} in a deep pan for 10–12 minutes until tender and rich, then finish with ${f}.` },
          { emoji: "🍳", cat: "Quick & easy", time: 22, kcal: 420, title: (a, b, f) => `${a} & ${b} (${f})`, cook: (a, b, f) => `Sear ${a} and ${b} over medium-high heat for 7–9 minutes until golden, tossing with ${f}.` },
          { emoji: "🥘", cat: "Comfort", time: 32, kcal: 485, title: (a, b, f) => `Authentic ${a} with ${b} & ${f}`, cook: (a, b, f) => `Cook ${a} together with ${b} for 12–15 minutes so the flavors meld, garnished with ${f}.` }
        ]
      };

  const DE_TO_EN = {
    lauch: "Leek",
    knoblauch: "Garlic",
    zwiebeln: "Onions",
    zwiebel: "Onion",
    champignon: "Mushroom",
    champignons: "Mushrooms",
    pilze: "Mushrooms",
    paprika: "Bell pepper",
    tomaten: "Tomatoes",
    tomate: "Tomato",
    nudeln: "Pasta",
    kuerbis: "Pumpkin",
    kurbis: "Pumpkin",
    kürbis: "Pumpkin",
    kartoffeln: "Potatoes",
    kartoffel: "Potato",
    zucchini: "Zucchini",
    sellery: "Celery",
    sellerie: "Celery",
    karotten: "Carrots",
    karotte: "Carrot",
    moehren: "Carrots",
    mohren: "Carrots",
    möhren: "Carrots",
    haehnchen: "Chicken",
    hahnchen: "Chicken",
    hähnchen: "Chicken",
    rindfleisch: "Beef",
    reis: "Rice",
    spinat: "Spinach",
    gurke: "Cucumber",
    brokkoli: "Broccoli",
    linsen: "Lentils",
    bohnen: "Beans",
    kraeuter: "Herbs",
    kräuter: "Herbs",
    kaese: "Cheese",
    kase: "Cheese",
    käse: "Cheese",
    milch: "Milk",
    eier: "Eggs",
    butter: "Butter",
    gemüse: "Vegetables",
    gemuese: "Vegetables",
    schokolade: "Chocolate",
    äpfel: "Apples",
    apfel: "Apple",
    banane: "Banana",
    bananen: "Bananas",
    erdbeeren: "Strawberries",
    zimt: "Cinnamon",
    honig: "Honey",
    "frischen kräutern": "Fresh herbs",
    "schwarzem pfeffer": "Cracked pepper",
    "knoblauchbutter": "Garlic butter",
    "zitronenschale": "Lemon zest",
    "edelsüßpaprika": "Sweet paprika",
    "kräuterbrühe": "Herb broth",
    "petersilie": "Fresh parsley",
    "mildem curry": "Mild curry",
    "thymian": "Thyme",
    "rosmarin": "Rosemary",
    "gerösteten kernen": "Toasted seeds"
  };

  const EN_TO_DE = {
    leek: "Lauch",
    garlic: "Knoblauch",
    onions: "Zwiebeln",
    onion: "Zwiebel",
    mushroom: "Champignon",
    mushrooms: "Champignons",
    "bell pepper": "Paprika",
    tomatoes: "Tomaten",
    tomato: "Tomate",
    pasta: "Nudeln",
    pumpkin: "Kürbis",
    potatoes: "Kartoffeln",
    potato: "Kartoffel",
    zucchini: "Zucchini",
    celery: "Sellerie",
    carrots: "Möhren",
    carrot: "Möhre",
    chicken: "Hähnchen",
    beef: "Rindfleisch",
    rice: "Reis",
    spinach: "Spinat",
    cucumber: "Gurke",
    broccoli: "Brokkoli",
    lentils: "Linsen",
    beans: "Bohnen",
    herbs: "Kräuter",
    cheese: "Käse",
    milk: "Milch",
    eggs: "Eier",
    butter: "Butter",
    vegetables: "Gemüse",
    chocolate: "Schokolade",
    apples: "Äpfel",
    apple: "Apfel",
    banana: "Banane",
    bananas: "Bananen",
    strawberries: "Erdbeeren",
    cinnamon: "Zimt",
    honey: "Honig",
    "fresh herbs": "Frischen Kräutern",
    "cracked pepper": "Schwarzem Pfeffer",
    "garlic butter": "Knoblauchbutter",
    "lemon zest": "Zitronenschale",
    "sweet paprika": "Edelsüßpaprika",
    "herb broth": "Kräuterbrühe",
    "fresh parsley": "Petersilie",
    "mild curry": "Mildem Curry",
    "thyme": "Thymian",
    "rosemary": "Rosmarin",
    "toasted seeds": "Gerösteten Kernen"
  };

  const currentLang = () => {
    const val = $("langSelect")?.value || store.get("mpd_lang") || "en";
    return LANGS.includes(val) ? val : "en";
  };

  const langIdx = () => Math.max(0, LANGS.indexOf(currentLang()));

  const t = key => {
    const arr = TEXTS[key];
    return Array.isArray(arr) ? (arr[langIdx()] ?? arr[0]) : key;
  };

  const resolveOutputLang = () => (currentLang() === "de" ? "de" : "en");

  let toastTimer = null;
  const toast = msg => {
    const el = $("toast");
    if (!el) return;
    el.textContent = String(msg || "");
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 2400);
  };

  const openModal = (title, html) => {
    stopCameraStream();
    const modal = $("modal");
    if (!modal) return;
    if ($("modalTitle")) $("modalTitle").textContent = String(title || "");
    if ($("modalBody")) $("modalBody").innerHTML = String(html || "");
    modal.classList.add("open");
  };

  const closeModal = () => {
    stopCameraStream();
    $("modal")?.classList.remove("open");
  };

  const state = {
    recipes: store.get(RECIPES_STORE_KEY, []) || [],
    seenKeys: new Set(store.get(SEEN_KEYS_STORE_KEY, []) || []),
    seed: Number(store.get(SEED_STORE_KEY, 0)) || 0,
    lastQuery: String(store.get(LAST_QUERY_STORE_KEY, "") || ""),
    plan: store.get("mpd_plan", {}) || {},
    shopping: store.get("mpd_shopping", []) || [],
    pantry: store.get("mpd_pantry", []) || [],
    posts: store.get("mpd_posts", []) || []
  };

  const allRecipes = () => {
    const selectedCat = $("cuisine")?.value || "all";
    if (selectedCat === "all") return state.recipes;
    return state.recipes.filter(r => r.cat === selectedCat);
  };

  const translateIngredient = (rawItem, outLang = resolveOutputLang()) => {
    const trimmed = String(rawItem || "").trim();
    if (!trimmed) return "";
    const low = trimmed.toLowerCase();

    if (outLang === "de") {
      if (EN_TO_DE[low]) return EN_TO_DE[low];
      if (low === "kuerbis" || low === "kurbis") return "Kürbis";
      if (low === "kaese" || low === "kase") return "Käse";
      if (low === "haehnchen" || low === "hahnchen") return "Hähnchen";
      if (low === "moehren" || low === "mohren") return "Möhren";
      return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }

    if (DE_TO_EN[low]) return DE_TO_EN[low];
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  };

  const parseIngredients = (raw, outLang = resolveOutputLang()) => {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return [];

    const chunkDelimiter = /\s*(?:,|;|\n|\r|\b(?:and|und|with|mit)\b)\s*/gi;
    const rawChunks = cleaned.split(chunkDelimiter).map(s => s.trim()).filter(Boolean);

    const expanded = [];
    for (const chunk of rawChunks) {
      const words = chunk.split(/\s+/).filter(Boolean);
      const isDishPhrase = /\b(wie|how|cook|kochen|machen|make|recipe|rezept|soup|suppe|stew|eintopf|pasta|salad|salat)\b/i.test(chunk);
      if (words.length >= 2 && !isDishPhrase) {
        expanded.push(...words);
      } else {
        expanded.push(chunk);
      }
    }

    const seen = new Set();
    return expanded
      .map(item => translateIngredient(item, outLang))
      .filter(p => {
        if (!p) return false;
        const low = p.toLowerCase();
        if (seen.has(low)) return false;
        seen.add(low);
        return true;
      });
  };

  const updateCount = () => {
    const el = $("selectedCount");
    if (!el) return;
    const raw = String($("ingredientInput")?.value || "").trim();
    el.textContent = raw ? String(parseIngredients(raw).length) : "0";
  };

  const buildDetailedSteps = (style, ingA, ingB, fin, pickedIngredients, outLang) => {
    if (outLang === "de") {
      return [
        `1. Vorbereitung: Alle Zutaten (${pickedIngredients.join(", ")}) gründlich abmessen, vorbereiten und griffbereit legen.`,
        `2. Schneiden & Basis: ${ingA} und ${ingB} gleichmäßig vorbereiten, damit Textur und Garzeit perfekt zusammenpassen.`,
        `3. Garen & Zubereitung: ${style.cook(ingA, ingB, fin)} Dabei auf die passende Temperatur achten, damit nichts anbrennt.`,
        `4. Aromen & Verfeinerung: ${fin} einarbeiten, kurz durchziehen lassen und harmonisch abrunden.`,
        `5. Anrichten & Tipp: Frisch auf Tellern oder in Schalen anrichten. Reste gut abgedeckt im Kühlschrank innerhalb von 2 Tagen genießen.`
      ];
    }

    return [
      `1. Prep & mise en place: Measure and prepare all ingredients (${pickedIngredients.join(", ")}) and set them within easy reach.`,
      `2. Portion & base: Prep ${ingA} and ${ingB} evenly so textures and cooking times align smoothly.`,
      `3. Main preparation step: ${style.cook(ingA, ingB, fin)} Keep an eye on heat and timing for best results.`,
      `4. Build flavor & finish: Fold in ${fin} to bring all the flavors and aromas together.`,
      `5. Serve & store: Plate while fresh and at peak texture. Store any leftovers in a sealed container in the fridge and enjoy within 2 days.`
    ];
  };

  const getStyleDefinitions = outLang => outLang === "de"
    ? [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `${a} & ${b} in der Pfanne (${f})`, cook: (a, b, f) => `1–2 EL Öl in einer großen Pfanne bei mittlerer bis hoher Hitze erhitzen und ${a} sowie ${b} etwa 6–8 Minuten anbraten, bis sie leicht gebräunt sind.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Geröstetes ${a} mit ${b} & ${f}`, cook: (a, b, f) => `Den Backofen auf 200 °C Ober-/Unterhitze vorheizen. ${a} und ${b} auf einem Backblech verteilen, leicht ölen und 18–22 Minuten rösten, bis die Ränder goldbraun sind.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Sämiger ${a}-Eintopf mit ${b}`, cook: (a, b, f) => `${a} und ${b} im Topf kurz anrösten, mit ca. 250–300 ml Brühe ablöschen und bei sanfter Hitze 12–15 Minuten köcheln lassen, bis alles zart ist.` },
        { emoji: "🥗", cat: "Quick & easy", time: 15, kcal: 310, title: (a, b, f) => `Frische ${a}- & ${b}-Schale (${f})`, cook: (a, b, f) => `${a} und ${b} in einer Pfanne mit wenig Öl nur 3–5 Minuten kurz anwärmen oder knackig lassen, damit Frische und Biss erhalten bleiben.` },
        { emoji: "🍝", cat: "Comfort", time: 24, kcal: 510, title: (a, b, f) => `Würzige ${a}-Pfanne mit ${b} & ${f}`, cook: (a, b, f) => `${a} und ${b} in der Pfanne 7–9 Minuten garen und bei Bedarf 2–3 EL Kochflüssigkeit oder Brühe zugeben, damit eine leichte Bindung entsteht.` },
        { emoji: "🥣", cat: "Comfort", time: 28, kcal: 340, title: (a, b, f) => `Aromatische ${a}-Suppe mit ${b}`, cook: (a, b, f) => `${a} und ${b} im Topf kurz anschwitzen, mit Brühe auffüllen und 12–15 Minuten sanft simmern lassen, bis die Stücke weich sind.` },
        { emoji: "🧀", cat: "Comfort", time: 32, kcal: 530, title: (a, b, f) => `Überbackenes ${a} & ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} 6 Minuten vorgaren, in eine feuerfeste Form geben und bei 190–200 °C ca. 10–12 Minuten goldgelb überbacken.` },
        { emoji: "⚡", cat: "Quick & easy", time: 15, kcal: 375, title: (a, b, f) => `Schnelle Wok-Idee: ${a} & ${b}`, cook: (a, b, f) => `Wok oder breite Pfanne kräftig erhitzen und ${a} sowie ${b} unter ständigem Schwenken 4–6 Minuten garen, damit sie saftig und bissfest bleiben.` },
        { emoji: "🧅", cat: "Quick & easy", time: 22, kcal: 410, title: (a, b, f) => `Sanft geschmortes ${a} mit ${b}`, cook: (a, b, f) => `${a} und ${b} mit einem Schuss Flüssigkeit und geschlossenem Deckel bei mittlerer Hitze 8–10 Minuten sanft schmoren lassen.` },
        { emoji: "🌿", cat: "Quick & easy", time: 20, kcal: 365, title: (a, b, f) => `Kräuter-gebratenes ${a} mit ${b}`, cook: (a, b, f) => `${a} und ${b} in der Pfanne bei mittelhoher Hitze 6–8 Minuten anbraten, bis leichte Röstaromen entstehen, ohne dass die Zutaten austrocknen.` },
        { emoji: "🥘", cat: "Comfort", time: 28, kcal: 455, title: (a, b, f) => `Pfannengericht: ${a}, ${b} & ${f}`, cook: (a, b, f) => `Festere Stücke zuerst 4 Minuten anbraten, dann die restlichen Stücke hinzufügen und weitere 5–6 Minuten gemeinsam gar ziehen lassen.` },
        { emoji: "✨", cat: "Quick & easy", time: 20, kcal: 405, title: (a, b, f) => `Fein gewürztes ${a} mit ${b} (${f})`, cook: (a, b, f) => `${a} und ${b} schonend bei mittlerer Hitze 6–8 Minuten garen und zwischendurch leicht schwenken, damit die Aromen gleichmäßig haften.` }
      ]
    : [
        { emoji: "🍳", cat: "Quick & easy", time: 18, kcal: 390, title: (a, b, f) => `Skillet ${a} & ${b} with ${f}`, cook: (a, b, f) => `Heat 1–2 tbsp oil in a wide skillet over medium-high heat and sear ${a} and ${b} for 6–8 minutes until lightly browned.` },
        { emoji: "🔥", cat: "Comfort", time: 30, kcal: 440, title: (a, b, f) => `Roasted ${a} with ${b} & ${f}`, cook: (a, b, f) => `Preheat your oven to 200 °C (400 °F). Spread ${a} and ${b} on a baking sheet with a light drizzle of oil and roast for 18–22 minutes until golden at the edges.` },
        { emoji: "🍲", cat: "Comfort", time: 35, kcal: 470, title: (a, b, f) => `Simmered ${a} Stew with ${b}`, cook: (a, b, f) => `Sauté ${a} and ${b} briefly in a pot, pour in about 1 cup (250 ml) broth, and simmer gently for 12–15 minutes until tender.` },
        { emoji: "🥗", cat: "Quick & easy", time: 15, kcal: 310, title: (a, b, f) => `Fresh ${a} & ${b} Bowl (${f})`, cook: (a, b, f) => `Warm ${a} and ${b} in a skillet with a little oil for just 3–5 minutes so they stay crisp, vibrant, and tender.` },
        { emoji: "🍝", cat: "Comfort", time: 24, kcal: 510, title: (a, b, f) => `Savory ${a} Toss with ${b} & ${f}`, cook: (a, b, f) => `Cook ${a} and ${b} in a pan for 7–9 minutes, adding 2–3 tbsp broth or warm water if needed to create a light pan glaze.` },
        { emoji: "🥣", cat: "Comfort", time: 28, kcal: 340, title: (a, b, f) => `Warm ${a} Soup with ${b}`, cook: (a, b, f) => `Soften ${a} and ${b} in a pot with a touch of oil, add stock, and simmer gently for 12–15 minutes until fork-tender.` },
        { emoji: "🧀", cat: "Comfort", time: 32, kcal: 530, title: (a, b, f) => `Baked ${a} & ${b} Gratin (${f})`, cook: (a, b, f) => `Pre-cook ${a} and ${b} for 6 minutes, transfer to an ovenproof dish, and bake at 190–200 °C (375–400 °F) for 10–12 minutes until bubbling.` },
        { emoji: "⚡", cat: "Quick & easy", time: 15, kcal: 375, title: (a, b, f) => `Quick Wok ${a} & ${b} with ${f}`, cook: (a, b, f) => `Bring a wok or large skillet to brisk heat and toss ${a} and ${b} continuously for 4–6 minutes so they stay juicy with crisp texture.` },
        { emoji: "🧅", cat: "Quick & easy", time: 22, kcal: 410, title: (a, b, f) => `Gentle Braised ${a} & ${b} (${f})`, cook: (a, b, f) => `Add ${a} and ${b} to a covered pan with a splash of liquid over medium-low heat and braise for 8–10 minutes until tender.` },
        { emoji: "🌿", cat: "Quick & easy", time: 20, kcal: 365, title: (a, b, f) => `Herb-Seared ${a} with ${b}`, cook: (a, b, f) => `Pan-sear ${a} and ${b} over medium-high heat for 6–8 minutes, turning occasionally to build light roasted color without drying out.` },
        { emoji: "🥘", cat: "Comfort", time: 28, kcal: 455, title: (a, b, f) => `One-Pan ${a}, ${b} & ${f}`, cook: (a, b, f) => `Start the denser pieces for 4 minutes in the pan, then add the remaining pieces and cook together for another 5–6 minutes.` },
        { emoji: "✨", cat: "Quick & easy", time: 20, kcal: 405, title: (a, b, f) => `Spiced ${a} & ${b} with ${f}`, cook: (a, b, f) => `Cook ${a} and ${b} gently over medium heat for 6–8 minutes, tossing periodically so seasonings coat every piece evenly.` }
      ];

  const getFinishes = outLang => outLang === "de"
    ? [
        "Knoblauchbutter", "Frischen Kräutern", "Schwarzem Pfeffer", "Zitronenschale",
        "Edelsüßpaprika", "Kräuterbrühe", "Petersilie", "Mildem Curry",
        "Thymian", "Rosmarin", "Gerösteten Kernen", "Frischem Ingwer"
      ]
    : [
        "Garlic butter", "Fresh herbs", "Cracked pepper", "Lemon zest",
        "Sweet paprika", "Herb broth", "Fresh parsley", "Mild curry",
        "Thyme", "Rosemary", "Toasted seeds", "Fresh ginger"
      ];

  const callGeminiRecipes = async (promptText, outLang, count = 3, avoidTitles = []) => {
    const apiKey = String(store.get("mpd_gemini_key") || "").trim();
    if (!apiKey) return null;

    const langLabel = outLang === "de" ? "German" : "English";
    const wantDessert = isDessertRequest(promptText);
    const catHint = wantDessert
      ? `All recipes MUST be genuine desserts/sweets with "cat":"Dessert".`
      : `If a country, nationality, or regional cuisine is named, generate genuine traditional dishes from that exact country/cuisine.`;
    const avoidStr = avoidTitles.length
      ? `Generate completely fresh, distinct dishes rather than repeating: ${avoidTitles.slice(-18).join(" | ")}.`
      : "";
    const prompt = `Create ${count} distinct, authentic recipes strictly in ${langLabel} matching: "${promptText}". ${catHint} Every title, ingredient, and preparation step MUST be written in ${langLabel}, with 5 detailed, practical cooking steps per recipe (including prep, heat/timing, seasoning/sweetness, and serving/storage). ${avoidStr} Return valid JSON only: {"recipes":[{"title":"...","emoji":"🍽️","time":25,"kcal":450,"cat":"${wantDessert ? "Dessert" : "Quick & easy"}","ingredients":["..."],"steps":["...","...","...","...","..."]}]}`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const rawTxt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
      const i0 = rawTxt.indexOf("{");
      const i1 = rawTxt.lastIndexOf("}");
      if (i0 === -1 || i1 === -1) return null;
      const parsed = JSON.parse(rawTxt.slice(i0, i1 + 1));
      if (!Array.isArray(parsed.recipes) || !parsed.recipes.length) return null;

      return parsed.recipes.slice(0, count).map((item, i) => ({
        id: `ai_${Date.now()}_${state.seed}_${i}_${Math.floor(Math.random() * 999999)}`,
        lang: outLang,
        title: String(item.title || `${promptText} #${i + 1}`).trim(),
        emoji: String(item.emoji || (wantDessert ? "🍰" : "🍽️")).trim(),
        time: Number(item.time) || 25,
        kcal: Number(item.kcal) || 450,
        cat: wantDessert ? "Dessert" : String(item.cat || "Quick & easy").trim(),
        ingredients: Array.isArray(item.ingredients) && item.ingredients.length
          ? item.ingredients.map(x => translateIngredient(x, outLang))
          : parseIngredients(promptText, outLang),
        steps: Array.isArray(item.steps) && item.steps.length ? item.steps.map(String) : []
      }));
    } catch {
      return null;
    }
  };

  const buildRecipeFromParts = (style, ingA, ingB, fin, outLang, cursor) => {
    const pickedIngredients = ingA === ingB ? [ingA, fin] : [ingA, ingB, fin];
    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      ingA,
      ingB,
      fin,
      title: style.title(ingA, ingB, fin),
      emoji: style.emoji,
      time: style.time + ((cursor * 2) % 10),
      kcal: style.kcal + ((cursor * 13) % 75),
      cat: style.cat,
      ingredients: pickedIngredients,
      steps: buildDetailedSteps(style, ingA, ingB, fin, pickedIngredients, outLang)
    };
  };

  const composeDiverseRecipes = (sourceText, outLang, batchSize = 3, startSeed = 0) => {
    const detected = detectCuisinePack(sourceText);
    const cuisinePack = detected
      ? (detected.type === "pack"
          ? CUISINE_PACKS[detected.key]?.[outLang]
          : buildDynamicNationalityPack(detected.label, outLang))
      : null;

    if (cuisinePack) {
      const packId = detected.type === "pack" ? detected.key : detected.label.toLowerCase();
      const styles = cuisinePack.styles.map((s, idx) => ({ ...s, _idx: idx }));
      const mains = cuisinePack.mains;
      const sides = cuisinePack.sides;
      const finishes = cuisinePack.finishes;
      const out = [];
      let cursor = startSeed;
      let safety = 0;

      while (out.length < batchSize && safety < 300) {
        safety++;
        const st = styles[(cursor + safety) % styles.length];
        const ingA = mains[(cursor * 3 + safety) % mains.length];
        const ingB = sides[(cursor * 5 + safety * 2) % sides.length];
        const fin = finishes[(cursor * 7 + safety * 3) % finishes.length];
        const title = st.title(ingA, ingB, fin);
        const uniqueKey = `${outLang}||${packId}||${title.toLowerCase()}||${ingA.toLowerCase()}||${ingB.toLowerCase()}||${fin.toLowerCase()}`;

        cursor++;
        if (state.seenKeys.has(uniqueKey)) continue;
        state.seenKeys.add(uniqueKey);
        out.push(buildRecipeFromParts(st, ingA, ingB, fin, outLang, cursor));
      }

      store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-800));
      return { batch: out, nextSeed: cursor };
    }

    const items = parseIngredients(sourceText, outLang);
    const fallbackWord = outLang === "de" ? "Gemüse" : "Vegetables";
    const list = items.length ? items : [fallbackWord];

    const styles = getStyleDefinitions(outLang).map((s, idx) => ({ ...s, _idx: idx }));
    const finishes = getFinishes(outLang);

    const out = [];
    let cursor = startSeed;
    let safety = 0;

    while (out.length < batchSize && safety < 300) {
      safety++;
      const sIdx = (cursor * 7 + safety * 3) % styles.length;
      const aIdx = (cursor * 3 + safety) % list.length;
      const bOffset = list.length > 1 ? 1 + ((cursor + safety * 2) % (list.length - 1)) : 0;
      const bIdx = (aIdx + bOffset) % list.length;
      const fIdx = (cursor * 5 + safety * 4) % finishes.length;

      const st = styles[sIdx];
      const ingA = list[aIdx];
      const ingB = list[bIdx];
      const fin = finishes[fIdx];

      const title = st.title(ingA, ingB, fin);
      const uniqueKey = `${outLang}||${title.toLowerCase()}||${ingA.toLowerCase()}||${ingB.toLowerCase()}||${fin.toLowerCase()}`;

      if (state.seenKeys.has(uniqueKey)) {
        cursor++;
        continue;
      }

      state.seenKeys.add(uniqueKey);
      cursor++;
      out.push(buildRecipeFromParts(st, ingA, ingB, fin, outLang, cursor));
    }

    store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-800));
    return { batch: out, nextSeed: cursor };
  };

  const convertStoredRecipesToLanguage = outLang => {
    if (!state.recipes.length) return false;
    const styles = getStyleDefinitions(outLang);
    const finishes = getFinishes(outLang);
    let changed = false;

    state.recipes = state.recipes.map((rec, idx) => {
      if (rec.lang === outLang && Array.isArray(rec.steps) && rec.steps.length >= 5) {
        return rec;
      }
      changed = true;
      const stIdx = typeof rec.styleIdx === "number" ? rec.styleIdx % styles.length : idx % styles.length;
      const st = styles[stIdx];
      const rawIngs = Array.isArray(rec.ingredients) && rec.ingredients.length ? rec.ingredients : [rec.ingA || "Vegetables", rec.ingB || "Garlic"];
      const translatedIngs = rawIngs.map(x => translateIngredient(x, outLang));
      const ingA = rec.ingA ? translateIngredient(rec.ingA, outLang) : (translatedIngs[0] || (outLang === "de" ? "Gemüse" : "Vegetables"));
      const ingB = rec.ingB ? translateIngredient(rec.ingB, outLang) : (translatedIngs[1] || ingA);
      const fin = rec.fin ? translateIngredient(rec.fin, outLang) : finishes[idx % finishes.length];
      const pickedIngredients = ingA === ingB ? [ingA, fin] : [ingA, ingB, fin];

      return {
        ...rec,
        lang: outLang,
        styleIdx: stIdx,
        ingA,
        ingB,
        fin,
        title: st.title(ingA, ingB, fin),
        ingredients: pickedIngredients,
        steps: buildDetailedSteps(st, ingA, ingB, fin, pickedIngredients, outLang)
      };
    });

    if (changed) {
      store.set(RECIPES_STORE_KEY, state.recipes);
    }
    return changed;
  };

  const renderRecipes = () => {
    const grid = $("recipes");
    if (!grid) return;
    const list = allRecipes();
    if ($("recipeCount")) $("recipeCount").textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben Zutaten, eine Landesküche oder ein Dessert ein und klicke auf „Rezeptvorschläge anzeigen“." : "Enter ingredients, a national cuisine, or a dessert above and click Show recipe suggestions."}</div></div>`;
      return;
    }

    grid.innerHTML = list.map(r => `
      <article class="recipe-card">
        <button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>
        <div style="font-size:28px;">${r.emoji || "🍽️"}</div>
        <h3 style="margin:0;">${r.title}</h3>
        <div style="font-size:12.5px; opacity:0.8;">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal</div>
        <div style="font-size:13px;"><b>${t("ingredientsLbl")}:</b> ${(r.ingredients || []).join(", ")}</div>
        <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
      </article>
    `).join("");

    grid.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del");
        state.recipes = state.recipes.filter(x => x.id !== id);
        store.set(RECIPES_STORE_KEY, state.recipes);
        renderRecipes();
      });
    });

    grid.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = allRecipes().find(x => x.id === btn.getAttribute("data-open"));
        if (!rec) return;
        const stepsList = Array.isArray(rec.steps)
          ? rec.steps.map(s => `<li style="margin-bottom:6px; line-height:1.45;">${s}</li>`).join("")
          : "";
        openModal(
          `${rec.emoji || "🍽️"} ${rec.title}`,
          `
          <div class="mpd-list">
            <div><b>${t("ingredientsLbl")}:</b> ${(rec.ingredients || []).join(", ")}</div>
            ${stepsList ? `<div><b>${t("stepsLbl")}:</b><ul style="list-style:none; margin:8px 0 0; padding:0;">${stepsList}</ul></div>` : ""}
          </div>
          `
        );
      });
    });
  };

  const generateRecipesForText = async (source, append = false) => {
    const outLang = resolveOutputLang();
    const selectedCat = $("cuisine")?.value || "all";
    const fallbackDessertQuery = selectedCat === "Dessert" ? "Dessert" : "";
    const effectiveSource = String(source || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "") || fallbackDessertQuery;
    if (!effectiveSource) {
      toast(outLang === "de" ? "Bitte zuerst Zutaten, Landesküche oder Dessert eingeben." : "Please enter ingredients, a national cuisine, or a dessert first.");
      return;
    }

    if (!append) {
      state.seenKeys.clear();
      state.seed = 0;
    }

    state.lastQuery = effectiveSource;
    store.set(LAST_QUERY_STORE_KEY, state.lastQuery);

    const avoidTitles = state.recipes.map(r => r.title).filter(Boolean);
    toast(outLang === "de" ? "Neue Rezepte werden erstellt…" : "Generating recipes…");

    const ai = await callGeminiRecipes(effectiveSource, outLang, 3, avoidTitles);
    let batch = [];

    if (ai && ai.length >= 3) {
      batch = ai.slice(0, 3);
      state.seed += batch.length;
    } else {
      const composed = composeDiverseRecipes(effectiveSource, outLang, 3, state.seed);
      batch = composed.batch;
      state.seed = composed.nextSeed;
    }

    store.set(SEED_STORE_KEY, state.seed);
    state.recipes = append ? [...state.recipes, ...batch] : batch;
    store.set(RECIPES_STORE_KEY, state.recipes);

    renderRecipes();
    renderPlannerTab();
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    let pickedFile = null;
    let capturedDataUrl = "";

    openModal(
      t("scanTitle"),
      `
      <div class="scan-stack">
        <div class="scan-section">
          <div class="scan-toolbar">
            <button type="button" class="scan-btn-secondary" id="btnToggleCam">${lang === "de" ? "Kamera starten" : "Start Camera"}</button>
            <button type="button" class="scan-btn-secondary" id="btnSnapCam" style="display:none;">${lang === "de" ? "Foto aufnehmen" : "Capture Photo"}</button>
            <button type="button" class="scan-btn-secondary" id="btnPickFile">${lang === "de" ? "Bilddatei wählen" : "Choose Image"}</button>
            <input id="scanFileInput" type="file" accept="image/*" style="display:none;">
          </div>
          <div id="scanFileName" class="scan-status"></div>
          <video id="scanVideo" autoplay playsinline muted style="display:none; width:100%; max-height:190px; border-radius:10px; background:#050509; object-fit:cover;"></video>
          <canvas id="scanCanvas" style="display:none;"></canvas>
          <div id="scanPreviewWrap" style="display:none;">
            <img id="scanPreviewImg" alt="Preview" style="width:100%; max-height:170px; border-radius:10px; object-fit:cover; display:block;">
          </div>
        </div>

        <label class="scan-field-label">
          <span>${lang === "de" ? "Zutaten, Landesküche oder Dessert (optional)" : "Ingredients, national cuisine, or dessert (optional)"}</span>
          <input id="scanManualIngs" type="text" placeholder="${lang === "de" ? "z. B. Äthiopisch, Schokokuchen, Italienisch" : "e.g. Ethiopian, Chocolate cake, Italian"}">
        </label>

        <label class="scan-field-label">
          <span>${t("geminiKeyLbl")}</span>
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>

        <div id="scanMsg" class="scan-status"></div>

        <div class="scan-footer">
          <button type="button" class="scan-btn-primary" id="btnRunScan">${lang === "de" ? "3 Rezepte erstellen" : "Create 3 Recipes"}</button>
          <button type="button" class="scan-btn-ghost" id="btnCancelScan">${lang === "de" ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );

    const msgEl = $("scanMsg");
    const fileNameEl = $("scanFileName");
    const fileInputEl = $("scanFileInput");
    const toggleCamBtn = $("btnToggleCam");
    const snapCamBtn = $("btnSnapCam");
    const wrapEl = $("scanPreviewWrap");
    const imgEl = $("scanPreviewImg");
    const vidEl = $("scanVideo");
    const canEl = $("scanCanvas");

    const setCamActive = active => {
      if (toggleCamBtn) toggleCamBtn.textContent = active ? (lang === "de" ? "Kamera stoppen" : "Stop Camera") : (lang === "de" ? "Kamera starten" : "Start Camera");
      if (snapCamBtn) snapCamBtn.style.display = active ? "inline-flex" : "none";
      if (vidEl) vidEl.style.display = active ? "block" : "none";
    };

    toggleCamBtn?.addEventListener("click", async () => {
      if (activeCameraStream) {
        stopCameraStream();
        setCamActive(false);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        if (msgEl) msgEl.textContent = lang === "de" ? "Keine Kamera verfügbar; wähle eine Bilddatei." : "No camera available; choose an image file.";
        return;
      }
      try {
        activeCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (vidEl) vidEl.srcObject = activeCameraStream;
        setCamActive(true);
      } catch {
        stopCameraStream();
        setCamActive(false);
        if (msgEl) msgEl.textContent = lang === "de" ? "Kamera blockiert oder nicht vorhanden." : "Camera blocked or unavailable.";
      }
    });

    snapCamBtn?.addEventListener("click", () => {
      if (!vidEl || !canEl || !activeCameraStream) return;
      canEl.width = vidEl.videoWidth || 640;
      canEl.height = vidEl.videoHeight || 480;
      canEl.getContext("2d")?.drawImage(vidEl, 0, 0, canEl.width, canEl.height);
      capturedDataUrl = canEl.toDataURL("image/jpeg", 0.85);
      pickedFile = null;
      if (fileNameEl) fileNameEl.textContent = lang === "de" ? "Foto aufgenommen" : "Photo captured";
      if (imgEl && wrapEl) { imgEl.src = capturedDataUrl; wrapEl.style.display = "block"; }
      stopCameraStream();
      setCamActive(false);
    });

    $("btnPickFile")?.addEventListener("click", () => fileInputEl?.click());
    $("btnCancelScan")?.addEventListener("click", closeModal);

    fileInputEl?.addEventListener("change", ev => {
      pickedFile = ev.target?.files?.[0] || null;
      capturedDataUrl = "";
      if (!pickedFile) return;
      stopCameraStream();
      setCamActive(false);
      if (fileNameEl) fileNameEl.textContent = pickedFile.name;
      if (wrapEl && imgEl) { imgEl.src = URL.createObjectURL(pickedFile); wrapEl.style.display = "block"; }
    });

    $("btnRunScan")?.addEventListener("click", async () => {
      const key = String($("scanKeyInput")?.value || "").trim();
      if (key) store.set("mpd_gemini_key", key);
      else store.del("mpd_gemini_key");

      const outLang = resolveOutputLang();
      const manual = String($("scanManualIngs")?.value || "").trim();
      const fileStem = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const source = manual || fileStem || (capturedDataUrl ? (outLang === "de" ? "Zutaten vom Foto" : "Photo ingredients") : "");

      if (!source && !pickedFile && !capturedDataUrl) {
        if (msgEl) msgEl.textContent = outLang === "de" ? "Bitte Bild wählen/aufnehmen oder Zutaten eingeben." : "Choose/capture an image or enter ingredients.";
        return;
      }

      if (source) {
        state.lastQuery = source;
        store.set(LAST_QUERY_STORE_KEY, state.lastQuery);
      }

      const b64 = capturedDataUrl
        ? capturedDataUrl.split(",")[1] || ""
        : (pickedFile ? await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || "").split(",")[1] || "");
            r.onerror = reject;
            r.readAsDataURL(pickedFile);
          }) : "");

      if (key && b64) {
        try {
          if (msgEl) msgEl.textContent = outLang === "de" ? "KI analysiert Foto…" : "AI analyzing photo…";
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { inlineData: { mimeType: capturedDataUrl ? "image/jpeg" : (pickedFile?.type || "image/jpeg"), data: b64 } },
                    { text: `Identify ingredients in this photo and create 3 distinct recipes strictly in ${outLang === "de" ? "German" : "English"} with 5 detailed cooking steps each. Return JSON: {"recipes":[{"title":"...","emoji":"🥗","time":20,"kcal":420,"cat":"Quick & easy","ingredients":["..."],"steps":["...","...","...","...","..."]}]}` }
                  ]
                }]
              })
            }
          );
          const json = await res.json();
          const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json|```/gi, "").trim();
          const i0 = txt.indexOf("{");
          const i1 = txt.lastIndexOf("}");
          const parsed = i0 !== -1 && i1 !== -1 ? JSON.parse(txt.slice(i0, i1 + 1)) : {};
          if (Array.isArray(parsed.recipes) && parsed.recipes.length) {
            const list = parsed.recipes.slice(0, 3).map((item, idx) => ({
              id: `ai_${Date.now()}_${idx}`,
              lang: outLang,
              title: item.title || `${source} #${idx + 1}`,
              emoji: item.emoji || "🥗",
              time: Number(item.time) || 20,
              kcal: Number(item.kcal) || 420,
              cat: item.cat || "Quick & easy",
              ingredients: Array.isArray(item.ingredients) ? item.ingredients.map(x => translateIngredient(x, outLang)) : parseIngredients(source, outLang),
              steps: Array.isArray(item.steps) ? item.steps.map(String) : []
            }));
            state.recipes = list;
            state.seed = list.length;
            store.set(RECIPES_STORE_KEY, state.recipes);
            store.set(SEED_STORE_KEY, state.seed);
            renderRecipes();
            closeModal();
            return;
          }
        } catch {}
      }

      await generateRecipesForText(source, false);
      closeModal();
    });
  };

  const mountDashboardScanBanner = () => {
    const hero = document.querySelector("#tab-recipes .hero, #tab-recipes .hero-card, #tab-recipes .search-hero, #tab-recipes .card");
    if (!hero) return;

    document.getElementById(SCAN_BANNER_ID)?.remove();

    const banner = document.createElement("div");
    banner.id = SCAN_BANNER_ID;
    banner.innerHTML = `
      <div style="flex:1; min-width:210px;">
        <div style="font-weight:800; font-size:14.5px;">${t("scanBannerTitle")}</div>
        <div style="font-size:12.5px; margin-top:3px;">${t("scanBannerSub")}</div>
      </div>
      <button type="button" class="mpd-scan-cta" id="btnDashboardScan">${t("scanBannerBtn")}</button>
    `;

    hero.appendChild(banner);
    $("btnDashboardScan")?.addEventListener("click", openScanModal);
  };

  const renderPlannerTab = () => {
    const grid = $("week");
    if (!grid) return;
    const lang = currentLang();
    const days = lang === "de"
      ? ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const recs = allRecipes();
    const opts = `<option value="">${lang === "de" ? "— Rezept wählen —" : "— Select recipe —"}</option>` +
      recs.map(r => `<option value="${r.id}">${r.title}</option>`).join("");

    grid.innerHTML = days.map(day => {
      const entry = state.plan?.[day];
      const custom = typeof entry === "string" && !recs.some(r => r.id === entry) ? entry : (entry?.customMeal || "");
      const rec = typeof entry === "string" ? recs.find(r => r.id === entry) : recs.find(r => r.id === entry?.recipeId);
      const shown = custom || (rec ? `${rec.emoji || "🍽️"} ${rec.title}` : "");
      return `
        <div class="card" style="margin-bottom:10px;">
          <div class="mpd-row" style="justify-content:space-between;">
            <b>${day}</b>
            ${shown ? `<button type="button" class="mpd-cancel-btn" data-pdel="${day}">${lang === "de" ? "Abbrechen" : "Cancel"}</button>` : ""}
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <input type="text" data-pinp="${day}" value="${custom}" placeholder="${lang === "de" ? "Eigenes Gericht..." : "Custom meal..."}" style="flex:1;">
            <button type="button" class="primary-btn" data-psave="${day}">${lang === "de" ? "Speichern" : "Save"}</button>
          </div>
          <div class="mpd-row" style="margin-top:8px;">
            <select data-psel="${day}" style="flex:1;">${opts}</select>
          </div>
          ${shown ? `<div class="hint" style="margin-top:6px;">${shown}</div>` : ""}
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-psave]").forEach(btn => {
      btn.addEventListener("click", () => {
        const day = btn.getAttribute("data-psave");
        const val = String(grid.querySelector(`[data-pinp="${day}"]`)?.value || "").trim();
        if (!val) return;
        state.plan[day] = { customMeal: val, recipeId: "" };
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });

    grid.querySelectorAll("[data-psel]").forEach(sel => {
      const day = sel.getAttribute("data-psel");
      const entry = state.plan?.[day];
      sel.value = typeof entry === "string" ? entry : (entry?.recipeId || "");
      sel.addEventListener("change", () => {
        if (sel.value) state.plan[day] = { customMeal: "", recipeId: sel.value };
        else delete state.plan[day];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });

    grid.querySelectorAll("[data-pdel]").forEach(btn => {
      btn.addEventListener("click", () => {
        delete state.plan[btn.getAttribute("data-pdel")];
        store.set("mpd_plan", state.plan);
        renderPlannerTab();
      });
    });
  };

  const renderShoppingTab = () => {
    const el = $("shoppingList");
    if (!el) return;
    el.className = "mpd-list";
    if (!state.shopping.length) {
      el.innerHTML = `<div class="hint">${currentLang() === "de" ? "Noch keine Einträge." : "No items yet."}</div>`;
      return;
    }
    el.innerHTML = state.shopping.map(x => `
      <div class="mpd-item-card">
        <label style="display:flex; gap:8px; align-items:center; flex:1;">
          <input type="checkbox" data-stog="${x.id}" ${x.done ? "checked" : ""}>
          <span style="${x.done ? "text-decoration:line-through; opacity:0.65;" : ""}"><b>${x.name}</b> <small>[${x.cat}]</small></span>
        </label>
        <button type="button" class="mpd-cancel-btn" data-sdel="${x.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button>
      </div>
    `).join("");
    el.querySelectorAll("[data-stog]").forEach(cb => cb.addEventListener("change", () => {
      state.shopping = state.shopping.map(i => i.id === cb.getAttribute("data-stog") ? { ...i, done: cb.checked } : i);
      store.set("mpd_shopping", state.shopping);
      renderShoppingTab();
    }));
    el.querySelectorAll("[data-sdel]").forEach(btn => btn.addEventListener("click", () => {
      state.shopping = state.shopping.filter(i => i.id !== btn.getAttribute("data-sdel"));
      store.set("mpd_shopping", state.shopping);
      renderShoppingTab();
    }));
  };

  const renderPantryTab = () => {
    const tb = $("pantryList");
    if (!tb) return;
    if (!state.pantry.length) {
      tb.innerHTML = `<tr><td colspan="4" class="hint">${currentLang() === "de" ? "Noch keine Vorräte." : "No pantry items."}</td></tr>`;
      return;
    }
    tb.innerHTML = state.pantry.map(p => `
      <tr>
        <td><b>${p.name}</b></td>
        <td>${p.qty}</td>
        <td>${p.cat}</td>
        <td><button type="button" class="mpd-cancel-btn" data-ndel="${p.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button></td>
      </tr>
    `).join("");
    tb.querySelectorAll("[data-ndel]").forEach(btn => btn.addEventListener("click", () => {
      state.pantry = state.pantry.filter(i => i.id !== btn.getAttribute("data-ndel"));
      store.set("mpd_pantry", state.pantry);
      renderPantryTab();
    }));
  };

  const renderTipsTab = () => {
    const box = $("posts");
    if (!box) return;
    if (!state.posts.length) {
      box.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Noch keine Notizen." : "No notes yet."}</div></div>`;
      return;
    }
    box.innerHTML = state.posts.map(n => `
      <div class="mpd-item-card">
        <span>${n.text}</span>
        <button type="button" class="mpd-cancel-btn" data-tdel="${n.id}">${currentLang() === "de" ? "Löschen" : "Cancel"}</button>
      </div>
    `).join("");
    box.querySelectorAll("[data-tdel]").forEach(btn => btn.addEventListener("click", () => {
      state.posts = state.posts.filter(i => i.id !== btn.getAttribute("data-tdel"));
      store.set("mpd_posts", state.posts);
      renderTipsTab();
    }));
  };

  const applyTranslations = () => {
    const lang = currentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(el => {
      const k = el.getAttribute("data-t");
      if (k && TEXTS[k]) el.textContent = t(k);
    });
    document.querySelectorAll("[data-t-ph]").forEach(el => {
      const k = el.getAttribute("data-t-ph");
      if (k && TEXTS[k]) el.setAttribute("placeholder", t(k));
    });
  };

  const populateFilters = () => {
    const lang = currentLang();
    const fill = (sel, items) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = items.map(o => `<option value="${o.v}">${o.l}</option>`).join("");
      if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
    };
    fill($("diet"), [
      { v: "all", l: lang === "de" ? "Alle" : "All diets" },
      { v: "Vegetarian", l: lang === "de" ? "Vegetarisch" : "Vegetarian" },
      { v: "Vegan", l: "Vegan" }
    ]);
    fill($("time"), [
      { v: "all", l: lang === "de" ? "Beliebig" : "Any time" },
      { v: "15", l: "≤ 15 min" },
      { v: "30", l: "≤ 30 min" }
    ]);
    fill($("cuisine"), [
      { v: "all", l: lang === "de" ? "Alle" : "All categories" },
      { v: "Quick & easy", l: lang === "de" ? "Schnell" : "Quick & easy" },
      { v: "Comfort", l: "Comfort" },
      { v: "Dessert", l: "Dessert" }
    ]);
  };

  const switchTab = tab => {
    document.body.setAttribute("data-tab", tab);
    document.querySelectorAll(".tab").forEach(sec => sec.classList.toggle("active", sec.id === `tab-${tab}`));
    renderBottomNav();
    renderPlannerTab();
    renderShoppingTab();
    renderPantryTab();
    renderTipsTab();
  };

  const renderBottomNav = () => {
    const nav = $("bottomNav");
    if (!nav) return;
    const active = document.body.getAttribute("data-tab") || "recipes";
    const tabs = [
      ["recipes", "🍽️", t("navRecipes")],
      ["weekly", "📅", t("navPlan")],
      ["shopping", "🛒", t("navShop")],
      ["pantry", "🥫", t("navPantry")],
      ["community", "💡", t("navTips")]
    ];
    nav.innerHTML = tabs.map(([id, icon, lbl]) => `
      <button type="button" class="bottom-btn ${id === active ? "active" : ""}" data-nav="${id}">
        <span>${icon}</span>
        <span>${lbl}</span>
      </button>
    `).join("");
    nav.querySelectorAll("[data-nav]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.getAttribute("data-nav"))));
  };

  const bindEvents = () => {
    $("langSelect")?.addEventListener("change", () => {
      const selected = $("langSelect").value;
      store.set("mpd_lang", selected);
      convertStoredRecipesToLanguage(resolveOutputLang());
      refreshAll();
    });

    $("cuisine")?.addEventListener("change", () => {
      renderRecipes();
    });

    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
    themeBtn?.addEventListener("click", () => {
      toggleTheme();
    });

    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });

    $("ingredientInput")?.addEventListener("input", () => {
      updateCount();
    });
    $("ingredientInput")?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        const src = String($("ingredientInput")?.value || "").trim();
        if (src) generateRecipesForText(src, false);
      }
    });
    $("btnGenerate")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim();
      const selectedCat = $("cuisine")?.value || "all";
      if (!src && selectedCat !== "Dessert") {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten, Landesküche oder Dessert eingeben." : "Please enter ingredients, a national cuisine, or a dessert first.");
        return;
      }
      generateRecipesForText(src, false);
    });
    $("btnGenerateMore")?.addEventListener("click", () => {
      const src = String($("ingredientInput")?.value || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "");
      if (!src) {
        toast(currentLang() === "de" ? "Bitte zuerst ein Gericht, eine Küche oder Dessert suchen." : "Search a dish, cuisine, or dessert first.");
        return;
      }
      generateRecipesForText(src, true);
    });

    $("btnAskAi")?.addEventListener("click", () => {
      const q = window.prompt(currentLang() === "de" ? "Zutaten, Landesküche oder Dessert eingeben:" : "Enter ingredients, national cuisine, or dessert:");
      if (q && q.trim()) {
        if ($("ingredientInput")) $("ingredientInput").value = q.trim();
        updateCount();
        generateRecipesForText(q.trim(), false);
      }
    });

    $("btnScan")?.addEventListener("click", openScanModal);
    $("btnCameraInline")?.addEventListener("click", openScanModal);

    $("btnAddShop")?.addEventListener("click", () => {
      const name = String($("shopInput")?.value || "").trim();
      if (!name) return;
      state.shopping.unshift({ id: `s_${Date.now()}`, name, cat: $("shopCat")?.value || "General", done: false });
      store.set("mpd_shopping", state.shopping);
      if ($("shopInput")) $("shopInput").value = "";
      renderShoppingTab();
    });

    $("btnAddPantry")?.addEventListener("click", () => {
      const name = window.prompt(currentLang() === "de" ? "Artikelname:" : "Item name:");
      if (!name || !name.trim()) return;
      state.pantry.unshift({ id: `p_${Date.now()}`, name: name.trim(), qty: "1", cat: "Pantry" });
      store.set("mpd_pantry", state.pantry);
      renderPantryTab();
    });

    $("btnAddPost")?.addEventListener("click", () => {
      const text = window.prompt(currentLang() === "de" ? "Kochtipp oder Notiz:" : "Cooking tip or note:");
      if (!text || !text.trim()) return;
      state.posts.unshift({ id: `t_${Date.now()}`, text: text.trim() });
      store.set("mpd_posts", state.posts);
      renderTipsTab();
    });
  };

  const runSafe = fn => {
    try {
      fn();
    } catch {}
  };

  const refreshAll = () => {
    runSafe(injectVibrantStyles);
    runSafe(applyTranslations);
    runSafe(populateFilters);
    runSafe(mountDashboardScanBanner);
    runSafe(() => convertStoredRecipesToLanguage(resolveOutputLang()));
    runSafe(updateCount);
    runSafe(renderRecipes);
    runSafe(renderBottomNav);
    runSafe(renderPlannerTab);
    runSafe(renderShoppingTab);
    runSafe(renderPantryTab);
    runSafe(renderTipsTab);
  };

  const init = () => {
    runSafe(() => applyThemeClass(getSavedTheme()));
    runSafe(injectVibrantStyles);
    runSafe(bindEvents);
    refreshAll();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
