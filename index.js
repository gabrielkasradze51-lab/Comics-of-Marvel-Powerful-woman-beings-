function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted/sandboxed contexts
  }
}

function initHomeTheme() {
  const root = document.documentElement;
  const palette = {
    dark: {
      "--bg-page": "#000000",
      "--bg-card": "#1c1c1c",
      "--border-card": "rgba(255, 0, 0, 0.65)",
      "--text-main": "#ffffff",
      "--text-muted": "#ff6b6b",
      "--accent": "#ff0000",
      "--btn-bg": "#2b2b2b",
      "--btn-text": "#ffffff"
    },
    light: {
      "--bg-page": "#f5f5f5",
      "--bg-card": "#ffffff",
      "--border-card": "rgba(153, 0, 0, 0.55)",
      "--text-main": "#111111",
      "--text-muted": "#990000",
      "--accent": "#cc0000",
      "--btn-bg": "#ff0000",
      "--btn-text": "#ffffff"
    }
  };

  mountThemeToggle(root, palette);
}

function mountThemeToggle(root, palette) {
  const oldBar = document.getElementById("top-theme-bar");
  if (oldBar) oldBar.remove();

  const topBar = document.createElement("div");
  topBar.id = "top-theme-bar";
  topBar.style.cssText =
    "position:fixed;top:12px;right:16px;z-index:99999;display:flex;align-items:center;";

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "theme-toggle";
  toggleBtn.type = "button";
  toggleBtn.style.cssText =
    "cursor:pointer;border-radius:999px;padding:8px 15px;font-family:'Space Grotesk',Arial,sans-serif;font-size:13px;font-weight:600;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,0.35);transition:transform 0.2s ease,background 0.3s ease,color 0.3s ease;";

  toggleBtn.addEventListener("mouseenter", () => {
    toggleBtn.style.transform = "translateY(-1px) scale(1.03)";
  });
  toggleBtn.addEventListener("mouseleave", () => {
    toggleBtn.style.transform = "translateY(0) scale(1)";
  });

  topBar.appendChild(toggleBtn);
  document.body.prepend(topBar);

  const applyTheme = (theme) => {
    const mode = theme === "light" ? "light" : "dark";
    const vars = palette[mode];
    root.setAttribute("data-theme", mode);
    safeSetStorage("tshrafne-theme-index", mode);
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    toggleBtn.style.backgroundColor = vars["--btn-bg"];
    toggleBtn.style.color = vars["--btn-text"];
    toggleBtn.style.border = `1px solid ${vars["--border-card"]}`;
    document.body.style.backgroundColor = vars["--bg-page"];
    document.body.style.color = vars["--text-main"];
    document.body.style.transition = "background-color 0.35s ease, color 0.35s ease";
    toggleBtn.textContent = mode === "light" ? "🌙 Dark Mode" : "☀️ Light Mode";
  };

  applyTheme(safeGetStorage("tshrafne-theme-index") || "dark");
  toggleBtn.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
  });
}

function initHomeStoryCards() {
  const existingBackdrop = document.querySelector(".card-backdrop");
  if (existingBackdrop) existingBackdrop.remove();

  const backdrop = document.createElement("div");
  backdrop.className = "card-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.innerHTML = `
    <div class="expanded-stage" role="dialog" aria-modal="true" aria-label="Home Comic Lore Dossier">
      <button type="button" class="close-card-btn" aria-label="Close story">✕</button>
      <div class="expanded-mount"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const mount = backdrop.querySelector(".expanded-mount");
  const closeBtn = backdrop.querySelector(".close-card-btn");
  let lastFocusedCard = null;

  function buildExpandedStory(card) {
    const clone = card.cloneNode(true);
    clone.removeAttribute("tabindex");

    const preview = clone.querySelector(".story-preview");
    if (preview) {
      preview.remove();
    }

    const fullStory = clone.querySelector(".story-full");
    if (fullStory) {
      fullStory.hidden = false;
      fullStory.removeAttribute("hidden");
      fullStory.style.display = "block";
    }

    return clone;
  }

  function openStory(card) {
    lastFocusedCard = card;
    mount.innerHTML = "";
    mount.appendChild(buildExpandedStory(card));

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeStory() {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    mount.innerHTML = "";

    if (lastFocusedCard) {
      lastFocusedCard.focus();
      lastFocusedCard = null;
    }
  }

  document.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeStory();
      return;
    }

    const card = event.target.closest(".story-card, .power-card");
    if (card && !event.target.closest(".expanded-mount")) {
      openStory(card);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && backdrop.classList.contains("is-open")) {
      closeStory();
      return;
    }

    const focusedCard = event.target.closest(".story-card, .power-card");
    if (
      focusedCard &&
      !event.target.closest(".expanded-mount") &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      openStory(focusedCard);
    }
  });

  closeBtn.addEventListener("click", closeStory);
}

function initHomePage() {
  initHomeTheme();
  initHomeStoryCards();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHomePage);
} else {
  initHomePage();
}
