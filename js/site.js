/* Auto Asset Market — public marketplace */
(function () {
  const CFG = window.AAM_CONFIG || {};
  const FAV_KEY = "aam_favorites_v1";
  const REVIEWS_KEY = "aam_reviews_v1";
  const SUBMISSIONS_KEY = "aam_submissions_v1";

  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return [...(root || document).querySelectorAll(sel)];
  }
  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function formatPrice(n) {
    const num = Number(n);
    return Number.isFinite(num) ? money.format(num) : "—";
  }
  function formatMiles(n) {
    const num = Number(n);
    return Number.isFinite(num) ? `${num.toLocaleString("en-US")} mi` : "—";
  }
  function availabilityLabel(status) {
    return { available: "Available", pending: "Pending Sale", sold: "Sold" }[status] || "Available";
  }
  function param(key) {
    return new URLSearchParams(location.search).get(key) || "";
  }
  function heartIcon() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.1C5 8 6.8 6.4 9 6.4c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.6 4 4.5C19 15.6 12 20 12 20z"/></svg>`;
  }
  function getFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (_) {
      return [];
    }
  }
  function saveFavorites(ids) {
    localStorage.setItem(FAV_KEY, JSON.stringify([...new Set(ids)]));
    updateSavedBadge();
  }
  function isFavorite(id) {
    return getFavorites().includes(String(id));
  }
  function toggleFavorite(id) {
    const key = String(id);
    const next = getFavorites();
    const idx = next.indexOf(key);
    if (idx >= 0) next.splice(idx, 1);
    else next.push(key);
    saveFavorites(next);
    return next.includes(key);
  }
  function updateSavedBadge() {
    const count = getFavorites().length;
    $all("[data-saved-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  const store = () => window.AAM_STORE;

  function photo(raw, width) {
    return store()?.optimizedImageUrl?.(raw, width) || String(raw || "");
  }

  function imgTag({ src, alt, width, height, className = "", loading = "lazy", fetchpriority = "" }) {
    const safe = photo(src, width || 900);
    const fp = fetchpriority ? ` fetchpriority="${fetchpriority}"` : "";
    return `<img class="${className}" src="${esc(safe)}" alt="${esc(alt || "")}" width="${width || 640}" height="${height || 440}" loading="${loading}" decoding="async" referrerpolicy="no-referrer"${fp} onerror="window.AAM_imgError&&AAM_imgError(this)" />`;
  }

  function loadVehicles() {
    if (window.__aamVehicles) return Promise.resolve(window.__aamVehicles);
    if (store()?.getVehicles) {
      return store()
        .getVehicles()
        .then((list) => {
          window.__aamVehicles = Array.isArray(list) ? list : [];
          return window.__aamVehicles;
        });
    }
    return fetch("data/vehicles.json")
      .then((res) => {
        if (!res.ok) throw new Error("inventory");
        return res.json();
      })
      .then((list) => {
        window.__aamVehicles = Array.isArray(list) ? list : [];
        return window.__aamVehicles;
      });
  }

  function vehicleHref(id) {
    return `vehicle.html?id=${encodeURIComponent(id)}`;
  }

  function cardHTML(v) {
    const title = `${v.year} ${v.make} ${v.model}`;
    const saved = isFavorite(v.id);
    const status = ["available", "pending", "sold"].includes(v.availability) ? v.availability : "available";
    const img = (v.images && v.images[0]) || "";
    return `
      <article class="vehicle-card">
        <div class="vehicle-card-media">
          <a href="${vehicleHref(v.id)}" aria-label="View repossessed ${esc(title)}">
            ${imgTag({ src: img, alt: `Repossessed ${title} for sale`, width: 720, height: 480, loading: "lazy" })}
          </a>
          <button class="fav-btn${saved ? " active" : ""}" type="button" data-fav="${esc(v.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${esc(title)}">${heartIcon()}</button>
        </div>
        <div class="vehicle-card-body">
          <span class="pill ${status}">${esc(availabilityLabel(status))}</span>
          <h3><a href="${vehicleHref(v.id)}">${esc(title)}</a></h3>
          <div class="vehicle-meta">
            <span>${esc(formatMiles(v.mileage))}</span>
            <span>${esc(v.transmission || "")}</span>
            <span>${esc(String(v.year || ""))}</span>
          </div>
          <div class="vehicle-card-footer">
            <div>
              <div class="vehicle-price">${esc(formatPrice(v.price))}</div>
              <div class="vehicle-trim">${esc(v.trim || "")}${v.trim && v.type ? " · " : ""}${esc(v.type || "")}</div>
            </div>
            <a class="btn btn-dark btn-sm" href="${vehicleHref(v.id)}">View</a>
          </div>
        </div>
      </article>`;
  }

  function bindFavorites(root) {
    (root || document).addEventListener("click", (event) => {
      const btn = event.target.closest("[data-fav]");
      if (!btn) return;
      event.preventDefault();
      const saved = toggleFavorite(btn.getAttribute("data-fav"));
      btn.classList.toggle("active", saved);
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
      const label = btn.getAttribute("aria-label") || "";
      btn.setAttribute("aria-label", saved ? label.replace(/^Save /, "Remove ") : label.replace(/^Remove /, "Save "));
      document.dispatchEvent(new CustomEvent("aam:favorites"));
    });
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const header = $(".site-header");
    if (!toggle || !header) return;
    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    document.body.appendChild(backdrop);
    function setOpen(open) {
      header.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-locked", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      const label = $(".nav-toggle-label", toggle);
      if (label) label.textContent = open ? "Close" : "Menu";
    }
    toggle.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));
    backdrop.addEventListener("click", () => setOpen(false));
    $all(".nav-links a, .nav-actions a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    const path = location.pathname.split("/").pop() || "index.html";
    $all(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")) link.classList.add("active");
    });
    updateSavedBadge();
  }

  function spotlightHTML(v) {
    const img = (v.images && v.images[0]) || "";
    const status = ["available", "pending", "sold"].includes(v.availability) ? v.availability : "available";
    return `
      <div class="spotlight-media">
        <span class="spotlight-badge">Featured Repo</span>
        ${imgTag({ src: img, alt: `${v.year} ${v.make} ${v.model}`, width: 1100, height: 720, loading: "eager", fetchpriority: "high" })}
        <div class="spotlight-specs">
          <span>${esc(formatMiles(v.mileage))}</span>
          <span>${esc(String(v.year))}</span>
          <span>${esc(v.transmission || "")}</span>
        </div>
      </div>
      <div class="spotlight-body">
        <span class="pill ${status}">${esc(availabilityLabel(status))}</span>
        <h3>${esc(`${v.year} ${v.make} ${v.model} ${v.trim || ""}`.trim())}</h3>
        <p class="spotlight-meta">${esc(v.type || "")} · ${esc(v.fuel || "")} · ${esc(v.drivetrain || "")}</p>
        <div class="price-row">
          <div class="price-box"><span>Asking Price</span><strong>${esc(formatPrice(v.price))}</strong></div>
          <div class="price-box"><span>Mileage</span><strong>${esc(formatMiles(v.mileage))}</strong></div>
        </div>
        <div class="btn-row">
          <a class="btn btn-primary" href="${vehicleHref(v.id)}">View Details</a>
          <a class="btn btn-outline" href="contact.html?stock=${encodeURIComponent(v.id)}">Inquire Now</a>
        </div>
      </div>`;
  }

  function renderHome(vehicles) {
    const eligible = vehicles.filter((v) => v.availability === "available");
    const featured = eligible.filter((v) => v.featured);
    const recent = eligible.filter((v) => v.recent).slice(0, 6);
    const spot = $("#featured-spotlight");
    const grid = $("#featured-grid");
    const recentGrid = $("#recent-grid");
    const count = $("[data-inventory-count]");
    if (count) count.textContent = `${vehicles.length}+`;
    if (spot && featured[0]) spot.innerHTML = spotlightHTML(featured[0]);
    if (grid) grid.innerHTML = featured.slice(0, 3).map(cardHTML).join("");
    if (recentGrid) recentGrid.innerHTML = recent.map(cardHTML).join("");
  }

  function unique(list, key) {
    return [...new Set(list.map((item) => item[key]).filter(Boolean))].sort();
  }

  function initInventory(vehicles) {
    const grid = $("#inventory-grid");
    if (!grid) return;
    const search = $("#inventory-search");
    const sort = $("#sort-select");
    const brands = $("#filter-brands");
    const types = $("#filter-types");
    const trans = $("#filter-transmission");
    const fuel = $("#filter-fuel");
    const condition = $("#filter-condition");
    const minPrice = $("#min-price");
    const maxPrice = $("#max-price");
    const countEl = $("#results-count");
    const panel = $("#filters");

    if (brands) {
      brands.innerHTML = unique(vehicles, "make")
        .map((make) => `<label><input type="checkbox" name="make" value="${esc(make)}" /> ${esc(make)}</label>`)
        .join("");
    }
    if (types) {
      types.innerHTML = unique(vehicles, "type")
        .map((type) => `<label><input type="checkbox" name="type" value="${esc(type)}" /> ${esc(type)}</label>`)
        .join("");
    }
    if (search && param("q")) search.value = param("q");

    function checked(name) {
      return $all(`input[name="${name}"]:checked`, panel).map((input) => input.value);
    }

    function apply() {
      let list = vehicles.slice();
      const q = (search?.value || "").trim().toLowerCase();
      const makes = checked("make");
      const body = checked("type");
      const avail = checked("availability");
      const min = Number(minPrice?.value) || 0;
      const max = Number(maxPrice?.value) || Infinity;
      if (q) {
        list = list.filter((v) =>
          `${v.year} ${v.make} ${v.model} ${v.trim} ${v.type} ${v.titleStatus || ""} ${v.condition || ""} ${v.storageArea || ""}`
            .toLowerCase()
            .includes(q)
        );
      }
      if (makes.length) list = list.filter((v) => makes.includes(v.make));
      if (body.length) list = list.filter((v) => body.includes(v.type));
      if (avail.length) list = list.filter((v) => avail.includes(v.availability));
      if (trans?.value) list = list.filter((v) => v.transmission === trans.value);
      if (fuel?.value) list = list.filter((v) => v.fuel === fuel.value);
      if (condition?.value) list = list.filter((v) => v.condition === condition.value);
      list = list.filter((v) => v.price >= min && v.price <= max);
      const mode = sort?.value || "featured";
      list.sort((a, b) => {
        if (mode === "price-asc") return a.price - b.price;
        if (mode === "price-desc") return b.price - a.price;
        if (mode === "mileage") return a.mileage - b.mileage;
        if (mode === "year-desc") return b.year - a.year;
        return Number(b.featured) - Number(a.featured) || b.year - a.year;
      });
      if (countEl) {
        countEl.innerHTML = `<strong>${list.length}</strong> vehicle${list.length === 1 ? "" : "s"} found`;
      }
      grid.innerHTML = list.length
        ? list.map(cardHTML).join("")
        : `<div class="empty-state"><h3>No vehicles match your filters</h3><p>Try adjusting search terms or resetting filters.</p></div>`;
    }

    [search, sort, trans, fuel, condition, minPrice, maxPrice].forEach((el) => {
      el?.addEventListener("input", apply);
      el?.addEventListener("change", apply);
    });
    panel?.addEventListener("change", apply);
    $("#reset-filters")?.addEventListener("click", (event) => {
      event.preventDefault();
      panel?.querySelectorAll("input[type=checkbox]").forEach((input) => {
        input.checked = false;
      });
      if (search) search.value = "";
      if (sort) sort.value = "featured";
      if (trans) trans.value = "";
      if (fuel) fuel.value = "";
      if (condition) condition.value = "";
      if (minPrice) minPrice.value = "";
      if (maxPrice) maxPrice.value = "";
      apply();
    });
    $("#filter-toggle")?.addEventListener("click", () => panel?.classList.toggle("open"));
    apply();
  }

  function youtubeId(value) {
    const raw = String(value || "").trim();
    if (/^[\w-]{11}$/.test(raw)) return raw;
    const match = raw.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    return match ? match[1] : "";
  }

  function renderVehicle(vehicles) {
    const root = $("#vehicle-details");
    if (!root) return;
    const id = param("id").trim().toLowerCase();
    const v = vehicles.find((item) => String(item.id).toLowerCase() === id);
    if (!v) {
      root.innerHTML = `<div class="empty-state"><h1>Vehicle not found</h1><p>Stock <strong>${esc(id || "—")}</strong> is not in the current inventory.</p><p><a class="btn btn-dark" href="inventory.html">Browse inventory</a></p></div>`;
      return;
    }
    const title = `${v.year} ${v.make} ${v.model}`;
    document.title = `${title} ${v.trim || ""} for Sale | Auto Asset Market`.replace(/\s+/g, " ");
    const crumb = $("#detail-crumb");
    if (crumb) crumb.textContent = title;
    const photos = (v.images || []).slice(0, 7).map((src) => photo(src, 1200)).filter(Boolean);
    const thumbs = (v.images || []).slice(0, 7).map((src) => photo(src, 360)).filter(Boolean);
    const video = youtubeId(v.video);
    const saved = isFavorite(v.id);
    const status = ["available", "pending", "sold"].includes(v.availability) ? v.availability : "available";
    const specs = [
      ["Year", v.year],
      ["Make", v.make],
      ["Model", v.model],
      ["Trim", v.trim],
      ["Mileage", formatMiles(v.mileage)],
      ["Transmission", v.transmission],
      ["Fuel", v.fuel],
      ["Drivetrain", v.drivetrain],
      ["Body Type", v.type],
      ["Exterior", v.color],
      ["Condition", v.condition],
      ["VIN", v.vin],
      ["Title Status", v.titleStatus],
      ["State", v.storageArea],
    ].filter(([, value]) => value);

    root.innerHTML = `
      <div class="details-layout">
        <div>
          <div class="gallery-main" id="gallery-main">
            <img id="gallery-img" src="${esc(photos[0] || "")}" alt="Repossessed ${esc(title)} ${esc(v.trim || "")}" width="1200" height="750" decoding="async" fetchpriority="high" referrerpolicy="no-referrer" onerror="window.AAM_imgError&&AAM_imgError(this)" />
            <iframe id="gallery-video" title="${esc(title)} video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen hidden></iframe>
            <button type="button" class="gallery-nav prev" id="gallery-prev" aria-label="Previous photo">‹</button>
            <button type="button" class="gallery-nav next" id="gallery-next" aria-label="Next photo">›</button>
            <div class="gallery-counter" id="gallery-counter"></div>
          </div>
          <div class="gallery-thumbs" id="gallery-thumbs">
            ${photos
              .map(
                (src, i) =>
                  `<button type="button" class="${i === 0 ? "active" : ""}" data-index="${i}" aria-label="${esc(title)} photo ${i + 1}"><img src="${esc(thumbs[i] || src)}" alt="" width="320" height="200" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer" onerror="window.AAM_imgError&&AAM_imgError(this)" /></button>`
              )
              .join("")}
            ${
              video
                ? `<button type="button" class="thumb-video" data-video="1" aria-label="Play ${esc(title)} video"><img src="${esc(thumbs[0] || photos[0] || "")}" alt="" width="320" height="200" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="window.AAM_imgError&&AAM_imgError(this)" /><span>Video</span></button>`
                : ""
            }
          </div>
          <section class="overview">
            <h2>Vehicle Overview</h2>
            <p>${esc(v.description || "")}</p>
            <h3>Key specifications</h3>
            <div class="specs-grid">
              ${specs.map(([label, value]) => `<div class="spec-item"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}
            </div>
            ${
              v.vin
                ? `<div class="vin-box">
                    <div>
                      <h3>VIN</h3>
                      <p>Vehicle Identification Number for history, recall, and title checks.</p>
                      <code>${esc(v.vin)}</code>
                    </div>
                    <button type="button" class="btn btn-outline-dark btn-sm" id="copy-vin" data-vin="${esc(v.vin)}">Copy VIN</button>
                    <div class="vin-links">
                      <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener noreferrer">NHTSA recall lookup</a>
                      <a href="https://www.nicb.org/vincheck" target="_blank" rel="noopener noreferrer">NICB VINCheck</a>
                      ${
                        v.historyReportUrl
                          ? `<a href="${esc(v.historyReportUrl)}" target="_blank" rel="noopener noreferrer">${esc(v.historyReportLabel || "Vehicle history report")}</a>`
                          : ""
                      }
                    </div>
                  </div>`
                : ""
            }
            ${v.damageNotes ? `<div class="note-block"><h3>Damage Notes</h3><p>${esc(v.damageNotes)}</p></div>` : ""}
          </section>
        </div>
        <aside class="details-panel">
          <div class="details-summary">
            <div class="details-summary-top">
              <span class="pill ${status}">${esc(availabilityLabel(status))}</span>
              <span class="stock">Stock #${esc(String(v.id).toUpperCase())}</span>
              <button class="fav-btn fav-inline${saved ? " active" : ""}" type="button" data-fav="${esc(v.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${esc(title)}">${heartIcon()}</button>
            </div>
            <h1>${esc(title)}</h1>
            <p class="vehicle-meta">${esc(v.trim || "")}${v.trim && v.type ? " · " : ""}${esc(v.type || "")}</p>
            <div class="details-price">${esc(formatPrice(v.price))}</div>
            <div class="quick-facts">
              <div><span>Mileage</span><strong>${esc(formatMiles(v.mileage))}</strong></div>
              <div><span>Body</span><strong>${esc(v.type || "—")}</strong></div>
              <div><span>State</span><strong>${esc(v.storageArea || "—")}</strong></div>
            </div>
          </div>
          <form class="inquiry-form panel-form" id="inquiry-form" data-form="inquiry" method="post" action="inquiry-submitted.html" novalidate>
            <h2>Request Information</h2>
            <div class="inquiry-chip">
              ${imgTag({ src: (v.images && v.images[0]) || "", alt: "", width: 160, height: 110, loading: "lazy" })}
              <div><strong>${esc(title)}</strong><span>Stock #${esc(String(v.id).toUpperCase())} · ${esc(formatPrice(v.price))}</span></div>
            </div>
            <input type="hidden" name="stock" value="${esc(String(v.id).toUpperCase())}" />
            <input type="hidden" name="vehicle" value="${esc(`${title} ${v.trim || ""}`.trim())}" />
            <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-label="Company website" />
            <label>Full name *<input name="name" required autocomplete="name" placeholder="Jane Doe" /></label>
            <div class="form-row">
              <label>Email *<input type="email" name="email" required autocomplete="email" placeholder="you@email.com" /></label>
              <label>Phone *<input type="tel" name="phone" required autocomplete="tel" placeholder="(555) 000-0000" /></label>
            </div>
            <label>Address *<input name="address" required autocomplete="street-address" placeholder="Street, city, state, ZIP" /></label>
            <label>Inquiry type *
              <select name="inquiryType" required>
                <option value="availability" selected>Vehicle availability</option>
              </select>
            </label>
            <label>Preferred contact *
              <select name="contactPref" required>
                <option value="email" selected>Email</option>
              </select>
            </label>
            <label>Message *<textarea name="message" required rows="4">I'm interested in the ${esc(title)} (Stock #${esc(String(v.id).toUpperCase())}). Please contact me with availability and next steps.</textarea></label>
            <label class="check"><input type="checkbox" name="consent" required /> I agree to be contacted about this vehicle inquiry. *</label>
            <button class="btn btn-dark btn-block" type="submit"><span class="btn-label">Send Inquiry</span></button>
            <a class="btn btn-outline-dark btn-block" href="financing.html?stock=${encodeURIComponent(v.id)}">Apply for Financing</a>
            <a class="btn btn-outline-dark btn-block" href="reviews.html">Leave a Review</a>
            <p class="form-note">Financing, interest rates, and down payment requirements depend on lender approval.</p>
            <p class="form-error" hidden></p>
          </form>
        </aside>
      </div>
      <div class="mobile-buybar">
        <div><strong>${esc(formatPrice(v.price))}</strong><span>${esc(title)}</span></div>
        <a class="btn btn-outline-dark btn-sm" href="financing.html?stock=${encodeURIComponent(v.id)}">Finance</a>
        <a class="btn btn-dark btn-sm" href="#inquiry-form">Inquire</a>
      </div>`;

    const slides = photos.map((src) => ({ type: "image", src }));
    if (video) slides.push({ type: "video", id: video });
    let index = 0;
    const img = $("#gallery-img");
    const frame = $("#gallery-video");
    const counter = $("#gallery-counter");
    function show(next) {
      if (!slides.length) return;
      index = (next + slides.length) % slides.length;
      const slide = slides[index];
      $all("#gallery-thumbs button").forEach((btn) => btn.classList.remove("active"));
      if (slide.type === "video") {
        img.hidden = true;
        frame.hidden = false;
        frame.src = `https://www.youtube-nocookie.com/embed/${slide.id}?rel=0&modestbranding=1&autoplay=1`;
        $('[data-video="1"]')?.classList.add("active");
      } else {
        frame.hidden = true;
        frame.removeAttribute("src");
        img.hidden = false;
        delete img.dataset.fallback;
        img.referrerPolicy = "no-referrer";
        img.decoding = "async";
        img.src = slide.src;
        $(`#gallery-thumbs button[data-index="${index}"]`)?.classList.add("active");
      }
      if (counter) counter.textContent = slides.length > 1 ? `${index + 1} / ${slides.length}` : "";
    }
    $("#gallery-prev")?.addEventListener("click", () => show(index - 1));
    $("#gallery-next")?.addEventListener("click", () => show(index + 1));
    $("#gallery-thumbs")?.addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      if (btn.dataset.video) show(slides.findIndex((slide) => slide.type === "video"));
      else show(Number(btn.dataset.index));
    });
    document.addEventListener("keydown", (event) => {
      const tag = event.target?.tagName || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (event.key === "ArrowLeft") show(index - 1);
      if (event.key === "ArrowRight") show(index + 1);
    });
    $("#copy-vin")?.addEventListener("click", async (event) => {
      const btn = event.currentTarget;
      try {
        await navigator.clipboard.writeText(btn.dataset.vin || "");
        btn.textContent = "Copied";
      } catch (_) {
        btn.textContent = "Copy failed";
      }
      setTimeout(() => {
        btn.textContent = "Copy VIN";
      }, 1400);
    });
    show(0);
  }

  function fieldError(form, name, message) {
    const field = form.elements[name];
    if (field) field.classList.toggle("is-invalid", Boolean(message));
    return message;
  }

  function validate(form) {
    const errors = [];
    const required = [...form.querySelectorAll("[required]")];
    required.forEach((field) => {
      const empty = field.type === "checkbox" ? !field.checked : !String(field.value || "").trim();
      field.classList.toggle("is-invalid", empty);
      if (empty) errors.push(field.name || "field");
    });
    const email = form.elements.email;
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add("is-invalid");
      errors.push("email");
    }
    const box = $(".form-error", form);
    if (box) {
      box.hidden = errors.length === 0;
      box.textContent = errors.length ? "Please complete the required fields." : "";
    }
    return errors.length === 0;
  }

  function collect(form) {
    const data = {};
    new FormData(form).forEach((value, key) => {
      if (key === "company") return;
      data[key] = String(value).trim();
    });
    data.submittedAt = new Date().toISOString();
    data.reference = `AAM-${Date.now().toString(36).toUpperCase()}`;
    return data;
  }

  async function deliver(data) {
    const settings = store()?.getSettings?.() || {};
    const endpoint = String(settings.formEndpoint || CFG.formEndpoint || "").trim();
    if (!endpoint) return { delivered: false };
    const params = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => params.append(key, value));
    params.set("_subject", `Auto Asset Market — ${data.form_type || "submission"}`);
    if (data.email) params.set("_replyto", data.email);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });
    if (!res.ok) throw new Error("delivery");
    return { delivered: true };
  }

  function remember(kind, data) {
    try {
      const record = {
        id: data.reference || `inq-${Date.now()}`,
        kind,
        source: kind,
        name: data.name || data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        stock: data.stock || "",
        inquiryType: data.inquiryType || kind,
        contactPref: data.contactPref || "",
        address: data.address || "",
        message: data.message || data.notes || "",
        fields: data,
        createdAt: data.submittedAt || new Date().toISOString(),
        read: false,
      };
      if (store()?.getInquiries && store()?.setInquiries) {
        const all = store().getInquiries();
        all.unshift(record);
        store().setInquiries(all);
      } else {
        const all = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]");
        all.unshift(record);
        localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(all.slice(0, 100)));
      }
    } catch (_) {
      /* ignore quota */
    }
    sessionStorage.setItem(kind === "financing" ? "aam_financing" : "aam_inquiry", JSON.stringify(data));
  }

  function prefillStock(form) {
    const stock = param("stock") || param("id");
    if (stock && form.elements.stock && !form.elements.stock.value) {
      form.elements.stock.value = stock.toUpperCase();
    }
  }

  async function handleFormSubmit(form) {
    if (form.elements.company && String(form.elements.company.value || "").trim()) {
      location.href = form.dataset.form === "financing" ? "financing-submitted.html" : "inquiry-submitted.html";
      return;
    }
    if (!validate(form)) {
      form.querySelector(".is-invalid")?.focus();
      return;
    }
    const data = collect(form);
    data.form_type = form.dataset.form;
    const btn = form.querySelector('[type="submit"]');
    const label = $(".btn-label", btn);
    if (btn) btn.disabled = true;
    if (label) label.textContent = "Submitting…";
    try {
      await deliver(data);
      remember(form.dataset.form, data);
      location.href = form.dataset.form === "financing" ? "financing-submitted.html" : "inquiry-submitted.html";
    } catch (_) {
      if (btn) btn.disabled = false;
      if (label) label.textContent = btn.dataset.label || "Submit";
      const box = $(".form-error", form);
      if (box) {
        box.hidden = false;
        box.textContent = `We could not deliver this form. Email ${CFG.email || "sales@autoassetmarket.com"} or try again.`;
      }
    }
  }

  function bindForms() {
    $all("form[data-form]").forEach(prefillStock);
    document.addEventListener("submit", (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || !form.matches("form[data-form]")) return;
      event.preventDefault();
      handleFormSubmit(form);
    });
  }

  function fillSummary(storageKey, leadId, summaryId, rows) {
    const summary = $(summaryId);
    if (!summary) return;
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    } catch (_) {
      data = null;
    }
    if (!data) return;
    const lead = $(leadId);
    if (lead && data.name) {
      lead.textContent = lead.dataset.template.replace("{name}", data.name || data.fullName || "");
    }
    if (lead && data.fullName && lead.dataset.template) {
      lead.textContent = lead.dataset.template.replace("{name}", data.fullName);
    }
    summary.innerHTML = rows
      .map(([label, key]) => {
        const value = data[key];
        if (!value) return "";
        return `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;
      })
      .join("");
    summary.hidden = !summary.innerHTML;
    const ref = $("#reference");
    if (ref && data.reference) ref.textContent = data.reference;
  }

  function initSaved(vehicles) {
    const list = $("#saved-list");
    if (!list) return;
    const form = $("#saved-form");
    const selectedLabel = $("#selected-count");
    function selectedIds() {
      return $all("#saved-list input[name='pick']:checked").map((input) => input.value);
    }
    function render() {
      const ids = getFavorites();
      const items = vehicles.filter((v) => ids.includes(String(v.id)));
      if (!items.length) {
        list.innerHTML = `<div class="empty-state"><h3>No saved vehicles yet</h3><p>Tap the heart on any inventory card to save cars here. Then select two or more and inquire in one request.</p><a class="btn btn-dark" href="inventory.html">Browse Inventory</a></div>`;
      } else {
        list.innerHTML = items
          .map(
            (v) => `
            <div class="saved-row">
              <input type="checkbox" name="pick" value="${esc(v.id)}" checked aria-label="Select ${esc(v.year + " " + v.make + " " + v.model)}" />
              ${imgTag({ src: (v.images && v.images[0]) || "", alt: "", width: 240, height: 160, loading: "lazy" })}
              <div>
                <strong>${esc(`${v.year} ${v.make} ${v.model}`)}</strong>
                <span>Stock #${esc(String(v.id).toUpperCase())} · ${esc(formatPrice(v.price))} · ${esc(formatMiles(v.mileage))}</span>
              </div>
              <button type="button" class="text-btn" data-fav="${esc(v.id)}">Remove</button>
            </div>`
          )
          .join("");
      }
      sync();
    }
    function sync() {
      const picks = selectedIds();
      if (selectedLabel) selectedLabel.textContent = `${picks.length} vehicle${picks.length === 1 ? "" : "s"} selected`;
      if (form?.elements.stock) form.elements.stock.value = picks.map((id) => id.toUpperCase()).join(", ");
      const names = picks
        .map((id) => vehicles.find((v) => v.id === id))
        .filter(Boolean)
        .map((v) => `${v.year} ${v.make} ${v.model} (#${String(v.id).toUpperCase()})`);
      if (form?.elements.message && !form.dataset.edited) {
        form.elements.message.value = names.length
          ? `I'm interested in purchasing more than one vehicle. Please confirm availability and next steps for: ${names.join("; ")}.`
          : "I'm interested in purchasing more than one vehicle. Please confirm availability and next steps for the selected stock numbers.";
      }
    }
    list.addEventListener("change", sync);
    form?.elements.message?.addEventListener("input", () => {
      form.dataset.edited = "1";
    });
    $("#select-all")?.addEventListener("click", () => {
      $all("#saved-list input[name='pick']").forEach((input) => {
        input.checked = true;
      });
      sync();
    });
    $("#clear-selection")?.addEventListener("click", () => {
      $all("#saved-list input[name='pick']").forEach((input) => {
        input.checked = false;
      });
      sync();
    });
    document.addEventListener("aam:favorites", render);
    render();
  }

  function loadReviews() {
    if (store()?.getAllReviews) return store().getAllReviews();
    return fetch("data/reviews.json")
      .then((res) => res.json())
      .then((seed) => {
        let extra = [];
        try {
          extra = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]");
        } catch (_) {
          extra = [];
        }
        return extra.concat(Array.isArray(seed) ? seed : []);
      })
      .catch(() => []);
  }

  function stars(rating) {
    const full = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  function formatReviewDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function initReviews() {
    const listEl = $("#review-list");
    if (!listEl) return;
    const sort = $("#review-sort");
    const breakdown = { 5: 3980, 4: 780, 3: 220, 2: 85, 1: 55 };
    const total = 5120;
    const hist = $("#review-histogram");
    if (hist) {
      hist.innerHTML = [5, 4, 3, 2, 1]
        .map((star) => {
          const pct = Math.round((breakdown[star] / total) * 100);
          return `<div class="hist-row"><span>${star}</span><div class="hist-bar"><span style="width:${pct}%"></span></div><span>${breakdown[star].toLocaleString()}</span></div>`;
        })
        .join("");
    }
    let reviews = [];
    function render() {
      const mode = sort?.value || "relevant";
      const copy = reviews.slice();
      if (mode === "newest") copy.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      else if (mode === "highest") copy.sort((a, b) => b.rating - a.rating);
      else if (mode === "lowest") copy.sort((a, b) => a.rating - b.rating);
      const visible = copy.slice(0, 15);
      $("#review-showing").textContent = `Showing ${visible.length} of ${total.toLocaleString()} reviews`;
      listEl.innerHTML = visible
        .map(
          (review) => `
          <article class="review-card">
            <div class="review-top">
              <div class="avatar" style="background:${esc(review.color || "#1c1c1c")}">${esc((review.name || "?").slice(0, 1))}</div>
              <div>
                <strong>${esc(review.name)}</strong>
                ${review.badge ? `<span class="badge">${esc(review.badge)}</span>` : ""}
                <div class="stars" aria-label="${review.rating} out of 5">${stars(review.rating)}</div>
              </div>
              <time>${esc(formatReviewDate(review.createdAt))}</time>
            </div>
            <h3>${esc(review.title)}</h3>
            <p>${esc(review.message)}</p>
            ${review.stock ? `<p class="review-stock">Stock ${esc(review.stock)}</p>` : ""}
          </article>`
        )
        .join("");
    }
    loadReviews().then((items) => {
      reviews = items;
      render();
    });
    sort?.addEventListener("change", render);

    const form = $("#review-form");
    const ratingInputs = $all("[data-star]");
    let rating = 0;
    function paint() {
      ratingInputs.forEach((btn) => btn.classList.toggle("on", Number(btn.dataset.star) <= rating));
      const hidden = form?.elements.rating;
      if (hidden) hidden.value = rating ? String(rating) : "";
    }
    ratingInputs.forEach((btn) => {
      btn.addEventListener("click", () => {
        rating = Number(btn.dataset.star);
        paint();
      });
    });
    const message = form?.elements.message;
    const counter = $("#review-count");
    message?.addEventListener("input", () => {
      if (counter) counter.textContent = `${message.value.length} / 1200`;
    });
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!rating) {
        const box = $(".form-error", form);
        if (box) {
          box.hidden = false;
          box.textContent = "Choose a star rating.";
        }
        return;
      }
      if (!validate(form)) return;
      const review = {
        id: `local-${Date.now()}`,
        name: form.elements.name.value.trim(),
        rating,
        title: form.elements.title.value.trim(),
        message: form.elements.message.value.trim().slice(0, 1200),
        stock: (form.elements.stock.value || "").trim().toUpperCase(),
        createdAt: new Date().toISOString(),
        badge: "",
        color: "#121212",
      };
      if (store()?.getLocalReviews && store()?.setLocalReviews) {
        const stored = store().getLocalReviews();
        stored.unshift(review);
        store().setLocalReviews(stored);
      } else {
        const stored = JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]");
        stored.unshift(review);
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(stored.slice(0, 50)));
      }
      reviews.unshift(review);
      form.reset();
      rating = 0;
      paint();
      if (counter) counter.textContent = "0 / 1200";
      const ok = $("#review-success");
      if (ok) ok.hidden = false;
      render();
      listEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function boot() {
    initNav();
    bindFavorites(document);
    bindForms();
    const page = document.body.dataset.page;
    if (page === "home" || page === "inventory" || page === "vehicle" || page === "saved") {
      loadVehicles()
        .then((vehicles) => {
          if (page === "home") renderHome(vehicles);
          if (page === "inventory") initInventory(vehicles);
          if (page === "vehicle") renderVehicle(vehicles);
          if (page === "saved") initSaved(vehicles);
        })
        .catch(() => {
          const target = $("#inventory-grid") || $("#vehicle-details") || $("#recent-grid");
          if (target) {
            target.innerHTML = `<div class="empty-state"><h3>Inventory could not be loaded</h3><p>Open this project through a local server so <code>data/vehicles.json</code> can load.</p></div>`;
          }
        });
    }
    if (page === "reviews") initReviews();
    if (page === "inquiry-submitted") {
      fillSummary("aam_inquiry", "#inquiry-lead", "#inquiry-summary", [
        ["Reference", "reference"],
        ["Name", "name"],
        ["Email", "email"],
        ["Phone", "phone"],
        ["Stock", "stock"],
        ["Topic", "inquiryType"],
      ]);
    }
    if (page === "financing-submitted") {
      fillSummary("aam_financing", "#financing-lead", "#financing-summary", [
        ["Reference", "reference"],
        ["Name", "fullName"],
        ["Email", "email"],
        ["Phone", "phone"],
        ["Employment", "employmentStatus"],
        ["Monthly income", "monthlyIncome"],
        ["Down payment", "downPayment"],
        ["Stock", "stock"],
      ]);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
