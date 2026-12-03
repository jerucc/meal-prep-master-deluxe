(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const RECIPES_STORE_KEY = "mpd_all_recipes_v25";
  const SEEN_KEYS_STORE_KEY = "mpd_seen_recipe_keys_v25";
  const SEED_STORE_KEY = "mpd_recipe_seed_v25";
  const LAST_QUERY_STORE_KEY = "mpd_last_recipe_query_v25";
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
        input[type="text"], input[type="number"], input[type="password"], select, textarea {
          background-color: rgba(8, 8, 16, 0.88) !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 92, 147, 0.55) !important;
          border-radius: 11px !important;
          padding: 9px 12px !important;
          font-size: 14px !important;
          box-sizing: border-box !important;
        }
