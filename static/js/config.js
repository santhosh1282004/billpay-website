/* Bill Pay core runtime — config, 6-accent theme, OS detect, multi-release GitHub API cache, UX helpers */
(function () {
  "use strict";

  const RELEASE_CACHE_KEY = "bp-releases-cache-v2";
  const RELEASE_CACHE_TTL_MS = 5 * 60 * 1000;

  const ACCENT_MAP = {
    blue:    { hex: "#0077ff", hover: "#005fd4", soft: "#eff6ff", ring: "rgba(0,119,255,0.22)",  text: "#1d4ed8", darkSoft: "rgba(0,119,255,0.16)",  darkBorder: "rgba(0,140,240,0.34)", darkText: "#7cc4ff" },
    emerald: { hex: "#059669", hover: "#047857", soft: "#ecfdf5", ring: "rgba(5,150,105,0.22)",  text: "#047857", darkSoft: "rgba(16,185,129,0.16)", darkBorder: "rgba(16,185,129,0.34)", darkText: "#6ee7b7" },
    purple:  { hex: "#8e24aa", hover: "#741b8c", soft: "#faf5ff", ring: "rgba(142,36,170,0.22)", text: "#7e22ce", darkSoft: "rgba(168,85,247,0.16)", darkBorder: "rgba(168,85,247,0.34)", darkText: "#d8b4fe" },
    crimson: { hex: "#b91c1c", hover: "#991b1b", soft: "#fef2f2", ring: "rgba(185,28,28,0.22)",  text: "#991b1b", darkSoft: "rgba(239,68,68,0.16)",  darkBorder: "rgba(239,68,68,0.34)",  darkText: "#fca5a5" },
    amber:   { hex: "#b47d00", hover: "#926400", soft: "#fffbeb", ring: "rgba(180,125,0,0.22)",  text: "#92400e", darkSoft: "rgba(245,158,11,0.16)", darkBorder: "rgba(245,158,11,0.34)", darkText: "#fcd34d" },
    orange:  { hex: "#e65100", hover: "#c24400", soft: "#fff7ed", ring: "rgba(230,81,0,0.22)",   text: "#9a3412", darkSoft: "rgba(249,115,22,0.16)", darkBorder: "rgba(249,115,22,0.34)", darkText: "#fdba74" }
  };

  const CHEVRON_SVG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

  const escapeHtml = (v) =>
    String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  function applyAccent(id) {
    const key = ACCENT_MAP[id] ? id : "blue";
    const t = ACCENT_MAP[key];
    const isDark = document.documentElement.classList.contains("dark");
    const root = document.documentElement.style;
    root.setProperty("--brand", t.hex);
    root.setProperty("--brand-hover", t.hover);
    root.setProperty("--brand-ring", t.ring);
    root.setProperty("--brand-50", isDark ? t.darkSoft : t.soft);
    root.setProperty("--brand-100", isDark ? t.darkBorder : t.ring);
    root.setProperty("--brand-text", isDark ? t.darkText : t.text);
    document.documentElement.setAttribute("data-accent", key);
    try { localStorage.setItem("bp-accent", key); } catch (e) {}
    document.querySelectorAll("[data-accent-pick]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-accent-pick") === key);
    });
  }

  function getSavedAccent() {
    try { return localStorage.getItem("bp-accent") || "blue"; } catch (e) { return "blue"; }
  }

  function detectOS() {
    const nav = window.navigator || {};
    const p = ((nav.userAgentData && nav.userAgentData.platform) || nav.platform || "").toLowerCase();
    const ua = (nav.userAgent || "").toLowerCase();
    if (p.includes("win") || ua.includes("windows")) return "windows";
    if (p.includes("mac") || ua.includes("macintosh") || ua.includes("mac os")) return "macos";
    if (p.includes("linux") || ua.includes("linux") || ua.includes("x11")) return "linux";
    return "windows";
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    return d.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast("Copied to clipboard");
    } catch (e) {
      showToast("Copy failed — select manually");
    }
  }

  function initCopyButtons(root) {
    (root || document).querySelectorAll("[data-copy]").forEach((btn) => {
      if (btn.dataset.copyBound) return;
      btn.dataset.copyBound = "1";
      btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy") || ""));
    });
  }

  let dataPromise = null;
  function loadSiteData() {
    if (!dataPromise) {
      dataPromise = fetch("static/data/site_data.json", { cache: "no-cache" }).then((r) => {
        if (!r.ok) throw new Error("Failed to load site_data.json");
        return r.json();
      });
    }
    return dataPromise;
  }

  function classifyAsset(name) {
    const n = String(name || "").toLowerCase();
    if (n.endsWith(".exe") || n.endsWith(".msi") || n.includes("windows") || n.includes("win64")) return "windows";
    if (n.endsWith(".deb") || n.endsWith(".appimage") || n.endsWith(".rpm") || n.includes("linux")) return "linux";
    if (n.endsWith(".dmg") || n.endsWith(".pkg") || n.includes("macos") || n.includes("darwin")) return "macos";
    return null;
  }

  function describeVariant(name, osId) {
    const n = String(name || "").toLowerCase();
    if (osId === "windows") {
      if (n.includes("portable")) return { variant: "Portable Build", format: n.endsWith(".zip") ? ".zip" : ".exe", note: "Run without installing" };
      if (n.includes("arm")) return { variant: "Setup Installer (ARM64)", format: ".exe", note: "Windows on ARM" };
      return { variant: "Setup Installer (x64)", format: ".exe", note: "Inno Setup · per-user, no admin prompt" };
    }
    if (osId === "linux") {
      if (n.endsWith(".appimage")) return { variant: "AppImage (Universal)", format: ".AppImage", note: "Make executable & run anywhere" };
      if (n.endsWith(".rpm")) return { variant: "RPM Package", format: ".rpm", note: "Fedora / RHEL / openSUSE" };
      return { variant: "Debian Package (all)", format: ".deb", note: "Pure Python · Ubuntu, Mint, Debian, Kali" };
    }
    if (n.endsWith(".dmg")) return { variant: "Disk Image (DMG)", format: ".dmg", note: "Drag BillPay.app to Applications" };
    if (n.includes("arm") || n.includes("apple")) return { variant: "Apple Silicon (.zip)", format: ".zip", note: "M1 / M2 / M3 / M4 Macs" };
    if (n.includes("intel") || n.includes("x64")) return { variant: "Intel Mac (.zip)", format: ".zip", note: "x86_64 Macs" };
    return { variant: "App Bundle Archive", format: ".zip", note: "Extract & drag BillPay.app to Applications" };
  }

  function normalizeGitHubReleases(rawList) {
    const valid = rawList.filter((r) => r && !r.draft && r.tag_name);
    const firstStableIdx = valid.findIndex((r) => !r.prerelease);
    const latestIdx = firstStableIdx >= 0 ? firstStableIdx : 0;

    return valid.map((r, idx) => {
        const grouped = { windows: [], linux: [], macos: [] };
        (r.assets || []).forEach((a) => {
          const osId = classifyAsset(a.name);
          if (!osId) return;
          const meta = describeVariant(a.name, osId);
          grouped[osId].push({
            variant: meta.variant,
            format: meta.format,
            filename: a.name,
            url: a.browser_download_url,
            size: formatBytes(a.size) || "Binary",
            sha256: a.digest ? String(a.digest).replace(/^sha256:/i, "") : "See release checksums",
            note: meta.note
          });
        });
        const tag = String(r.tag_name).startsWith("v") ? String(r.tag_name) : `v${r.tag_name}`;
        const notes = String(r.body || "")
          .split(/\r?\n/)
          .map((l) => l.replace(/^[-*•]\s*/, "").trim())
          .filter((l) => l && !l.startsWith("#"))
          .slice(0, 6);
        return {
          version: tag,
          name: r.name || tag,
          channel: r.prerelease ? "beta" : "stable",
          latest: idx === latestIdx,
          date: r.published_at || "",
          releaseUrl: r.html_url || "",
          notes: notes.length ? notes : ["See full release notes on GitHub."],
          assets: grouped
        };
      });
  }

  async function loadAllReleases(data) {
    const fallback = Array.isArray(data.releases) ? data.releases : [];
    const apiUrl = data.product && data.product.releasesApiUrl;
    if (!apiUrl) return { live: false, releases: fallback };

    // Use short sessionStorage cache to avoid burning GitHub API rate limits across page hops
    try {
      const cached = JSON.parse(sessionStorage.getItem(RELEASE_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < RELEASE_CACHE_TTL_MS && Array.isArray(cached.releases) && cached.releases.length) {
        return { live: true, releases: cached.releases };
      }
    } catch (e) {}

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
    try {
      const res = await fetch(apiUrl, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!Array.isArray(json) || json.length === 0) throw new Error("Empty releases");
      const normalized = normalizeGitHubReleases(json);
      if (!normalized.length) throw new Error("No published releases");
      try {
        sessionStorage.setItem(RELEASE_CACHE_KEY, JSON.stringify({ ts: Date.now(), releases: normalized }));
      } catch (e) {}
      return { live: true, releases: normalized };
    } catch (e) {
      return { live: false, releases: fallback };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function renderFaqItem(item, open) {
    return `<details class="faq-item"${open ? " open" : ""}>
      <summary>
        <span>${escapeHtml(item.q)}</span>
        <span class="faq-chevron" aria-hidden="true">${CHEVRON_SVG}</span>
      </summary>
      <div class="faq-answer">${escapeHtml(item.a)}</div>
    </details>`;
  }

  function applyVersionLabels(version) {
    document.querySelectorAll("[data-release-version]").forEach((el) => { el.textContent = version; });
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  function initSpotlightCards() {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".bento-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  }

  window.BP = {
    ACCENT_MAP,
    CHEVRON_SVG,
    escapeHtml,
    applyAccent,
    getSavedAccent,
    detectOS,
    formatBytes,
    formatDate,
    showToast,
    copyText,
    initCopyButtons,
    loadSiteData,
    loadAllReleases,
    renderFaqItem,
    applyVersionLabels,
    initScrollReveal
  };

  // Apply saved accent immediately
  applyAccent(getSavedAccent());

  document.addEventListener("DOMContentLoaded", () => {
    initCopyButtons();
    initScrollReveal();
    initSpotlightCards();
  });
})();
