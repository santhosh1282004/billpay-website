/* Bill Pay FAQ & Privacy page — category filter, live search, support email binding */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", async () => {
    const BP = window.BP;
    const listEl = document.getElementById("faq-list");
    const filtersEl = document.getElementById("faq-filters");
    const searchEl = document.getElementById("faq-search");
    const emptyEl = document.getElementById("faq-empty");
    if (!listEl) return;

    let data;
    try {
      data = await BP.loadSiteData();
    } catch (err) {
      listEl.innerHTML = `<div class="empty-state">Could not load FAQ data from <code>static/data/site_data.json</code>.</div>`;
      return;
    }

    // Support email binding from single config
    const email = data.product && data.product.supportEmail;
    const emailSpan = document.getElementById("support-email-display");
    const emailBtn = document.getElementById("support-email-copy");
    if (email && emailSpan) emailSpan.textContent = email;
    if (email && emailBtn) emailBtn.setAttribute("data-copy", email);

    const items = data.faq || [];
    const categories = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];
    let activeCategory = "All";

    function renderFilters() {
      if (!filtersEl) return;
      filtersEl.innerHTML = categories
        .map((cat) => {
          const active = cat === activeCategory;
          return `<button type="button" class="tab-pill${active ? " active" : ""}" data-cat="${BP.escapeHtml(cat)}">${BP.escapeHtml(cat)}</button>`;
        })
        .join("");
      filtersEl.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-cat");
          renderFilters();
          renderList();
        });
      });
    }

    function renderList() {
      const q = searchEl ? searchEl.value.trim().toLowerCase() : "";
      const filtered = items.filter((item) => {
        const catOk = activeCategory === "All" || item.category === activeCategory;
        const qOk = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
        return catOk && qOk;
      });

      listEl.innerHTML = filtered.map((item, idx) => BP.renderFaqItem(item, idx === 0 && !q)).join("");
      if (emptyEl) emptyEl.classList.toggle("hidden", filtered.length > 0);
    }

    if (searchEl) searchEl.addEventListener("input", renderList);
    renderFilters();
    renderList();
  });
})();

