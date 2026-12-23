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

function initAgathaTheme() {
  const root = document.documentElement;
  const palette = {
    dark: {
      "--bg-page": "#11061c",
      "--bg-card": "#230e38",
      "--border-card": "rgba(192, 132, 252, 0.35)",
      "--text-main": "#f5f3ff",
      "--text-muted": "#d8b4fe",
      "--accent": "#a855f7",
      "--btn-bg": "#32144f",
      "--btn-text": "#f5f3ff"
    },
    light: {
      "--bg-page": "#f5f3ff",
      "--bg-card": "#ede9fe",
      "--border-card": "rgba(59, 7, 100, 0.3)",
      "--text-main": "#3b0764",
      "--text-muted": "#6b21a8",
      "--accent": "#7e22ce",
      "--btn-bg": "#ddd6fe",
      "--btn-text": "#3b0764"
    }
  };

  mountThemeToggle(root, palette);
}

function mountThemeToggle(root, palette) {
  const oldBar = document.getElementById("top-theme-bar");
  if (oldBar) oldBar.remove();

  const topBar = document.createElement("div");
  topBar.id = "top-theme-bar";
  topBar.style.cssText = "position:fixed;top:12px;right:16px;z-index:99999;display:flex;align-items:center;";

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "theme-toggle";
  toggleBtn.type = "button";
  toggleBtn.style.cssText = "cursor:pointer;border-radius:999px;padding:8px 15px;font-family:'Space Grotesk',sans-serif;font-size:13px;font-weight:600;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,0.35);transition:transform 0.2s ease,background 0.3s ease,color 0.3s ease;";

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
    safeSetStorage("tshrafne-theme", mode);
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    toggleBtn.style.backgroundColor = vars["--btn-bg"];
    toggleBtn.style.color = vars["--btn-text"];
    toggleBtn.style.border = `1px solid ${vars["--border-card"]}`;
    document.body.style.backgroundColor = vars["--bg-page"];
    document.body.style.color = vars["--text-main"];
    document.body.style.transition = "background-color 0.35s ease, color 0.35s ease";
    toggleBtn.textContent = mode === "light" ? "🌙 Dark Mode" : "☀️ Light Mode";
  };

  applyTheme(safeGetStorage("tshrafne-theme") || "dark");
  toggleBtn.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
  });
}

function initAgathaStoryCards() {
  const existingBackdrop = document.querySelector(".card-backdrop");
  if (existingBackdrop) existingBackdrop.remove();

  const backdrop = document.createElement("div");
  backdrop.className = "card-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.innerHTML = `
    <div class="expanded-stage" role="dialog" aria-modal="true" aria-label="Agatha Harkness Full Story">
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

function initAgathaPage() {
  initAgathaTheme();
  initAgathaStoryCards();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAgathaPage);
} else {
  initAgathaPage();
}