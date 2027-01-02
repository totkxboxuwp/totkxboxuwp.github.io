(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const DICT = window.I18N || {};
  const SUPPORTED_LANGS = ["en", "de", "pt", "es", "ru", "fr"];
  const CATEGORY_KEYS = [
    { id: "All", i18n: "filterAll" },
    { id: "Pre-Release", i18n: "filterPreRelease" },
    { id: "Performance", i18n: "filterPerformance" },
    { id: "Graphics", i18n: "filterGraphics" },
    { id: "Stability", i18n: "filterStability" }
  ];

  let curLang = "en";
  let curFilter = "All";
  let activeClId = null;

  const $ = (id) => document.getElementById(id);

  function t(key) {
    const pack = DICT[curLang] || DICT.en || {};
    if (key in pack) return pack[key];
    return (DICT.en && key in DICT.en) ? DICT.en[key] : key;
  }

  function applyLink(el, url) {
    if (!el) return;
    if (!url || url === "#") {
      el.setAttribute("href", "#");
      el.removeAttribute("target");
      el.removeAttribute("rel");
      el.classList.add("btn-disabled");
      el.setAttribute("aria-disabled", "true");
      el.onclick = (e) => e.preventDefault();
      return;
    }
    el.setAttribute("href", url);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    el.classList.remove("btn-disabled");
    el.removeAttribute("aria-disabled");
    el.onclick = null;
  }

  function copyText(text, btn) {
    const showDone = () => {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = t("copiedBtn");
      btn.disabled = true;
      window.setTimeout(() => {
        btn.textContent = prev;
        btn.disabled = false;
      }, 1800);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(showDone).catch(() => fallbackCopy(text, showDone));
      return;
    }
    fallbackCopy(text, showDone);
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (_err) {
      // Ignore clipboard failures in restricted preview contexts.
    }
    document.body.removeChild(ta);
  }

  function initStaticConfig() {
    const name = CFG.projectName || "TOTK Xbox UWP";
    const brand = $("brand-name");
    if (brand) brand.textContent = name;

    const authors = $("credit-authors");
    if (authors) {
      const dev = CFG.devHandle || "karlliyon2";
      const co = CFG.coDevHandle || "Co-Developer";
      const l = CFG.links || {};
      authors.textContent = "";
      const appendAuthor = (label, url) => {
        if (url && url !== "#") {
          const a = document.createElement("a");
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = label;
          authors.appendChild(a);
        } else {
          authors.appendChild(document.createTextNode(label));
        }
      };
      appendAuthor(dev, l.devProfile);
      authors.appendChild(document.createTextNode(" & "));
      appendAuthor(co, l.coDevProfile);
    }

    const aclText = CFG.usbAclCommand || 'icacls "<USB_DRIVE>:\\totk_data" /grant "*S-1-15-2-1:(OI)(CI)(RX)" /T';
    if ($("usb-acl-cmd")) $("usb-acl-cmd").textContent = aclText;
    if ($("hero-usb-cmd")) $("hero-usb-cmd").textContent = aclText;

    const links = CFG.links || {};
    applyLink($("hero-source-link"), links.github);
    applyLink($("hero-builder-btn"), CFG.releaseMode === "coming-soon" ? "#" : links.releases);
    applyLink($("btn-browse-source"), links.github);
    applyLink($("btn-mesa-patches"), links.mesaPatches);
    applyLink($("link-upstream"), links.upstream);
    applyLink($("link-sponsors"), links.githubSponsors);
    applyLink($("link-patreon"), links.patreon);
    applyLink($("link-youtube"), links.youtube);
    applyLink($("link-discussions"), links.discussions);
    applyLink($("link-discord-1"), links.discordPrimary);
    applyLink($("link-discord-2"), links.discordSecondary);

    const builderBtn = $("btn-download-builder");
    const note = $("coming-soon-note");
    if (CFG.releaseMode === "coming-soon") {
      applyLink(builderBtn, "#");
      if (note) note.hidden = false;
    } else {
      applyLink(builderBtn, links.releases);
      if (note) note.hidden = true;
    }

    renderCrypto();
  }

  function renderCrypto() {
    const container = $("crypto-container");
    const rows = $("crypto-rows");
    if (!container || !rows) return;
    const crypto = CFG.crypto || {};
    const entries = [
      ["USDT", crypto.usdt],
      ["BTC", crypto.btc],
      ["LTC", crypto.ltc]
    ].filter(([, addr]) => typeof addr === "string" && addr.trim().length > 0);

    if (entries.length === 0) {
      container.hidden = true;
      rows.innerHTML = "";
      return;
    }

    container.hidden = false;
    rows.innerHTML = "";
    entries.forEach(([symbol, addr]) => {
      const row = document.createElement("div");
      row.className = "cmd-row";
      const code = document.createElement("code");
      code.textContent = symbol + ": " + addr.trim();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-white btn-sm";
      btn.textContent = t("copyBtn");
      btn.addEventListener("click", () => copyText(addr.trim(), btn));
      row.appendChild(code);
      row.appendChild(btn);
      rows.appendChild(row);
    });
  }

  function renderGallery() {
    const grid = $("gallery-grid");
    if (!grid) return;
    const shots = (CFG.media && Array.isArray(CFG.media.shots)) ? CFG.media.shots : [];
    grid.innerHTML = "";

    shots.forEach((shot) => {
      const card = document.createElement("article");
      card.className = "dark-shot-card";

      const titleText = t(shot.key + "Title");
      const badgeText = t(shot.key + "Badge");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shot-btn";
      btn.setAttribute("aria-label", titleText + " (" + t("zoomHint") + ")");

      const img = document.createElement("img");
      img.src = shot.src;
      img.alt = titleText;
      img.loading = "lazy";

      const badge = document.createElement("span");
      badge.className = "shot-badge tabular";
      badge.textContent = badgeText;

      btn.appendChild(img);
      btn.appendChild(badge);
      btn.addEventListener("click", () => openLightbox(shot.src, titleText));

      const body = document.createElement("div");
      body.className = "dark-shot-body";
      const h3 = document.createElement("h3");
      h3.textContent = titleText;
      const p = document.createElement("p");
      p.textContent = t(shot.key + "Cap");
      body.appendChild(h3);
      body.appendChild(p);

      card.appendChild(btn);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderSteps() {
    const list = $("step-list");
    if (!list) return;
    const steps = Array.isArray(t("steps")) ? t("steps") : [];
    list.innerHTML = "";
    steps.forEach((step, idx) => {
      const li = document.createElement("li");
      li.className = "step-item";

      const num = document.createElement("span");
      num.className = "step-idx tabular";
      num.textContent = String(idx + 1).padStart(2, "0");

      const content = document.createElement("div");
      content.className = "step-content";
      const h3 = document.createElement("h3");
      h3.textContent = step.title;
      const p = document.createElement("p");
      p.textContent = step.body;
      content.appendChild(h3);
      content.appendChild(p);

      li.appendChild(num);
      li.appendChild(content);
      list.appendChild(li);
    });
  }

  function renderChangelogFilters() {
    const row = $("changelog-filters");
    if (!row) return;
    row.innerHTML = "";
    CATEGORY_KEYS.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.textContent = t(cat.i18n);
      btn.setAttribute("aria-pressed", String(curFilter === cat.id));
      btn.addEventListener("click", () => {
        curFilter = cat.id;
        renderChangelogFilters();
        renderChangelogList();
      });
      row.appendChild(btn);
    });
  }

  function renderChangelogList() {
    const container = $("changelog-list");
    if (!container) return;
    const entries = Array.isArray(t("changelog")) ? t("changelog") : [];
    const visible = curFilter === "All"
      ? entries
      : entries.filter((e) => e.category === curFilter);

    container.innerHTML = "";
    visible.forEach((entry) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "changelog-row";

      const meta = document.createElement("div");
      meta.className = "cl-meta";
      const ver = document.createElement("span");
      ver.className = "cl-ver tabular";
      ver.textContent = entry.version;
      const date = document.createElement("span");
      date.className = "cl-date tabular";
      date.textContent = entry.date;
      meta.appendChild(ver);
      meta.appendChild(date);

      const body = document.createElement("div");
      body.className = "cl-body";
      const h3 = document.createElement("h3");
      h3.textContent = entry.title;
      const p = document.createElement("p");
      p.textContent = entry.summary;
      body.appendChild(h3);
      body.appendChild(p);

      const ns = "http://www.w3.org/2000/svg";
      const arrow = document.createElementNS(ns, "svg");
      arrow.setAttribute("class", "cl-arrow");
      arrow.setAttribute("viewBox", "0 0 24 24");
      arrow.setAttribute("fill", "none");
      arrow.setAttribute("stroke", "currentColor");
      arrow.setAttribute("stroke-width", "2");
      arrow.setAttribute("stroke-linecap", "round");
      arrow.setAttribute("stroke-linejoin", "round");
      arrow.setAttribute("aria-hidden", "true");
      arrow.innerHTML = '<polyline points="9 18 15 12 9 6"></polyline>';

      btn.appendChild(meta);
      btn.appendChild(body);
      btn.appendChild(arrow);
      btn.addEventListener("click", () => openChangelogDialog(entry.id));
      container.appendChild(btn);
    });
  }

  function openChangelogDialog(id) {
    const dlg = $("changelog-dialog");
    if (!dlg) return;
    const entries = Array.isArray(t("changelog")) ? t("changelog") : [];
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    activeClId = id;
    $("cl-dialog-ver").textContent = entry.version + "  /  " + entry.date;
    $("cl-dialog-title").textContent = entry.title;
    const ul = $("cl-dialog-list");
    ul.innerHTML = "";
    (entry.details || []).forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      ul.appendChild(li);
    });
    if (typeof dlg.showModal === "function" && !dlg.open) dlg.showModal();
  }

  function openLightbox(src, title) {
    const dlg = $("lightbox-dialog");
    if (!dlg) return;
    $("lb-dialog-title").textContent = title;
    const img = $("lb-dialog-img");
    img.src = src;
    img.alt = title;
    if (typeof dlg.showModal === "function" && !dlg.open) dlg.showModal();
  }

  function bindDialogClose(dlg, closeBtn) {
    if (!dlg) return;
    if (closeBtn) closeBtn.addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener("close", () => {
      if (dlg.id === "changelog-dialog") activeClId = null;
    });
  }

  function applyLanguage(lang) {
    curLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
    document.documentElement.lang = curLang;
    document.title = t("pageTitle");

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === curLang));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    const toggle = $("install-toggle");
    const toggleLabel = $("install-toggle-label");
    if (toggle && toggleLabel) {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggleLabel.textContent = expanded ? t("installToggleHide") : t("installToggleShow");
    }

    [$("cl-dialog-close"), $("lb-dialog-close"), $("announce-close")].forEach((b) => {
      if (b) b.setAttribute("aria-label", t("closeLabel"));
    });

    renderGallery();
    renderSteps();
    renderCrypto();
    renderChangelogFilters();
    renderChangelogList();

    if (activeClId) {
      const dlg = $("changelog-dialog");
      if (dlg && dlg.open) openChangelogDialog(activeClId);
    }

    try {
      localStorage.setItem("totk_uwp_lang", curLang);
    } catch (_err) {
      // Ignore storage errors.
    }
  }

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem("totk_uwp_lang");
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_err) {
      // Ignore storage errors.
    }
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return SUPPORTED_LANGS.includes(nav) ? nav : "en";
  }

  function init() {
    initStaticConfig();

    const announceBar = $("announce-bar");
    const announceClose = $("announce-close");
    if (announceBar && announceClose) {
      try {
        if (sessionStorage.getItem("totk_announce_closed") === "1") {
          announceBar.hidden = true;
        }
      } catch (_err) {
        // Ignore storage errors.
      }
      announceClose.addEventListener("click", () => {
        announceBar.hidden = true;
        try {
          sessionStorage.setItem("totk_announce_closed", "1");
        } catch (_err) {
          // Ignore storage errors.
        }
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.getAttribute("data-lang")));
    });

    const heroShot = $("hero-shot-btn");
    if (heroShot) {
      heroShot.addEventListener("click", () => {
        const src = (CFG.media && CFG.media.hero) || "assets/hero.jpg";
        openLightbox(src, t("heroWinLabel"));
      });
    }

    const installToggle = $("install-toggle");
    const installPanel = $("install-panel");
    if (installToggle && installPanel) {
      installToggle.addEventListener("click", () => {
        const nextOpen = installToggle.getAttribute("aria-expanded") !== "true";
        installToggle.setAttribute("aria-expanded", String(nextOpen));
        installPanel.hidden = !nextOpen;
        $("install-toggle-label").textContent = nextOpen ? t("installToggleHide") : t("installToggleShow");
      });
    }

    const copyUsb = $("copy-usb-cmd");
    if (copyUsb) {
      copyUsb.addEventListener("click", () => copyText($("usb-acl-cmd").textContent, copyUsb));
    }
    const heroCopy = $("hero-copy-cmd");
    if (heroCopy) {
      heroCopy.addEventListener("click", () => copyText($("hero-usb-cmd").textContent, heroCopy));
    }

    bindDialogClose($("changelog-dialog"), $("cl-dialog-close"));
    bindDialogClose($("lightbox-dialog"), $("lb-dialog-close"));

    applyLanguage(detectInitialLang());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
