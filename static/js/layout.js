/* Bill Pay shared layout injector — Floating Glass Pill Nav, Accent Picker, Cmd+K Palette, Footer, Lightbox, Toast */
(function () {
  "use strict";

  const NAV_ITEMS = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "features", label: "Features", href: "index.html#tour" },
    { id: "guide", label: "Tutorial", href: "guide.html" },
    { id: "faq", label: "FAQ", href: "faq.html" }
  ];

  const ACCENTS = [
    ["blue", "Blue", "#0077ff"],
    ["emerald", "Emerald", "#059669"],
    ["purple", "Purple", "#8e24aa"],
    ["crimson", "Crimson", "#b91c1c"],
    ["amber", "Amber", "#b47d00"],
    ["orange", "Orange", "#e65100"]
  ];

  const CMD_ITEMS = [
    { label: "Home — Overview & Live Tour", hint: "Page", action: () => (location.href = "index.html") },
    { label: "Download — Windows (.exe)", hint: "Installer", action: () => (location.href = "download.html#windows") },
    { label: "Download — Linux (.deb)", hint: "Installer", action: () => (location.href = "download.html#linux") },
    { label: "Download — macOS (.zip)", hint: "Installer", action: () => (location.href = "download.html#macos") },
    { label: "Download — All Versions Archive", hint: "Releases", action: () => (location.href = "download.html#archive") },
    { label: "Live Receipt Playground", hint: "Demo", action: () => (location.href = "index.html#playground") },
    { label: "Tutorial — First 5 Minutes", hint: "Guide", action: () => (location.href = "guide.html#quick-start") },
    { label: "Tutorial — Create & Print a Bill", hint: "Guide", action: () => (location.href = "guide.html#create-bill") },
    { label: "Tutorial — Google Drive & Gmail Setup", hint: "Guide", action: () => (location.href = "guide.html#google-sync") },
    { label: "Tutorial — Troubleshooting Fixes", hint: "Help", action: () => (location.href = "guide.html#troubleshooting") },
    { label: "FAQ & Privacy Policy", hint: "Trust", action: () => (location.href = "faq.html#privacy") },
    { label: "Toggle Light / Neutral Dark Mode", hint: "Theme", action: () => toggleTheme() },
    { label: "Accent: Emerald Green", hint: "Color", action: () => window.BP.applyAccent("emerald") },
    { label: "Accent: Purple", hint: "Color", action: () => window.BP.applyAccent("purple") },
    { label: "Accent: Default Blue", hint: "Color", action: () => window.BP.applyAccent("blue") }
  ];

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("bp-theme", isDark ? "dark" : "light"); } catch (e) {}
    window.BP.applyAccent(window.BP.getSavedAccent());
    document.dispatchEvent(new CustomEvent("bp:themechange", { detail: { dark: isDark } }));
  }

  function renderHeader(page) {
    const linksHtml = NAV_ITEMS.map((item) => {
      const active = item.id === page;
      return `<a class="nav-link${active ? " active" : ""}" href="${item.href}"${active ? ' aria-current="page"' : ""}>${item.label}</a>`;
    }).join("");

    const accentGrid = ACCENTS.map(
      ([id, name, hex]) =>
        `<button type="button" class="accent-choice" data-accent-pick="${id}" title="${name}">
          <i style="background:${hex}"></i><span>${name}</span>
        </button>`
    ).join("");

    return `
      <div class="nav-pill-shell">
        <a href="index.html" aria-label="Bill Pay home">
          <img class="logo-light" src="static/assets/brand/billpay-logo-light.svg" alt="Bill Pay — Smart Billing. Better Business." width="140" height="33" />
          <img class="logo-dark" src="static/assets/brand/billpay-logo-dark.svg" alt="Bill Pay — Smart Billing. Better Business." width="140" height="33" />
        </a>

        <nav class="nav-links" aria-label="Primary navigation">${linksHtml}</nav>

        <div class="nav-actions">
          <button type="button" class="cmd-trigger" data-cmd-open aria-label="Quick search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <span>Jump</span>
            <span class="kbd">Ctrl K</span>
          </button>

          <div class="accent-wrap">
            <button type="button" class="accent-dot-btn" data-accent-toggle aria-expanded="false" aria-label="Switch accent color" title="Accent color">
              <span class="accent-swatch-indicator"></span>
            </button>
            <div id="accent-popover" class="accent-popover" role="menu" aria-label="Accent color presets">
              <div class="accent-popover-title">App Accent Color</div>
              <div class="accent-grid">${accentGrid}</div>
            </div>
          </div>

          <button class="icon-btn" type="button" data-theme-toggle aria-label="Toggle light and dark theme" title="Toggle theme">
            <svg class="theme-icon-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg class="theme-icon-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l1.41 1.41"/></svg>
          </button>

          <a class="btn btn-primary btn-sm header-cta" href="download.html"${page === "download" ? ' aria-current="page"' : ""}>Download</a>

          <button class="icon-btn mobile-menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open menu">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function renderDrawer(page) {
    return NAV_ITEMS.map(
      (item) => `<a class="nav-link${item.id === page ? " active" : ""}" href="${item.href}">${item.label}</a>`
    ).join("") +
    `<button type="button" class="nav-link" data-cmd-open style="text-align:left;border:0;background:transparent;cursor:pointer;">Quick Search (Ctrl K)</button>
     <a class="btn btn-primary mt-1" href="download.html">Download Free</a>`;
  }

  function renderFooter() {
    return `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <img class="logo-dark" src="static/assets/brand/billpay-logo-dark.svg" alt="Bill Pay — Smart Billing. Better Business." width="160" height="38" />
            <p>Free, lightweight, offline-first desktop billing, customer ledger, expense tracking, and analytics for local retail and service shops.</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="index.html#tour">Screenshots &amp; Tour</a></li>
              <li><a href="index.html#playground">Live Receipt Demo</a></li>
              <li><a href="download.html">Download Free</a></li>
              <li><a href="download.html#archive">All Versions</a></li>
            </ul>
          </div>
          <div>
            <h4>Resources</h4>
            <ul>
              <li><a href="guide.html">User Tutorial</a></li>
              <li><a href="download.html#install-guides">Install Guides</a></li>
              <li><a href="guide.html#troubleshooting">Troubleshooting</a></li>
              <li><a href="faq.html">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4>Trust &amp; Links</h4>
            <ul>
              <li><a href="faq.html#privacy">Privacy Policy</a></li>
              <li><a href="https://github.com/santhosh1282004/xerox-app" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
              <li><a href="https://github.com/santhosh1282004/xerox-app/releases" target="_blank" rel="noopener noreferrer">GitHub Releases</a></li>
              <li><a href="faq.html#support">Support &amp; Bug Reports</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2027 Bill Pay · Smart Billing. Better Business.</span>
          <span>Zero central tracking · 100% offline-first desktop software.</span>
        </div>
      </div>
    `;
  }

  function injectChrome() {
    const page = document.body.getAttribute("data-page") || "home";
    const header = document.querySelector("[data-site-header]");
    const drawer = document.getElementById("mobile-drawer");
    const footer = document.querySelector("[data-site-footer]");

    if (header) header.innerHTML = renderHeader(page);
    if (drawer) drawer.innerHTML = renderDrawer(page);
    if (footer) footer.innerHTML = renderFooter();

    // Shared overlays injected once
    const extras = document.createElement("div");
    extras.innerHTML = `
      <div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot preview">
        <div class="lightbox-inner">
          <div class="lightbox-bar">
            <span id="lightbox-caption">Screenshot preview</span>
            <button id="lightbox-close" class="copy-btn" type="button">Close (Esc)</button>
          </div>
          <img id="lightbox-img" src="" alt="" />
        </div>
      </div>

      <div id="cmd-palette" class="cmd-backdrop" role="dialog" aria-modal="true" aria-label="Quick navigation">
        <div class="cmd-dialog">
          <div class="cmd-head">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="cmd-input" type="search" placeholder="Jump to page, OS download, tutorial, or color..." autocomplete="off" />
            <span class="kbd">Esc</span>
          </div>
          <div id="cmd-list" class="cmd-list"></div>
        </div>
      </div>

      <button id="back-top" class="back-top" type="button" aria-label="Back to top" title="Back to top">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
      </button>

      <div id="toast" class="toast" role="status" aria-live="polite"></div>
    `;
    document.body.appendChild(extras);

    // Sync active accent button state
    window.BP.applyAccent(window.BP.getSavedAccent());

    // Bind Theme toggle
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleTheme);
    });

    // Bind Accent popover
    const accBtn = document.querySelector("[data-accent-toggle]");
    const accPop = document.getElementById("accent-popover");
    if (accBtn && accPop) {
      accBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = accPop.classList.toggle("open");
        accBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      accPop.querySelectorAll("[data-accent-pick]").forEach((pick) => {
        pick.addEventListener("click", () => {
          window.BP.applyAccent(pick.getAttribute("data-accent-pick"));
          accPop.classList.remove("open");
          accBtn.setAttribute("aria-expanded", "false");
          window.BP.showToast(`Accent changed to ${pick.getAttribute("title")}`);
        });
      });
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".accent-wrap")) {
          accPop.classList.remove("open");
          accBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    // Bind Mobile Drawer
    const menuBtn = document.querySelector("[data-menu-toggle]");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      drawer.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("click", () => {
          drawer.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Bind Lightbox
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
    const closeLb = () => { lb.classList.remove("open"); lbImg.src = ""; };
    document.addEventListener("click", (e) => {
      const z = e.target.closest("[data-zoom]");
      if (!z) return;
      lbImg.src = z.getAttribute("src");
      lbImg.alt = z.getAttribute("alt") || "Screenshot preview";
      lbCap.textContent = z.getAttribute("alt") || "Screenshot preview";
      lb.classList.add("open");
    });
    document.getElementById("lightbox-close").addEventListener("click", closeLb);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });

    // Bind Command Palette (Ctrl+K / Cmd+K)
    const cmd = document.getElementById("cmd-palette");
    const cmdInput = document.getElementById("cmd-input");
    const cmdList = document.getElementById("cmd-list");
    let cmdIdx = 0;
    let filteredCmd = CMD_ITEMS;

    function renderCmd() {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCmd = CMD_ITEMS.filter(
        (c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      cmdIdx = Math.min(cmdIdx, Math.max(0, filteredCmd.length - 1));
      cmdList.innerHTML = filteredCmd.length
        ? filteredCmd
            .map(
              (c, i) =>
                `<button type="button" class="cmd-item${i === cmdIdx ? " selected" : ""}" data-cmd-i="${i}">
                  <span>${window.BP.escapeHtml(c.label)}</span>
                  <small>${window.BP.escapeHtml(c.hint)}</small>
                </button>`
            )
            .join("")
        : `<div class="muted center" style="padding:18px;font-size:0.88rem;">No matches</div>`;
      cmdList.querySelectorAll("[data-cmd-i]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filteredCmd[Number(btn.getAttribute("data-cmd-i"))];
          closeCmd();
          if (item) item.action();
        });
      });
    }

    function openCmd() {
      cmd.classList.add("open");
      cmdInput.value = "";
      cmdIdx = 0;
      renderCmd();
      setTimeout(() => cmdInput.focus(), 10);
    }
    function closeCmd() { cmd.classList.remove("open"); }

    document.querySelectorAll("[data-cmd-open]").forEach((btn) => btn.addEventListener("click", openCmd));
    cmd.addEventListener("click", (e) => { if (e.target === cmd) closeCmd(); });
    cmdInput.addEventListener("input", () => { cmdIdx = 0; renderCmd(); });
    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); cmdIdx = (cmdIdx + 1) % Math.max(1, filteredCmd.length); renderCmd(); }
      if (e.key === "ArrowUp") { e.preventDefault(); cmdIdx = (cmdIdx - 1 + Math.max(1, filteredCmd.length)) % Math.max(1, filteredCmd.length); renderCmd(); }
      if (e.key === "Enter" && filteredCmd[cmdIdx]) { e.preventDefault(); const it = filteredCmd[cmdIdx]; closeCmd(); it.action(); }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        cmd.classList.contains("open") ? closeCmd() : openCmd();
      } else if (e.key === "Escape") {
        if (cmd.classList.contains("open")) closeCmd();
        if (lb.classList.contains("open")) closeLb();
      }
    });

    // Scroll shadow + back-to-top + guide progress bar
    const backTop = document.getElementById("back-top");
    const progress = document.getElementById("read-progress");
    const onScroll = () => {
      const y = window.scrollY || 0;
      if (header) header.classList.toggle("scrolled", y > 12);
      if (backTop) backTop.classList.toggle("show", y > 420);
      if (progress) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = docH > 0 ? `${Math.min(100, (y / docH) * 100)}%` : "0%";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", injectChrome);
})();

