/* Shared inventory / leads store for the public site and admin console */
(function (global) {
  const VEHICLES_KEY = "aam_vehicles_v1";
  const INQUIRIES_KEY = "aam_submissions_v1";
  const REVIEWS_KEY = "aam_reviews_v1";
  const SETTINGS_KEY = "aam_settings_v1";
  const SEED_REVIEWS_URL = "data/reviews.json";
  const SEED_VEHICLES_URL = "data/vehicles.json";

  let vehiclesCache = null;
  let seedPromise = null;

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeImageUrl(raw) {
    const src = String(raw || "").trim();
    if (!src) return "";
    if (src.startsWith("data:image/") && !/svg/i.test(src)) return src;
    if (/^https?:\/\//i.test(src) && !/\.svg(\?|$)/i.test(src)) return src;
    return "";
  }

  /** Resize remote CDN photos for faster, clearer display. */
  function optimizedImageUrl(raw, width = 900) {
    const src = safeImageUrl(raw);
    if (!src || src.startsWith("data:")) return src;
    const w = Math.max(160, Math.min(1600, Number(width) || 900));
    try {
      const u = new URL(src);
      const host = u.hostname.toLowerCase();
      if (host.includes("cloudinary.com") && /\/upload\//.test(u.pathname)) {
        if (!/\/upload\/(?:[^/]*?w_\d+)/.test(u.pathname)) {
          u.pathname = u.pathname.replace(/\/upload\//, `/upload/w_${w},c_limit,q_auto,f_auto/`);
        }
        return u.href;
      }
      if (host.includes("unsplash.com")) {
        u.searchParams.set("auto", "format");
        u.searchParams.set("fit", "crop");
        u.searchParams.set("w", String(w));
        u.searchParams.set("q", w >= 1100 ? "80" : "72");
        return u.href;
      }
      if (host.includes("pexels.com")) {
        u.searchParams.set("auto", "compress");
        u.searchParams.set("cs", "tinysrgb");
        u.searchParams.set("w", String(w));
        return u.href;
      }
    } catch (_) {
      /* keep original */
    }
    return src;
  }

  const IMAGE_PLACEHOLDER =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440">
        <rect width="640" height="440" fill="#1a1a1a"/>
        <text x="50%" y="50%" fill="#9a9a9a" font-family="Arial,sans-serif" font-size="18" text-anchor="middle" dy=".3em">Photo unavailable</text>
      </svg>`
    );

  function imgErrorFallback(el) {
    if (!el || el.dataset.fallback === "1") return;
    el.dataset.fallback = "1";
    el.removeAttribute("srcset");
    el.src = IMAGE_PLACEHOLDER;
  }

  function readJson(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "null");
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function clone(list) {
    return JSON.parse(JSON.stringify(Array.isArray(list) ? list : []));
  }

  function loadSeedVehicles() {
    if (seedPromise) return seedPromise;
    seedPromise = fetch(SEED_VEHICLES_URL)
      .then((res) => {
        if (!res.ok) throw new Error("seed");
        return res.json();
      })
      .then((list) => (Array.isArray(list) ? list : []))
      .catch(() => []);
    return seedPromise;
  }

  async function getVehicles() {
    if (Array.isArray(vehiclesCache)) return clone(vehiclesCache);
    const stored = readJson(VEHICLES_KEY, null);
    if (Array.isArray(stored) && stored.length) {
      vehiclesCache = stored;
      return clone(vehiclesCache);
    }
    const seed = await loadSeedVehicles();
    vehiclesCache = seed;
    return clone(vehiclesCache);
  }

  function getVehiclesSync() {
    if (Array.isArray(vehiclesCache)) return clone(vehiclesCache);
    const stored = readJson(VEHICLES_KEY, null);
    if (Array.isArray(stored)) {
      vehiclesCache = stored;
      return clone(vehiclesCache);
    }
    return [];
  }

  function setVehicles(list) {
    vehiclesCache = clone(list);
    writeJson(VEHICLES_KEY, vehiclesCache);
    return clone(vehiclesCache);
  }

  async function resetVehiclesToSeed() {
    const seed = await loadSeedVehicles();
    localStorage.removeItem(VEHICLES_KEY);
    vehiclesCache = seed;
    return clone(vehiclesCache);
  }

  function getInquiries() {
    const list = readJson(INQUIRIES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function setInquiries(list) {
    writeJson(INQUIRIES_KEY, Array.isArray(list) ? list.slice(0, 300) : []);
  }

  function getLocalReviews() {
    const list = readJson(REVIEWS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function setLocalReviews(list) {
    writeJson(REVIEWS_KEY, Array.isArray(list) ? list.slice(0, 100) : []);
  }

  async function getAllReviews() {
    const local = getLocalReviews();
    let seed = [];
    try {
      const res = await fetch(SEED_REVIEWS_URL);
      seed = await res.json();
    } catch (_) {
      seed = [];
    }
    return local.concat(Array.isArray(seed) ? seed : []);
  }

  function getSettings() {
    const cfg = global.AAM_CONFIG || {};
    const stored = readJson(SETTINGS_KEY, {});
    return {
      email: stored.email || cfg.email || "sales@autoassetmarket.com",
      formEndpoint: stored.formEndpoint != null ? stored.formEndpoint : cfg.formEndpoint || "",
      adminPassword: stored.adminPassword || cfg.adminPassword || "aam-admin",
    };
  }

  function setSettings(next) {
    const current = getSettings();
    const merged = { ...current, ...next };
    writeJson(SETTINGS_KEY, {
      email: String(merged.email || "").trim(),
      formEndpoint: String(merged.formEndpoint || "").trim(),
      adminPassword: String(merged.adminPassword || "").trim() || "aam-admin",
    });
    return getSettings();
  }

  function nextVehicleId(list) {
    const nums = (list || [])
      .map((v) => Number(String(v.id || "").replace(/\D/g, "")))
      .filter((n) => Number.isFinite(n));
    const next = (nums.length ? Math.max(...nums) : 1000) + 1;
    return `nr-${next}`;
  }

  global.AAM_STORE = {
    VEHICLES_KEY,
    INQUIRIES_KEY,
    REVIEWS_KEY,
    esc,
    safeImageUrl,
    optimizedImageUrl,
    IMAGE_PLACEHOLDER,
    imgErrorFallback,
    getVehicles,
    getVehiclesSync,
    setVehicles,
    resetVehiclesToSeed,
    getInquiries,
    setInquiries,
    getLocalReviews,
    setLocalReviews,
    getAllReviews,
    getSettings,
    setSettings,
    nextVehicleId,
  };

  global.AAM_imgError = imgErrorFallback;
})(window);
