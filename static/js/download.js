/* Bill Pay Download Center v2 — Featured OS Hero Card, Per-OS Multi-Version & Variant Pickers,
   Filterable Release Archive, and Tabbed Terminal Install Card */
(function () {
  "use strict";

  const OS_ICONS = {
    windows: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.6 4.4v7.1H3V5.5zm8.6-1.2L21 3v8.5h-9.4V4.3zM3 12.5h7.6v7.1L3 18.5v-6zm8.6 0H21V21l-9.4-1.3v-7.2z"/></svg>',
    linux: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    macos: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>'
  };

  const TERM_SNIPPETS = {
    windows: {
      label: "Windows",
      copy: "BillPay-Windows-Setup.exe",
      html: `<pre><span class="term-comment"># 1. Download BillPay-Windows-Setup.exe from the card above</span>
<span class="term-comment"># 2. Double-click to install (per-user, no Admin password required)</span>
<span class="term-comment"># 3. If SmartScreen shows "Windows protected your PC":</span>
   Click: More info → Run anyway

<span class="term-comment"># Missing WebView2 Runtime? (Rare on Windows 10)</span>
   https://go.microsoft.com/fwlink/p/?LinkId=2124703</pre>`
    },
    linux: {
      label: "Linux (.deb)",
      copy: "sudo apt update && sudo apt install ./BillPay-Linux.deb",
      html: `<pre><span class="term-comment"># Install via apt so GTK3 &amp; WebKit2GTK dependencies auto-install</span>
<span class="term-prompt">$ </span>sudo apt update
<span class="term-prompt">$ </span>sudo apt install ./BillPay-Linux.deb

<span class="term-comment"># Launch from Apps menu or terminal</span>
<span class="term-prompt">$ </span>billpay

<span class="term-comment"># Uninstall later (your shop database is kept safe)</span>
<span class="term-prompt">$ </span>sudo apt remove billpay</pre>`
    },
    macos: {
      label: "macOS",
      copy: "xattr -dr com.apple.quarantine /Applications/BillPay.app",
      html: `<pre><span class="term-comment"># 1. Unzip BillPay-macOS.zip and drag BillPay.app to /Applications</span>
<span class="term-comment"># 2. First launch: right-click BillPay.app → Open → Open</span>
<span class="term-comment">#    (or System Settings → Privacy &amp; Security → Open Anyway)</span>

<span class="term-comment"># Optional Terminal command to clear Gatekeeper flag</span>
<span class="term-prompt">$ </span>xattr -dr com.apple.quarantine /Applications/BillPay.app</pre>`
    },
    source: {
      label: "From Source",
      copy: "git clone https://github.com/santhosh1282004/xerox-app.git && cd xerox-app",
      html: `<pre><span class="term-prompt">$ </span>git clone https://github.com/santhosh1282004/xerox-app.git
<span class="term-prompt">$ </span>cd xerox-app
<span class="term-prompt">$ </span>python -m venv .venv
<span class="term-prompt">$ </span>pip install -r requirements.txt
<span class="term-prompt">$ </span>python desktop_app.py   <span class="term-comment"># native desktop window</span>
<span class="term-comment"># OR: python app.py       # local web mode</span></pre>`
    }
  };

  const isHashPending = (hash) => !hash || /^REPLACE_WITH|^See release/i.test(hash);

  function selectArrowSvg() {
    return '<svg class="select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const BP = window.BP;
    const switcherEl = document.getElementById("dl-os-switcher");
    const heroEl = document.getElementById("dl-hero-card");
    const cardsEl = document.getElementById("download-cards");
    const statusEl = document.getElementById("release-status");
    const archiveBody = document.getElementById("archive-tbody");
    const archiveChannelEl = document.getElementById("archive-channel-filters");
    const archiveOsEl = document.getElementById("archive-os-filters");
    const termTabsEl = document.getElementById("term-tabs");
    const termBodyEl = document.getElementById("term-body");
    const termCopyBtn = document.getElementById("term-copy");
    if (!heroEl || !cardsEl) return;

    let data;
    try { data = await BP.loadSiteData(); } catch (e) {
      heroEl.innerHTML = `<div class="empty-state">Failed to load <code>static/data/site_data.json</code>.</div>`;
      return;
    }

    const platforms = data.platforms || [];
    const detectedOS = BP.detectOS();
    const initialHash = location.hash.replace("#", "").toLowerCase();
    const validHashOs = platforms.some((p) => p.id === initialHash) ? initialHash : detectedOS;

    const state = {
      live: false,
      releases: data.releases || [],
      heroOs: validHashOs,
      selectedVersionByOs: {},
      selectedVariantByOs: {},
      archiveChannel: "all",
      archiveOs: "all",
      termTab: validHashOs === "macos" ? "macos" : validHashOs === "linux" ? "linux" : "windows"
    };

    function getReleasesForOs(osId) {
      return state.releases.filter((r) => r.assets && Array.isArray(r.assets[osId]) && r.assets[osId].length > 0);
    }

    function ensureSelections() {
      platforms.forEach((p) => {
        const list = getReleasesForOs(p.id);
        if (!list.length) return;
        const curVer = state.selectedVersionByOs[p.id];
        if (!list.some((r) => r.version === curVer)) {
          const defRel = list.find((r) => r.latest) || list[0];
          state.selectedVersionByOs[p.id] = defRel.version;
        }
        const rel = list.find((r) => r.version === state.selectedVersionByOs[p.id]) || list[0];
        const variants = rel.assets[p.id] || [];
        const idx = Number(state.selectedVariantByOs[p.id] || 0);
        if (idx < 0 || idx >= variants.length) state.selectedVariantByOs[p.id] = 0;
      });
    }

    function getSelection(osId) {
      const list = getReleasesForOs(osId);
      const rel = list.find((r) => r.version === state.selectedVersionByOs[osId]) || list[0];
      const variants = rel && rel.assets ? rel.assets[osId] || [] : [];
      const vIdx = Math.min(Number(state.selectedVariantByOs[osId] || 0), Math.max(0, variants.length - 1));
      return { list, rel, variants, asset: variants[vIdx] || null, vIdx };
    }

    function renderHero() {
      const p = platforms.find((x) => x.id === state.heroOs) || platforms[0];
      if (!p) return;

      if (switcherEl) {
        switcherEl.innerHTML = platforms
          .map((item) => {
            const active = item.id === p.id;
            const mark = item.id === detectedOS ? " •" : "";
            return `<button type="button" role="tab" aria-selected="${active}" class="dl-os-tab${active ? " active" : ""}" data-hero-os="${item.id}">
              ${OS_ICONS[item.id] || ""}<span>${BP.escapeHtml(item.os)}${mark}</span>
            </button>`;
          })
          .join("");
        switcherEl.querySelectorAll("[data-hero-os]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.heroOs = btn.getAttribute("data-hero-os");
            if (TERM_SNIPPETS[state.heroOs]) state.termTab = state.heroOs;
            renderAll();
          });
        });
      }

      const { list, rel, variants, asset, vIdx } = getSelection(p.id);
      if (!rel || !asset) {
        heroEl.innerHTML = `<div class="empty-state">No binaries listed yet for ${BP.escapeHtml(p.os)}.</div>`;
        return;
      }

      const versionOpts = list
        .map((r) => {
          const tag = r.latest ? " — Latest" : r.channel === "beta" ? " — Beta" : " — Stable";
          return `<option value="${BP.escapeHtml(r.version)}"${r.version === rel.version ? " selected" : ""}>${BP.escapeHtml(r.version)}${tag}</option>`;
        })
        .join("");

      const variantOpts = variants
        .map(
          (a, i) =>
            `<option value="${i}"${i === vIdx ? " selected" : ""}>${BP.escapeHtml(a.variant)} (${BP.escapeHtml(a.format)})</option>`
        )
        .join("");

      const pendingHash = isHashPending(asset.sha256);

      heroEl.innerHTML = `
        <div>
          <div class="dl-hero-heading">
            <div class="dl-big-icon">${OS_ICONS[p.id] || ""}</div>
            <div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:4px;">
                <h2>${BP.escapeHtml(p.os)}</h2>
                ${p.id === detectedOS ? '<span class="badge badge-blue">Detected for your PC</span>' : ""}
                <span class="badge ${rel.channel === "beta" ? "badge-amber" : "badge-free"}">${rel.latest ? "Latest" : BP.escapeHtml(rel.channel)}</span>
              </div>
              <p class="muted" style="font-size:0.9rem;">${BP.escapeHtml(p.requirements)}</p>
            </div>
          </div>

          <div class="dl-control-row">
            <div>
              <label class="field-label" for="hero-ver-select">Version (${list.length} available)</label>
              <div class="select-wrap">
                <select id="hero-ver-select" class="select">${versionOpts}</select>
                ${selectArrowSvg()}
              </div>
            </div>
            <div>
              <label class="field-label" for="hero-var-select">Installer / Variant</label>
              <div class="select-wrap">
                <select id="hero-var-select" class="select">${variantOpts}</select>
                ${selectArrowSvg()}
              </div>
            </div>
          </div>

          <ol class="doc-steps" style="margin-top:18px;font-size:0.9rem;">
            ${(p.installSteps || []).map((st) => `<li>${BP.escapeHtml(st)}</li>`).join("")}
          </ol>
        </div>

        <div class="dl-cta-panel">
          <div class="dl-file-pill">
            <span title="${BP.escapeHtml(asset.filename)}">${BP.escapeHtml(asset.filename)}</span>
            <span class="badge badge-neutral">${BP.escapeHtml(asset.format)}</span>
          </div>

          <div class="dl-stats-mini tabular">
            <span><strong>Version:</strong> ${BP.escapeHtml(rel.version)}</span>
            <span><strong>Size:</strong> ${BP.escapeHtml(asset.size)}</span>
            ${rel.date ? `<span><strong>Date:</strong> ${BP.escapeHtml(BP.formatDate(rel.date))}</span>` : ""}
          </div>

          <a class="btn btn-primary btn-lg" href="${BP.escapeHtml(asset.url)}" target="_blank" rel="noopener noreferrer" style="width:100%;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download ${BP.escapeHtml(rel.version)} for ${BP.escapeHtml(p.os)}
          </a>

          <div class="copy-box">
            <span title="SHA-256 checksum">${pendingHash ? "SHA-256: Set in release / site_data.json" : `SHA-256: ${BP.escapeHtml(asset.sha256)}`}</span>
            ${pendingHash ? "" : `<button class="copy-btn" type="button" data-copy="${BP.escapeHtml(asset.sha256)}">Copy</button>`}
          </div>

          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:0.82rem;">
            <a href="${BP.escapeHtml(rel.releaseUrl || data.product.releasesPageUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--brand-text);font-weight:600;">Release notes on GitHub →</a>
            <a href="#archive" style="color:var(--text-secondary);font-weight:600;">Compare all versions ↓</a>
          </div>
        </div>
      `;

      const verSel = document.getElementById("hero-ver-select");
      const varSel = document.getElementById("hero-var-select");
      if (verSel) verSel.addEventListener("change", (e) => {
        state.selectedVersionByOs[p.id] = e.target.value;
        state.selectedVariantByOs[p.id] = 0;
        renderHero();
        renderCards();
      });
      if (varSel) varSel.addEventListener("change", (e) => {
        state.selectedVariantByOs[p.id] = Number(e.target.value);
        renderHero();
        renderCards();
      });
      BP.initCopyButtons(heroEl);
    }

    function renderCards() {
      cardsEl.innerHTML = platforms
        .map((p) => {
          const isDet = p.id === detectedOS;
          const { list, rel, variants, asset, vIdx } = getSelection(p.id);
          if (!rel || !asset) return "";

          const versionOpts = list
            .map((r) => `<option value="${BP.escapeHtml(r.version)}"${r.version === rel.version ? " selected" : ""}>${BP.escapeHtml(r.version)}${r.latest ? " (Latest)" : ""}</option>`)
            .join("");

          const variantBtns =
            variants.length > 1
              ? `<div class="seg-group" style="width:100%;overflow-x:auto;">${variants
                  .map((a, i) => `<button type="button" class="seg-btn${i === vIdx ? " active" : ""}" data-card-os="${p.id}" data-card-var="${i}">${BP.escapeHtml(a.format)} · ${BP.escapeHtml(a.variant)}</button>`)
                  .join("")}</div>`
              : `<div class="dl-file-pill"><span title="${BP.escapeHtml(asset.filename)}">${BP.escapeHtml(asset.filename)}</span><span class="badge badge-neutral">${BP.escapeHtml(asset.format)}</span></div>`;

          const pendingHash = isHashPending(asset.sha256);

          return `
            <article id="${BP.escapeHtml(p.id)}" class="dl-card${isDet ? " detected" : ""}">
              <div class="dl-card-head">
                <div class="dl-os-title">
                  <div class="icon-tile" style="margin-bottom:0;--tile-bg:var(--brand-50);--tile-fg:var(--brand);">${OS_ICONS[p.id] || ""}</div>
                  <div>
                    <h3 style="font-size:1.2rem;font-weight:800;">${BP.escapeHtml(p.os)}</h3>
                    <div class="muted" style="font-size:0.8rem;">${BP.escapeHtml(p.shortLabel)}</div>
                  </div>
                </div>
                ${isDet ? '<span class="badge badge-blue">Your PC</span>' : '<span class="badge badge-free">Free</span>'}
              </div>

              <div>
                <label class="field-label" for="card-ver-${p.id}">Select Version</label>
                <div class="select-wrap">
                  <select id="card-ver-${p.id}" class="select" data-card-ver="${p.id}">${versionOpts}</select>
                  ${selectArrowSvg()}
                </div>
              </div>

              ${variantBtns}

              <div class="dl-stats-mini tabular">
                <span><strong>Size:</strong> ${BP.escapeHtml(asset.size)}</span>
                <span><strong>Channel:</strong> ${BP.escapeHtml(rel.channel)}</span>
              </div>

              <a class="btn ${isDet ? "btn-primary" : "btn-navy"}" href="${BP.escapeHtml(asset.url)}" target="_blank" rel="noopener noreferrer">
                Download ${BP.escapeHtml(rel.version)} (${BP.escapeHtml(asset.format)})
              </a>

              <details class="dl-details">
                <summary>
                  <span>SHA-256 &amp; ${BP.escapeHtml(p.noticeTitle)}</span>
                  ${BP.CHEVRON_SVG}
                </summary>
                <div class="dl-details-body">
                  <div>${BP.escapeHtml(p.noticeBody)}</div>
                  ${p.extraLinkUrl ? `<a href="${BP.escapeHtml(p.extraLinkUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--brand-text);font-weight:600;">${BP.escapeHtml(p.extraLinkLabel)} →</a>` : ""}
                  <div class="copy-box">
                    <span>${pendingHash ? "Pending release SHA-256" : BP.escapeHtml(asset.sha256)}</span>
                    ${pendingHash ? "" : `<button class="copy-btn" type="button" data-copy="${BP.escapeHtml(asset.sha256)}">Copy</button>`}
                  </div>
                </div>
              </details>
            </article>
          `;
        })
        .join("");

      cardsEl.querySelectorAll("[data-card-ver]").forEach((sel) => {
        sel.addEventListener("change", (e) => {
          const osId = sel.getAttribute("data-card-ver");
          state.selectedVersionByOs[osId] = e.target.value;
          state.selectedVariantByOs[osId] = 0;
          renderHero();
          renderCards();
        });
      });
      cardsEl.querySelectorAll("[data-card-var]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const osId = btn.getAttribute("data-card-os");
          state.selectedVariantByOs[osId] = Number(btn.getAttribute("data-card-var"));
          renderHero();
          renderCards();
        });
      });
      BP.initCopyButtons(cardsEl);
    }

    function renderArchive() {
      if (!archiveBody) return;
      if (archiveChannelEl) {
        archiveChannelEl.innerHTML = [["all", "All"], ["stable", "Stable"], ["beta", "Beta"]]
          .map(([k, l]) => `<button type="button" class="seg-btn${state.archiveChannel === k ? " active" : ""}" data-ach="${k}">${l}</button>`)
          .join("");
        archiveChannelEl.querySelectorAll("[data-ach]").forEach((b) => {
          b.addEventListener("click", () => { state.archiveChannel = b.getAttribute("data-ach"); renderArchive(); });
        });
      }
      if (archiveOsEl) {
        archiveOsEl.innerHTML = [["all", "All OS"], ["windows", "Win"], ["linux", "Linux"], ["macos", "macOS"]]
          .map(([k, l]) => `<button type="button" class="seg-btn${state.archiveOs === k ? " active" : ""}" data-aos="${k}">${l}</button>`)
          .join("");
        archiveOsEl.querySelectorAll("[data-aos]").forEach((b) => {
          b.addEventListener("click", () => { state.archiveOs = b.getAttribute("data-aos"); renderArchive(); });
        });
      }

      const filtered = state.releases.filter((r) => {
        const chOk = state.archiveChannel === "all" || r.channel === state.archiveChannel;
        const osOk = state.archiveOs === "all" || (r.assets && r.assets[state.archiveOs] && r.assets[state.archiveOs].length > 0);
        return chOk && osOk;
      });

      if (!filtered.length) {
        archiveBody.innerHTML = `<tr><td colspan="5" class="muted center" style="padding:24px;">No releases match this filter yet.</td></tr>`;
        return;
      }

      archiveBody.innerHTML = filtered
        .map((r) => {
          const targetPlatforms = state.archiveOs === "all" ? platforms : platforms.filter((p) => p.id === state.archiveOs);
          const links = targetPlatforms
            .flatMap((p) =>
              (r.assets[p.id] || []).map(
                (a) =>
                  `<a class="btn btn-soft btn-sm" href="${BP.escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">${BP.escapeHtml(p.os)} ${BP.escapeHtml(a.format)}</a>`
              )
            )
            .join(" ");
          const summary = (r.notes || []).slice(0, 2).join(" · ");
          return `
            <tr>
              <td><strong class="mono">${BP.escapeHtml(r.version)}</strong>${r.latest ? ' <span class="badge badge-blue" style="margin-left:4px;">Latest</span>' : ""}</td>
              <td><span class="badge ${r.channel === "beta" ? "badge-amber" : "badge-free"}">${BP.escapeHtml(r.channel)}</span></td>
              <td class="tabular muted">${BP.escapeHtml(BP.formatDate(r.date) || "—")}</td>
              <td class="secondary" style="max-width:340px;">${BP.escapeHtml(summary)}</td>
              <td><div style="display:flex;flex-wrap:wrap;gap:6px;">${links || '<span class="muted">No assets</span>'}</div></td>
            </tr>
          `;
        })
        .join("");
    }

    function renderTerminal() {
      if (!termTabsEl || !termBodyEl) return;
      termTabsEl.innerHTML = Object.entries(TERM_SNIPPETS)
        .map(([k, v]) => `<button type="button" role="tab" aria-selected="${state.termTab === k}" class="term-tab${state.termTab === k ? " active" : ""}" data-term="${k}">${v.label}</button>`)
        .join("");
      const active = TERM_SNIPPETS[state.termTab] || TERM_SNIPPETS.windows;
      termBodyEl.innerHTML = active.html;
      if (termCopyBtn) termCopyBtn.onclick = () => BP.copyText(active.copy);
      termTabsEl.querySelectorAll("[data-term]").forEach((btn) => {
        btn.addEventListener("click", () => { state.termTab = btn.getAttribute("data-term"); renderTerminal(); });
      });
    }

    function updateStatus() {
      if (!statusEl) return;
      const count = state.releases.length;
      const latestObj = state.releases.find((r) => r.latest) || state.releases[0];
      const latest = latestObj ? latestObj.version : `v${data.product.version}`;
      BP.applyVersionLabels(latest);
      statusEl.innerHTML = state.live
        ? `<span><span class="status-dot live"></span>Synced live from GitHub Releases — <strong>${count}</strong> release${count === 1 ? "" : "s"} found (latest: <strong>${BP.escapeHtml(latest)}</strong>).</span>
           <a href="${BP.escapeHtml(data.product.releasesPageUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--brand-text);font-weight:700;">Open Releases →</a>`
        : `<span><span class="status-dot"></span>Showing local config (<strong>${count}</strong> release: <strong>${BP.escapeHtml(latest)}</strong>). Publish tagged GitHub Releases to populate all versions live.</span>
           <a href="${BP.escapeHtml(data.product.releasesPageUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--brand-text);font-weight:700;">GitHub Releases →</a>`;
    }

    function renderAll() {
      ensureSelections();
      updateStatus();
      renderHero();
      renderCards();
      renderArchive();
      renderTerminal();
    }

    // Paint instantly from local config, then upgrade silently with live GitHub /releases API
    renderAll();
    const res = await BP.loadAllReleases(data);
    if (res.live && res.releases.length) {
      state.live = true;
      state.releases = res.releases;
      renderAll();
    }
  });
})();
