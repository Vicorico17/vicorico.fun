function initTitleThemes() {
  const title = document.querySelector("[data-title-themes]");
  if (!title) return;
  const trigger = title.querySelector(".text-flip-trigger");
  const domains = [
    "vico", "vico.wtf", "vicorico.com", "vicorico.xyz", "vicorico.shop",
    "vicorico.store", "vicorico.net",
  ];
  let domainIndex = 0;

  const themes = [
    "chrome", "titanium", "opal", "lava", "carbon", "ice",
    "mercury", "copper", "sapphire", "plasma", "obsidian",
    "signal", "paper", "grove", "arcade", "neon", "gold", "hologram", "candy", "noir",
    "sunset", "ocean", "matrix", "rose", "electric", "emerald",
    "orbit", "prism", "vinyl", "sakura",
  ];
  let index = 0;

  function nextTheme() {
    index = (index + 1) % themes.length;
    title.dataset.titleTheme = themes[index];
    domainIndex = (domainIndex + 1) % domains.length;
    const domain = domains[domainIndex];
    const letters = [...domain].map((letter, letterIndex) => {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--i", letterIndex);
      span.textContent = letter;
      span.dataset.letter = letter;
      return span;
    });
    trigger.replaceChildren(...letters);
    trigger.style.fontSize = `${Math.min(1, 11 / domain.length)}em`;
    title.setAttribute("aria-label", domain);
    trigger.setAttribute("aria-label", `Change ${domain} title style`);
  }

  // Track the whole intro, not the moving letters: one stable input surface.
  const intro = title.closest(".portal-start");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0, lastTime = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  function followPointer(now) {
    const dt = Math.min(lastTime ? now - lastTime : 16, 50);
    lastTime = now;
    const blend = 1 - Math.exp(-dt / 85);
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.001;
    if (settled) { x = targetX; y = targetY; }
    title.style.setProperty("--follow-x", `${x * 12}px`);
    title.style.setProperty("--follow-y", `${y * 8}px`);
    title.style.setProperty("--follow-pitch", `${-y * 7}deg`);
    title.style.setProperty("--follow-yaw", `${x * 10}deg`);
    frame = settled ? 0 : requestAnimationFrame(followPointer);
    if (settled) lastTime = 0;
  }
  function scheduleFollow() {
    if (!frame) frame = requestAnimationFrame(followPointer);
  }
  function resetFollow() {
    targetX = targetY = 0;
    if (reducedMotion.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = lastTime = x = y = 0;
      for (const prop of ["x", "y", "pitch", "yaw"]) title.style.removeProperty(`--follow-${prop}`);
    } else scheduleFollow();
  }
  intro?.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    const bounds = intro.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    scheduleFollow();
  });
  intro?.addEventListener("pointerleave", resetFollow);
  intro?.addEventListener("pointercancel", resetFollow);
  window.addEventListener("blur", resetFollow);
  window.addEventListener("resize", resetFollow);
  window.addEventListener("scroll", resetFollow, { passive: true });
  document.addEventListener("visibilitychange", resetFollow);
  reducedMotion.addEventListener("change", resetFollow);
  trigger.addEventListener("click", nextTheme);
}

const root = document.documentElement;
const explore = document.querySelector(".portal-explore");
const chooser = document.getElementById("explore");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let portfolio;
let navigation;

function warmPortfolio() {
  portfolio ??= Promise.all([import("../language.js"), import("../site.js")]).catch(() => {
    // The title, chooser, and section links remain usable without these enhancements.
    portfolio = undefined;
    return null;
  });
  navigation ??= import("./main.tsx").catch(() => {
    navigation = undefined;
    return null;
  });
}

async function startPortfolio() {
  warmPortfolio();
  const modules = await portfolio;
  if (!modules) return;
  const [language, site] = modules;
  language.initSiteLanguage();
  site.initPortfolio();
  (await navigation)?.mountSiteNavigation();
}

function preloadAfterPaint() {
  const connection = navigator.connection;
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || "")) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(warmPortfolio, { timeout: 950 });
    } else {
      window.setTimeout(warmPortfolio, 250);
    }
  }));
}

try {
  const theme = localStorage.getItem("vicorico-site-theme");
  if (["signal", "paper", "grove"].includes(theme)) document.body.dataset.theme = theme;
} catch { /* Storage may be disabled. */ }

initTitleThemes();

if (root.classList.contains("explore-pending")) {
  window.setTimeout(() => root.classList.remove("intro-waiting"), 2500);
  preloadAfterPaint();
  explore.addEventListener("click", (event) => {
    if (!root.classList.contains("explore-pending") || event.defaultPrevented ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    root.classList.remove("explore-pending");
    history.pushState(null, "", explore.hash);
    chooser.focus({ preventScroll: true });
    chooser.scrollIntoView({ behavior: "instant" });
    if (reducedMotion.matches) {
      startPortfolio();
      return;
    }

    root.classList.add("explore-arriving");
    window.setTimeout(() => {
      root.classList.remove("explore-arriving");
      startPortfolio();
    }, 320);
  });
} else {
  startPortfolio();
}
