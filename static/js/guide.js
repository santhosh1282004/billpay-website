/* Bill Pay Tutorial / Guide page — live chapter search & active sidebar scroll-spy */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("guide-search");
    const sections = Array.from(document.querySelectorAll(".doc-section"));
    const navLinks = Array.from(document.querySelectorAll("#docs-nav a"));
    const emptyState = document.getElementById("guide-empty");

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        sections.forEach((sec) => {
          const match = !q || sec.textContent.toLowerCase().includes(q);
          sec.classList.toggle("hidden", !match);
          if (match) visibleCount += 1;
        });

        if (emptyState) emptyState.classList.toggle("hidden", visibleCount > 0);
      });
    }

    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
      );

      sections.forEach((sec) => observer.observe(sec));
    }
  });
})();

