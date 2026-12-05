/* Catastrophy Vanilla JS — Minimal, Resilient, Zero-Dependency */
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
    } catch (_) {
      /* Storage unavailable (private mode / blocked) — degrade silently */
    }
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

  /* ---- Favorites / Wishlist ---- */
  let catalogCache = null;

  async function loadCatalog() {
    if (catalogCache) return catalogCache;
    try {
      const res = await fetch("/assets/data/search-index.json");
      if (!res.ok) throw new Error("Failed to load index");
      catalogCache = await res.json();
      return catalogCache;
    } catch (_) {
      return { products: [], guides: [] };
    }
  }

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
      if (favModal && favModal.classList.contains("is-open")) {
        renderFavoritesModal();
      }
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
      listEl.innerHTML = '<li class="card-meta" style="padding:12px 0;">No saved products yet. Tap the heart icon on any product to build your shortlist.</li>';
      return;
    }
    const data = await loadCatalog();
    const matched = (data.products || []).filter(function (p) { return favs.includes(p.slug); });
    if (!matched.length) {
      listEl.innerHTML = '<li class="card-meta" style="padding:12px 0;">No saved products found.</li>';
      return;
    }
    listEl.innerHTML = matched.map(function (p) {
      return (
        '<li class="search-result-item">' +
        '<a href="/products/' + p.slug + '.html">' +
        '<span><strong>' + escapeHtml(p.name) + '</strong><br><small style="color:var(--ink-muted)">' + escapeHtml(p.category) + ' · ' + escapeHtml(p.tierLabel) + '</small></span>' +
        '<span class="pill pill-primary">Review</span>' +
        '</a>' +
        '</li>'
      );
    }).join("");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---- Global Client-Side Search Modal ---- */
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
      (data.products || []).forEach(function (p) {
        const hay = [p.name, p.brand, p.category, p.tierLabel, (p.bestFor || []).join(" ")].join(" ").toLowerCase();
        if (!q || hay.includes(q)) {
          combined.push({ title: p.name, subtitle: p.brand + " · " + p.category, badge: "Product", url: "/products/" + p.slug + ".html" });
        }
      });
      (data.guides || []).forEach(function (g) {
        const hay = [g.title, g.type, g.description].join(" ").toLowerCase();
        if (!q || hay.includes(q)) {
          combined.push({ title: g.title, subtitle: g.type, badge: "Guide", url: "/guides/" + g.slug + ".html" });
        }
      });

      if (!combined.length) {
        resultsEl.innerHTML = '<li style="padding:14px 0;color:var(--ink-muted);">No matching products or guides for "' + escapeHtml(query) + '". Try searching "fountain", "scratcher", or "senior".</li>';
        return;
      }

      resultsEl.innerHTML = combined.slice(0, 10).map(function (item) {
        return (
          '<li class="search-result-item">' +
          '<a href="' + item.url + '">' +
          '<span><strong>' + escapeHtml(item.title) + '</strong><br><small style="color:var(--ink-muted)">' + escapeHtml(item.subtitle) + '</small></span>' +
          '<span class="pill ' + (item.badge === "Product" ? "pill-primary" : "pill-accent") + '">' + item.badge + '</span>' +
          '</a>' +
          '</li>'
        );
      }).join("");
    }

    input.addEventListener("input", function () { renderSearch(input.value); });
  }

  /* ---- Shop Directory Filtering, Sorting & Search ---- */
  function initShopFilters() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll("[data-product-card]"));
    const catButtons = Array.from(document.querySelectorAll("[data-filter-cat]"));
    const tierSelect = document.getElementById("shop-sort-tier");
    const searchInput = document.getElementById("shop-search");
    const favOnlyToggle = document.getElementById("shop-fav-only");
    const statusEl = document.getElementById("shop-results-count");
    const emptyEl = document.getElementById("shop-empty-state");

    let activeCategory = "all";
    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    if (paramCat && catButtons.some(function (b) { return b.getAttribute("data-filter-cat") === paramCat; })) {
      activeCategory = paramCat;
    }

    const tierOrder = { budget: 1, mid: 2, premium: 3 };

    function applyFilters() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sortMode = tierSelect ? tierSelect.value : "featured";
      const favOnly = favOnlyToggle ? favOnlyToggle.getAttribute("aria-pressed") === "true" : false;
      const favs = getFavorites();

      catButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-cat") === activeCategory));
      });

      const visible = [];
      cards.forEach(function (card) {
        const cat = card.getAttribute("data-cat");
        const slug = card.getAttribute("data-slug");
        const text = (card.getAttribute("data-search") || "").toLowerCase();

        const okCat = activeCategory === "all" || cat === activeCategory;
        const okQuery = !q || text.includes(q);
        const okFav = !favOnly || favs.includes(slug);

        const show = okCat && okQuery && okFav;
        card.style.display = show ? "" : "none";
        if (show) visible.push(card);
      });

      visible.sort(function (a, b) {
        if (sortMode === "tier-asc") {
          return (tierOrder[a.getAttribute("data-tier")] || 2) - (tierOrder[b.getAttribute("data-tier")] || 2);
        }
        if (sortMode === "tier-desc") {
          return (tierOrder[b.getAttribute("data-tier")] || 2) - (tierOrder[a.getAttribute("data-tier")] || 2);
        }
        if (sortMode === "name") {
          return (a.getAttribute("data-name") || "").localeCompare(b.getAttribute("data-name") || "");
        }
        return Number(a.getAttribute("data-index")) - Number(b.getAttribute("data-index"));
      });

      visible.forEach(function (card) { grid.appendChild(card); });

      if (statusEl) {
        statusEl.textContent = "Showing " + visible.length + " of " + cards.length + " researched products";
      }
      if (emptyEl) {
        emptyEl.style.display = visible.length ? "none" : "block";
      }
    }

    catButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-filter-cat");
        applyFilters();
      });
    });

    if (tierSelect) tierSelect.addEventListener("change", applyFilters);
    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (favOnlyToggle) {
      favOnlyToggle.addEventListener("click", function () {
        const next = favOnlyToggle.getAttribute("aria-pressed") !== "true";
        favOnlyToggle.setAttribute("aria-pressed", String(next));
        applyFilters();
      });
    }

    const resetBtn = document.getElementById("shop-reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        activeCategory = "all";
        if (searchInput) searchInput.value = "";
        if (tierSelect) tierSelect.value = "featured";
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

      // Pick top 4 across diverse categories when possible
      const picked = [];
      const usedCats = new Set();
      for (const item of scored) {
        if (picked.length >= 4) break;
        if (!usedCats.has(item.product.categorySlug)) {
          picked.push(item.product);
          usedCats.add(item.product.categorySlug);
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
        '<' + resTag + ' style="margin-bottom:8px;">Recommended Picks for Your Cat</' + resTag + '>' +
        '<p class="section-sub" style="margin-bottom:18px;">Matched from our 20 researched essentials for a ' + escapeHtml(size) + ' ' + escapeHtml(age) + ' cat with a ' + escapeHtml(personality) + ' streak.</p>' +
        '<div class="grid-2">' +
        picked.map(function (p) {
          return (
            '<article class="card">' +
            '<div class="card-body">' +
            '<div class="card-meta"><span class="pill pill-accent">' + escapeHtml(p.category) + '</span><span class="pill pill-neutral">' + escapeHtml(p.tierLabel) + '</span></div>' +
            '<' + cardTag + ' class="card-title"><a href="/products/' + p.slug + '.html">' + escapeHtml(p.name) + '</a></' + cardTag + '>' +
            '<p style="color:var(--ink-muted);font-size:0.93rem;">' + escapeHtml(p.verdict) + '</p>' +
            '<div class="card-footer">' +
            '<a class="btn btn-primary btn-sm" href="' + p.affiliateUrl + '" rel="nofollow sponsored noopener" target="_blank">Check current price on Amazon</a>' +
            '<a class="btn btn-secondary btn-sm" href="/products/' + p.slug + '.html">Read Full Review</a>' +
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
    initShopFilters();
    initQuiz();
    initCookieBanner();
  });
})();
