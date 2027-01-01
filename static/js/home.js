/* Bill Pay Home page — OS hero CTA, 10-screen tour, Live Integer-Paise Receipt Playground, FAQ preview */
(function () {
  "use strict";

  const SAMPLE_ITEMS = [
    { id: "bw", name: "20× B&W Copy (A4)", paise: 4000, on: true },
    { id: "color", name: "5× Color Laser (A4)", paise: 7500, on: true },
    { id: "spiral", name: "1× Spiral Binding", paise: 4500, on: true },
    { id: "lam", name: "2× Lamination (A4)", paise: 7000, on: false },
    { id: "photo", name: "1× Passport Photo Pack", paise: 8000, on: false }
  ];

  const formatInr = (paise) => `₹${(paise / 100).toFixed(2)}`;

  function initPlayground(BP) {
    const shopInput = document.getElementById("pg-shop");
    const prefixInput = document.getElementById("pg-prefix");
    const itemsEl = document.getElementById("pg-items");
    const rcShop = document.getElementById("rc-shop");
    const rcNo = document.getElementById("rc-no");
    const rcLines = document.getElementById("rc-lines");
    const rcTax = document.getElementById("rc-tax");
    const rcTotal = document.getElementById("rc-total");
    if (!shopInput || !itemsEl) return;

    function renderReceipt() {
      const shop = shopInput.value.trim() || "Your Shop Name";
      const prefix = (prefixInput.value.trim() || "BP").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "BP";
      rcShop.textContent = shop;
      rcNo.textContent = `${prefix}-2027-0042`;

      const active = SAMPLE_ITEMS.filter((i) => i.on);
      const subtotalPaise = active.reduce((sum, i) => sum + i.paise, 0);
      const taxPaise = Math.round(subtotalPaise * 0.05);
      const grandPaise = subtotalPaise + taxPaise;

      rcLines.innerHTML = active.length
        ? active
            .map((i) => `<div class="receipt-line"><span>${BP.escapeHtml(i.name)}</span><span>${formatInr(i.paise)}</span></div>`)
            .join("")
        : `<div class="receipt-line" style="color:#64748b;"><span>Select at least one item</span><span>₹0.00</span></div>`;

      rcTax.textContent = formatInr(taxPaise);
      rcTotal.textContent = formatInr(grandPaise);

      itemsEl.innerHTML = SAMPLE_ITEMS.map(
        (i) =>
          `<button type="button" class="pg-item-toggle${i.on ? " on" : ""}" data-pg-item="${i.id}" aria-pressed="${i.on}">
            ${i.on ? "✓ " : "+ "}${BP.escapeHtml(i.name)} (${formatInr(i.paise)})
          </button>`
      ).join("");

      itemsEl.querySelectorAll("[data-pg-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = SAMPLE_ITEMS.find((x) => x.id === btn.getAttribute("data-pg-item"));
          if (item) {
            item.on = !item.on;
            renderReceipt();
          }
        });
      });
    }

    shopInput.addEventListener("input", renderReceipt);
    prefixInput.addEventListener("input", renderReceipt);
    renderReceipt();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const BP = window.BP;
    initPlayground(BP);

    let data;
    try { data = await BP.loadSiteData(); } catch (e) { return; }

    const detectedOS = BP.detectOS();
    const platforms = data.platforms || [];
    const primary = platforms.find((p) => p.id === detectedOS) || platforms[0];

    const heroBtn = document.getElementById("hero-download-btn");
    const heroLabel = document.getElementById("hero-download-label");
    const heroAlt = document.getElementById("hero-alt-os");
    if (heroBtn && heroLabel && primary) {
      heroLabel.textContent = `${primary.buttonLabel} (Free)`;
      heroBtn.href = `download.html#${primary.id}`;
    }
    if (heroAlt && primary) {
      const others = platforms.filter((p) => p.id !== primary.id);
      heroAlt.innerHTML =
        `<span>Also for:</span>` +
        others.map((p) => `<a href="download.html#${BP.escapeHtml(p.id)}">${BP.escapeHtml(p.os)}</a>`).join("<span>·</span>") +
        `<span>·</span><a href="download.html#archive">All versions →</a>`;
    }

    // Upgrade version badges & cross-platform links from cached/live GitHub releases
    BP.loadAllReleases(data).then(({ releases }) => {
      const latest = releases.find((r) => r.latest) || releases[0];
      if (!latest) return;
      BP.applyVersionLabels(latest.version);
      document.querySelectorAll("[data-dl-link]").forEach((el) => {
        const osId = el.getAttribute("data-dl-link");
        const asset = latest.assets && latest.assets[osId] && latest.assets[osId][0];
        if (asset && asset.url) {
          el.href = asset.url;
          el.setAttribute("title", `${latest.version} · ${asset.filename} (${asset.size})`);
        }
      });
    });

    // Interactive 10-Screen Tour
    const screens = data.screens || [];
    const tabsEl = document.getElementById("tour-tabs");
    const titleEl = document.getElementById("tour-title");
    const summaryEl = document.getElementById("tour-summary");
    const controlsEl = document.getElementById("tour-controls");
    const winTitleEl = document.getElementById("tour-window-title");
    const imgEl = document.getElementById("tour-img");
    const mediaEl = document.getElementById("tour-media");
    const sideCard = document.getElementById("tour-side-card");
    const sideImg = document.getElementById("tour-side-img");
    const sideCaption = document.getElementById("tour-side-caption");

    const tour = { screenId: screens[0] ? screens[0].id : "income", variant: "light", lang: "en" };

    function renderTour() {
      const s = screens.find((x) => x.id === tour.screenId) || screens[0];
      if (!s || !tabsEl || !imgEl) return;

      tabsEl.innerHTML = screens
        .map((item) => {
          const active = item.id === s.id;
          return `<button type="button" role="tab" aria-selected="${active}" class="tab-pill${active ? " active" : ""}" data-tour-tab="${BP.escapeHtml(item.id)}">${BP.escapeHtml(item.label)}</button>`;
        })
        .join("");

      tabsEl.querySelectorAll("[data-tour-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          tour.screenId = btn.getAttribute("data-tour-tab");
          tour.variant = "light";
          tour.lang = "en";
          renderTour();
        });
      });

      if (titleEl) titleEl.textContent = s.title;
      if (summaryEl) summaryEl.textContent = s.summary;
      if (winTitleEl) winTitleEl.textContent = `Bill Pay — ${s.label}`;

      let controls = "";
      if (s.dark) {
        controls += `<div class="seg-group" role="group" aria-label="Theme preview">
          <button type="button" class="seg-btn${tour.variant === "light" && tour.lang === "en" ? " active" : ""}" data-variant="light">Light</button>
          <button type="button" class="seg-btn${tour.variant === "dark" && tour.lang === "en" ? " active" : ""}" data-variant="dark">Dark</button>
        </div>`;
      }
      if (s.ta && s.hi) {
        controls += `<div class="seg-group" role="group" aria-label="Language preview">
          <button type="button" class="seg-btn${tour.lang === "en" ? " active" : ""}" data-lang="en">EN</button>
          <button type="button" class="seg-btn${tour.lang === "ta" ? " active" : ""}" data-lang="ta">தமிழ்</button>
          <button type="button" class="seg-btn${tour.lang === "hi" ? " active" : ""}" data-lang="hi">हिन्दी</button>
        </div>`;
      }
      if (s.subTab) {
        controls += `<div class="seg-group" role="group" aria-label="Sub-tab preview">
          <button type="button" class="seg-btn${tour.variant === "light" ? " active" : ""}" data-variant="light">${BP.escapeHtml(s.mainTabLabel || "Catalog")}</button>
          <button type="button" class="seg-btn${tour.variant === "subTab" ? " active" : ""}" data-variant="subTab">${BP.escapeHtml(s.subTabLabel || "Custom Types")}</button>
        </div>`;
      }
      if (controlsEl) {
        controlsEl.innerHTML = controls;
        controlsEl.querySelectorAll("[data-variant]").forEach((btn) => {
          btn.addEventListener("click", () => { tour.variant = btn.getAttribute("data-variant"); tour.lang = "en"; renderTour(); });
        });
        controlsEl.querySelectorAll("[data-lang]").forEach((btn) => {
          btn.addEventListener("click", () => { tour.lang = btn.getAttribute("data-lang"); if (tour.lang !== "en") tour.variant = "light"; renderTour(); });
        });
      }

      let src = s.light;
      let alt = s.alt;
      if (tour.lang === "ta" && s.ta) { src = s.ta; alt = "Bill Pay switched live to Tamil (தமிழ்)"; }
      else if (tour.lang === "hi" && s.hi) { src = s.hi; alt = "Bill Pay switched live to Hindi (हिन्दी)"; }
      else if (tour.variant === "dark" && s.dark) { src = s.dark; alt = `${s.label} in neutral dark mode`; }
      else if (tour.variant === "subTab" && s.subTab) { src = s.subTab; alt = "Bill Pay custom Income and Expense types manager"; }

      imgEl.style.opacity = "0.65";
      imgEl.src = src;
      imgEl.alt = alt;
      imgEl.onload = () => { imgEl.style.opacity = "1"; };

      if (mediaEl && sideCard && sideImg) {
        const showSide = Boolean(s.sampleExport);
        mediaEl.classList.toggle("has-side", showSide);
        sideCard.classList.toggle("hidden", !showSide);
        if (showSide) {
          sideImg.src = s.sampleExport;
          if (sideCaption) sideCaption.textContent = s.sampleCaption || "";
        }
      }
    }

    renderTour();

    const faqList = document.getElementById("home-faq-list");
    if (faqList && Array.isArray(data.faq)) {
      faqList.innerHTML = data.faq.slice(0, 5).map((item, i) => BP.renderFaqItem(item, i === 0)).join("");
    }
  });
})();
