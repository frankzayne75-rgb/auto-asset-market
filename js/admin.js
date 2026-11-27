/* Auto Asset Market — admin console */
(function () {
  const AUTH_KEY = "aam_admin_auth_v1";
  const store = () => window.AAM_STORE;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];

  const loginView = $("#admin-login");
  const appView = $("#admin-app");
  const loginForm = $("#login-form");
  const loginError = $("#login-error");
  const drawer = $("#vehicle-drawer");
  const backdrop = $("#drawer-backdrop");
  const vehicleForm = $("#vehicle-form");
  const imagePreview = $("#image-preview");
  const videoPreview = $("#video-preview");
  const saveBtn = $("#btn-save-vehicle");

  let draftImages = [];
  let draftVideo = "";
  let editingId = null;
  let busy = false;
  let vehicles = [];

  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  function esc(s) {
    return store()?.esc?.(s) || String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function isAuthed() {
    return sessionStorage.getItem(AUTH_KEY) === "1";
  }

  function setAuth(on) {
    if (on) sessionStorage.setItem(AUTH_KEY, "1");
    else sessionStorage.removeItem(AUTH_KEY);
  }

  function showApp(show) {
    loginView.classList.toggle("admin-hidden", show);
    appView.classList.toggle("admin-hidden", !show);
    $("#btn-mobile-nav")?.classList.toggle("admin-hidden", !show);
  }

  function setBusy(on, label) {
    busy = on;
    if (saveBtn) {
      saveBtn.disabled = on;
      saveBtn.textContent = label || (on ? "Saving…" : "Save vehicle");
    }
  }

  function formatWhen(iso) {
    try {
      return new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch (_) {
      return iso || "";
    }
  }

  function normalizeVin(raw) {
    return String(raw || "")
      .toUpperCase()
      .replace(/[^A-HJ-NPR-Z0-9]/g, "")
      .slice(0, 17);
  }

  function youtubeId(value) {
    const raw = String(value || "").trim();
    if (/^[\w-]{11}$/.test(raw)) return raw;
    const match = raw.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    return match ? match[1] : raw;
  }

  function switchView(name) {
    $$(".admin-nav button").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === name));
    ["dashboard", "inventory", "inquiries", "reviews", "settings"].forEach((view) => {
      $(`#view-${view}`)?.classList.toggle("admin-hidden", view !== name);
    });
    appView.classList.remove("nav-open");
  }

  function openDrawer(title) {
    $("#drawer-title").textContent = title;
    drawer.classList.remove("admin-hidden");
    backdrop.classList.remove("admin-hidden");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    drawer.classList.add("admin-hidden");
    backdrop.classList.add("admin-hidden");
    drawer.setAttribute("aria-hidden", "true");
    editingId = null;
    setBusy(false);
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function resizeImage(dataUrl, maxWidth = 1400, quality = 0.82) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function renderImagePreview() {
    imagePreview.innerHTML = draftImages
      .map((src, index) => {
        const safe = store()?.safeImageUrl?.(src) || (/^https?:\/\//i.test(src) || String(src).startsWith("data:image/") ? src : "");
        return `<div class="admin-image-tile"><img src="${esc(safe)}" alt="" /><button type="button" data-remove-image="${index}" aria-label="Remove photo">×</button></div>`;
      })
      .join("");
    const embedded = draftImages.filter((s) => String(s).startsWith("data:")).length;
    if (draftImages.length) {
      imagePreview.insertAdjacentHTML(
        "beforeend",
        `<p class="admin-photo-budget">${draftImages.length}/7 photos${embedded ? ` · ${embedded} uploaded locally` : ""}</p>`
      );
    }
  }

  function renderVideoPreview() {
    const id = youtubeId(draftVideo);
    if (!draftVideo) {
      videoPreview.innerHTML = "";
      return;
    }
    if (/^[\w-]{11}$/.test(id)) {
      videoPreview.innerHTML = `YouTube: <strong>${esc(id)}</strong>`;
    } else {
      videoPreview.innerHTML = `Video URL saved`;
    }
  }

  async function handleImageUpload(files) {
    for (const file of Array.from(files || [])) {
      if (draftImages.length >= 7) break;
      const ok = file.type.startsWith("image/") && !/svg/i.test(file.type) && file.size <= 12 * 1024 * 1024;
      if (!ok) {
        alert("Use JPG/PNG/WEBP images under 12 MB.");
        continue;
      }
      const raw = await fileToDataUrl(file);
      const resized = await resizeImage(raw);
      draftImages.push(resized);
    }
    renderImagePreview();
  }

  function addImageUrl() {
    const input = $("#v-image-url");
    const url = store()?.safeImageUrl?.(input.value.trim()) || "";
    if (!url || !/^https?:\/\//i.test(url)) {
      alert("Enter a full https:// image URL.");
      return;
    }
    if (draftImages.length >= 7) {
      alert("Maximum 7 photos.");
      return;
    }
    draftImages.push(url);
    input.value = "";
    renderImagePreview();
  }

  function blankVehicle() {
    return {
      id: "",
      year: new Date().getFullYear(),
      make: "",
      model: "",
      trim: "",
      mileage: 0,
      price: 0,
      availability: "available",
      type: "Sedan",
      transmission: "Automatic",
      fuel: "Gasoline",
      condition: "Repo",
      featured: false,
      recent: true,
      color: "",
      drivetrain: "",
      vin: "",
      description: "",
      images: [],
      video: "",
      titleStatus: "Clean Title",
      storageArea: "",
      damageNotes: "",
      historyReportUrl: "",
      historyReportLabel: "",
    };
  }

  function fillForm(v) {
    vehicleForm.year.value = v.year ?? "";
    vehicleForm.make.value = v.make ?? "";
    vehicleForm.model.value = v.model ?? "";
    vehicleForm.trim.value = v.trim ?? "";
    vehicleForm.type.value = v.type ?? "";
    vehicleForm.price.value = v.price ?? "";
    vehicleForm.mileage.value = v.mileage ?? "";
    vehicleForm.availability.value = v.availability || "available";
    vehicleForm.transmission.value = v.transmission ?? "Automatic";
    vehicleForm.fuel.value = v.fuel ?? "Gasoline";
    vehicleForm.color.value = v.color ?? "";
    vehicleForm.drivetrain.value = v.drivetrain ?? "";
    vehicleForm.vin.value = normalizeVin(v.vin);
    vehicleForm.condition.value = v.condition ?? "Repo";
    vehicleForm.titleStatus.value = v.titleStatus ?? "";
    vehicleForm.storageArea.value = v.storageArea ?? "";
    vehicleForm.featured.checked = Boolean(v.featured);
    vehicleForm.recent.checked = v.recent !== false;
    vehicleForm.description.value = v.description ?? "";
    vehicleForm.damageNotes.value = v.damageNotes ?? "";
    vehicleForm.historyReportUrl.value = v.historyReportUrl ?? "";
    vehicleForm.historyReportLabel.value = v.historyReportLabel ?? "";
    vehicleForm.id.value = v.id ?? "";
    draftImages = Array.isArray(v.images) ? [...v.images] : [];
    draftVideo = v.video || "";
    vehicleForm.video.value = draftVideo;
    $("#v-images").value = "";
    renderImagePreview();
    renderVideoPreview();
  }

  function readForm() {
    const id = editingId || store().nextVehicleId(vehicles);
    const existing = vehicles.find((v) => String(v.id).toLowerCase() === String(id).toLowerCase()) || {};
    draftVideo = youtubeId(vehicleForm.video.value.trim());
    return {
      ...existing,
      id,
      year: Number(vehicleForm.year.value),
      make: vehicleForm.make.value.trim(),
      model: vehicleForm.model.value.trim(),
      trim: vehicleForm.trim.value.trim(),
      type: vehicleForm.type.value.trim() || "Sedan",
      price: Number(vehicleForm.price.value),
      mileage: Number(vehicleForm.mileage.value),
      availability: vehicleForm.availability.value,
      transmission: vehicleForm.transmission.value.trim() || "Automatic",
      fuel: vehicleForm.fuel.value.trim() || "Gasoline",
      color: vehicleForm.color.value.trim(),
      drivetrain: vehicleForm.drivetrain.value.trim(),
      vin: normalizeVin(vehicleForm.vin.value),
      condition: vehicleForm.condition.value.trim() || "Repo",
      featured: Boolean(vehicleForm.featured.checked),
      recent: Boolean(vehicleForm.recent.checked),
      description: vehicleForm.description.value.trim(),
      damageNotes: vehicleForm.damageNotes.value.trim(),
      titleStatus: vehicleForm.titleStatus.value.trim(),
      storageArea: vehicleForm.storageArea.value.trim(),
      historyReportUrl: vehicleForm.historyReportUrl.value.trim(),
      historyReportLabel: vehicleForm.historyReportLabel.value.trim(),
      images:
        draftImages.length > 0
          ? draftImages.slice(0, 7)
          : ["https://images.pexels.com/photos/116653/pexels-photo-116653.jpeg?auto=compress&cs=tinysrgb&w=1400"],
      video: draftVideo || "",
    };
  }

  function statsHtml(list) {
    const available = list.filter((v) => v.availability === "available").length;
    const pending = list.filter((v) => v.availability === "pending").length;
    const sold = list.filter((v) => v.availability === "sold").length;
    return `
      <div class="admin-stat"><span>Total</span><strong>${list.length}</strong></div>
      <div class="admin-stat"><span>Available</span><strong>${available}</strong></div>
      <div class="admin-stat"><span>Pending</span><strong>${pending}</strong></div>
      <div class="admin-stat"><span>Sold</span><strong>${sold}</strong></div>`;
  }

  function renderDashboard() {
    const inquiries = store().getInquiries();
    const unread = inquiries.filter((i) => !i.read).length;
    const featured = vehicles.filter((v) => v.featured && v.availability === "available").length;
    const recent = vehicles.filter((v) => v.recent && v.availability === "available").length;
    $("#dashboard-stats").innerHTML = `
      <div class="admin-stat"><span>Vehicles</span><strong>${vehicles.length}</strong></div>
      <div class="admin-stat"><span>Featured live</span><strong>${featured}</strong></div>
      <div class="admin-stat"><span>Recent live</span><strong>${recent}</strong></div>
      <div class="admin-stat"><span>Unread inquiries</span><strong>${unread}</strong></div>`;
  }

  function renderInventory() {
    const body = $("#vehicle-table-body");
    const empty = $("#vehicle-empty");
    const meta = $("#vehicle-search-meta");
    const q = String($("#vehicle-search")?.value || "").trim().toLowerCase();
    const filtered = vehicles.filter((v) => {
      if (!q) return true;
      const hay = [v.id, v.year, v.make, v.model, v.trim, v.type, v.vin, v.color, v.condition, v.availability, v.titleStatus, v.storageArea]
        .map((x) => String(x ?? "").toLowerCase())
        .join(" ");
      return q.split(/\s+/).every((term) => hay.includes(term));
    });

    $("#inventory-stats").innerHTML = statsHtml(vehicles);
    if (meta) {
      meta.hidden = !q;
      meta.textContent = q ? `Showing ${filtered.length} of ${vehicles.length} vehicles` : "";
    }

    if (!vehicles.length || !filtered.length) {
      body.innerHTML = "";
      empty.textContent = !vehicles.length
        ? "No vehicles yet. Add your first listing."
        : `No vehicles match “${q}”.`;
      empty.classList.remove("admin-hidden");
      return;
    }
    empty.classList.add("admin-hidden");
    body.innerHTML = filtered
      .map((v) => {
        const img = store().optimizedImageUrl(v.images?.[0], 240) || "";
        const availability = ["available", "pending", "sold"].includes(v.availability) ? v.availability : "available";
        const id = esc(String(v.id || ""));
        return `<tr>
          <td><img class="admin-thumb" src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="window.AAM_imgError&&AAM_imgError(this)" /></td>
          <td><strong>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</strong><br /><span class="admin-muted" style="font-size:0.82rem">${esc(v.trim || "")} · ${esc(v.type || "")}</span></td>
          <td>${esc(String(v.id || "").toUpperCase())}</td>
          <td>${esc(money.format(Number(v.price) || 0))}</td>
          <td><span class="admin-badge ${availability}">${esc(availability)}</span></td>
          <td>${
            v.featured || v.recent
              ? `<div class="admin-home-tags">${v.featured ? '<span class="admin-badge home-featured">Featured</span>' : ""}${v.recent ? '<span class="admin-badge home-recent">Recent</span>' : ""}</div>`
              : '<span class="admin-muted">—</span>'
          }</td>
          <td><div class="admin-row-actions">
            <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" data-edit="${id}">Edit</button>
            <a class="admin-btn admin-btn-ghost admin-btn-sm" href="vehicle.html?id=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">View</a>
            <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" data-delete="${id}">Remove</button>
          </div></td>
        </tr>`;
      })
      .join("");
  }

  function renderInquiries() {
    const list = store().getInquiries();
    const unread = list.filter((i) => !i.read).length;
    $("#inq-badge").textContent = unread ? `(${unread})` : "";
    const host = $("#inquiry-list");
    if (!list.length) {
      host.innerHTML = `<div class="admin-empty">No inquiries yet. Submissions from the site will appear here.</div>`;
      return;
    }
    host.innerHTML = list
      .map((item) => {
        const id = esc(String(item.id || ""));
        return `<article class="admin-inquiry" data-inq="${id}">
          <div class="admin-inquiry-top">
            <div><strong>${esc(item.name || "Anonymous")}</strong> ${item.read ? "" : '<span class="admin-badge unread">New</span>'}</div>
            <div class="meta">${esc(formatWhen(item.createdAt))} · ${esc(item.source || item.kind || "inquiry")}</div>
          </div>
          <div class="meta">
            ${esc(item.email || "—")} · ${esc(item.phone || "—")}
            ${item.address ? ` · ${esc(item.address)}` : ""}
            ${item.stock ? ` · Stock ${esc(String(item.stock).toUpperCase())}` : ""}
            ${item.inquiryType ? ` · ${esc(item.inquiryType)}` : ""}
          </div>
          <p>${esc(item.message || "(No message)")}</p>
          <div class="admin-row-actions">
            ${item.read ? "" : `<button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" data-read="${id}">Mark read</button>`}
            <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" data-del-inq="${id}">Delete</button>
          </div>
        </article>`;
      })
      .join("");
  }

  async function renderReviews() {
    const host = $("#review-list-admin");
    const local = store().getLocalReviews();
    const all = await store().getAllReviews();
    if (!all.length) {
      host.innerHTML = `<div class="admin-empty">No reviews yet.</div>`;
      return;
    }
    host.innerHTML = all
      .slice(0, 40)
      .map((review) => {
        const localOnly = String(review.id || "").startsWith("local-");
        const stars = "★".repeat(Math.max(0, Math.min(5, Math.round(Number(review.rating) || 0))));
        return `<article class="admin-review-card">
          <div><strong>${esc(review.name || "Buyer")}</strong> · <span class="admin-stars">${stars}</span> ${localOnly ? '<span class="admin-badge">Local</span>' : '<span class="admin-badge">Seed</span>'}</div>
          <div class="meta admin-muted">${esc(formatWhen(review.createdAt))}${review.stock ? ` · ${esc(review.stock)}` : ""}</div>
          <strong>${esc(review.title || "")}</strong>
          <p style="margin:0">${esc(review.message || "")}</p>
          ${localOnly ? `<div class="admin-row-actions"><button class="admin-btn admin-btn-danger admin-btn-sm" type="button" data-del-review="${esc(review.id)}">Delete</button></div>` : ""}
        </article>`;
      })
      .join("");
  }

  function fillSettings() {
    const s = store().getSettings();
    $("#set-email").value = s.email || "";
    $("#set-endpoint").value = s.formEndpoint || "";
    $("#set-password").value = s.adminPassword || "";
  }

  function exportVehicles() {
    const blob = new Blob([JSON.stringify(vehicles, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vehicles.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function refreshAll() {
    vehicles = await store().getVehicles();
    renderDashboard();
    renderInventory();
    renderInquiries();
    await renderReviews();
    fillSettings();
  }

  function startAdd() {
    editingId = null;
    fillForm(blankVehicle());
    openDrawer("Add vehicle");
  }

  function startEdit(id) {
    const v = vehicles.find((car) => String(car.id).toLowerCase() === String(id).toLowerCase());
    if (!v) return;
    editingId = v.id;
    fillForm(v);
    openDrawer(`Edit ${v.year} ${v.make} ${v.model}`);
  }

  async function saveVehicle() {
    if (busy) return;
    if (!vehicleForm.reportValidity()) return;
    setBusy(true, "Saving…");
    try {
      const vehicle = readForm();
      const idx = vehicles.findIndex((v) => String(v.id).toLowerCase() === String(vehicle.id).toLowerCase());
      if (idx >= 0) vehicles[idx] = vehicle;
      else vehicles.unshift(vehicle);
      store().setVehicles(vehicles);
      closeDrawer();
      await refreshAll();
    } catch (err) {
      console.error(err);
      alert(err?.message || "Could not save vehicle.");
      setBusy(false);
    }
  }

  async function deleteVehicle(id) {
    const v = vehicles.find((car) => String(car.id).toLowerCase() === String(id).toLowerCase());
    if (!v) return;
    if (!confirm(`Remove ${v.year} ${v.make} ${v.model} from inventory?`)) return;
    vehicles = vehicles.filter((car) => String(car.id).toLowerCase() !== String(id).toLowerCase());
    store().setVehicles(vehicles);
    await refreshAll();
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const settings = store().getSettings();
    const entered = $("#admin-password").value;
    if (entered !== settings.adminPassword) {
      loginError.textContent = "Incorrect password.";
      return;
    }
    loginError.textContent = "";
    setAuth(true);
    showApp(true);
    refreshAll();
  });

  $("#btn-logout")?.addEventListener("click", () => {
    setAuth(false);
    showApp(false);
  });

  $$(".admin-nav button").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  $$("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jump));
  });
  $("#btn-mobile-nav")?.addEventListener("click", () => appView.classList.toggle("nav-open"));

  $("#btn-add-vehicle")?.addEventListener("click", startAdd);
  $("#dash-add-vehicle")?.addEventListener("click", () => {
    switchView("inventory");
    startAdd();
  });
  $("#btn-close-drawer")?.addEventListener("click", closeDrawer);
  $("#btn-cancel-drawer")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);
  $("#btn-save-vehicle")?.addEventListener("click", saveVehicle);
  $("#v-images")?.addEventListener("change", (e) => handleImageUpload(e.target.files));
  $("#btn-add-image-url")?.addEventListener("click", addImageUrl);
  imagePreview?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove-image]");
    if (!btn) return;
    draftImages.splice(Number(btn.dataset.removeImage), 1);
    renderImagePreview();
  });
  $("#v-video")?.addEventListener("input", (e) => {
    draftVideo = e.target.value.trim();
    renderVideoPreview();
  });
  $("#btn-clear-video")?.addEventListener("click", () => {
    draftVideo = "";
    vehicleForm.video.value = "";
    renderVideoPreview();
  });
  $("#vehicle-search")?.addEventListener("input", renderInventory);

  $("#vehicle-table-body")?.addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-delete]");
    if (edit) startEdit(edit.dataset.edit);
    if (del) deleteVehicle(del.dataset.delete);
  });

  $("#inquiry-list")?.addEventListener("click", (e) => {
    const read = e.target.closest("[data-read]");
    const del = e.target.closest("[data-del-inq]");
    let list = store().getInquiries();
    if (read) {
      list = list.map((item) => (String(item.id) === read.dataset.read ? { ...item, read: true } : item));
      store().setInquiries(list);
      renderInquiries();
      renderDashboard();
    }
    if (del) {
      list = list.filter((item) => String(item.id) !== del.dataset.delInq);
      store().setInquiries(list);
      renderInquiries();
      renderDashboard();
    }
  });

  $("#btn-mark-all-read")?.addEventListener("click", () => {
    const list = store().getInquiries().map((item) => ({ ...item, read: true }));
    store().setInquiries(list);
    renderInquiries();
    renderDashboard();
  });
  $("#btn-clear-inquiries")?.addEventListener("click", () => {
    if (!confirm("Clear all inquiries?")) return;
    store().setInquiries([]);
    renderInquiries();
    renderDashboard();
  });

  $("#review-list-admin")?.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-del-review]");
    if (!btn) return;
    const list = store().getLocalReviews().filter((r) => String(r.id) !== btn.dataset.delReview);
    store().setLocalReviews(list);
    await renderReviews();
  });
  $("#btn-clear-local-reviews")?.addEventListener("click", async () => {
    if (!confirm("Clear all locally posted reviews?")) return;
    store().setLocalReviews([]);
    await renderReviews();
  });

  $("#btn-reset-seed")?.addEventListener("click", async () => {
    if (!confirm("Replace current inventory with the seed catalog from data/vehicles.json?")) return;
    vehicles = await store().resetVehiclesToSeed();
    await refreshAll();
  });

  function wireExport(btn) {
    btn?.addEventListener("click", exportVehicles);
  }
  wireExport($("#btn-export-vehicles"));
  wireExport($("#btn-export-settings"));
  wireExport($("#dash-export"));

  $("#btn-import-vehicles")?.addEventListener("click", () => $("#import-file").click());
  $("#import-file")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("JSON must be an array of vehicles");
      vehicles = parsed;
      store().setVehicles(vehicles);
      await refreshAll();
      alert(`Imported ${vehicles.length} vehicles.`);
    } catch (err) {
      alert(err?.message || "Could not import JSON.");
    }
    e.target.value = "";
  });

  $("#settings-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    store().setSettings({
      email: $("#set-email").value.trim(),
      formEndpoint: $("#set-endpoint").value.trim(),
      adminPassword: $("#set-password").value.trim(),
    });
    $("#settings-status").textContent = "Settings saved for this browser.";
  });

  if (isAuthed()) {
    showApp(true);
    refreshAll();
  } else {
    showApp(false);
  }
})();
