/* Progressive enhancement for Trace Support Site.
 * Zero cookies, zero analytics, zero network calls.
 * - Theme toggle (follows system by default; optional manual override in localStorage)
 * - Copy-email button with accessible confirmation state
 */
(() => {
  const STORAGE_KEY = "trace-site-theme";
  const root = document.documentElement;
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* ignore storage restrictions */
    }
  }

  function currentEffectiveTheme() {
    const attr = root.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return media && media.matches ? "dark" : "light";
  }

  const saved = safeGet(STORAGE_KEY);
  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = currentEffectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      safeSet(STORAGE_KEY, next);
      button.setAttribute("aria-pressed", String(next === "dark"));
    });
  });

  document.querySelectorAll("[data-copy-email]").forEach((button) => {
    const email = button.getAttribute("data-copy-email");
    const copiedLabel = button.getAttribute("data-copied-label") || "Copied";
    const defaultLabel = button.textContent;
    let resetTimer = null;

    button.addEventListener("click", async () => {
      if (!email) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const input = document.createElement("textarea");
          input.value = email;
          input.setAttribute("readonly", "");
          input.style.position = "fixed";
          input.style.opacity = "0";
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          input.remove();
        }
        button.textContent = copiedLabel;
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.textContent = defaultLabel;
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });
})();
