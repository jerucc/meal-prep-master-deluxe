(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v26";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v26";
  const SEED_STORE_KEY = "mpd_recipe_seed_v26";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v26";
  const LANG_STORE_KEY = "mpd_lang";
  const THEME_STORE_KEY = "mpd_theme";
  const STYLE_ID = "mpd_vibrant_glass_theme";
  const SCAN_BANNER_ID = "mpd_dashboard_scan_banner";
  const WEEKLY_OVERVIEW_ID = "mpd_weekly_menu_overview";
  const VISION_MODEL = "gemini-2.5-flash";

  let activeCameraStream = null;
  const stopCameraStream = () => {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach(trk => trk.stop());
      } catch {}
      activeCameraStream = null;
    }
  };

  let timerInterval = null;
  let timerRemainingSec = 10 * 60;
  let timerRunning = false;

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
        :root, :root.dark, .dark { color-scheme: dark; }
        html, body {
          background-color: #05050a !important;
          background-image:
            radial-gradient(circle at 12% 8%, rgba(255, 59, 129, 0.24) 0%, transparent 42%),
            radial-gradient(circle at 88% 14%, rgba(157, 78, 221, 0.25) 0%, transparent 45%),
            radial-gradient(circle at 50% 85%, rgba(255, 159, 0, 0.14) 0%, transparent 50%) !important;
          color: #f8f7fc !important;
          margin: 0 !important;
          padding-bottom: 84px !important;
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
          flex-wrap: wrap !important;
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
        #${WEEKLY_OVERVIEW_ID} {
          margin-top: 12px !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
          background: rgba(18, 14, 34, 0.92) !important;
          border: 1px solid rgba(255, 183, 3, 0.45) !important;
        }
        .mpd-week-grid {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) !important;
          gap: 10px !important;
          margin-top: 10px !important;
        }
        .mpd-week-day {
          background: rgba(255, 255, 255, 0.04) !important;
          border: 1px solid rgba(255, 92, 147, 0.28) !important;
          border-radius: 12px !important;
          padding: 10px 12px !important;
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
        }
        input[type="text"], input[type="number"], input[type="password"], select, textarea {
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
        }
        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #0b0704 !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 10px 16px !important;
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
          border: 1px solid rgba(255, 92, 147, 0.32) !important;
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
        }
        .recipe-card:nth-child(3n + 1) { border-top: 3px solid #ff4d8d !important; }
        .recipe-card:nth-child(3n + 2) { border-top: 3px solid #ffb703 !important; }
        .recipe-card:nth-child(3n) { border-top: 3px solid #9d4edd !important; }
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
        #week {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)) !important;
          gap: 14px !important;
          align-items: stretch !important;
        }
        #week .card {
          min-width: 0 !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          gap: 10px !important;
          margin-bottom: 0 !important;
        }
        #week input[type="text"],
        #week select {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 100% !important;
          text-overflow: ellipsis !important;
          overflow: hidden !important;
          white-space: nowrap !important;
        }
        .mpd-plan-form {
          display: flex !important;
          gap: 8px !important;
          align-items: center !important;
          width: 100% !important;
        }
        .mpd-plan-form input {
          flex: 1 1 auto !important;
          min-width: 0 !important;
        }
        .mpd-plan-form button {
          flex: 0 0 auto !important;
          padding: 9px 14px !important;
        }
        .mpd-clear-btn {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #d8d0ea !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          padding: 4px 10px !important;
          font-size: 11.5px !important;
          border-radius: 999px !important;
        }
        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(3, 3, 8, 0.85) !important;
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
          max-width: 520px !important;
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
        .mpd-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
        .mpd-chip {
          background: rgba(255, 183, 3, 0.16);
          color: #ffd166;
          border: 1px solid rgba(255, 183, 3, 0.45);
          border-radius: 999px;
          padding: 3px 10px;
          font-size: 12px;
          font-weight: 600;
        }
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
        .mpd-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: rgba(157, 78, 221, 0.22);
          color: #e4ccff;
          border: 1px solid rgba(199, 125, 255, 0.35);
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
        .bottom-btn.active { color: #ff5c93 !important; }
        #toast {
          position: fixed !important;
          bottom: 72px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          background: #1a1228 !important;
          color: #fff !important;
          border: 1px solid #ff4d8d !important;
          padding: 8px 16px !important;
          border-radius: 12px !important;
          z-index: 1000 !important;
        }
      `
        : `
        :root, :root.light, .light { color-scheme: light; }
        html, body {
          background-color: #f6f7fb !important;
          color: #181824 !important;
          margin: 0 !important;
          padding-bottom: 84px !important;
          overflow-x: hidden !important;
        }
        .tab { display: none !important; }
        .tab.active { display: block !important; }
        header, .topbar, .app-header {
          background: rgba(255, 255, 255, 0.92) !important;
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
          background: #f3e8ff !important;
          border: 1px solid rgba(157, 78, 221, 0.28) !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
        }
        #${WEEKLY_OVERVIEW_ID} {
          margin-top: 12px !important;
          border-radius: 16px !important;
          padding: 14px 16px !important;
          background: #fffbeb !important;
          border: 1px solid rgba(245, 158, 11, 0.35) !important;
          color: #181824 !important;
        }
        .mpd-week-grid {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) !important;
          gap: 10px !important;
          margin-top: 10px !important;
        }
        .mpd-week-day {
          background: #ffffff !important;
          border: 1px solid rgba(24, 24, 36, 0.12) !important;
          border-radius: 12px !important;
          padding: 10px 12px !important;
        }
        .mpd-scan-cta {
          background: linear-gradient(95deg, #ff3b7f 0%, #9d4edd 100%) !important;
          color: #ffffff !important;
          border: none !important;
          padding: 10px 16px !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          border-radius: 12px !important;
        }
        input[type="text"], input[type="number"], input[type="password"], select, textarea {
          background-color: #ffffff !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.22) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }
        #btnGenerate, .suggest-btn, .primary-btn {
          background: linear-gradient(95deg, #ff3b7f 0%, #ff7b00 55%, #ffb703 100%) !important;
          color: #ffffff !important;
          font-weight: 800 !important;
          border: none !important;
          padding: 10px 16px !important;
          border-radius: 11px !important;
        }
        .iconbtn, #btnAddRecipe, #btnAskAi, #btnGenerateMore {
          background: #f1f2f8 !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.18) !important;
          padding: 8px 12px !important;
          border-radius: 11px !important;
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
          border-radius: 18px !important;
          padding: 15px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 8px !important;
          color: #181824 !important;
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
        #week {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)) !important;
          gap: 14px !important;
          align-items: stretch !important;
        }
        #week .card {
          min-width: 0 !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          gap: 10px !important;
          margin-bottom: 0 !important;
        }
        #week input[type="text"],
        #week select {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 100% !important;
          text-overflow: ellipsis !important;
          overflow: hidden !important;
          white-space: nowrap !important;
        }
        .mpd-plan-form {
          display: flex !important;
          gap: 8px !important;
          align-items: center !important;
          width: 100% !important;
        }
        .mpd-plan-form input {
          flex: 1 1 auto !important;
          min-width: 0 !important;
        }
        .mpd-plan-form button {
          flex: 0 0 auto !important;
          padding: 9px 14px !important;
        }
        .mpd-clear-btn {
          background: rgba(24, 24, 36, 0.06) !important;
          color: #52526b !important;
          border: 1px solid rgba(24, 24, 36, 0.18) !important;
          padding: 4px 10px !important;
          font-size: 11.5px !important;
          border-radius: 999px !important;
        }
        .modal {
          display: none !important;
          position: fixed !important;
          inset: 0 !important;
          z-index: 999 !important;
          background: rgba(15, 23, 42, 0.45) !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 16px !important;
        }
        .modal.open { display: flex !important; }
        .modal-card {
          background: #ffffff !important;
          color: #181824 !important;
          border-radius: 18px !important;
          padding: 18px !important;
          max-width: 520px !important;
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
          border-bottom: 1px solid rgba(24, 24, 36, 0.1) !important;
        }
        .scan-stack { display: flex !important; flex-direction: column !important; gap: 12px !important; }
        .scan-section {
          background: #f8f9fc !important;
          border: 1px solid rgba(24, 24, 36, 0.1) !important;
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
        }
        .scan-btn-secondary {
          background: #f1f2f8 !important;
          color: #181824 !important;
          border: 1px solid rgba(24, 24, 36, 0.18) !important;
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
          color: #52526b !important;
          border: 1px solid rgba(24, 24, 36, 0.2) !important;
          padding: 9px 12px !important;
          font-size: 12.5px !important;
        }
        .scan-footer { display: flex !important; align-items: center !important; gap: 10px !important; margin-top: 4px !important; }
        .scan-status { font-size: 12px !important; opacity: 0.78 !important; min-height: 16px !important; }
        .mpd-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
        .mpd-chip {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #f59e0b;
          border-radius: 999px;
          padding: 3px 10px;
          font-size: 12px;
          font-weight: 600;
        }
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
          border: 1px solid rgba(24, 24, 36, 0.1);
        }
        .mpd-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: #ede9fe;
          color: #5b21b6;
        }
        .mpd-cancel-btn {
          background: rgba(239, 68, 68, 0.12) !important;
          color: #dc2626 !important;
          border: 1px solid rgba(220, 38, 38, 0.3) !important;
          padding: 6px 10px !important;
          font-size: 12px !important;
        }
        #bottomNav {
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          background: rgba(255, 255, 255, 0.95) !important;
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
        .bottom-btn.active { color: #db2777 !important; }
        #toast {
          position: fixed !important;
          bottom: 72px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          background: #1a1228 !important;
          color: #fff !important;
          border: 1px solid #ff4d8d !important;
          padding: 8px 16px !important;
          border-radius: 12px !important;
          z-index: 1000 !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    } catch {}
  };

  injectVibrantStyles();

  const LANGS = ["en", "de", "fr", "it", "tr", "ar"];

  const normalizeLangCode = raw => {
    const v = String(raw || "").trim().toLowerCase();
    if (!v) return "";
    if (v === "de" || v.startsWith("de-") || v.includes("deutsch") || v.includes("german")) return "de";
    if (v === "en" || v.startsWith("en-") || v.includes("english") || v.includes("englisch")) return "en";
    if (v === "fr" || v.startsWith("fr-") || v.includes("french") || v.includes("franz")) return "fr";
    if (v === "it" || v.startsWith("it-") || v.includes("italian") || v.includes("ital")) return "it";
    if (v === "tr" || v.startsWith("tr-") || v.includes("turkish") || v.includes("türk")) return "tr";
    if (v === "ar" || v.startsWith("ar-") || v.includes("arabic") || v.includes("arab")) return "ar";
    return LANGS.includes(v) ? v : "";
  };

  const getLangSelect = () => {
    if ($("langSelect")) return $("langSelect");
    const selects = [...document.querySelectorAll("select")];
    return selects.find(s => {
      const idOrName = `${s.id || ""} ${s.name || ""} ${s.getAttribute("aria-label") || ""}`.toLowerCase();
      if (idOrName.includes("lang") || idOrName.includes("sprache")) return true;
      const texts = [...s.options].map(o => `${o.value} ${o.textContent}`).join(" ").toLowerCase();
      return texts.includes("deutsch") || texts.includes("english");
    }) || null;
  };

  const TEXTS = {
    subtitle: ["YOUR INTELLIGENT KITCHEN ASSISTANT", "DEIN INTELLIGENTER KÜCHENASSISTENT", "ASSISTANT CUISINE INTELLIGENT", "ASSISTENTE CUCINA", "AKILLI MUTFAK ASİSTANI", "مساعد الطبخ الذكي"],
    heroTitle: ["What would you like to cook today?", "Was möchtest du heute kochen?", "Que souhaitez-vous cuisiner ?", "Cosa vorresti cucinare oggi?", "Bugün ne pişirmek istersiniz?", "ماذا تريد أن تطبخ اليوم؟"],
    ingPh: ["Enter all ingredients to use (e.g. pumpkin, leek, carrots, zucchini)", "Alle Zutaten eingeben (z. B. Kürbis, Lauch, Möhren, Zucchini)", "Entrez tous les ingrédients...", "Inserisci tutti gli ingredienti...", "Tüm malzemeleri girin...", "أدخل جميع المكونات..."],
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
    plannerTitle: ["Meal Plan", "Wochenplan", "Planning repas", "Piano pasti", "Yemek Planı", "خطة الوجبات"],
    pantryTitle: ["Pantry", "Vorrat", "Garde-manger", "Dispensa", "Kiler", "المخزون"],
    communityTitle: ["Kitchen Tips & Notes", "Küchentipps & Notizen", "Astuces et notes", "Consigli e note", "Mutfak İpuçları", "نصائح وملاحظات"],
    navRecipes: ["Recipes", "Rezepte", "Recettes", "Ricette", "Tarifler", "الوصفات"],
    navPlan: ["Plan", "Plan", "Plan", "Piano", "Plan", "الخطة"],
    navShop: ["Shop", "Einkauf", "Courses", "Spesa", "Market", "التسوق"],
    navPantry: ["Pantry", "Vorrat", "Stock", "Dispensa", "Kiler", "المخزون"],
    navTips: ["Tips", "Tipps", "Astuces", "Consigli", "İpuçları", "نصائح"],
    geminiKeyLbl: ["Gemini API Key (saved locally)", "Gemini API-Key (lokal gespeichert)", "Clé API Gemini", "Chiave API Gemini", "Gemini API Anahtarı", "مفتاح Gemini API"],
    geminiKeyPh: ["AIzaSy... (recommended for camera vision)", "AIzaSy... (empfohlen für Kamera-Erkennung)", "AIzaSy...", "AIzaSy...", "AIzaSy...", "AIzaSy..."]
  };

  const DESSERT_MATCH = /\b(dessert|desserts|nachtisch|süß|suess|sweet|sweets|cake|kuchen|torte|tart|pie|pudding|brownie|brownies|cookie|cookies|keks|kekse|tiramisu|baklava|pancake|pancakes|pfannkuchen|crepe|crepes|crêpe|mousse|pastry|gebäck|ice cream|eis|parfait|cheesecake|käsekuchen|churros|flan|gelato|sorbet)\b/i;
  const SAUCE_MATCH = /\b(sauce|sauces|soße|soßen|sos|soslar|dip|dips|dressing|dressings|gravy|bratensoße|salsa|pesto|marinade|aioli|vinaigrette|bechamel|béchamel)\b/i;
  const WEEKLY_PLAN_MATCH = /\b(weekly\s*(menu|meal)\s*plan|meal\s*plan|menu\s*plan|week\s*menu|week\s*plan|wochen\s*e+s+n*s?\s*plan|wochenplan|wochenmenü|wochenmenue|essensplan)\b/i;

  const WEEKLY_PLAN_MEALS = {
    en: [
      { day: "Monday", title: "Garlic Herb Chicken & Broccoli", emoji: "🍗", time: 28, kcal: 460, cat: "Comfort", ingredients: ["Chicken breast", "Broccoli", "Garlic", "Olive oil", "Thyme"], steps: ["1. Prep: Gather chicken breast, broccoli, garlic, olive oil, and thyme.", "2. Cut evenly: Cut broccoli into florets and slice chicken evenly.", "3. Cook: Sear chicken in olive oil and thyme for 6 minutes, add garlic and broccoli, and cook 14–16 minutes until done.", "4. Finish & serve: Season with salt and pepper and serve warm."] },
      { day: "Tuesday", title: "Tomato Pasta & Baby Spinach", emoji: "🍝", time: 20, kcal: 440, cat: "Quick & easy", ingredients: ["Pasta", "Tomatoes", "Spinach", "Garlic", "Fresh herbs"], steps: ["1. Prep: Gather pasta, tomatoes, spinach, garlic, and fresh herbs.", "2. Cut evenly: Dice tomatoes and mince garlic.", "3. Cook: Boil pasta until al dente; simmer tomatoes and garlic 8 minutes and fold in spinach until wilted.", "4. Finish & serve: Toss pasta with sauce and top with fresh herbs."] },
      { day: "Wednesday", title: "Pumpkin, Leek & Potato Skillet", emoji: "🎃", time: 25, kcal: 410, cat: "Comfort", ingredients: ["Pumpkin", "Leek", "Potatoes", "Butter", "Garlic"], steps: ["1. Prep: Gather pumpkin, leek, potatoes, butter, and garlic.", "2. Cut evenly: Cube pumpkin and potatoes; slice leek into rings.", "3. Cook: Pan-sear potatoes and pumpkin 8 minutes, add leek and garlic, and cook 10–12 minutes until golden.", "4. Finish & serve: Finish with butter and serve warm."] },
      { day: "Thursday", title: "Bell Pepper, Zucchini & Rice Bowl", emoji: "🍚", time: 22, kcal: 430, cat: "Quick & easy", ingredients: ["Rice", "Bell pepper", "Zucchini", "Onions", "Toasted sesame"], steps: ["1. Prep: Gather rice, bell pepper, zucchini, onions, and toasted sesame.", "2. Cut evenly: Dice bell pepper, zucchini, and onions into bite-sized pieces.", "3. Cook: Cook rice and sauté onions, bell pepper, and zucchini in a skillet for 8–10 minutes.", "4. Finish & serve: Spoon over rice and sprinkle with toasted sesame."] },
      { day: "Friday", title: "Mushroom, Onion & Herb Omelette", emoji: "🍳", time: 15, kcal: 370, cat: "Quick & easy", ingredients: ["Eggs", "Mushrooms", "Onions", "Butter", "Fresh parsley"], steps: ["1. Prep: Gather eggs, mushrooms, onions, butter, and fresh parsley.", "2. Cut evenly: Slice mushrooms and finely chop onions and parsley.", "3. Cook: Sauté onions and mushrooms in butter 5 minutes, pour beaten eggs over top, and cook gently until set.", "4. Finish & serve: Garnish with fresh parsley and serve."] },
      { day: "Saturday", title: "Hearty Lentil, Carrot & Celery Stew", emoji: "🍲", time: 32, kcal: 450, cat: "Comfort", ingredients: ["Lentils", "Carrots", "Celery", "Onions", "Mild curry"], steps: ["1. Prep: Gather lentils, carrots, celery, onions, and mild curry.", "2. Cut evenly: Dice carrots, celery, and onions evenly.", "3. Cook: Sauté carrots, celery, onions, and mild curry 4 minutes, add lentils and broth, and simmer 20 minutes.", "4. Finish & serve: Adjust seasoning and serve hot."] },
      { day: "Sunday", title: "Oven-Roasted Root Vegetables & Herbs", emoji: "🥗", time: 30, kcal: 390, cat: "Comfort", ingredients: ["Potatoes", "Carrots", "Bell pepper", "Olive oil", "Lemon zest"], steps: ["1. Prep: Gather potatoes, carrots, bell pepper, olive oil, and lemon zest.", "2. Cut evenly: Cut vegetables into even chunks.", "3. Cook: Toss with olive oil on a baking sheet and roast at 200 °C for 22–25 minutes.", "4. Finish & serve: Grate fresh lemon zest over the top before serving."] }
    ],
    de: [
      { day: "Montag", title: "Knoblauch-Kräuter-Hähnchen & Brokkoli", emoji: "🍗", time: 28, kcal: 460, cat: "Comfort", ingredients: ["Hähnchenbrust", "Brokkoli", "Knoblauch", "Olivenöl", "Thymian"], steps: ["1. Vorbereitung: Hähnchenbrust, Brokkoli, Knoblauch, Olivenöl und Thymian bereitlegen.", "2. Zuschnitt: Brokkoli in Röschen teilen und Hähnchen gleichmäßig schneiden.", "3. Zubereitung: Hähnchen in Olivenöl und Thymian 6 Minuten anbraten, Knoblauch und Brokkoli zugeben und 14–16 Minuten garziehen.", "4. Abschmecken & Servieren: Mit Salz und Pfeffer abschmecken und warm servieren."] },
      { day: "Dienstag", title: "Tomaten-Nudeln mit Spinat", emoji: "🍝", time: 20, kcal: 440, cat: "Quick & easy", ingredients: ["Nudeln", "Tomaten", "Spinat", "Knoblauch", "Frische Kräuter"], steps: ["1. Vorbereitung: Nudeln, Tomaten, Spinat, Knoblauch und frische Kräuter bereitlegen.", "2. Zuschnitt: Tomaten würfeln und Knoblauch fein hacken.", "3. Zubereitung: Nudeln bissfest kochen; Tomaten und Knoblauch 8 Minuten einkochen und Spinat unterheben, bis er zusammenfällt.", "4. Abschmecken & Servieren: Mit Nudeln mischen und mit frischen Kräutern servieren."] },
      { day: "Mittwoch", title: "Kürbis-, Lauch- & Kartoffelpfanne", emoji: "🎃", time: 25, kcal: 410, cat: "Comfort", ingredients: ["Kürbis", "Lauch", "Kartoffeln", "Butter", "Knoblauch"], steps: ["1. Vorbereitung: Kürbis, Lauch, Kartoffeln, Butter und Knoblauch bereitlegen.", "2. Zuschnitt: Kürbis und Kartoffeln würfeln; Lauch in Ringe schneiden.", "3. Zubereitung: Kartoffeln und Kürbis 8 Minuten anbraten, Lauch und Knoblauch zugeben und 10–12 Minuten goldbraun garen.", "4. Abschmecken & Servieren: Butter unterrühren und warm servieren."] },
      { day: "Donnerstag", title: "Paprika-, Zucchini- & Reis-Bowl", emoji: "🍚", time: 22, kcal: 430, cat: "Quick & easy", ingredients: ["Reis", "Paprika", "Zucchini", "Zwiebeln", "Gerösteter Sesam"], steps: ["1. Vorbereitung: Reis, Paprika, Zucchini, Zwiebeln und gerösteten Sesam bereitlegen.", "2. Zuschnitt: Paprika, Zucchini und Zwiebeln in mundgerechte Stücke schneiden.", "3. Zubereitung: Reis garen; Zwiebeln, Paprika und Zucchini in der Pfanne 8–10 Minuten braten.", "4. Abschmecken & Servieren: Auf Reis anrichten und mit geröstetem Sesam bestreuen."] },
      { day: "Freitag", title: "Champignon-, Zwiebel- & Kräuter-Omelett", emoji: "🍳", time: 15, kcal: 370, cat: "Quick & easy", ingredients: ["Eier", "Champignons", "Zwiebeln", "Butter", "Frische Petersilie"], steps: ["1. Vorbereitung: Eier, Champignons, Zwiebeln, Butter und frische Petersilie bereitlegen.", "2. Zuschnitt: Champignons in Scheiben, Zwiebeln und Petersilie fein schneiden.", "3. Zubereitung: Zwiebeln und Champignons in Butter 5 Minuten anbraten, verquirlte Eier angießen und stocken lassen.", "4. Abschmecken & Servieren: Mit frischer Petersilie bestreuen und servieren."] },
      { day: "Samstag", title: "Herzhafter Linsen-, Möhren- & Sellerie-Eintopf", emoji: "🍲", time: 32, kcal: 450, cat: "Comfort", ingredients: ["Linsen", "Möhren", "Sellerie", "Zwiebeln", "Mildes Curry"], steps: ["1. Vorbereitung: Linsen, Möhren, Sellerie, Zwiebeln und mildes Curry bereitlegen.", "2. Zuschnitt: Möhren, Sellerie und Zwiebeln in kleine Würfel schneiden.", "3. Zubereitung: Möhren, Sellerie, Zwiebeln und mildes Curry 4 Minuten anrösten, Linsen und Brühe zugeben und 20 Minuten köcheln.", "4. Abschmecken & Servieren: Abschmecken und heiß servieren."] },
      { day: "Sonntag", title: "Ofengemüse mit Zitronenschale", emoji: "🥗", time: 30, kcal: 390, cat: "Comfort", ingredients: ["Kartoffeln", "Möhren", "Paprika", "Olivenöl", "Zitronenschale"], steps: ["1. Vorbereitung: Kartoffeln, Möhren, Paprika, Olivenöl und Zitronenschale bereitlegen.", "2. Zuschnitt: Gemüse in gleichmäßige Stücke schneiden.", "3. Zubereitung: Mit Olivenöl auf einem Blech mischen und bei 200 °C 22–25 Minuten rösten.", "4. Abschmecken & Servieren: Mit frischer Zitronenschale verfeinern und servieren."] }
    ]
  };

  const getIngredientInput = () =>
    $("ingredientInput") ||
    document.querySelector('input[type="text"], textarea') ||
    null;

  const getGenerateBtn = () =>
    $("btnGenerate") ||
    document.querySelector(".suggest-btn, .primary-btn") ||
    null;

  const getRecipeCountEl = () =>
    $("recipeCount") ||
    document.querySelector("[data-recipe-count]") ||
    null;

  const getRecipesGrid = () =>
    $("recipes") ||
    document.querySelector(".recipes-grid") ||
    null;

  const getCategorySelect = () => {
    if ($("cuisine")) return $("cuisine");
    const langSel = getLangSelect();
    const selects = [...document.querySelectorAll("select")].filter(s => s !== langSel);
    return selects[2] || selects[0] || null;
  };

  const isDessertSelected = () => (getCategorySelect()?.value || "") === "Dessert";
  const isDessertRequest = text => isDessertSelected() || DESSERT_MATCH.test(String(text || ""));
  const isSauceRequest = text => !isDessertSelected() && SAUCE_MATCH.test(String(text || ""));
  const isWeeklyPlanRequest = text => WEEKLY_PLAN_MATCH.test(String(text || ""));

  const DESSERT_PACK = {
    en: {
      mains: ["Dark Chocolate Fondant", "Warm Apple Cinnamon Crumble", "Berry Mascarpone Parfait", "Vanilla Bean Panna Cotta", "Caramelized Banana Crepes", "Honey Almond Tart"],
      finishes: ["Vanilla Bean & Cinnamon", "Powdered Sugar & Mint", "Warm Honey Drizzle", "Dark Cocoa & Sea Salt", "Lemon Zest & Berry Compote", "Toasted Almonds"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, cook: (list, fin) => `Preheat the oven to 180 °C (350 °F). Combine ${list.join(", ")}, bake 15–18 minutes until done, and finish with ${fin}.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, cook: (list, fin) => `Gently fold ${list.join(", ")} in a chilled bowl, portion into glasses, and top with ${fin}.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, cook: (list, fin) => `Warm ${list.join(", ")} together over low heat for 6–8 minutes and serve warm with ${fin}.` }
      ]
    },
    de: {
      mains: ["Schokoladen-Küchlein", "Warmer Apfel-Zimt-Crumble", "Beeren-Mascarpone-Dessert", "Vanille-Panna-Cotta", "Karamellisierte Bananen-Crêpes", "Honig-Mandel-Tarte"],
      finishes: ["Vanille & Zimt", "Puderzucker & Minze", "Warmem Blütenhonig", "Dunklem Kakao", "Zitronenschale & Beeren", "Gerösteten Mandeln"],
      styles: [
        { emoji: "🍰", cat: "Dessert", time: 25, kcal: 420, cook: (list, fin) => `Backofen auf 180 °C vorheizen. ${list.join(", ")} verrühren, 15–18 Minuten backen und mit ${fin} servieren.` },
        { emoji: "🍨", cat: "Dessert", time: 15, kcal: 360, cook: (list, fin) => `${list.join(", ")} locker unterheben, in Gläser schichten, kurz kühlen und mit ${fin} verfeinern.` },
        { emoji: "🍫", cat: "Dessert", time: 20, kcal: 445, cook: (list, fin) => `${list.join(", ")} bei niedriger Hitze 6–8 Minuten sanft erwärmen und mit ${fin} anrichten.` }
      ]
    }
  };

  const SAUCE_PACK = {
    en: {
      mains: ["Roasted Garlic & Herb Sauce", "Creamy Lemon Tahini Sauce", "Smoky Tomato & Pepper Sauce", "Ginger Soy Glaze Sauce", "Herb Yogurt Dip", "Charred Onion Pan Sauce"],
      finishes: ["Fresh Herbs & Lemon", "Cracked Pepper & Garlic", "Smoked Paprika", "Fresh Ginger & Herbs", "Toasted Sesame", "Chives & Parsley"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, cook: (list, fin) => `Simmer ${list.join(", ")} gently over low-medium heat for 6–8 minutes until smooth, then stir in ${fin}.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, cook: (list, fin) => `Warm ${list.join(", ")} for 5 minutes until glossy and finish with ${fin}.` }
      ]
    },
    de: {
      mains: ["Knoblauch-Kräuter-Soße", "Cremige Zitronen-Tahini-Soße", "Rauchige Tomaten-Paprika-Soße", "Ingwer-Soja-Soße", "Kräuter-Joghurt-Dip", "Geschmorte Zwiebel-Bratensoße"],
      finishes: ["Frischen Kräutern & Zitrone", "Schwarzem Pfeffer & Knoblauch", "Geräuchertem Paprika", "Frischem Ingwer & Kräutern", "Geröstetem Sesam", "Schnittlauch & Petersilie"],
      styles: [
        { emoji: "🫙", cat: "Quick & easy", time: 12, kcal: 160, cook: (list, fin) => `${list.join(", ")} bei niedriger bis mittlerer Hitze 6–8 Minuten sanft einkochen lassen und ${fin} unterrühren.` },
        { emoji: "🥄", cat: "Quick & easy", time: 10, kcal: 140, cook: (list, fin) => `${list.join(", ")} 5 Minuten sanft erwärmen und mit ${fin} abschmecken.` }
      ]
    }
  };

  const DE_TO_EN = {
    lauch: "Leek", knoblauch: "Garlic", zwiebeln: "Onions", zwiebel: "Onion",
    champignon: "Mushroom", champignons: "Mushrooms", pilze: "Mushrooms",
    paprika: "Bell pepper", tomaten: "Tomatoes", tomate: "Tomato", nudeln: "Pasta",
    kuerbis: "Pumpkin", kurbis: "Pumpkin", kürbis: "Pumpkin",
    kartoffeln: "Potatoes", kartoffel: "Potato", zucchini: "Zucchini", zuccini: "Zucchini",
    sellery: "Celery", sellerie: "Celery", karotten: "Carrots", karotte: "Carrot",
    moehren: "Carrots", mohren: "Carrots", möhren: "Carrots",
    haehnchen: "Chicken", hahnchen: "Chicken", hähnchen: "Chicken",
    hähnchenbrust: "Chicken breast",
    rindfleisch: "Beef", reis: "Rice", spinat: "Spinach", gurke: "Cucumber",
    brokkoli: "Broccoli", brokolli: "Broccoli", blumenkohl: "Cauliflower", blubenkohl: "Cauliflower",
    aubergine: "Eggplant", auberginen: "Eggplant",
    linsen: "Lentils", bohnen: "Beans", kraeuter: "Herbs", kräuter: "Herbs", "frische kräuter": "Fresh herbs",
    kaese: "Cheese", kase: "Cheese", käse: "Cheese", milch: "Milk",
    eier: "Eggs", butter: "Butter", gemüse: "Vegetables", gemuese: "Vegetables",
    soße: "Sauce", sosse: "Sauce", dessert: "Dessert",
    schokolade: "Chocolate", äpfel: "Apples", apfel: "Apple",
    banane: "Banana", bananen: "Bananas", erdbeeren: "Strawberries",
    zimt: "Cinnamon", honig: "Honey", vanille: "Vanilla"
  };

  const EN_TO_DE = {
    leek: "Lauch", garlic: "Knoblauch", onions: "Zwiebeln", onion: "Zwiebel",
    mushroom: "Champignon", mushrooms: "Champignons", "bell pepper": "Paprika",
    tomatoes: "Tomaten", tomato: "Tomate", pasta: "Nudeln", pumpkin: "Kürbis",
    potatoes: "Kartoffeln", potato: "Kartoffel", zucchini: "Zucchini",
    celery: "Sellerie", carrots: "Möhren", carrot: "Möhre", chicken: "Hähnchen",
    "chicken breast": "Hähnchenbrust",
    beef: "Rindfleisch", rice: "Reis", spinach: "Spinat", cucumber: "Gurke",
    broccoli: "Brokkoli", cauliflower: "Blumenkohl", eggplant: "Auberginen",
    lentils: "Linsen", beans: "Bohnen", herbs: "Kräuter", "fresh herbs": "Frische Kräuter",
    cheese: "Käse", milk: "Milch", eggs: "Eier", butter: "Butter", vegetables: "Gemüse",
    sauce: "Soße", dessert: "Dessert", chocolate: "Schokolade", apples: "Äpfel",
    apple: "Apfel", banana: "Banane", bananas: "Bananen",
    strawberries: "Erdbeeren", cinnamon: "Zimt", honey: "Honig", vanilla: "Vanille"
  };

  const currentLang = () => {
    const sel = getLangSelect();
    const rawSel = sel ? (normalizeLangCode(sel.value) || normalizeLangCode(sel.options?.[sel.selectedIndex]?.textContent)) : "";
    if (rawSel) return rawSel;
    const saved = normalizeLangCode(store.get(LANG_STORE_KEY));
    return saved || "en";
  };

  const syncLangSelectToCurrent = () => {
    const sel = getLangSelect();
    const active = currentLang();
    if (!sel) return;
    const matchedOption = [...sel.options].find(opt => {
      const code = normalizeLangCode(opt.value) || normalizeLangCode(opt.textContent);
      return code === active;
    });
    if (matchedOption && sel.value !== matchedOption.value) {
      sel.value = matchedOption.value;
    }
    store.set(LANG_STORE_KEY, active);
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
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 2600);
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
    const selectedCat = getCategorySelect()?.value || "all";
    if (selectedCat === "all") return state.recipes;
    if (selectedCat === "Dessert") {
      return state.recipes.filter(r => r.cat === "Dessert" || DESSERT_MATCH.test(`${r.title || ""} ${(r.ingredients || []).join(" ")}`));
    }
    return state.recipes.filter(r => r.cat === selectedCat);
  };

  const translateIngredient = (rawItem, outLang = resolveOutputLang()) => {
    const trimmed = String(rawItem || "").trim();
    if (!trimmed) return "";
    if (WEEKLY_PLAN_MATCH.test(trimmed)) return "";
    const low = trimmed.toLowerCase();
    if (outLang === "de") return EN_TO_DE[low] || (trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
    return DE_TO_EN[low] || (trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
  };

  const parseIngredients = (raw, outLang = resolveOutputLang()) => {
    const cleaned = String(raw || "").trim();
    if (!cleaned || WEEKLY_PLAN_MATCH.test(cleaned)) return [];

    const hasExplicitDelimiters = /[,;\n\r]|\b(?:and|und|with|mit)\b/i.test(cleaned);
    const primaryParts = hasExplicitDelimiters
      ? cleaned.split(/\s*(?:,|;|\n|\r|\b(?:and|und|with|mit)\b)\s*/gi)
      : cleaned.split(/\s+/);

    const expanded = [];
    for (const chunk of primaryParts.map(s => s.trim()).filter(Boolean)) {
      if (WEEKLY_PLAN_MATCH.test(chunk)) continue;
      const isNonIngredient = /\b(wie|how|cook|kochen|machen|make|recipe|rezept|soup|suppe|stew|eintopf|pasta|salad|salat|plan|wochen|essens|essns|meal|menu|day|tag|für|fuer|for)\b/i.test(chunk);
      if (isNonIngredient) continue;

      if (hasExplicitDelimiters) {
        const words = chunk.split(/\s+/).filter(Boolean);
        if (words.length === 2 && !/^(bell\s+pepper|fresh\s+herbs|chicken\s+breast|frische\s+kräuter)$/i.test(chunk)) {
          expanded.push(...words);
        } else {
          expanded.push(chunk);
        }
      } else {
        expanded.push(chunk);
      }
    }

    const seen = new Set();
    return expanded.map(item => translateIngredient(item, outLang)).filter(p => {
      if (!p) return false;
      const low = p.toLowerCase();
      if (seen.has(low)) return false;
      seen.add(low);
      return true;
    });
  };

  const updateCount = () => {
    const el = $("selectedCount");
    const raw = String(getIngredientInput()?.value || "").trim();
    const isWeek = isWeeklyPlanRequest(raw);
    const count = raw ? (isWeek ? 7 : parseIngredients(raw).length) : 0;
    if (el) el.textContent = String(count);

    const genBtn = getGenerateBtn();
    if (genBtn) {
      genBtn.textContent = `${t("suggestBtn")} ( ${count} )`;
    }
  };

  const pickDistinctSubset = (pool, cursor, safety) => {
    const clean = [...new Set((pool || []).filter(Boolean))];
    const total = clean.length;
    if (total <= 4) return clean;

    const minCount = Math.max(4, Math.ceil(total * 0.55));
    const maxCount = Math.max(minCount, Math.min(total, Math.ceil(total * 0.85)));
    const span = maxCount - minCount + 1;
    const subsetSize = minCount + (Math.abs(cursor + safety) % span);

    const shuffled = [...clean];
    let s = (Math.abs(cursor * 2654435761 + safety * 1013904223) >>> 0) || 1;
    for (let i = shuffled.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, subsetSize);
  };

  const buildNaturalDishTitle = (ingredients, outLang, cursor, wantDessert, wantSauce) => {
    const list = (ingredients || []).filter(Boolean);
    const a = list[0] || (outLang === "de" ? "Gemüse" : "Vegetables");
    const b = list[1] || "";
    const c = list[2] || "";
    const extraCount = Math.max(0, list.length - 3);

    if (wantDessert) {
      const enPatterns = [
        b ? `Warm ${a} & ${b} Crisp` : `Homemade ${a} Tart`,
        c ? `${a}, ${b} & ${c} Bake` : `Creamy ${a} Dessert`,
        b ? `Baked ${a} & ${b} Galette` : `Golden ${a} Cobbler`,
        b ? `Spiced ${a} & ${b} Crumble` : `Sweet ${a} Compote`
      ];
      const dePatterns = [
        b ? `Warmer ${a}-&-${b}-Crumble` : `Feiner ${a}-Kuchen`,
        c ? `${a}-, ${b}- & ${c}-Dessert` : `Cremiges ${a}-Dessert`,
        b ? `Gebackene ${a}-&-${b}-Tarte` : `Goldener ${a}-Auflauf`,
        b ? `Feiner ${a}-&-${b}-Nachtisch` : `Süße ${a}-Creme`
      ];
      const set = outLang === "de" ? dePatterns : enPatterns;
      return set[Math.abs(cursor) % set.length];
    }

    if (wantSauce) {
      const enPatterns = [
        b ? `Roasted ${a} & ${b} Sauce` : `Velvety ${a} Sauce`,
        c ? `Savory ${a}, ${b} & ${c} Dressing` : `Herb-Infused ${a} Sauce`,
        b ? `Simmered ${a} & ${b} Glaze` : `Smooth ${a} Dip`
      ];
      const dePatterns = [
        b ? `Geröstete ${a}-&-${b}-Soße` : `Sämige ${a}-Soße`,
        c ? `Würzige ${a}-, ${b}- & ${c}-Soße` : `Kräuter-${a}-Soße`,
        b ? `Feiner ${a}-&-${b}-Dip` : `Würzige ${a}-Creme`
      ];
      const set = outLang === "de" ? dePatterns : enPatterns;
      return set[Math.abs(cursor) % set.length];
    }

    if (outLang === "de") {
      const dePatterns = [
        extraCount > 0 ? `Bunte ${a}-, ${b}- & ${c}-Pfanne (+${extraCount})` : (b && c ? `Herzhafte ${a}-, ${b}- & ${c}-Pfanne` : (b ? `Herzhafte ${a}-&-${b}-Pfanne` : `Herzhafte ${a}-Pfanne`)),
        extraCount > 0 ? `Würziger ${a}-, ${b}- & ${c}-Eintopf (+${extraCount})` : (b && c ? `Würziger ${a}-, ${b}- & ${c}-Eintopf` : (b ? `Würziger ${a}-&-${b}-Eintopf` : `Würziger ${a}-Eintopf`)),
        extraCount > 0 ? `Knuspriges ${a}-, ${b}- & ${c}-Ofenblech (+${extraCount})` : (b && c ? `Knuspriges ${a}-, ${b}- & ${c}-Ofenblech` : (b ? `Knuspriges ${a}-&-${b}-Ofenblech` : `Knuspriges ${a}-Ofenblech`)),
        extraCount > 0 ? `Frische ${a}-, ${b}- & ${c}-Bowl (+${extraCount})` : (b && c ? `Frische ${a}-, ${b}- & ${c}-Bowl` : (b ? `Frische ${a}-&-${b}-Bowl` : `Frische ${a}-Bowl`))
      ];
      return dePatterns[Math.abs(cursor) % dePatterns.length];
    }

    const enPatterns = [
      extraCount > 0 ? `Hearty ${a}, ${b} & ${c} Skillet (+${extraCount} more)` : (b && c ? `Hearty ${a}, ${b} & ${c} Skillet` : (b ? `Hearty ${a} & ${b} Skillet` : `Hearty ${a} Skillet`)),
      extraCount > 0 ? `Savory ${a}, ${b} & ${c} Stew (+${extraCount} more)` : (b && c ? `Savory ${a}, ${b} & ${c} Stew` : (b ? `Savory ${a} & ${b} Stew` : `Savory ${a} Stew`)),
      extraCount > 0 ? `Roasted ${a}, ${b} & ${c} Sheet-Pan (+${extraCount} more)` : (b && c ? `Roasted ${a}, ${b} & ${c} Sheet-Pan` : (b ? `Roasted ${a} & ${b} Sheet-Pan` : `Roasted ${a} Sheet-Pan`)),
      extraCount > 0 ? `Garden ${a}, ${b} & ${c} Bowl (+${extraCount} more)` : (b && c ? `Garden ${a}, ${b} & ${c} Bowl` : (b ? `Garden ${a} & ${b} Bowl` : `Garden ${a} Bowl`))
    ];
    return enPatterns[Math.abs(cursor) % enPatterns.length];
  };

  const getStyleDefinitions = outLang => outLang === "de"
    ? [
        {
          emoji: "🍳",
          cat: "Quick & easy",
          time: 20,
          kcal: 380,
          cook: (list, fin) => `Zutaten (${list.join(", ")}) in gleichmäßige Stücke schneiden, in heißem Öl 8–10 Minuten anbraten und mit ${fin} verfeinern.`
        },
        {
          emoji: "🍲",
          cat: "Comfort",
          time: 32,
          kcal: 440,
          cook: (list, fin) => `${list.join(", ")} kurz anrösten, mit Brühe oder Wasser knapp bedecken, 15 Minuten sanft köcheln und mit ${fin} abrunden.`
        },
        {
          emoji: "🔥",
          cat: "Comfort",
          time: 28,
          kcal: 420,
          cook: (list, fin) => `Backofen auf 200 °C vorheizen, ${list.join(", ")} auf ein Blech geben, leicht ölen, 18–20 Minuten rösten und mit ${fin} abschmecken.`
        },
        {
          emoji: "🥗",
          cat: "Quick & easy",
          time: 18,
          kcal: 345,
          cook: (list, fin) => `${list.join(", ")} bissfest garen, in einer Schüssel anrichten und mit ${fin} vermengen.`
        }
      ]
    : [
        {
          emoji: "🍳",
          cat: "Quick & easy",
          time: 20,
          kcal: 380,
          cook: (list, fin) => `Cut ${list.join(", ")} into even pieces, sauté in hot oil for 8–10 minutes until tender, and finish with ${fin}.`
        },
        {
          emoji: "🍲",
          cat: "Comfort",
          time: 32,
          kcal: 440,
          cook: (list, fin) => `Sauté ${list.join(", ")} briefly, add broth or water to nearly cover, simmer gently for 15 minutes, and stir in ${fin}.`
        },
        {
          emoji: "🔥",
          cat: "Comfort",
          time: 28,
          kcal: 420,
          cook: (list, fin) => `Preheat oven to 200 °C (400 °F), toss ${list.join(", ")} lightly with oil on a baking sheet, roast 18–20 minutes, and finish with ${fin}.`
        },
        {
          emoji: "🥗",
          cat: "Quick & easy",
          time: 18,
          kcal: 345,
          cook: (list, fin) => `Cook ${list.join(", ")} until crisp-tender, spoon into bowls, and toss with ${fin}.`
        }
      ];

  const getFinishes = outLang => outLang === "de"
    ? ["Knoblauchbutter", "frischen Kräutern", "schwarzem Pfeffer", "Zitronenschale", "mildem Curry", "geröstetem Sesam", "Olivenöl & Thymian", "frischer Petersilie"]
    : ["garlic butter", "fresh herbs", "cracked pepper", "lemon zest", "mild curry", "toasted sesame", "olive oil & thyme", "fresh parsley"];

  const buildSubsetRecipe = (style, subsetIngredients, fin, outLang, cursor, forcedCat = null, wantDessert = false, wantSauce = false, titleVariantOffset = 0) => {
    const clean = [...new Set((subsetIngredients || []).filter(Boolean))];
    const listText = clean.join(", ");
    const title = buildNaturalDishTitle(clean, outLang, cursor + titleVariantOffset, wantDessert, wantSauce);

    const steps = outLang === "de"
      ? [
          `1. Vorbereitung: ${listText} sowie ${fin} bereitlegen.`,
          `2. Zuschnitt: ${listText} in gleichmäßige, mundgerechte Stücke schneiden.`,
          `3. Zubereitung: ${style.cook(clean, fin)}`,
          `4. Abschmecken & Servieren: Mit ${fin} abrunden und warm servieren.`
        ]
      : [
          `1. Prep: Gather ${listText} along with ${fin}.`,
          `2. Cut evenly: Chop ${listText} into even, bite-sized pieces.`,
          `3. Cook: ${style.cook(clean, fin)}`,
          `4. Finish & serve: Season with ${fin} and serve warm.`
        ];

    return {
      id: `rec_${Date.now()}_${cursor}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      styleIdx: style._idx,
      finishKey: fin,
      wantDessert,
      wantSauce,
      title,
      emoji: style.emoji,
      time: style.time + ((cursor * 3) % 10),
      kcal: style.kcal + (clean.length * 38) + ((cursor * 11) % 55),
      cat: forcedCat || style.cat,
      ingredients: clean,
      steps
    };
  };

  const buildWeeklyPlanBatch = (outLang, startSeed = 0) => {
    const pack = WEEKLY_PLAN_MEALS[outLang] || WEEKLY_PLAN_MEALS.en;
    const rotated = pack.map((_, i) => pack[(i + startSeed) % pack.length]);
    const recipes = rotated.map((meal, idx) => ({
      id: `rec_week_${Date.now()}_${startSeed + idx}_${Math.floor(Math.random() * 999999)}`,
      lang: outLang,
      isWeeklyMenu: true,
      day: meal.day,
      title: `${meal.day}: ${meal.title}`,
      emoji: meal.emoji,
      time: meal.time,
      kcal: meal.kcal,
      cat: meal.cat,
      ingredients: meal.ingredients,
      steps: meal.steps
    }));

    const nextPlan = { ...state.plan };
    pack.forEach((meal, idx) => {
      const targetRec = recipes[idx];
      if (targetRec) {
        nextPlan[meal.day] = { customMeal: meal.title, recipeId: targetRec.id };
      }
    });
    state.plan = nextPlan;
    store.set("mpd_plan", state.plan);

    return recipes.slice(0, 3);
  };

  const renderWeeklyMenuOverview = () => {
    const grid = getRecipesGrid();
    const isDe = currentLang() === "de";
    const isWeekMode = isWeeklyPlanRequest(state.lastQuery || String(getIngredientInput()?.value || ""));
    document.getElementById(WEEKLY_OVERVIEW_ID)?.remove();

    if (!isWeekMode || !grid?.parentElement) return;
    const pack = WEEKLY_PLAN_MEALS[isDe ? "de" : "en"] || WEEKLY_PLAN_MEALS.en;

    const box = document.createElement("div");
    box.id = WEEKLY_OVERVIEW_ID;
    box.innerHTML = `
      <div class="mpd-row" style="justify-content:space-between;">
        <b>${isDe ? "📅 7-Tage-Wochenmenü (Montag – Sonntag)" : "📅 7-Day Weekly Menu (Monday – Sunday)"}</b>
        <span class="mpd-badge">${isDe ? "Alle Zutaten enthalten" : "Full ingredients included"}</span>
      </div>
      <div class="mpd-week-grid">
        ${pack.map(m => `
          <div class="mpd-week-day">
            <div style="font-weight:800; font-size:13px;">${m.emoji} ${m.day}: ${m.title}</div>
            <div style="font-size:12px; margin-top:4px; opacity:0.88;"><b>${t("ingredientsLbl")}:</b> ${m.ingredients.join(", ")}</div>
          </div>
        `).join("")}
      </div>
    `;
    grid.parentElement.insertBefore(box, grid);
  };

  const localizeStoredRecipe = (rec, outLang, indexInList = 0) => {
    if (!rec || typeof rec !== "object") return rec;
    if (rec.isWeeklyMenu) {
      const pack = WEEKLY_PLAN_MEALS[outLang] || WEEKLY_PLAN_MEALS.en;
      const match = pack.find(m => m.day === rec.day || String(rec.title || "").includes(m.day));
      if (match) {
        return {
          ...rec,
          lang: outLang,
          title: `${match.day}: ${match.title}`,
          emoji: match.emoji,
          time: match.time,
          kcal: match.kcal,
          cat: match.cat,
          ingredients: match.ingredients,
          steps: match.steps
        };
      }
    }
    const translatedIngredients = Array.isArray(rec.ingredients)
      ? rec.ingredients.map(i => translateIngredient(i, outLang)).filter(Boolean)
      : [];
    const styles = getStyleDefinitions(outLang);
    const styleByIdx = typeof rec.styleIdx === "number" ? styles[rec.styleIdx] : null;
    const fin = translateIngredient(rec.finishKey || "", outLang) || (outLang === "de" ? "frischen Kräutern" : "fresh herbs");
    const title = translatedIngredients.length
      ? buildNaturalDishTitle(translatedIngredients, outLang, (styleByIdx ? (styleByIdx._idx || 0) : 0) + indexInList, Boolean(rec.wantDessert), Boolean(rec.wantSauce))
      : rec.title;
    const steps = styleByIdx && translatedIngredients.length
      ? (outLang === "de"
          ? [
              `1. Vorbereitung: ${translatedIngredients.join(", ")} sowie ${fin} bereitlegen.`,
              `2. Zuschnitt: ${translatedIngredients.join(", ")} in gleichmäßige, mundgerechte Stücke schneiden.`,
              `3. Zubereitung: ${styleByIdx.cook(translatedIngredients, fin)}`,
              `4. Abschmecken & Servieren: Mit ${fin} abrunden und warm servieren.`
            ]
          : [
              `1. Prep: Gather ${translatedIngredients.join(", ")} along with ${fin}.`,
              `2. Cut evenly: Chop ${translatedIngredients.join(", ")} into even, bite-sized pieces.`,
              `3. Cook: ${styleByIdx.cook(translatedIngredients, fin)}`,
              `4. Finish & serve: Season with ${fin} and serve warm.`
            ])
      : rec.steps;

    return {
      ...rec,
      lang: outLang,
      title,
      ingredients: translatedIngredients,
      steps
    };
  };

  const ensureUniqueBatchTitles = (batch, outLang) => {
    const usedTitles = new Set();
    return (batch || []).map((rec, idx) => {
      let candidate = String(rec.title || "").trim();
      let offset = 0;
      while ((!candidate || usedTitles.has(candidate.toLowerCase())) && offset < 8) {
        offset++;
        candidate = buildNaturalDishTitle(
          rec.ingredients || [],
          outLang,
          (rec.styleIdx || 0) + idx + offset,
          Boolean(rec.wantDessert),
          Boolean(rec.wantSauce)
        );
      }
      if (usedTitles.has(candidate.toLowerCase())) {
        candidate = `${candidate} (${idx + 1})`;
      }
      usedTitles.add(candidate.toLowerCase());
      return { ...rec, title: candidate };
    });
  };

  const syncStoredRecipesLanguage = () => {
    const outLang = resolveOutputLang();
    if (!state.recipes.length) return;
    const mapped = state.recipes.map((r, i) => localizeStoredRecipe(r, outLang, i));
    state.recipes = ensureUniqueBatchTitles(mapped, outLang);
    store.set(RECIPES_STORE_KEY, state.recipes);
  };

  const composeDiverseRecipes = (sourceText, outLang, batchSize = 3, startSeed = 0) => {
    const src = String(sourceText || "");
    if (isWeeklyPlanRequest(src)) {
      const batch = buildWeeklyPlanBatch(outLang, startSeed);
      return { batch, nextSeed: startSeed + batch.length };
    }

    const wantDessert = isDessertRequest(src);
    const wantSauce = isSauceRequest(src);

    const rawParsed = parseIngredients(src, outLang).filter(item => {
      if (wantDessert) {
        return !/\b(sauce|soße|sos|dip|dressing|gravy|bratensoße|salsa|pesto)\b/i.test(item);
      }
      return true;
    });

    const pack = wantDessert ? DESSERT_PACK[outLang] : wantSauce ? SAUCE_PACK[outLang] : null;
    const pool = rawParsed.length
      ? rawParsed
      : (wantDessert || wantSauce
          ? pack.mains
          : (outLang === "de" ? ["Kürbis", "Kartoffeln"] : ["Pumpkin", "Potatoes"]));

    const styles = (pack ? pack.styles : getStyleDefinitions(outLang)).map((s, idx) => ({ ...s, _idx: idx }));
    const finishes = pack ? pack.finishes : getFinishes(outLang);

    const out = [];
    const batchTitles = new Set();
    let cursor = startSeed;
    let safety = 0;

    while (out.length < batchSize && safety < 900) {
      safety++;
      cursor++;

      const subset = pickDistinctSubset(pool, cursor, safety + out.length);
      const st = styles[(cursor * 5 + safety + out.length) % styles.length];
      const fin = finishes[(cursor * 7 + safety * 3 + out.length) % finishes.length];
      const forcedCat = wantDessert ? "Dessert" : null;
      const recipe = buildSubsetRecipe(st, subset, fin, outLang, cursor, forcedCat, wantDessert, wantSauce, out.length);

      const titleKey = recipe.title.toLowerCase();
      if (batchTitles.has(titleKey) && safety < 650) continue;

      const ingKey = subset.map(x => x.toLowerCase()).sort().join(",");
      const sig = `${outLang}||${ingKey}||${titleKey}`;
      if (state.seenKeys.has(sig) && safety < 550) continue;

      batchTitles.add(titleKey);
      state.seenKeys.add(sig);
      out.push(recipe);
    }

    store.set(SEEN_KEYS_STORE_KEY, [...state.seenKeys].slice(-1500));
    return { batch: ensureUniqueBatchTitles(out, outLang), nextSeed: cursor };
  };

  const normalizeDomCards = () => {
    const grid = getRecipesGrid();
    if (!grid) return;
    const isDe = currentLang() === "de";
    const seenCardTitles = new Set();

    grid.querySelectorAll(".recipe-card").forEach((card, idx) => {
      const h3 = card.querySelector("h3");
      if (h3) {
        let txt = String(h3.textContent || "").trim();
        if (seenCardTitles.has(txt.toLowerCase())) {
          const suffixes = isDe
            ? ["– Pfannen-Variante", "– Eintopf-Stil", "– Ofen-Art", "– Frisch serviert"]
            : ["– Skillet Style", "– Stew Style", "– Oven Style", "– Fresh Bowl"];
          txt = `${txt} ${suffixes[idx % suffixes.length]}`;
          h3.textContent = txt;
        }
        seenCardTitles.add(txt.toLowerCase());
      }

      card.querySelectorAll("div").forEach(div => {
        const raw = String(div.textContent || "").trim();
        const match = raw.match(/^[✓✔]?\s*\d+\s*(?:Zutaten\s*kombiniert|Zutaten|ingredients\s*combined|ingredients)$/i);
        if (match) {
          const ingLine = [...card.querySelectorAll("div")].find(d =>
            /^(?:Zutaten|Ingredients)\s*:/i.test(String(d.textContent || "").trim())
          );
          const ingText = ingLine ? String(ingLine.textContent || "").replace(/^(?:Zutaten|Ingredients)\s*:\s*/i, "").trim() : "";
          const count = ingText ? ingText.split(",").map(s => s.trim()).filter(Boolean).length : 0;
          if (count > 0) {
            div.textContent = `✓ ${count} ${isDe ? (count === 1 ? "Zutat" : "Zutaten") : (count === 1 ? "ingredient" : "ingredients")}`;
          }
        }
      });
    });
  };

  const renderRecipes = () => {
    renderWeeklyMenuOverview();
    const grid = getRecipesGrid();
    if (!grid) return;
    const list = ensureUniqueBatchTitles(allRecipes(), resolveOutputLang());
    const countEl = getRecipeCountEl();
    if (countEl) countEl.textContent = String(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="card"><div class="hint">${currentLang() === "de" ? "Gib oben alle Zutaten ein oder nutze den KI-Scan 📷, um Rezepte zu erstellen." : "Enter all ingredients above or use AI Scan 📷 to create recipes."}</div></div>`;
      return;
    }

    const isDe = currentLang() === "de";
    grid.innerHTML = list.map(r => {
      const ings = Array.isArray(r.ingredients) ? r.ingredients : [];
      const countBadge = isDe
        ? `${ings.length} ${ings.length === 1 ? "Zutat" : "Zutaten"}`
        : `${ings.length} ${ings.length === 1 ? "ingredient" : "ingredients"}`;
      return `
      <article class="recipe-card">
        <button type="button" class="recipe-del-btn" data-del="${r.id}">✕</button>
        <div style="font-size:28px;">${r.emoji || "🍽️"}</div>
        <h3 style="margin:0;">${r.title}</h3>
        <div style="font-size:12px; color:#ffb703; font-weight:700;">✓ ${countBadge}</div>
        <div style="font-size:12.5px; opacity:0.8;">⏱ ${r.time || 20} min · 🔥 ~${r.kcal || 450} kcal · ${r.cat || ""}</div>
        <div style="font-size:13px;"><b>${t("ingredientsLbl")}:</b> ${ings.join(", ")}</div>
        <button type="button" class="primary-btn" data-open="${r.id}">${t("detailsCook")}</button>
      </article>
    `;
    }).join("");

    normalizeDomCards();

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
          ? rec.steps.map(s => `<li style="margin-bottom:8px; line-height:1.5;">${s}</li>`).join("")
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

  const applyGeneratedBatch = (effectiveSource, batch, append = false) => {
    const cleanBatch = ensureUniqueBatchTitles(batch, resolveOutputLang());
    state.lastQuery = effectiveSource;
    store.set(LAST_QUERY_STORE_KEY, state.lastQuery);
    state.seed += cleanBatch.length;
    store.set(SEED_STORE_KEY, state.seed);
    state.recipes = ensureUniqueBatchTitles(append ? [...state.recipes, ...cleanBatch] : cleanBatch, resolveOutputLang());
    store.set(RECIPES_STORE_KEY, state.recipes);

    const mainInput = getIngredientInput();
    if (mainInput && effectiveSource) {
      mainInput.value = effectiveSource;
      updateCount();
    }

    renderRecipes();
    renderPlannerTab();
  };

  const generateRecipesForText = async (source, append = false) => {
    const outLang = resolveOutputLang();
    const wantDessert = isDessertSelected();
    const effectiveSource =
      String(source || "").trim() ||
      state.lastQuery ||
      store.get(LAST_QUERY_STORE_KEY, "") ||
      (wantDessert ? (outLang === "de" ? "Schokolade, Äpfel, Vanille" : "Chocolate, Apples, Vanilla") : "");

    if (!effectiveSource) {
      toast(outLang === "de" ? "Bitte zuerst Zutaten eingeben." : "Please enter ingredients first.");
      return;
    }

    if (!append) {
      state.seenKeys.clear();
      state.seed = 0;
    }

    const composed = composeDiverseRecipes(effectiveSource, outLang, 3, state.seed);
    state.seed = composed.nextSeed - composed.batch.length;
    applyGeneratedBatch(effectiveSource, composed.batch, append);

    if (isWeeklyPlanRequest(effectiveSource)) {
      toast(outLang === "de" ? "7-Tage-Wochenmenü mit Zutaten erstellt." : "7-day weekly menu with ingredients created.");
    }
  };

  const compressImageToBase64 = async (file, capturedDataUrl, maxSide = 1024) => {
    const loadImage = src => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

    let srcUrl = capturedDataUrl;
    if (!srcUrl && file) {
      srcUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
    if (!srcUrl) return null;

    const img = await loadImage(srcUrl);
    const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || 640) * scale));
    const height = Math.max(1, Math.round((img.height || 480) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const base64 = dataUrl.split(",")[1] || "";
    return base64 ? { mimeType: "image/jpeg", data: base64 } : null;
  };

  const analyzePhotoWithGemini = async ({ apiKey, imagePart, manualHint, outLang }) => {
    const langLabel = outLang === "de" ? "German" : "English";
    const hintClause = manualHint ? ` Additional user note/ingredients: "${manualHint}".` : "";

    const prompt = [
      `Inspect this food/grocery/kitchen photo carefully and identify all visible edible products, ingredients, produce, pantry items, or prepared foods (including bagged items like potatoes/Kartoffeln and whole squash/pumpkin/Kürbis).${hintClause}`,
      `Return ONLY valid JSON matching this exact structure (no markdown fences):`,
      `{"detectedIngredients":["item1","item2"],"recipes":[{"title":"...","emoji":"🍽️","time":20,"kcal":420,"cat":"Quick & easy","ingredients":["item1","item2"],"steps":["1. ...","2. ...","3. ...","4. ..."]}]}`,
      `Write all detectedIngredients, recipe titles, ingredients, and steps in ${langLabel}.`,
      `Create 3 distinct recipes with different titles, using only the detected ingredients (and optional user note) without inventing extra ingredients.`
    ].join("\n");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${VISION_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [
        {
          role: "user",
          parts: [
            ...(imagePart ? [{ inline_data: { mime_type: imagePart.mimeType, data: imagePart.data } }] : []),
            { text: prompt }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json"
      }
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Gemini API (${res.status}): ${errText.slice(0, 140)}`);
    }

    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.map(p => p?.text || "").join("") || "";
    const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleanedJson);

    const detected = Array.isArray(parsed?.detectedIngredients)
      ? parsed.detectedIngredients.map(x => String(x || "").trim()).filter(Boolean)
      : [];

    const validRecipes = Array.isArray(parsed?.recipes)
      ? parsed.recipes
          .filter(r => r && typeof r === "object" && (r.title || Array.isArray(r.ingredients)))
          .map((r, idx) => ({
            id: `rec_ai_${Date.now()}_${idx}_${Math.floor(Math.random() * 999999)}`,
            lang: outLang,
            title: String(r.title || (outLang === "de" ? "KI-Rezept" : "AI Recipe")).trim(),
            emoji: String(r.emoji || "📷").trim(),
            time: Number(r.time) || 22,
            kcal: Number(r.kcal) || 430,
            cat: String(r.cat || (isDessertSelected() ? "Dessert" : "Quick & easy")).trim(),
            ingredients: Array.isArray(r.ingredients) && r.ingredients.length
              ? r.ingredients.map(i => String(i || "").trim()).filter(Boolean)
              : detected,
            steps: Array.isArray(r.steps) && r.steps.length
              ? r.steps.map(s => String(s || "").trim()).filter(Boolean)
              : []
          }))
      : [];

    return { detected, recipes: ensureUniqueBatchTitles(validRecipes, outLang) };
  };

  const formatTimerSec = sec => {
    const safe = Math.max(0, Number(sec) || 0);
    const mm = String(Math.floor(safe / 60)).padStart(2, "0");
    const ss = String(safe % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const openTimerModal = () => {
    const lang = currentLang();
    const initialMin = Math.max(1, Math.round(timerRemainingSec / 60) || 10);

    openModal(
      t("timerTitle"),
      `
      <div class="scan-stack">
        <div class="scan-section" style="align-items:center; text-align:center;">
          <div id="mpdTimerClock" style="font-size:38px; font-weight:800; letter-spacing:2px; padding:8px 0;">${formatTimerSec(timerRemainingSec)}</div>
          <label class="scan-field-label" style="width:100%; max-width:200px;">
            <span>${lang === "de" ? "Minuten" : "Minutes"}</span>
            <input id="mpdTimerMinInput" type="number" min="1" max="180" value="${initialMin}" style="text-align:center;">
          </label>
        </div>
        <div class="mpd-row" style="justify-content:center;">
          <button type="button" class="primary-btn" id="mpdTimerStart">${lang === "de" ? "Start" : "Start"}</button>
          <button type="button" class="scan-btn-secondary" id="mpdTimerPause">${lang === "de" ? "Pause" : "Pause"}</button>
          <button type="button" class="scan-btn-ghost" id="mpdTimerReset">${lang === "de" ? "Reset" : "Reset"}</button>
        </div>
      </div>
      `
    );

    const syncClock = () => {
      const el = $("mpdTimerClock");
      if (el) el.textContent = formatTimerSec(timerRemainingSec);
    };

    const startTick = () => {
      if (timerInterval) clearInterval(timerInterval);
      timerRunning = true;
      timerInterval = setInterval(() => {
        if (timerRemainingSec > 0) {
          timerRemainingSec -= 1;
          syncClock();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          timerRunning = false;
          syncClock();
          toast(lang === "de" ? "Timer abgelaufen!" : "Timer finished!");
        }
      }, 1000);
    };

    $("mpdTimerStart")?.addEventListener("click", () => {
      if (!timerRunning) {
        const mins = Math.max(1, Math.min(180, Number($("mpdTimerMinInput")?.value) || 10));
        if (timerRemainingSec <= 0) timerRemainingSec = mins * 60;
        startTick();
      }
    });

    $("mpdTimerPause")?.addEventListener("click", () => {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
    });

    $("mpdTimerReset")?.addEventListener("click", () => {
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
      const mins = Math.max(1, Math.min(180, Number($("mpdTimerMinInput")?.value) || 10));
      timerRemainingSec = mins * 60;
      syncClock();
    });
  };

  const openPantryModal = () => {
    const lang = currentLang();
    const isDe = lang === "de";
    const modalTitle = isDe ? "Vorrat hinzufügen" : "Add Pantry Item";
    const nameLbl = isDe ? "Zutat / Artikelname" : "Item name";
    const namePh = isDe ? "z. B. Lauch, Kürbis, Olivenöl" : "e.g. Leek, Pumpkin, Olive oil";
    const qtyLbl = isDe ? "Menge" : "Quantity";
    const qtyPh = isDe ? "z. B. 2 Stück, 500 g" : "e.g. 2 pcs, 500 g";
    const catLbl = isDe ? "Kategorie" : "Category";
    const saveTxt = isDe ? "Zum Vorrat hinzufügen" : "Add to Pantry";
    const cancelTxt = isDe ? "Abbrechen" : "Cancel";
    const categories = isDe
      ? ["Vorrat", "Gemüse", "Kühlung", "Gewürze", "Trockenware"]
      : ["Pantry", "Produce", "Chilled", "Spices", "Dry Goods"];

    openModal(
      modalTitle,
      `
      <div class="scan-stack">
        <label class="scan-field-label">
          <span>${nameLbl}</span>
          <input id="mpdPantryNameInput" type="text" placeholder="${namePh}" autocomplete="off">
        </label>
        <div class="mpd-row">
          <label class="scan-field-label" style="flex:1; min-width:120px;">
            <span>${qtyLbl}</span>
            <input id="mpdPantryQtyInput" type="text" value="1" placeholder="${qtyPh}">
          </label>
          <label class="scan-field-label" style="flex:1; min-width:140px;">
            <span>${catLbl}</span>
            <select id="mpdPantryCatInput">
              ${categories.map(c => `<option value="${c}">${c}</option>`).join("")}
            </select>
          </label>
        </div>
        <div id="mpdPantryMsg" class="scan-status"></div>
        <div class="scan-footer">
          <button type="button" class="scan-btn-primary" id="mpdPantrySaveBtn">${saveTxt}</button>
          <button type="button" class="scan-btn-ghost" id="mpdPantryCancelBtn">${cancelTxt}</button>
        </div>
      </div>
      `
    );

    const nameInput = $("mpdPantryNameInput");
    const qtyInput = $("mpdPantryQtyInput");
    const catInput = $("mpdPantryCatInput");
    const msgEl = $("mpdPantryMsg");

    setTimeout(() => nameInput?.focus(), 30);

    const submitPantryItem = () => {
      const name = String(nameInput?.value || "").trim();
      const qty = String(qtyInput?.value || "").trim() || "1";
      const cat = String(catInput?.value || (isDe ? "Vorrat" : "Pantry")).trim();
      if (!name) {
        if (msgEl) msgEl.textContent = isDe ? "Bitte einen Artikelnamen eingeben." : "Please enter an item name.";
        nameInput?.focus();
        return;
      }
      state.pantry.unshift({ id: `p_${Date.now()}`, name, qty, cat });
      store.set("mpd_pantry", state.pantry);
      renderPantryTab();
      closeModal();
      toast(isDe ? `${name} zum Vorrat hinzugefügt.` : `${name} added to pantry.`);
    };

    $("mpdPantrySaveBtn")?.addEventListener("click", submitPantryItem);
    $("mpdPantryCancelBtn")?.addEventListener("click", closeModal);
    nameInput?.addEventListener("keydown", ev => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        submitPantryItem();
      }
    });
    qtyInput?.addEventListener("keydown", ev => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        submitPantryItem();
      }
    });
  };

  const openTipModal = () => {
    const isDe = currentLang() === "de";
    openModal(
      isDe ? "Kochtipp hinzufügen" : "Add Kitchen Tip",
      `
      <div class="scan-stack">
        <label class="scan-field-label">
          <span>${isDe ? "Kochtipp oder Notiz" : "Cooking tip or note"}</span>
          <textarea id="mpdTipTextInput" rows="3" placeholder="${isDe ? "z. B. Lauch vor dem Braten gut waschen..." : "e.g. Rinse leeks thoroughly before searing..."}"></textarea>
        </label>
        <div id="mpdTipMsg" class="scan-status"></div>
        <div class="scan-footer">
          <button type="button" class="scan-btn-primary" id="mpdTipSaveBtn">${isDe ? "Speichern" : "Save Tip"}</button>
          <button type="button" class="scan-btn-ghost" id="mpdTipCancelBtn">${isDe ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );

    const tipInput = $("mpdTipTextInput");
    const msgEl = $("mpdTipMsg");
    setTimeout(() => tipInput?.focus(), 30);

    const saveTip = () => {
      const text = String(tipInput?.value || "").trim();
      if (!text) {
        if (msgEl) msgEl.textContent = isDe ? "Bitte einen Tipp eingeben." : "Please enter a tip first.";
        tipInput?.focus();
        return;
      }
      state.posts.unshift({ id: `t_${Date.now()}`, text });
      store.set("mpd_posts", state.posts);
      renderTipsTab();
      closeModal();
      toast(isDe ? "Notiz gespeichert." : "Tip saved.");
    };

    $("mpdTipSaveBtn")?.addEventListener("click", saveTip);
    $("mpdTipCancelBtn")?.addEventListener("click", closeModal);
  };

  const openScanModal = () => {
    const savedKey = store.get("mpd_gemini_key") || "";
    const lang = currentLang();
    const isDe = lang === "de";
    let pickedFile = null;
    let capturedDataUrl = "";
    let busy = false;

    openModal(
      t("scanTitle"),
      `
      <div class="scan-stack">
        <div class="scan-section">
          <div class="scan-toolbar">
            <button type="button" class="scan-btn-secondary" id="btnToggleCam">${isDe ? "Kamera starten" : "Start Camera"}</button>
            <button type="button" class="scan-btn-secondary" id="btnSnapCam" style="display:none;">${isDe ? "Foto aufnehmen" : "Capture Photo"}</button>
            <button type="button" class="scan-btn-secondary" id="btnPickFile">${isDe ? "Bilddatei wählen" : "Choose Image"}</button>
            <input id="scanFileInput" type="file" accept="image/*" style="display:none;">
          </div>
          <div id="scanFileName" class="scan-status"></div>
          <video id="scanVideo" autoplay playsinline muted style="display:none; width:100%; max-height:200px; border-radius:10px; background:#050509; object-fit:cover;"></video>
          <canvas id="scanCanvas" style="display:none;"></canvas>
          <div id="scanPreviewWrap" style="display:none;">
            <img id="scanPreviewImg" alt="Preview" style="width:100%; max-height:180px; border-radius:10px; object-fit:cover; display:block;">
          </div>
          <div id="scanDetectedWrap" style="display:none;">
            <div class="scan-status" style="font-weight:700;">${isDe ? "Erkannte Produkte:" : "Recognized items:"}</div>
            <div id="scanDetectedChips" class="mpd-chips"></div>
          </div>
        </div>

        <label class="scan-field-label">
          <span>${isDe ? "Zusätzliche Zutaten / Hinweis (optional)" : "Extra ingredients / note (optional)"}</span>
          <input id="scanManualIngs" type="text" placeholder="${isDe ? "z. B. Kürbis, Kartoffeln" : "e.g. pumpkin, potatoes"}">
        </label>

        <label class="scan-field-label">
          <span>${t("geminiKeyLbl")}</span>
          <input id="scanKeyInput" type="password" value="${savedKey}" placeholder="${t("geminiKeyPh")}">
        </label>

        <div id="scanMsg" class="scan-status"></div>

        <div class="scan-footer">
          <button type="button" class="scan-btn-primary" id="btnRunScan">${isDe ? "Foto scannen & Rezepte erstellen" : "Scan Photo & Create Recipes"}</button>
          <button type="button" class="scan-btn-ghost" id="btnCancelScan">${isDe ? "Abbrechen" : "Cancel"}</button>
        </div>
      </div>
      `
    );

    const msgEl = $("scanMsg");
    const fileNameEl = $("scanFileName");
    const fileInputEl = $("scanFileInput");
    const toggleCamBtn = $("btnToggleCam");
    const snapCamBtn = $("btnSnapCam");
    const runScanBtn = $("btnRunScan");
    const wrapEl = $("scanPreviewWrap");
    const imgEl = $("scanPreviewImg");
    const vidEl = $("scanVideo");
    const canEl = $("scanCanvas");
    const detectedWrap = $("scanDetectedWrap");
    const detectedChips = $("scanDetectedChips");

    const renderDetectedChips = items => {
      if (!detectedWrap || !detectedChips) return;
      if (!items.length) {
        detectedWrap.style.display = "none";
        detectedChips.innerHTML = "";
        return;
      }
      detectedWrap.style.display = "block";
      detectedChips.innerHTML = items.map(item => `<span class="mpd-chip">${item}</span>`).join("");
    };

    const setCamActive = active => {
      if (toggleCamBtn) toggleCamBtn.textContent = active ? (isDe ? "Kamera stoppen" : "Stop Camera") : (isDe ? "Kamera starten" : "Start Camera");
      if (snapCamBtn) snapCamBtn.style.display = active ? "inline-flex" : "none";
      if (vidEl) vidEl.style.display = active ? "block" : "none";
    };

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (msgEl) msgEl.textContent = isDe ? "Kamera nicht verfügbar; wähle eine Bilddatei." : "Camera unavailable; choose an image file.";
        return;
      }
      try {
        activeCameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
      } catch {
        try {
          activeCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch {
          stopCameraStream();
          setCamActive(false);
          if (msgEl) msgEl.textContent = isDe ? "Kamerazugriff blockiert oder fehlend." : "Camera access blocked or unavailable.";
          return;
        }
      }
      if (vidEl) vidEl.srcObject = activeCameraStream;
      setCamActive(true);
      if (msgEl) msgEl.textContent = isDe ? "Kamera aktiv – tippe auf „Foto aufnehmen“." : "Camera live — tap Capture Photo.";
    };

    toggleCamBtn?.addEventListener("click", async () => {
      if (busy) return;
      if (activeCameraStream) {
        stopCameraStream();
        setCamActive(false);
        return;
      }
      await startCamera();
    });

    snapCamBtn?.addEventListener("click", () => {
      if (!vidEl || !canEl || !activeCameraStream || busy) return;
      canEl.width = vidEl.videoWidth || 640;
      canEl.height = vidEl.videoHeight || 480;
      canEl.getContext("2d")?.drawImage(vidEl, 0, 0, canEl.width, canEl.height);
      capturedDataUrl = canEl.toDataURL("image/jpeg", 0.85);
      pickedFile = null;
      if (fileNameEl) fileNameEl.textContent = isDe ? "Foto aufgenommen" : "Photo captured";
      if (imgEl && wrapEl) { imgEl.src = capturedDataUrl; wrapEl.style.display = "block"; }
      stopCameraStream();
      setCamActive(false);
      if (msgEl) msgEl.textContent = isDe ? "Foto bereit – klicke auf „Foto scannen & Rezepte erstellen“." : "Photo ready — tap Scan Photo & Create Recipes.";
    });

    $("btnPickFile")?.addEventListener("click", () => {
      if (!busy) fileInputEl?.click();
    });
    $("btnCancelScan")?.addEventListener("click", () => {
      if (!busy) closeModal();
    });

    fileInputEl?.addEventListener("change", ev => {
      pickedFile = ev.target?.files?.[0] || null;
      capturedDataUrl = "";
      if (!pickedFile) return;
      stopCameraStream();
      setCamActive(false);
      if (fileNameEl) fileNameEl.textContent = pickedFile.name;
      if (wrapEl && imgEl) { imgEl.src = URL.createObjectURL(pickedFile); wrapEl.style.display = "block"; }
      if (msgEl) msgEl.textContent = isDe ? "Bild ausgewählt – bereit zum Scannen." : "Image selected — ready to scan.";
    });

    runScanBtn?.addEventListener("click", async () => {
      if (busy) return;
      const key = String($("scanKeyInput")?.value || "").trim();
      if (key) store.set("mpd_gemini_key", key);
      else store.del("mpd_gemini_key");

      const outLang = resolveOutputLang();
      const manual = String($("scanManualIngs")?.value || "").trim();
      const fileStem = pickedFile?.name?.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") || "";
      const hasPhoto = Boolean(pickedFile || capturedDataUrl);
      const safeDefault = outLang === "de" ? "Kürbis, Kartoffeln" : "Pumpkin, Potatoes";

      if (!hasPhoto && !manual) {
        if (msgEl) msgEl.textContent = outLang === "de" ? "Bitte ein Foto aufnehmen, ein Bild wählen oder Zutaten eingeben." : "Take a photo, choose an image, or enter ingredients.";
        return;
      }

      busy = true;
      if (runScanBtn) {
        runScanBtn.disabled = true;
        runScanBtn.textContent = outLang === "de" ? "Analysiere Foto..." : "Analyzing photo...";
      }
      if (msgEl) msgEl.textContent = outLang === "de" ? "Produkte werden erkannt und Rezepte erstellt..." : "Recognizing items and building recipes...";

      try {
        const imagePart = hasPhoto ? await compressImageToBase64(pickedFile, capturedDataUrl) : null;

        if (key && imagePart) {
          const aiResult = await analyzePhotoWithGemini({
            apiKey: key,
            imagePart,
            manualHint: manual,
            outLang
          });

          const combinedItems = [
            ...new Set([
              ...parseIngredients(manual, outLang),
              ...aiResult.detected
            ])
          ];

          renderDetectedChips(combinedItems);

          const queryText = combinedItems.join(", ") || manual || safeDefault;
          state.seenKeys.clear();
          state.seed = 0;

          if (aiResult.recipes.length) {
            applyGeneratedBatch(queryText, aiResult.recipes, false);
          } else {
            await generateRecipesForText(queryText, false);
          }

          toast(
            combinedItems.length
              ? (outLang === "de" ? `Erkannt: ${combinedItems.join(", ")}` : `Recognized: ${combinedItems.join(", ")}`)
              : (outLang === "de" ? "Rezepte aus Foto erstellt." : "Recipes created from photo.")
          );
          closeModal();
          return;
        }

        const fallbackSource = manual || fileStem || safeDefault;
        const parsedFallback = parseIngredients(fallbackSource, outLang);
        const finalFallback = parsedFallback.length ? parsedFallback.join(", ") : fallbackSource;
        renderDetectedChips(parseIngredients(finalFallback, outLang));

        if (!key && hasPhoto && msgEl) {
          msgEl.textContent = outLang === "de"
            ? "Kein Gemini API-Key hinterlegt – nutze Standard-Zutaten ohne KI-Bildanalyse."
            : "No Gemini API key saved — using default ingredients without live image recognition.";
        }

        await generateRecipesForText(finalFallback, false);
        toast(outLang === "de" ? "Rezepte erstellt." : "Recipes created.");
        closeModal();
      } catch (err) {
        const fallbackSource = manual || fileStem || safeDefault;
        const parsedFallback = parseIngredients(fallbackSource, outLang);
        const finalFallback = parsedFallback.length ? parsedFallback.join(", ") : fallbackSource;
        await generateRecipesForText(finalFallback, false);
        if (msgEl) {
          msgEl.textContent = `${outLang === "de" ? "KI-Analyse fehlgeschlagen:" : "AI scan failed:"} ${err?.message || "Error"}`;
        }
        toast(outLang === "de" ? "Fallback ohne neue Zutaten genutzt." : "Used fallback without extra ingredients.");
      } finally {
        busy = false;
        if (runScanBtn) {
          runScanBtn.disabled = false;
          runScanBtn.textContent = outLang === "de" ? "Foto scannen & Rezepte erstellen" : "Scan Photo & Create Recipes";
        }
      }
    });
  };

  const mountDashboardScanBanner = () => {
    const hero = document.querySelector("#tab-recipes .hero, #tab-recipes .hero-card, #tab-recipes .search-hero, #tab-recipes .card, .hero, .hero-card, .search-hero");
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
    const isDe = lang === "de";
    const days = isDe
      ? ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const recs = allRecipes();
    const opts = `<option value="">${isDe ? "— Rezept wählen —" : "— Select recipe —"}</option>` +
      recs.map(r => `<option value="${r.id}">${r.title}</option>`).join("");

    grid.innerHTML = days.map(day => {
      const entry = state.plan?.[day];
      const custom = typeof entry === "string" && !recs.some(r => r.id === entry) ? entry : (entry?.customMeal || "");
      const rec = typeof entry === "string" ? recs.find(r => r.id === entry) : recs.find(r => r.id === entry?.recipeId);
      const hasEntry = Boolean(custom || rec);
      return `
        <div class="card">
          <div class="mpd-row" style="justify-content:space-between;">
            <b style="font-size:15px;">${day}</b>
            ${hasEntry ? `<button type="button" class="mpd-clear-btn" data-pdel="${day}">✕ ${isDe ? "Leeren" : "Clear"}</button>` : `<span style="height:24px;"></span>`}
          </div>
          <div class="mpd-plan-form">
            <input type="text" data-pinp="${day}" value="${custom}" placeholder="${isDe ? "Eigenes Gericht..." : "Custom meal..."}">
            <button type="button" class="primary-btn" data-psave="${day}">${isDe ? "Speichern" : "Save"}</button>
          </div>
          <select data-psel="${day}">${opts}</select>
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-psave]").forEach(btn => btn.addEventListener("click", () => {
      const day = btn.getAttribute("data-psave");
      const val = String(grid.querySelector(`[data-pinp="${day}"]`)?.value || "").trim();
      if (!val) return;
      state.plan[day] = { customMeal: val, recipeId: "" };
      store.set("mpd_plan", state.plan);
      renderPlannerTab();
    }));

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

    grid.querySelectorAll("[data-pdel]").forEach(btn => btn.addEventListener("click", () => {
      delete state.plan[btn.getAttribute("data-pdel")];
      store.set("mpd_plan", state.plan);
      renderPlannerTab();
    }));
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
    const isDe = currentLang() === "de";
    if (!state.pantry.length) {
      tb.innerHTML = `<tr><td colspan="4" class="hint">${isDe ? "Noch keine Vorräte. Klicke oben auf Hinzufügen." : "No pantry items yet. Tap Add to stock up."}</td></tr>`;
      return;
    }
    tb.innerHTML = state.pantry.map(p => `
      <tr>
        <td><b>${p.name}</b></td>
        <td>${p.qty}</td>
        <td><span class="mpd-badge">${p.cat}</span></td>
        <td><button type="button" class="mpd-cancel-btn" data-ndel="${p.id}">${isDe ? "Entfernen" : "Remove"}</button></td>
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

  const hydrateMissingLabels = () => {
    const heroHeading = document.querySelector("#tab-recipes h1, #tab-recipes h2, .hero h1, .hero h2, .hero-card h1, .hero-card h2");
    if (heroHeading) heroHeading.textContent = t("heroTitle");

    const inp = getIngredientInput();
    if (inp) inp.setAttribute("placeholder", t("ingPh"));

    const shopInp = $("shopInput");
    if (shopInp) shopInp.setAttribute("placeholder", t("shopPh"));

    const genMore = $("btnGenerateMore");
    if (genMore) genMore.textContent = t("generateMore");

    const askAi = $("btnAskAi");
    if (askAi) askAi.textContent = t("askAiBtn");

    const addCustom = $("btnAddRecipe");
    if (addCustom) addCustom.textContent = t("addCustomRecipe");
  };

  const applyTranslations = () => {
    syncLangSelectToCurrent();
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
    hydrateMissingLabels();
  };

  const populateFilters = () => {
    const lang = currentLang();
    const langSel = getLangSelect();
    const selects = [...document.querySelectorAll("select")].filter(s => s !== langSel);
    const fill = (sel, items) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = items.map(o => `<option value="${o.v}">${o.l}</option>`).join("");
      if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
    };
    fill($("diet") || selects[0], [
      { v: "all", l: lang === "de" ? "Alle" : "All diets" },
      { v: "Vegetarian", l: lang === "de" ? "Vegetarisch" : "Vegetarian" },
      { v: "Vegan", l: "Vegan" }
    ]);
    fill($("time") || selects[1], [
      { v: "all", l: lang === "de" ? "Beliebig" : "Any time" },
      { v: "15", l: "≤ 15 min" },
      { v: "30", l: "≤ 30 min" }
    ]);
    fill(getCategorySelect(), [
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

  const handleLangChange = () => {
    const sel = getLangSelect();
    const detected = sel ? (normalizeLangCode(sel.value) || normalizeLangCode(sel.options?.[sel.selectedIndex]?.textContent)) : "";
    if (detected) {
      store.set(LANG_STORE_KEY, detected);
    }
    syncStoredRecipesLanguage();
    refreshAll();
  };

  const observeGridChanges = () => {
    const grid = getRecipesGrid();
    if (!grid || typeof MutationObserver === "undefined") return;
    let guard = false;
    const obs = new MutationObserver(() => {
      if (guard) return;
      guard = true;
      try {
        normalizeDomCards();
      } finally {
        setTimeout(() => { guard = false; }, 30);
      }
    });
    obs.observe(grid, { childList: true, subtree: true, characterData: true });
  };

  const bindEvents = () => {
    const langSel = getLangSelect();
    langSel?.addEventListener("change", handleLangChange);
    langSel?.addEventListener("input", handleLangChange);

    getCategorySelect()?.addEventListener("change", () => renderRecipes());
    const themeBtn = $("btnTheme") || $("themeToggle") || document.querySelector("[data-theme-toggle]");
    themeBtn?.addEventListener("click", () => toggleTheme());
    $("btnTimer")?.addEventListener("click", openTimerModal);
    $("btnCloseModal")?.addEventListener("click", closeModal);
    $("modal")?.addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });

    const ingInput = getIngredientInput();
    const triggerCountSync = () => updateCount();
    ingInput?.addEventListener("input", triggerCountSync);
    ingInput?.addEventListener("change", triggerCountSync);
    ingInput?.addEventListener("keyup", triggerCountSync);
    ingInput?.addEventListener("keydown", ev => {
      if (ev.key === "Enter" && !ev.isComposing) {
        ev.preventDefault();
        const src = String(getIngredientInput()?.value || "").trim();
        if (src) generateRecipesForText(src, false);
      }
    });

    const genBtn = getGenerateBtn();
    const handleGenerateClick = ev => {
      if (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      }
      const src = String(getIngredientInput()?.value || "").trim();
      if (!src && !isDessertSelected()) {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten eingeben." : "Please enter ingredients first.");
        return;
      }
      generateRecipesForText(src, false);
    };
    genBtn?.addEventListener("click", handleGenerateClick, true);

    const parentForm = genBtn?.closest("form") || ingInput?.closest("form");
    parentForm?.addEventListener("submit", handleGenerateClick, true);

    $("btnGenerateMore")?.addEventListener("click", ev => {
      ev.preventDefault();
      const src = String(getIngredientInput()?.value || "").trim() || state.lastQuery || store.get(LAST_QUERY_STORE_KEY, "") || (isDessertSelected() ? "Dessert" : "");
      if (!src) {
        toast(currentLang() === "de" ? "Bitte zuerst Zutaten eingeben." : "Enter ingredients first.");
        return;
      }
      generateRecipesForText(src, true);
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

    $("btnAddPantry")?.addEventListener("click", openPantryModal);
    $("btnAddPost")?.addEventListener("click", openTipModal);
  };

  const runSafe = fn => {
    try { fn(); } catch {}
  };

  const refreshAll = () => {
    runSafe(injectVibrantStyles);
    runSafe(applyTranslations);
    runSafe(populateFilters);
    runSafe(mountDashboardScanBanner);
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
    runSafe(syncStoredRecipesLanguage);
    refreshAll();
    runSafe(observeGridChanges);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
