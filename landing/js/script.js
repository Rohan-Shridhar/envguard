/* ==========================================================================
   @rohansm14/envguard — Landing Page Interactions (Vanilla JS)
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "envguard-theme";
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  /* ------------------------------------------------------------------------
     1. Theme Toggle (light / dark with localStorage persistence)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);

    if (themeToggle) {
      const label = themeToggle.querySelector(".theme-toggle__label");
      const isDark = next === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      if (label) {
        label.textContent = isDark ? "LIGHT" : "DARK";
      }
    }
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch {
    savedTheme = "light";
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Copy-to-Clipboard Buttons
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  document.querySelectorAll(".copy-btn").forEach((button) => {
    const originalLabel = button.textContent.trim();

    button.addEventListener("click", async () => {
      let text = button.getAttribute("data-copy");

      if (!text) {
        const targetId = button.getAttribute("data-copy-target");
        const targetEl = targetId ? document.getElementById(targetId) : null;
        text = targetEl ? targetEl.innerText.trim() : "";
      }

      if (!text) return;

      try {
        await copyText(text);
        button.textContent = "COPIED ✓";
        button.classList.add("is-copied");

        window.setTimeout(() => {
          button.textContent = originalLabel;
          button.classList.remove("is-copied");
        }, 1600);
      } catch {
        button.textContent = "FAILED";
        window.setTimeout(() => {
          button.textContent = originalLabel;
        }, 1600);
      }
    });
  });
})();
