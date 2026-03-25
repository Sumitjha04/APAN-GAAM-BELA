/* global BELA_DATA, L */
(function () {
  "use strict";

  const DATA = window.BELA_DATA || {};
  const i18n = DATA.i18n || { en: {}, hi: {} };
  const defaultMap = DATA.defaultMap || { center: [26.705, 82.904], zoom: 13 };
  const places = Array.isArray(DATA.places) ? DATA.places : [];
  const shopkeepers = Array.isArray(DATA.shopkeepers) ? DATA.shopkeepers : [];

  const STORAGE_KEY = "bela_guide_requests_v1";
  const PHOTO_UPLOAD_KEY_PREFIX = "bela_place_media_v1_";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function getLang() {
    const saved = localStorage.getItem("bela_lang");
    if (saved === "hi") return "hi";
    if (saved === "en") return "en";
    const navHi = (navigator.language || "").toLowerCase().includes("hi");
    return navHi ? "hi" : "en";
  }

  function setLang(lang) {
    const safeLang = lang === "hi" ? "hi" : "en";
    localStorage.setItem("bela_lang", safeLang);
    document.documentElement.lang = safeLang;
    // Keep layout LTR for Hindi/Devanagari (simpler for this demo).
    applyI18n(safeLang);
    updateLangButtons(safeLang);
    renderDynamicContent(safeLang);
    updateMapPopups(safeLang);
    wirePlaceSearchPlaceholder(safeLang);
  }

  function updateLangButtons(lang) {
    const btns = $$(".lang__btn");
    btns.forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === lang;
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function applyI18n(lang) {
    const dict = i18n[lang] || {};
    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.textContent = dict[key];
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] != null) el.setAttribute("placeholder", dict[key]);
    });
  }

  function wirePlaceSearchPlaceholder(lang) {
    // Ensure placeholder updates when switching language.
    const input = $("#place-search");
    if (!input) return;
    const dict = i18n[lang] || {};
    if (dict["places_search_placeholder"]) {
      input.setAttribute("placeholder", dict["places_search_placeholder"]);
    }
  }

  function smoothScrollTo(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function initScrollReveal() {
    if (prefersReducedMotion()) {
      $$("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    $$("[data-reveal]").forEach((el) => obs.observe(el));
  }

  function animateCountUp(el, to) {
    if (prefersReducedMotion()) {
      el.textContent = String(to);
      return;
    }
    const start = 0;
    const duration = 900;
    const t0 = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(start + (to - start) * eased);
      el.textContent = String(val);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initCountUps() {
    const targets = ["#stat-places", "#stat-languages", "#stat-help"];
    const els = targets.map((sel) => $(sel)).filter(Boolean);
    if (!els.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          const target = Number(el.getAttribute("data-countup") || el.textContent || 0);
          if (!Number.isFinite(target)) return;
          animateCountUp(el, target);
          obs.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );

    els.forEach((el) => obs.observe(el));
  }

  // --- Places filtering/rendering ---
  let state = {
    lang: "en",
    category: "all",
    q: "",
  };

  function categoryLabel(place) {
    const label = place.categoryLabel || {};
    return label[state.lang] || label.en || place.category || "";
  }

  function placeName(place) {
    return (place.name && (place.name[state.lang] || place.name.en)) || "";
  }

  function placeDesc(place) {
    return (place.desc && (place.desc[state.lang] || place.desc.en)) || "";
  }

  function placeAddressNote(place) {
    return (place.addressNote && (place.addressNote[state.lang] || place.addressNote.en)) || "";
  }

  function placeHighlights(place) {
    const h = place.highlights || {};
    return h[state.lang] || h.en || [];
  }

  function getCategories() {
    const set = new Set();
    places.forEach((p) => set.add(p.category || "other"));
    return ["all", ...Array.from(set)];
  }

  function renderCategoryChips() {
    const wrap = $("#category-chips");
    if (!wrap) return;
    wrap.innerHTML = "";
    const cats = getCategories();
    cats.forEach((cat) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = cat === "all" ? (state.lang === "hi" ? "सभी" : "All") : categoryLabel({ category: cat, categoryLabel: { en: cat, hi: cat } });
      // For consistent labels, use places' first matching.
      if (cat !== "all") {
        const example = places.find((p) => p.category === cat);
        if (example) chip.textContent = categoryLabel(example);
      }
      chip.setAttribute("role", "tab");
      chip.setAttribute("aria-selected", String(state.category === cat));
      chip.addEventListener("click", () => {
        state.category = cat;
        $$("#category-chips .chip").forEach((c) => {
          c.setAttribute("aria-selected", String(c === chip));
        });
        renderPlaces();
      });
      wrap.appendChild(chip);
    });
  }

  function getFilteredPlaces() {
    const q = state.q.trim().toLowerCase();
    return places
      .filter((p) => (state.category === "all" ? true : p.category === state.category))
      .filter((p) => {
        if (!q) return true;
        const hay = `${placeName(p)} ${placeAddressNote(p)}`
          .toLowerCase()
          .replace(/\s+/g, " ");
        return hay.includes(q);
      });
  }

  function createPlaceCard(place) {
    const card = document.createElement("div");
    card.className = "card place-card";
    card.dataset.placeId = place.id;

    const top = document.createElement("div");
    top.className = "place-card__top";

    const pill = document.createElement("div");
    pill.className = "pill";
    pill.textContent = categoryLabel(place);

    const idIcon = document.createElement("div");
    idIcon.className = "pill";
    idIcon.style.background = "rgba(255,255,255,.03)";
    idIcon.style.borderColor = "rgba(255,255,255,.10)";
    idIcon.textContent = place.id === "poorni-taalab" ? "🛶" : place.id === "baba-vishwanath-mandir" ? "🛕" : "📍";

    top.appendChild(pill);
    top.appendChild(idIcon);

    const title = document.createElement("h3");
    title.className = "place-card__title";
    title.textContent = placeName(place);

    const desc = document.createElement("p");
    desc.className = "place-card__desc";
    desc.textContent = placeDesc(place);

    const highlights = placeHighlights(place);
    const hl = document.createElement("div");
    hl.style.display = "flex";
    hl.style.gap = "8px";
    hl.style.flexWrap = "wrap";
    highlights.slice(0, 3).forEach((t) => {
      const span = document.createElement("span");
      span.className = "pill";
      span.style.fontSize = "12px";
      span.style.padding = "6px 9px";
      span.textContent = t;
      hl.appendChild(span);
    });

    const actions = document.createElement("div");
    actions.className = "place-card__actions";

    const btnDetails = document.createElement("button");
    btnDetails.type = "button";
    btnDetails.className = "mini-link";
    btnDetails.textContent = i18n[state.lang]?.card_open_details || "Details";
    btnDetails.addEventListener("click", () => {
      // Requirement: when tourist clicks on "Poonri Taalab", show the photo.
      if (place.id === "poorni-taalab" && getPlaceMedia(place)) {
        openMediaModal(place.id);
        return;
      }
      const expanded = card.classList.toggle("is-expanded");
      if (expanded) {
        desc.style.maxHeight = "unset";
        desc.style.overflow = "visible";
        btnDetails.textContent = state.lang === "hi" ? "कम देखें" : "Show less";
      } else {
        // Collapse
        desc.style.maxHeight = "3.5em";
        desc.style.overflow = "hidden";
        btnDetails.textContent = i18n[state.lang]?.card_open_details || "View details";
      }
    });

    const btnMap = document.createElement("button");
    btnMap.type = "button";
    btnMap.className = "mini-link";
    btnMap.textContent = i18n[state.lang]?.map_open || "Open in Map";
    btnMap.addEventListener("click", () => {
      focusPlaceOnMap(place.id);
    });

    actions.appendChild(btnDetails);
    actions.appendChild(btnMap);

    // Default card truncation for nice layout.
    desc.style.maxHeight = "3.5em";
    desc.style.overflow = "hidden";

    card.appendChild(top);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(hl);
    card.appendChild(actions);

    // Tilt/glow follow cursor.
    card.addEventListener("mousemove", (e) => {
      if (prefersReducedMotion()) return;
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "40%");
    });

    // Click anywhere on the card (except buttons) to open the photo for Poonri Taalab.
    card.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest("button, a, input, select, textarea")) return;
      if (place.id === "poorni-taalab" && getPlaceMedia(place)) openMediaModal(place.id);
    });

    return card;
  }

  function renderPlaces() {
    const grid = $("#places-grid");
    const empty = $("#places-empty");
    if (!grid) return;
    const list = getFilteredPlaces();
    grid.innerHTML = "";
    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    list.forEach((p) => grid.appendChild(createPlaceCard(p)));
  }

  function initPlacesInteractions() {
    renderCategoryChips();
    renderPlaces();
    const search = $("#place-search");
    if (search) {
      search.addEventListener("input", () => {
        state.q = search.value;
        renderPlaces();
      });
    }
  }

  // --- Shopkeepers rendering ---
  function shopText(shop) {
    return (shop.helpForTourists && (shop.helpForTourists[state.lang] || shop.helpForTourists.en)) || "";
  }

  function shopNotes(shop) {
    return (shop.notes && (shop.notes[state.lang] || shop.notes.en)) || "";
  }

  function shopName(shop) {
    return (shop.name && (shop.name[state.lang] || shop.name.en)) || "";
  }

  function renderShopkeepers() {
    const wrap = $("#shopkeepers-grid");
    if (!wrap) return;
    wrap.innerHTML = "";
    shopkeepers.forEach((s) => {
      const card = document.createElement("div");
      card.className = "card place-card";
      card.style.padding = "16px";

      const title = document.createElement("h3");
      title.className = "place-card__title";
      title.style.marginTop = "0";
      title.textContent = shopName(s);

      const desc = document.createElement("p");
      desc.className = "place-card__desc";
      desc.style.minHeight = "unset";
      desc.style.maxHeight = "unset";
      desc.textContent = shopText(s);

      const tags = document.createElement("div");
      tags.style.display = "flex";
      tags.style.gap = "8px";
      tags.style.flexWrap = "wrap";
      const t = (s.tags && (s.tags[state.lang] || s.tags.en)) || [];
      t.forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "pill";
        chip.style.fontSize = "12px";
        chip.style.padding = "6px 9px";
        chip.textContent = tag;
        tags.appendChild(chip);
      });

      const notes = document.createElement("div");
      notes.className = "empty empty--small";
      notes.style.marginTop = "12px";
      notes.style.borderStyle = "solid";
      notes.textContent = shopNotes(s);

      card.appendChild(title);
      card.appendChild(desc);
      if (t.length) card.appendChild(tags);
      card.appendChild(notes);
      wrap.appendChild(card);
    });
  }

  // --- Leaflet map ---
  let map;
  let markers = {};
  let mapCenter = null;
  let mapCenterPromise = null;

  function isLikelySameArea(latLng, center, maxDelta = 0.8) {
    if (!latLng || !center) return false;
    const [clat, clng] = center;
    const [lat, lng] = [latLng.lat, latLng.lng];
    if (typeof lat !== "number" || typeof lng !== "number") return false;
    return Math.abs(lat - clat) <= maxDelta && Math.abs(lng - clng) <= maxDelta;
  }

  async function geocodeLatLng(query, timeoutMs = 6000) {
    const q = String(query || "").trim();
    if (!q) return null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const url =
        "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
        encodeURIComponent(q);
      const res = await fetch(url, {
        method: "GET",
        signal: ctrl ? ctrl.signal : undefined,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data) || !data[0]) return null;
      const lat = Number(data[0].lat);
      const lng = Number(data[0].lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return { lat, lng };
    } catch {
      return null;
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  async function initMapCenterGeocodeOnce() {
    if (mapCenter) return mapCenter;
    if (mapCenterPromise) return mapCenterPromise;

    const query = DATA.locationQuery || "Bela, Babubarhi, Madhubani, Bihar 847224";
    mapCenterPromise = geocodeLatLng(query).then((center) => {
      mapCenter =
        center ||
        (defaultMap.center && defaultMap.center.length === 2
          ? { lat: defaultMap.center[0], lng: defaultMap.center[1] }
          : null);
      return mapCenter;
    });
    return mapCenterPromise;
  }

  async function geocodePlaceCoords(place) {
    if (!place) return null;
    const baseQuery = DATA.locationQuery || "Bela, Babubarhi, Madhubani, Bihar 847224";
    const name = placeName(place);
    const query = `${name}, ${baseQuery}`;
    return geocodeLatLng(query);
  }

  async function relocateMarkersIfNeeded() {
    if (!map || !Object.keys(markers).length) return;
    const center = await initMapCenterGeocodeOnce();
    if (!center) return;

    // Update center once geocoding is done.
    map.setView([center.lat, center.lng], defaultMap.zoom, {
      animate: !prefersReducedMotion(),
    });

    // Geocode only when the current marker is far from the geocoded center.
    const centerLatLng = { lat: center.lat, lng: center.lng };
    for (const p of places) {
      const m = markers[p.id];
      if (!m) continue;
      const ll = m.getLatLng();
      if (isLikelySameArea(ll, [center.lat, center.lng])) continue;

      // Try best-effort geocode; if it fails, keep existing coords.
      // eslint-disable-next-line no-await-in-loop
      const coords = await geocodePlaceCoords(p);
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        m.setLatLng([coords.lat, coords.lng]);
      }
    }

    // Refresh popup language content after possible relocation.
    updateMapPopups(state.lang);
  }

  function ensureMap() {
    const container = $("#bela-map");
    if (!container) return false;
    if (!window.L || !container) return false;
    if (map) return true;

    // Create map
    map = window.L.map("bela-map", {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    map.setView(defaultMap.center, defaultMap.zoom);

    places.forEach((p) => {
      if (!p.coords || typeof p.coords.lat !== "number" || typeof p.coords.lng !== "number") return;
      const m = window.L.marker([p.coords.lat, p.coords.lng]).addTo(map);
      const title = placeName(p);
      const desc =
        (p.mediaBeauty && (p.mediaBeauty[state.lang] || p.mediaBeauty.en)) || placeDesc(p);
      const note = placeAddressNote(p);
      const media = getPlaceMedia(p);
      const mediaImg = media?.src || "";
      const mediaAlt = media?.alt || title;
      const rotateDeg = Number(media?.rotateDeg || 0);
      const popupHtml = `
        <div class="map-popup">
          <div class="map-popup__title">${escapeHtml(title)}</div>
          <div class="map-popup__desc">${escapeHtml(desc)}</div>
          ${
            mediaImg
              ? `<img class="map-popup__img" src="${escapeHtml(mediaImg)}" alt="${escapeHtml(
                  mediaAlt
                )}" style="${rotateDeg ? "transform: rotate(" + rotateDeg + "deg);" : ""}" onclick="window.__openBelaPlaceMedia('${p.id}')"/>`
              : ""
          }
          ${note ? `<div style="margin-top:10px;color:rgba(255,255,255,.78);font-weight:750;">${escapeHtml(note)}</div>` : ""}
        </div>`;
      m.bindPopup(popupHtml);
      markers[p.id] = m;
    });

    // Best-effort: auto-center + auto-correct marker locations.
    // (If geocoding fails due to network/CORS, the map still works with the fallback coords.)
    initMapCenterGeocodeOnce()
      .then((center) => {
        if (center && map) {
          map.setView([center.lat, center.lng], defaultMap.zoom, { animate: !prefersReducedMotion() });
        }
      })
      .catch(() => {});
    relocateMarkersIfNeeded().catch(() => {});

    return true;
  }

  function updateMapPopups(lang) {
    if (!map) return;
    // Re-bind popups with current language.
    places.forEach((p) => {
      const m = markers[p.id];
      if (!m) return;
      const title = (p.name && (p.name[lang] || p.name.en)) || "";
      const desc =
        (p.mediaBeauty && (p.mediaBeauty[lang] || p.mediaBeauty.en)) ||
        ((p.desc && (p.desc[lang] || p.desc.en)) || "");
      const note = (p.addressNote && (p.addressNote[lang] || p.addressNote.en)) || "";
      state.lang = lang; // keep getPlaceMedia alt text in sync
      const media = getPlaceMedia(p);
      const mediaImg = media?.src || "";
      const mediaAlt = media?.alt || title;
      const rotateDeg = Number(media?.rotateDeg || 0);
      const popupHtml = `
        <div class="map-popup">
          <div class="map-popup__title">${escapeHtml(title)}</div>
          <div class="map-popup__desc">${escapeHtml(desc)}</div>
          ${
            mediaImg
              ? `<img class="map-popup__img" src="${escapeHtml(mediaImg)}" alt="${escapeHtml(
                  mediaAlt
                )}" style="${rotateDeg ? "transform: rotate(" + rotateDeg + "deg);" : ""}" onclick="window.__openBelaPlaceMedia('${p.id}')"/>`
              : ""
          }
          ${note ? `<div style="margin-top:10px;color:rgba(255,255,255,.78);font-weight:750;">${escapeHtml(note)}</div>` : ""}
        </div>`;
      m.setPopupContent(popupHtml);
    });
  }

  async function focusPlaceOnMap(placeId) {
    state.category = state.category; // no-op, keep state
    smoothScrollTo("map");
    const created = ensureMap();
    if (!created) return;
    const m = markers[placeId];
    if (!m) return;

    const center = await initMapCenterGeocodeOnce().catch(() => null);
    const ll = m.getLatLng();
    if (ll && center && !isLikelySameArea(ll, [center.lat, center.lng], 0.9)) {
      const place = places.find((p) => p.id === placeId);
      // eslint-disable-next-line no-await-in-loop
      const coords = await geocodePlaceCoords(place).catch(() => null);
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        m.setLatLng([coords.lat, coords.lng]);
      }
    }

    if (ll) {
      const next = m.getLatLng();
      map.setView(next, Math.max(map.getZoom(), 15), { animate: !prefersReducedMotion() });
    }
    m.openPopup();
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // --- Place media (image modal) ---
  let modalEl = null;
  let modalImgEl = null;
  let modalTitleEl = null;
  let modalDescEl = null;

  function getPlaceMedia(place) {
    if (!place) return null;
    // Demo upload: user may store a custom image in localStorage.
    let override = null;
    try {
      const raw = localStorage.getItem(PHOTO_UPLOAD_KEY_PREFIX + place.id);
      if (raw) override = JSON.parse(raw);
    } catch {
      override = null;
    }

    const src = (override && override.dataUrl) || place.mediaImage || "";
    if (!src) return null;

    const rotateDeg =
      Number(
        (override && typeof override.rotateDeg === "number"
          ? override.rotateDeg
          : place.mediaRotateDeg) || 0
      ) || 0;

    // Prefer alt text from the place, fall back to the place name.
    return {
      src,
      alt: (place.mediaAlt && (place.mediaAlt[state.lang] || place.mediaAlt.en)) || place.name?.en || "Place image",
      rotateDeg,
    };
  }

  function openMediaModal(placeId) {
    const place = places.find((p) => p.id === placeId);
    if (!place) return;
    const media = getPlaceMedia(place);
    if (!media) return;
    if (!modalEl || !modalImgEl || !modalTitleEl || !modalDescEl) return;

    modalTitleEl.textContent = placeName(place);
    const beauty =
      (place.mediaBeauty && (place.mediaBeauty[state.lang] || place.mediaBeauty.en)) || "";
    modalDescEl.textContent = beauty || placeDesc(place);
    modalImgEl.src = media.src;
    modalImgEl.alt = media.alt;
    modalImgEl.style.transform = media.rotateDeg ? `rotate(${media.rotateDeg}deg)` : "";

    modalEl.hidden = false;
    modalEl.setAttribute("aria-hidden", "false");
  }

  function closeMediaModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    modalEl.setAttribute("aria-hidden", "true");
  }

  function initPlaceMediaModal() {
    modalEl = $("#place-media-modal");
    modalImgEl = $("#place-media-img");
    modalTitleEl = $("#place-media-title");
    modalDescEl = $("#place-media-desc");
    if (!modalEl || !modalImgEl || !modalTitleEl || !modalDescEl) return;

    $$(".modal [data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeMediaModal());
    });
    modalEl.addEventListener("click", (e) => {
      const t = e.target;
      if (t && t.getAttribute && t.getAttribute("data-modal-close") === "true") {
        closeMediaModal();
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMediaModal();
    });

    // Expose to Leaflet popup inline handlers.
    window.__openBelaPlaceMedia = (placeId) => openMediaModal(placeId);
  }

  // --- Photo upload section (demo: saved in localStorage) ---
  function renderPhotoUploadSection() {
    const grid = $("#upload-grid");
    if (!grid) return;
    grid.innerHTML = "";

    places.forEach((place) => {
      const media = getPlaceMedia(place);
      const rotateDeg = Number(place.mediaRotateDeg || 0);

      const card = document.createElement("div");
      card.className = "card upload-card";

      const title = document.createElement("h3");
      title.className = "upload-title";
      title.textContent = placeName(place);

      const preview = document.createElement("div");
      preview.className = "upload-preview";

      if (media && media.src) {
        const img = document.createElement("img");
        img.className = "upload-preview-img";
        img.alt = media.alt;
        img.src = media.src;
        if (rotateDeg) img.style.transform = `rotate(${rotateDeg}deg)`;
        preview.appendChild(img);
      } else {
        const empty = document.createElement("div");
        empty.className = "upload-preview-empty";
        empty.textContent = i18n[state.lang]?.upload_preview || "No photo yet";
        preview.appendChild(empty);
      }

      const actions = document.createElement("div");
      actions.className = "upload-actions";

      const left = document.createElement("div");
      left.className = "upload-actions__left";

      const file = document.createElement("input");
      file.className = "upload-file";
      file.type = "file";
      file.accept = "image/*";
      file.setAttribute("aria-label", `${placeName(place)} photo upload`);

      left.appendChild(file);

      const right = document.createElement("div");
      right.className = "upload-actions__right";

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn--ghost btn--mini";
      removeBtn.textContent = i18n[state.lang]?.upload_remove || "Remove";
      removeBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(PHOTO_UPLOAD_KEY_PREFIX + place.id);
        } catch {
          // ignore
        }
        showToast(
          "ok",
          i18n[state.lang]?.upload_removed_title || "Photo removed",
          i18n[state.lang]?.upload_removed_desc || "Photo removed."
        );
        renderPhotoUploadSection();
        if (map) updateMapPopups(state.lang);
      });

      right.appendChild(removeBtn);

      actions.appendChild(left);
      actions.appendChild(right);

      card.appendChild(title);
      card.appendChild(preview);
      card.appendChild(actions);

      file.addEventListener("change", () => {
        const f = file.files && file.files[0];
        if (!f) return;

        // Basic size guard (demo UX).
        if (f.size > 4 * 1024 * 1024) {
          showToast(
            "bad",
            "File too large",
            "Please choose an image under ~4MB for this demo."
          );
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          try {
            localStorage.setItem(
              PHOTO_UPLOAD_KEY_PREFIX + place.id,
              JSON.stringify({ dataUrl: String(reader.result || ""), rotateDeg })
            );
          } catch {
            showToast("bad", "Save failed", "LocalStorage may be full.");
            return;
          }

          showToast(
            "ok",
            i18n[state.lang]?.upload_success_title || "Photo saved",
            i18n[state.lang]?.upload_success_desc || "Saved."
          );
          renderPhotoUploadSection();
          if (map) updateMapPopups(state.lang);
        };
        reader.readAsDataURL(f);
      });

      grid.appendChild(card);
    });
  }

  // --- Guide registration ---
  function loadRegistrations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRegistrations(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function formatDate(ts) {
    try {
      const d = new Date(ts);
      return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    } catch {
      return String(ts);
    }
  }

  function validateForm(formData) {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Required";
    const phone = formData.phone.replace(/\D/g, "");
    if (!phone || phone.length < 10) errors.phone = "Invalid phone";
    if (formData.email && formData.email.trim()) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
      if (!ok) errors.email = "Invalid email";
    }
    if (!formData.area.trim()) errors.area = "Required";
    if (!formData.language) errors.language = "Required";
    return errors;
  }

  function setFieldError(fieldName, message) {
    const span = document.querySelector(`[data-error-for="${fieldName}"]`);
    if (!span) return;
    span.textContent = message || "";
  }

  function clearFieldErrors() {
    ["name", "phone", "email", "area", "language"].forEach((key) => setFieldError(key, ""));
  }

  function showToast(kind, title, desc) {
    const el = $("#toast");
    if (!el) return;
    el.hidden = false;
    el.classList.remove("toast--ok", "toast--bad");
    if (kind === "ok") el.classList.add("toast--ok");
    if (kind === "bad") el.classList.add("toast--bad");
    el.innerHTML = `<div style="font-weight:950;margin-bottom:4px;">${escapeHtml(title)}</div><div style="color:rgba(255,255,255,.80);font-weight:750;line-height:1.4;">${escapeHtml(desc)}</div>`;
    window.setTimeout(() => {
      el.hidden = true;
    }, 4200);
  }

  function createGuideItem(item) {
    const div = document.createElement("div");
    div.className = "guide-item";
    const langLabel =
      item.language === "both" ? (state.lang === "hi" ? "English + हिन्दी" : "English + Hindi") : item.language === "hi" ? "हिंदी" : "English";
    div.innerHTML = `
      <p class="guide-item__name">${escapeHtml(item.name)}</p>
      <p class="guide-item__meta">Phone: ${escapeHtml(item.phone)} • Language: ${escapeHtml(langLabel)} • Area: ${escapeHtml(item.area)}</p>
      ${
        item.email
          ? `<p class="guide-item__meta">Email: ${escapeHtml(item.email)}</p>`
          : ""
      }
      ${
        item.notes
          ? `<p class="guide-item__meta">${escapeHtml(item.notes)}</p>`
          : ""
      }
      <p class="guide-item__meta">Saved: ${escapeHtml(formatDate(item.createdAt))}</p>
    `;
    return div;
  }

  function renderGuideList() {
    const wrap = $("#guide-list");
    const empty = $("#guide-empty");
    if (!wrap) return;
    const list = loadRegistrations();
    wrap.innerHTML = "";
    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    list
      .slice()
      .reverse()
      .forEach((item) => wrap.appendChild(createGuideItem(item)));
  }

  function downloadCSV() {
    const list = loadRegistrations();
    if (!list.length) {
      showToast("bad", i18n[state.lang]?.toast_invalid_title || "Nothing to download", i18n[state.lang]?.guide_empty || "No data");
      return;
    }
    const header = ["Name", "Phone", "Email", "Area", "Language", "Notes", "CreatedAt"];
    const rows = list.map((x) => [
      x.name,
      x.phone,
      x.email || "",
      x.area,
      x.language,
      x.notes || "",
      new Date(x.createdAt).toISOString(),
    ]);

    const csvEscape = (v) => `"${String(v).replaceAll('"', '""')}"`;
    const csv = [header.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bela_guide_registrations.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast(
      "ok",
      i18n[state.lang]?.toast_download_title || "Download ready",
      i18n[state.lang]?.toast_download_desc || "CSV file generated."
    );
  }

  function initGuideRegistration() {
    const form = $("#guide-form");
    if (!form) return;
    const downloadBtn = $("#guide-download");
    const resetBtn = $("#guide-reset");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearFieldErrors();
      const formData = {
        name: form.elements["name"]?.value || "",
        phone: form.elements["phone"]?.value || "",
        email: form.elements["email"]?.value || "",
        area: form.elements["area"]?.value || "",
        language: form.elements["language"]?.value || "",
        notes: form.elements["notes"]?.value || "",
      };

      const errors = validateForm(formData);
      if (Object.keys(errors).length) {
        Object.entries(errors).forEach(([k, msg]) => setFieldError(k, msg));
        showToast(
          "bad",
          i18n[state.lang]?.toast_invalid_title || "Please check the form",
          i18n[state.lang]?.toast_invalid_desc || "Phone is required."
        );
        return;
      }

      const phoneDigits = formData.phone.replace(/\D/g, "");
      const list = loadRegistrations();
      list.push({
        id: `req_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        name: formData.name.trim(),
        phone: phoneDigits,
        email: formData.email.trim() || "",
        area: formData.area.trim(),
        language: formData.language,
        notes: formData.notes.trim() || "",
        createdAt: Date.now(),
      });
      saveRegistrations(list);
      form.reset();

      showToast(
        "ok",
        i18n[state.lang]?.toast_saved_title || "Saved!",
        i18n[state.lang]?.toast_saved_desc || "Saved on this device."
      );
      renderGuideList();
    });

    if (downloadBtn) downloadBtn.addEventListener("click", downloadCSV);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const ok = window.confirm(
          "Clear demo registrations stored in this browser?"
        );
        if (!ok) return;
        saveRegistrations([]);
        renderGuideList();
        showToast(
          "ok",
          i18n[state.lang]?.toast_cleared_title || "Cleared",
          i18n[state.lang]?.toast_cleared_desc || "Removed."
        );
      });
    }

    renderGuideList();
  }

  // --- Dynamic rendering wrapper ---
  function renderDynamicContent(lang) {
    state.lang = lang;

    // Re-render categories/chips/place cards/shopkeepers.
    renderCategoryChips();
    renderPlaces();
    renderShopkeepers();
    renderPhotoUploadSection();

    // Update card button labels for current language by re-rendering cards above.
    // Stat text changes too.
    applyI18n(lang);
  }

  function ensureMapWhenPossible() {
    // Try initializing map once on load; if tiles fail, browsing still works.
    setTimeout(() => {
      try {
        if (window.L) ensureMap();
      } catch {
        // ignore; map is optional
        const dict = i18n[state.lang] || {};
        showToast("bad", dict.no_map_title || "Map unavailable", dict.no_map_desc || "You can still browse places below.");
      }
    }, 250);
  }

  function initMobileNav() {
    const menuBtn = $(".menu-btn");
    const mobileNav = $(".mobile-nav");
    if (!menuBtn || !mobileNav) return;
    let open = false;
    const setOpen = (next) => {
      open = next;
      mobileNav.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", () => setOpen(!open));
    // Close on click
    $$(".mobile-nav__link").forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });
    // Close when resize to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 680) setOpen(false);
    });
  }

  function initSmoothAnchorClicks() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (!id || id === "#") return;
        const targetId = id.slice(1);
        if (!document.getElementById(targetId)) return;
        e.preventDefault();
        smoothScrollTo(targetId);
      });
    });
  }

  function initYear() {
    const y = $("#year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  // Placeholder: currently not used by i18n switch, but kept for extensibility.
  function initPlaceholders() {
    // no-op
  }

  window.addEventListener("DOMContentLoaded", () => {
    initYear();
    initScrollReveal();
    initCountUps();
    initMobileNav();
    initSmoothAnchorClicks();
    initPlaceholders();
    initPlaceMediaModal();

    const lang = getLang();
    state.lang = lang;
    applyI18n(lang);
    updateLangButtons(lang);

    // Init chips & lists.
    initPlacesInteractions();
    renderShopkeepers();
    renderPhotoUploadSection();

    // Map (optional)
    ensureMapWhenPossible();

    // Guide registration
    initGuideRegistration();

    // Language button wiring
    $$(".lang__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang") || "en";
        setLang(nextLang);
      });
    });
  });
})();

