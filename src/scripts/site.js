/* Catastrophy Magazine & Cat Store — Vanilla JS (Zero Dependencies) */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    theme: "catastrophy_theme",
    favorites: "catastrophy_favorites_v1",
    cookieAck: "catastrophy_cookie_ack_v1",
  };

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function getFavorites() {
    try {
      const parsed = JSON.parse(safeRead(STORAGE_KEYS.favorites, "[]"));
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveFavorites(list) {
    safeWrite(STORAGE_KEYS.favorites, JSON.stringify(list));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---- Theme Toggle ---- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function syncButton() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      const sun = btn.querySelector("[data-icon-sun]");
      const moon = btn.querySelector("[data-icon-moon]");
      if (sun && moon) {
        sun.style.display = isDark ? "block" : "none";
        moon.style.display = isDark ? "none" : "block";
      }
    }
    syncButton();
    btn.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      safeWrite(STORAGE_KEYS.theme, next);
      syncButton();
    });
  }

  /* ---- Mobile Navigation Drawer ---- */
  function initMobileNav() {
    const btn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", function () {
      const open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---- Shared Catalog / Search Index Loader ---- */
  let catalogCache = null;
  async function loadCatalog() {
    if (catalogCache) return catalogCache;
    try {
      const res = await fetch("/assets/data/search-index.json");
      if (!res.ok) throw new Error("Failed to load index");
      catalogCache = await res.json();
      return catalogCache;
    } catch (_) {
      return { products: [], stories: [] };
    }
  }

  /* ---- Favorites Shortlist ---- */
  function updateFavoritesUI() {
    const favs = getFavorites();
    const countEl = document.getElementById("fav-count");
    if (countEl) {
      countEl.textContent = String(favs.length);
      countEl.setAttribute("data-count", String(favs.length));
    }
    document.querySelectorAll("[data-fav-slug]").forEach(function (btn) {
      const slug = btn.getAttribute("data-fav-slug");
      const saved = favs.includes(slug);
      btn.setAttribute("aria-pressed", String(saved));
      const label = btn.getAttribute("data-fav-name") || "product";
      btn.setAttribute("aria-label", saved ? `Remove ${label} from saved list` : `Save ${label} to favorites`);
      const textSpan = btn.querySelector("[data-fav-label]");
      if (textSpan) textSpan.textContent = saved ? "Saved" : "Save";
    });
  }

  function initFavorites() {
    updateFavoritesUI();
    document.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-fav-slug]");
      if (!btn) return;
      const slug = btn.getAttribute("data-fav-slug");
      const favs = getFavorites();
      const idx = favs.indexOf(slug);
      if (idx === -1) favs.push(slug);
      else favs.splice(idx, 1);
      saveFavorites(favs);
      updateFavoritesUI();
      const favModal = document.getElementById("favorites-modal");
      if (favModal && favModal.classList.contains("is-open")) renderFavoritesModal();
    });

    const openBtn = document.getElementById("open-favorites");
    const modal = document.getElementById("favorites-modal");
    const closeBtn = document.getElementById("close-favorites");
    if (openBtn && modal) {
      openBtn.addEventListener("click", function () {
        modal.classList.add("is-open");
        renderFavoritesModal();
        if (closeBtn) closeBtn.focus();
      });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", function () {
        modal.classList.remove("is-open");
        if (openBtn) openBtn.focus();
      });
    }
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) modal.classList.remove("is-open");
      });
    }
  }

  async function renderFavoritesModal() {
    const listEl = document.getElementById("favorites-list");
    if (!listEl) return;
    const favs = getFavorites();
    if (!favs.length) {
      listEl.innerHTML = '<li class="card-meta" style="padding:12px 0;">No saved items yet. Tap the heart icon on any Cat Store item to save it here.</li>';
      return;
    }
    const data = await loadCatalog();
    const matched = (data.products || []).filter(function (p) { return favs.includes(p.slug); });
    listEl.innerHTML = matched.map(function (p) {
      const priceText = p.formattedPrice || "Check current price on Amazon";
      return (
        '<li class="search-result-item">' +
        '<a href="/products/' + p.slug + '.html">' +
        '<span><strong>' + escapeHtml(p.name) + '</strong><br><small style="color:var(--ink-secondary)">' + escapeHtml(p.storeCategory) + ' &middot; ' + escapeHtml(priceText) + '</small></span>' +
        '<span class="pill pill-orange">View</span>' +
        '</a>' +
        '</li>'
      );
    }).join("");
  }

  /* ---- Global Search Modal (Prioritizes Editorial Stories First!) ---- */
  function initSearchModal() {
    const openBtn = document.getElementById("open-search");
    const modal = document.getElementById("search-modal");
    const closeBtn = document.getElementById("close-search");
    const input = document.getElementById("global-search-input");
    const resultsEl = document.getElementById("global-search-results");
    if (!modal || !input || !resultsEl) return;

    function openSearch() {
      modal.classList.add("is-open");
      loadCatalog().then(function () { renderSearch(input.value); });
      setTimeout(function () { input.focus(); }, 20);
    }

    function closeSearch() {
      modal.classList.remove("is-open");
      if (openBtn) openBtn.focus();
    }

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeSearch(); });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        modal.classList.remove("is-open");
        const favModal = document.getElementById("favorites-modal");
        if (favModal) favModal.classList.remove("is-open");
      }
      if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        openSearch();
      }
    });

    async function renderSearch(query) {
      const data = await loadCatalog();
      const q = (query || "").trim().toLowerCase();
      const combined = [];

      (data.stories || []).forEach(function (s) {
        const hay = [s.title, s.category, s.excerpt].join(" ").toLowerCase();
        if (!q || hay.includes(q)) {
          combined.push({
            title: s.title,
            subtitle: s.category + " · " + s.publishedDate,
            badge: "Story",
            url: s.url,
            external: Boolean(s.isExternal),
          });
        }
      });

      (data.products || []).forEach(function (p) {
        const hay = [p.name, p.brand, p.storeCategory, (p.bestFor || []).join(" ")].join(" ").toLowerCase();
        if (!q || hay.includes(q)) {
          combined.push({
            title: p.name,
            subtitle: p.brand + " · " + p.storeCategory,
            badge: "Store",
            url: "/products/" + p.slug + ".html",
            external: false,
          });
        }
      });

      if (!combined.length) {
        resultsEl.innerHTML = '<li style="padding:14px 0;color:var(--ink-secondary);">No matching stories or products for "' + escapeHtml(query) + '". Try "breeds", "whiskers", "fountain", or "scratcher".</li>';
        return;
      }

      resultsEl.innerHTML = combined.slice(0, 10).map(function (item) {
        const extAttrs = item.external ? ' rel="noopener noreferrer" target="_blank"' : "";
        return (
          '<li class="search-result-item">' +
          '<a href="' + item.url + '"' + extAttrs + '>' +
          '<span><strong>' + escapeHtml(item.title) + '</strong><br><small style="color:var(--ink-secondary)">' + escapeHtml(item.subtitle) + '</small></span>' +
          '<span class="pill ' + (item.badge === "Story" ? "pill-orange" : "pill-neutral") + '">' + item.badge + '</span>' +
          '</a>' +
          '</li>'
        );
      }).join("");
    }

    input.addEventListener("input", function () { renderSearch(input.value); });
  }

  /* ---- Homepage "Load More Stories" Pagination ---- */
  function initLoadMoreStories() {
    const btn = document.getElementById("load-more-stories");
    const grid = document.getElementById("latest-stories-grid");
    if (!btn || !grid) return;

    const hiddenCards = function () {
      return Array.from(grid.querySelectorAll("[data-story-hidden='true']"));
    };

    function syncBtn() {
      const remaining = hiddenCards().length;
      if (remaining === 0) {
        btn.style.display = "none";
      } else {
        btn.textContent = "Load More Stories (" + remaining + " more)";
      }
    }

    btn.addEventListener("click", function () {
      hiddenCards().slice(0, 6).forEach(function (card) {
        card.removeAttribute("data-story-hidden");
        card.style.display = "";
      });
      syncBtn();
    });

    syncBtn();
  }

  /* ---- Stories Index Category Filter & Search ---- */
  function initStoriesFilter() {
    const grid = document.getElementById("stories-directory-grid");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll("[data-story-card]"));
    const chips = Array.from(document.querySelectorAll("[data-story-cat-btn]"));
    const searchInput = document.getElementById("stories-search");
    const countEl = document.getElementById("stories-results-count");
    const emptyEl = document.getElementById("stories-empty");

    let activeCat = "all";
    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    if (paramCat && chips.some(function (c) { return c.getAttribute("data-story-cat-btn") === paramCat; })) {
      activeCat = paramCat;
    }

    function apply() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", String(c.getAttribute("data-story-cat-btn") === activeCat));
      });

      let shown = 0;
      cards.forEach(function (card) {
        const cat = card.getAttribute("data-story-cat");
        const hay = (card.getAttribute("data-search") || "").toLowerCase();
        const ok = (activeCat === "all" || cat === activeCat) && (!q || hay.includes(q));
        card.style.display = ok ? "" : "none";
        if (ok) shown++;
      });

      if (countEl) countEl.textContent = "Showing " + shown + " of " + cards.length + " published stories";
      if (emptyEl) emptyEl.style.display = shown ? "none" : "block";
    }

    chips.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCat = btn.getAttribute("data-story-cat-btn");
        apply();
      });
    });
    if (searchInput) searchInput.addEventListener("input", apply);
    apply();
  }

  /* ---- Dedicated Cat Store Filters, Price Filtering & Verified USD Sorting ---- */
  function initStoreFilters() {
    const grid = document.getElementById("store-grid");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll("[data-product-card]"));
    const catButtons = Array.from(document.querySelectorAll("[data-filter-cat]"));
    const priceSelect = document.getElementById("store-price-filter");
    const sortSelect = document.getElementById("store-sort");
    const searchInput = document.getElementById("store-search");
    const favOnlyToggle = document.getElementById("store-fav-only");
    const statusEl = document.getElementById("store-results-count");
    const emptyEl = document.getElementById("store-empty-state");
    const emptyMsgEl = document.getElementById("store-empty-message");

    let activeCategory = "all";
    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    if (paramCat && catButtons.some(function (b) { return b.getAttribute("data-filter-cat") === paramCat; })) {
      activeCategory = paramCat;
    }

    function applyFilters() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const priceFilter = priceSelect ? priceSelect.value : "all";
      const sortMode = sortSelect ? sortSelect.value : "featured";
      const favOnly = favOnlyToggle ? favOnlyToggle.getAttribute("aria-pressed") === "true" : false;
      const favs = getFavorites();

      catButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-cat") === activeCategory));
      });

      const visible = [];
      cards.forEach(function (card) {
        const cat = card.getAttribute("data-cat");
        const slug = card.getAttribute("data-slug");
        const tier = card.getAttribute("data-tier");
        const verifiedPrice = Number(card.getAttribute("data-verified-price") || "0");
        const text = (card.getAttribute("data-search") || "").toLowerCase();

        const okCat = activeCategory === "all" || cat === activeCategory;
        const okQuery = !q || text.includes(q);
        const okFav = !favOnly || favs.includes(slug);

        let okPrice = true;
        if (priceFilter === "under-25") okPrice = verifiedPrice > 0 ? verifiedPrice < 25 : tier === "budget";
        else if (priceFilter === "25-50") okPrice = verifiedPrice > 0 ? (verifiedPrice >= 25 && verifiedPrice <= 50) : tier === "mid";
        else if (priceFilter === "50-plus") okPrice = verifiedPrice > 0 ? verifiedPrice > 50 : tier === "premium";
        else if (priceFilter === "verified-only") okPrice = verifiedPrice > 0;

        const show = okCat && okQuery && okFav && okPrice;
        card.style.display = show ? "" : "none";
        if (show) visible.push(card);
      });

      visible.sort(function (a, b) {
        if (sortMode === "price-asc" || sortMode === "price-desc") {
          const pa = Number(a.getAttribute("data-verified-price") || "0");
          const pb = Number(b.getAttribute("data-verified-price") || "0");
          if (pa === 0 && pb === 0) return Number(a.getAttribute("data-index")) - Number(b.getAttribute("data-index"));
          if (pa === 0) return 1;
          if (pb === 0) return -1;
          return sortMode === "price-asc" ? pa - pb : pb - pa;
        }
        if (sortMode === "name") {
          return (a.getAttribute("data-name") || "").localeCompare(b.getAttribute("data-name") || "");
        }
        return Number(a.getAttribute("data-index")) - Number(b.getAttribute("data-index"));
      });

      visible.forEach(function (card) { grid.appendChild(card); });

      if (statusEl) {
        statusEl.textContent = "Showing " + visible.length + " of " + cards.length + " curated products";
      }
      if (emptyEl) {
        emptyEl.style.display = visible.length ? "none" : "block";
        if (emptyMsgEl) {
          if (activeCategory === "travel-and-safety") {
            emptyMsgEl.textContent = "We are currently researching low-risk carriers and travel safety gear for this category. Check back soon or explore our other curated store sections.";
          } else if (priceFilter === "verified-only") {
            emptyMsgEl.textContent = "No live verified USD prices are currently cached. Once Amazon PA-API synchronization is active, verified USD pricing appears automatically here.";
          } else {
            emptyMsgEl.textContent = "Try clearing your search or switching back to all store categories.";
          }
        }
      }
    }

    catButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-filter-cat");
        applyFilters();
      });
    });
    if (priceSelect) priceSelect.addEventListener("change", applyFilters);
    if (sortSelect) sortSelect.addEventListener("change", applyFilters);
    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (favOnlyToggle) {
      favOnlyToggle.addEventListener("click", function () {
        favOnlyToggle.setAttribute("aria-pressed", String(favOnlyToggle.getAttribute("aria-pressed") !== "true"));
        applyFilters();
      });
    }
    const resetBtn = document.getElementById("store-reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        activeCategory = "all";
        if (searchInput) searchInput.value = "";
        if (priceSelect) priceSelect.value = "all";
        if (sortSelect) sortSelect.value = "featured";
        if (favOnlyToggle) favOnlyToggle.setAttribute("aria-pressed", "false");
        applyFilters();
      });
    }

    applyFilters();
  }

  /* ---- Interactive Product Finder Quiz ---- */
  function initQuiz() {
    const form = document.getElementById("cat-finder-quiz");
    const output = document.getElementById("quiz-results");
    if (!form || !output) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const fd = new FormData(form);
      const age = fd.get("age") || "adult";
      const size = fd.get("size") || "medium";
      const personality = fd.get("personality") || "playful";
      const budget = fd.get("budget") || "any";

      const data = await loadCatalog();
      const products = data.products || [];

      const scored = products.map(function (p) {
        let score = 0;
        const prof = p.quizProfile || {};
        if ((prof.ages || []).includes(age)) score += 3;
        if ((prof.sizes || []).includes(size)) score += 3;
        if ((prof.personalities || []).includes(personality)) score += 4;
        if (budget === "any" || prof.budget === budget) score += 3;
        else if (budget === "mid" && prof.budget === "budget") score += 1;
        if (p.badge === "Top Pick") score += 1;
        return { product: p, score: score };
      });

      scored.sort(function (a, b) { return b.score - a.score; });

      const picked = [];
      const usedCats = new Set();
      for (const item of scored) {
        if (picked.length >= 4) break;
        if (!usedCats.has(item.product.storeCategorySlug)) {
          picked.push(item.product);
          usedCats.add(item.product.storeCategorySlug);
        }
      }
      for (const item of scored) {
        if (picked.length >= 4) break;
        if (!picked.includes(item.product)) picked.push(item.product);
      }

      const quizHeading = document.getElementById("quiz-heading");
      const resTag = quizHeading && quizHeading.tagName === "H1" ? "h2" : "h3";
      const cardTag = resTag === "h2" ? "h3" : "h4";

      output.innerHTML =
        '<div style="margin-top:24px;">' +
        '<' + resTag + ' style="margin-bottom:8px;">Curated Picks for Your Cat</' + resTag + '>' +
        '<p class="section-sub" style="margin-bottom:18px;">Matched from our Cat Store catalog for a ' + escapeHtml(size) + ' ' + escapeHtml(age) + ' cat with a ' + escapeHtml(personality) + ' streak.</p>' +
        '<div class="grid-2">' +
        picked.map(function (p) {
          const priceNote = p.formattedPrice ? '<strong>' + escapeHtml(p.formattedPrice) + ' USD</strong>' : 'Check current price on Amazon';
          return (
            '<article class="card">' +
            '<div class="card-body">' +
            '<div class="card-meta"><span class="pill pill-orange">' + escapeHtml(p.storeCategory) + '</span><span>' + priceNote + '</span></div>' +
            '<' + cardTag + ' class="card-title"><a href="/products/' + p.slug + '.html">' + escapeHtml(p.name) + '</a></' + cardTag + '>' +
            '<p class="card-excerpt">' + escapeHtml(p.verdict) + '</p>' +
            '<div class="card-footer">' +
            '<a class="btn btn-primary btn-sm" href="' + p.affiliateUrl + '" rel="nofollow sponsored noopener" target="_blank">View on Amazon</a>' +
            '<a class="btn btn-secondary btn-sm" href="/products/' + p.slug + '.html">View Product Details</a>' +
            '</div>' +
            '</div>' +
            '</article>'
          );
        }).join("") +
        '</div>' +
        '</div>';

      output.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---- Lightweight Privacy-Friendly Cookie Notice ---- */
  function initCookieBanner() {
    const banner = document.getElementById("cookie-banner");
    const acceptBtn = document.getElementById("cookie-accept");
    if (!banner || !acceptBtn) return;

    if (!safeRead(STORAGE_KEYS.cookieAck, "")) {
      banner.classList.add("is-visible");
    }

    acceptBtn.addEventListener("click", function () {
      safeWrite(STORAGE_KEYS.cookieAck, "accepted");
      banner.classList.remove("is-visible");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileNav();
    initFavorites();
    initSearchModal();
    initLoadMoreStories();
    initStoriesFilter();
    initStoreFilters();
    initQuiz();
    initCookieBanner();
  });
})();
