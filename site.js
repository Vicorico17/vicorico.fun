const githubUser = "Vicorico17";
const latestReposNode = document.querySelector("[data-github-latest]");
const githubCarouselNode = document.querySelector("[data-github-carousel]");
const portalArtNode = document.querySelector("[data-portal-art]");
const projectArchiveNode = document.querySelector("#projects .proof-grid");
const projectPushDates = new Map();

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function initPortalArt() {
  if (!portalArtNode) return;

  const canvas = portalArtNode;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const capabilityLabels = [
    "AI INFRA",
    "GPU VPS",
    "LOCAL MODELS",
    "KUBERNETES",
    "DOCKER",
    "MODEL SERVING",
    "COMFYUI",
    "CONTENT OPS",
    "REVOPS AGENTS",
    "SUPPORT COPILOTS",
    "MEETING PREP",
    "KNOWLEDGE BASES",
    "CONTEXT ENGINEERING",
    "OSINT",
    "LINUX",
    "SECURITY",
    "SMART CONTRACTS",
    "ERC-20",
    "ERC-721",
    "ERC-1155",
    "X402 PAYMENTS",
    "PREDICTION MARKETS",
    "COMMUNITY COINS",
    "NFT SYSTEMS",
    "SOLANA TOOLING",
    "DISCORD WORLDS",
    "QUEST LOOPS",
    "MARKETPLACES",
    "DROPSHIPPING",
    "CHECKOUT FLOWS",
    "VIDEO AUTOMATION",
    "TIKTOK SYSTEMS",
    "YOUTUBE REPURPOSING",
    "IMAGE MODELS",
    "GROWTH LOOPS",
    "GAME ECONOMIES",
    "3D WORLDS",
    "WORLD BUILDING",
    "MONITORING",
    "UPTIME KUMA",
  ];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let animationFrame = 0;
  let visible = false;

  function uniqueLabels(count) {
    const shuffled = [...capabilityLabels];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  function makeNodes() {
    const count = Math.max(28, Math.min(74, Math.round((width * height) / 26000)));
    const labelPool = uniqueLabels(Math.min(24, count));
    nodes = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      size: 2 + Math.random() * 5,
      label: labelPool[index] || "",
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    makeNodes();
  }

  function drawCircuit(time) {
    const cx = width / 2;
    const cy = height / 2;
    const size = Math.min(width, height) * 0.34;
    const spin = time * 0.00014;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spin);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1;
    ctx.setLineDash([16, 18]);

    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI / 4) * i);
      ctx.strokeRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }

    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(212, 61, 23, 0.36)";
    ctx.beginPath();
    ctx.moveTo(-size * 0.72, 0);
    ctx.lineTo(-size * 0.28, -size * 0.28);
    ctx.lineTo(0, 0);
    ctx.lineTo(size * 0.28, -size * 0.28);
    ctx.lineTo(size * 0.72, 0);
    ctx.stroke();
    ctx.restore();
  }

  function draw(time = 0) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(6, 5, 10, 0.18)";
    ctx.fillRect(0, 0, width, height);

    drawCircuit(time);

    for (const node of nodes) {
      const pulse = Math.sin(time * 0.0012 + node.phase) * 0.5 + 0.5;
      node.x += motionQuery.matches ? 0 : node.vx;
      node.y += motionQuery.matches ? 0 : node.vy;

      if (node.x < -20) node.x = width + 20;
      if (node.x > width + 20) node.x = -20;
      if (node.y < -20) node.y = height + 20;
      if (node.y > height + 20) node.y = -20;

      ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + pulse * 0.34})`;
      ctx.fillRect(node.x, node.y, node.size, node.size);

      if (node.label && node.size > 3.8) {
        ctx.font = "800 11px Inter, system-ui, sans-serif";
        ctx.fillStyle = `rgba(242, 184, 75, ${0.24 + pulse * 0.28})`;
        ctx.fillText(node.label, node.x + 10, node.y - 3);
      }
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 135) continue;
        ctx.globalAlpha = 1 - distance / 135;
        ctx.beginPath();
        ctx.moveTo(a.x + a.size / 2, a.y + a.size / 2);
        ctx.lineTo(b.x + b.size / 2, b.y + b.size / 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    if (!motionQuery.matches) {
      animationFrame = window.requestAnimationFrame(draw);
    }
  }

  function restart() {
    window.cancelAnimationFrame(animationFrame);
    if (!visible || document.hidden) return;
    resize();
    draw();
  }

  window.addEventListener("resize", restart);
  document.addEventListener("visibilitychange", restart);
  motionQuery.addEventListener("change", restart);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    }).observe(canvas);
  } else {
    visible = true;
    restart();
  }
}

function initBioComic() {
  const disclosure = document.querySelector(".bio-comic-disclosure");
  if (!disclosure) return;
  const comic = disclosure.querySelector(".bio-comic");
  const story = disclosure.querySelector(".bio-comic-story");
  const stage = story.querySelector(".bio-comic-stage");
  const track = story.querySelector(".bio-comic-track");
  const toggle = disclosure.querySelector("summary");
  const closeButton = comic.querySelector(".bio-comic-close");
  const reader = document.createElement("dialog");
  const modalSupported = typeof reader.showModal === "function";
  const links = [...story.querySelectorAll(".bio-comic-jumps a")];
  const scenes = [...story.querySelectorAll(".bio-comic-panel")].map((panel) => {
    const stop = document.createElement("div");
    track.append(stop);
    const artwork = panel.querySelector(".bio-comic-art img");
    panel.style.setProperty("--scene-image", `url("${artwork.src}")`);
    return { panel, stop, id: panel.id };
  });
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 570px)");
  let frame = 0;
  let current = -1;
  let returnHash;
  let returnScroll;

  function draw() {
    frame = 0;
    const step = scenes[0].stop.offsetHeight;
    if (!step) return;
    const last = scenes.length - 1;
    const distance = stage.getBoundingClientRect().top - story.getBoundingClientRect().top;
    const position = clamp(distance / step, 0, last + 1);
    const index = Math.min(last, Math.floor(position));
    const progress = position - index;
    const fade = index < last ? clamp((progress - .78) / .22, 0, 1) : 0;
    const active = fade >= .5 ? index + 1 : index;

    if (active !== current) {
      current = active;
      scenes.forEach(({ panel }, i) => {
        panel.classList.toggle("is-current", i === current);
        panel.setAttribute("aria-hidden", String(i !== current));
      });
      links.forEach((link, i) => {
        if (i === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    scenes.forEach(({ panel }, i) => {
      const opacity = i === index ? 1 - fade : i === index + 1 ? fade : 0;
      panel.classList.toggle("is-visible", opacity > 0);
      if (!opacity) return;
      const local = i === index ? progress : 0;
      panel.style.setProperty("--scene-opacity", opacity);
      panel.style.setProperty("--scene-shift", `${(1 - opacity) * (i === index ? -12 : 22)}px`);
      panel.style.setProperty("--scene-zoom", 1.12 - local * .12);
      panel.style.setProperty("--inset-reveal", clamp((local - .27) / .26, 0, 1));
      panel.style.setProperty("--caption-shift", `${(1 - clamp(local / .32, 0, 1)) * 14}px`);
    });
    story.style.setProperty("--comic-progress", clamp(position / (last + .55), 0, 1));
  }

  function schedule() {
    if (motion.matches && (reader.open || disclosure.open) && !frame) frame = requestAnimationFrame(draw);
  }

  function syncMotion() {
    story.classList.toggle("is-scroll-comic", motion.matches);
    current = -1;
    // Keep chapter links native in both layouts.
    scenes.forEach(({ panel, stop, id }) => {
      if (motion.matches) {
        panel.removeAttribute("id");
        stop.id = id;
      } else {
        stop.removeAttribute("id");
        panel.id = id;
        panel.classList.remove("is-current");
        panel.removeAttribute("aria-hidden");
      }
    });
    if (!motion.matches) links.forEach((link) => link.removeAttribute("aria-current"));
    schedule();
  }

  const chapterFromHash = () => scenes.find(({ id }) => location.hash === `#${id}`);

  function openReader(chapter) {
    if (!modalSupported || reader.open) return;
    returnHash = chapter ? "#about" : location.hash;
    if (chapter) document.getElementById("about").scrollIntoView({ behavior: "instant" });
    returnScroll = window.scrollY;
    reader.append(comic);
    closeButton.hidden = false;
    document.documentElement.classList.add("comic-reader-open");
    reader.showModal();
    reader.scrollTop = 0;
    if (chapter) {
      (motion.matches ? chapter.stop : chapter.panel).scrollIntoView({ behavior: "instant" });
    }
    schedule();
  }

  if (modalSupported) {
    reader.className = "bio-comic-reader";
    reader.setAttribute("aria-labelledby", "bio-comic-title");
    document.body.append(reader);
    closeButton.setAttribute("autofocus", "");
    closeButton.addEventListener("click", () => reader.close());
    reader.addEventListener("scroll", schedule, { passive: true });
    reader.addEventListener("close", () => {
      document.documentElement.classList.remove("comic-reader-open");
      closeButton.hidden = true;
      disclosure.open = false;
      disclosure.append(comic);
      if (chapterFromHash()) history.replaceState(history.state, "", returnHash || location.pathname + location.search);
      toggle.focus({ preventScroll: true });
      window.scrollTo({ top: returnScroll, behavior: "instant" });
    });
    toggle.addEventListener("click", (event) => {
      if (reader.open) return;
      event.preventDefault();
      openReader();
    });
    window.addEventListener("hashchange", () => {
      const chapter = chapterFromHash();
      if (chapter && !reader.open) openReader(chapter);
      if (!chapter && reader.open) reader.close();
    });
  }

  disclosure.addEventListener("toggle", () => {
    if (modalSupported && disclosure.open && !reader.open) openReader(chapterFromHash());
    schedule();
  });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  motion.addEventListener("change", syncMotion);
  syncMotion();
  const chapter = chapterFromHash();
  if (modalSupported && (chapter || disclosure.open)) {
    openReader(chapter);
  } else if (chapter && motion.matches) {
    disclosure.open = true;
    chapter.stop.scrollIntoView({ behavior: "instant" });
    schedule();
  }
}

function initFlowArt() {
  const panels = Array.from(document.querySelectorAll("[data-flow-panel]"));
  if (panels.length === 0) return;

  function setExpanded(panel, expanded, shouldScroll = false) {
    const toggle = panel.querySelector("[data-flow-toggle]");
    const inner = panel.querySelector("[data-flow-inner]");
    if (!toggle || !inner) return;

    if (expanded) panel.parentElement.prepend(panel);
    panel.classList.toggle("is-expanded", expanded);
    toggle.setAttribute("aria-expanded", String(expanded));
    inner.setAttribute("aria-hidden", String(!expanded));
    inner.style.transform = "none";

    if (expanded && shouldScroll) {
      window.requestAnimationFrame(() => {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  panels.forEach((panel, index) => {
    const toggle = panel.querySelector("[data-flow-toggle]");
    const inner = panel.querySelector("[data-flow-inner]");
    if (!toggle || !inner) return;

    if (!inner.id) {
      inner.id = `flow-detail-${index + 1}`;
    }

    toggle.setAttribute("aria-controls", inner.id);
    inner.setAttribute("aria-hidden", "true");

    const close = document.createElement("button");
    close.className = "flow-close";
    close.type = "button";
    close.textContent = "Close details";
    close.addEventListener("click", () => setExpanded(panel, false, true));
    inner.prepend(close);

    toggle.addEventListener("click", () => {
      const willExpand = !panel.classList.contains("is-expanded");
      panels.forEach((otherPanel) => setExpanded(otherPanel, false));
      setExpanded(panel, willExpand, true);
    });
  });

  document.querySelectorAll('a[href^="#story-"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetPanel = document.querySelector(anchor.getAttribute("href"));
      if (!targetPanel || !targetPanel.matches("[data-flow-panel]")) return;

      event.preventDefault();
      panels.forEach((panel) => setExpanded(panel, false));
      setExpanded(targetPanel, true, true);
    });
  });

  // Deep links from other pages (the Game CV links to #story-* anchors) should
  // land on an open panel, not a collapsed one.
  function expandFromHash() {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith("#story-")) return;
    let targetPanel = null;
    try {
      targetPanel = document.querySelector(hash);
    } catch {
      return;
    }
    if (!targetPanel || !targetPanel.matches("[data-flow-panel]")) return;
    panels.forEach((panel) => setExpanded(panel, false));
    setExpanded(targetPanel, true, true);
  }

  expandFromHash();
  window.addEventListener("hashchange", expandFromHash);
}

function formatGithubDateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(new Date(value));
}

function githubLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}

const githubReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let githubCarouselCards = [];
let githubCarouselIndex = 0;
let githubCarouselInView = true;

function githubVisibleCards() {
  if (!latestReposNode || githubCarouselCards.length === 0) return 1;
  const cardWidth = githubCarouselCards[0].getBoundingClientRect().width;
  if (!cardWidth) return 1;
  const gap = Number.parseFloat(window.getComputedStyle(latestReposNode).columnGap) || 0;
  return Math.max(1, Math.min(githubCarouselCards.length, Math.floor((latestReposNode.clientWidth + gap) / (cardWidth + gap) + 0.02)));
}

function updateGithubCarouselState() {
  const visible = githubVisibleCards();
  const maxIndex = Math.max(0, githubCarouselCards.length - visible);
  githubCarouselIndex = Math.min(githubCarouselIndex, maxIndex);
  githubCarouselCards.forEach((card, index) => card.classList.toggle("is-current", index === githubCarouselIndex));
}

function closestGithubCarouselIndex() {
  if (!latestReposNode || githubCarouselCards.length === 0) return 0;
  const maxIndex = Math.max(0, githubCarouselCards.length - githubVisibleCards());
  const firstLeft = githubCarouselCards[0].offsetLeft;
  let closest = 0;
  for (let index = 1; index <= maxIndex; index += 1) {
    const currentDistance = Math.abs(githubCarouselCards[index].offsetLeft - firstLeft - latestReposNode.scrollLeft);
    const closestDistance = Math.abs(githubCarouselCards[closest].offsetLeft - firstLeft - latestReposNode.scrollLeft);
    if (currentDistance < closestDistance) closest = index;
  }
  return closest;
}

function showGithubCarouselCard(index, behavior = "smooth") {
  if (!latestReposNode || githubCarouselCards.length === 0) return;
  const maxIndex = Math.max(0, githubCarouselCards.length - githubVisibleCards());
  githubCarouselIndex = Math.min(maxIndex, Math.max(0, index));
  const first = githubCarouselCards[0];
  const card = githubCarouselCards[githubCarouselIndex];
  latestReposNode.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: githubReducedMotion.matches ? "auto" : behavior });
  updateGithubCarouselState();
}

function setGithubCarouselCards(cards) {
  if (!latestReposNode) return;
  githubCarouselNode?.dispatchEvent(new Event("github-carousel-reset"));
  latestReposNode.replaceChildren(...cards);
  githubCarouselCards = cards;
  githubCarouselIndex = 0;
  latestReposNode.scrollLeft = 0;
  window.requestAnimationFrame(updateGithubCarouselState);
}

function initGithubCarousel() {
  if (!latestReposNode || !githubCarouselNode) return;
  githubCarouselCards = [...latestReposNode.querySelectorAll(".github-live-card")];
  githubCarouselCards.forEach((card) => {
    const title = card.querySelector("h4 a, h4");
    if (!title) return;
    const business = githubBusinessDetails({ html_url: card.dataset.repoUrl, name: title.textContent });
    title.prepend(githubBusinessLogo(business));
  });
  const historyPanel = githubCarouselNode.querySelector("[data-github-history]");
  const historyTitle = historyPanel?.querySelector("[data-github-history-title]");
  const historyList = historyPanel?.querySelector("[data-github-history-list]");
  const historyEmpty = historyPanel?.querySelector("[data-github-history-empty]");
  let activeHistoryCard = null;
  let historyPinned = false;
  let drag = null;
  let suppressClick = false;
  let lastInteraction = 0;
  let scrollFrame = 0;

  function renderHistory(card) {
    if (!historyPanel || !card) return;
    const project = card.querySelector("h4 a")?.lastChild?.textContent?.trim() || "Project";
    historyTitle.textContent = `${project} · recent commits`;
    const commits = card.commitHistory || [];
    const items = commits.map((commit) => {
      const item = document.createElement("li");
      const meta = document.createElement("div");
      const link = githubLink(commit.html_url, commit.sha.slice(0, 7));
      const date = commit.commit.committer?.date || commit.commit.author?.date;
      meta.append(link);
      if (date) {
        const time = document.createElement("time");
        time.dateTime = date;
        time.textContent = formatGithubDateTime(date);
        meta.append(time);
      }
      const message = document.createElement("p");
      message.textContent = commit.commit.message;
      item.append(meta, message);
      return item;
    });
    historyList.replaceChildren(...items);
    historyList.hidden = items.length === 0;
    historyEmpty.hidden = items.length > 0;
    historyEmpty.textContent = card.dataset.historyStatus === "loading"
      ? "Loading recent commit messages…"
      : "Recent commit messages are unavailable right now. Open the project on GitHub to browse them.";
  }

  function showHistory(card) {
    if (!historyPanel || !card) return;
    if (activeHistoryCard !== card) historyPinned = false;
    activeHistoryCard = card;
    historyPanel.hidden = false;
    githubCarouselNode.classList.add("is-history-open");
    latestReposNode.querySelectorAll(".github-commit-preview").forEach((preview) => {
      preview.setAttribute("aria-expanded", String(preview.closest(".github-live-card") === card));
    });
    renderHistory(card);
  }

  function closeHistory() {
    if (!historyPanel) return;
    historyPanel.hidden = true;
    githubCarouselNode.classList.remove("is-history-open");
    latestReposNode.querySelectorAll(".github-commit-preview").forEach((preview) => {
      preview.setAttribute("aria-expanded", "false");
    });
    activeHistoryCard = null;
    historyPinned = false;
  }

  latestReposNode.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse" || drag) return;
    const commit = event.target.closest(".github-commit-preview, .github-live-card footer a");
    const card = commit?.closest(".github-live-card");
    if (card?.querySelector(".github-commit-preview") && card !== activeHistoryCard) {
      lastInteraction = Date.now();
      showHistory(card);
    }
  });
  latestReposNode.addEventListener("focusin", (event) => {
    const commit = event.target.closest(".github-commit-preview, .github-live-card footer a");
    const card = commit?.closest(".github-live-card");
    if (card?.querySelector(".github-commit-preview")) {
      lastInteraction = Date.now();
      showHistory(card);
    }
  });
  latestReposNode.addEventListener("click", (event) => {
    const preview = event.target.closest(".github-commit-preview");
    if (!preview) return;
    const card = preview.closest(".github-live-card");
    if (activeHistoryCard === card && historyPinned) {
      closeHistory();
    } else {
      showHistory(card);
      historyPinned = true;
      historyPanel?.scrollIntoView({ behavior: githubReducedMotion.matches ? "auto" : "smooth", block: "nearest" });
    }
  });
  latestReposNode.addEventListener("github-history-update", (event) => {
    if (event.target === activeHistoryCard) renderHistory(activeHistoryCard);
  });
  githubCarouselNode.addEventListener("github-carousel-reset", closeHistory);
  githubCarouselNode.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !historyPinned && !githubCarouselNode.contains(document.activeElement)) closeHistory();
  });
  historyPanel?.querySelector("[data-github-history-close]")?.addEventListener("click", closeHistory);

  latestReposNode.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") lastInteraction = Date.now();
    if (event.pointerType !== "mouse" || event.button !== 0 || githubReducedMotion.matches) return;
    if (githubCarouselCards.length <= githubVisibleCards()) return;
    drag = { pointerId: event.pointerId, startX: event.clientX, startScroll: latestReposNode.scrollLeft, moved: false };
  });

  window.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(distance) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      latestReposNode.classList.add("is-dragging");
    }
    event.preventDefault();
    latestReposNode.scrollLeft = drag.startScroll - distance;
  });

  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const moved = drag.moved;
    const targetIndex = moved ? closestGithubCarouselIndex() : githubCarouselIndex;
    drag = null;
    latestReposNode.classList.remove("is-dragging");
    if (!moved) return;
    lastInteraction = Date.now();
    showGithubCarouselCard(targetIndex);
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 0);
  }

  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
  latestReposNode.addEventListener("click", (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }, true);
  latestReposNode.addEventListener("dragstart", (event) => event.preventDefault());
  latestReposNode.addEventListener("wheel", () => { lastInteraction = Date.now(); }, { passive: true });
  latestReposNode.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      githubCarouselIndex = closestGithubCarouselIndex();
      updateGithubCarouselState();
    });
  });
  githubCarouselNode.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && historyPanel && !historyPanel.hidden) {
      closeHistory();
      return;
    }
    if (event.target !== githubCarouselNode || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    lastInteraction = Date.now();
    showGithubCarouselCard(githubCarouselIndex + (event.key === "ArrowRight" ? 1 : -1));
  });
  window.requestAnimationFrame(updateGithubCarouselState);
  window.addEventListener("resize", () => showGithubCarouselCard(githubCarouselIndex, "auto"));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      githubCarouselInView = entry.isIntersecting;
    }, { threshold: 0.1 }).observe(githubCarouselNode);
  }
  window.setInterval(() => {
    if (githubReducedMotion.matches || document.hidden || !githubCarouselInView) return;
    if (drag || Date.now() - lastInteraction < 6500) return;
    if (historyPanel && !historyPanel.hidden && (historyPanel.matches(":hover") || historyPanel.contains(document.activeElement))) return;
    const maxIndex = Math.max(0, githubCarouselCards.length - githubVisibleCards());
    if (maxIndex === 0) return;
    if (historyPanel && !historyPanel.hidden) closeHistory();
    showGithubCarouselCard(githubCarouselIndex >= maxIndex ? 0 : githubCarouselIndex + 1);
  }, 4000);
}

function latestGithubRepos(repos) {
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const ordered = [...repos].sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at));
  const recent = ordered.filter((repo) => new Date(repo.pushed_at || repo.updated_at).getTime() >= thirtyDaysAgo);
  return [...new Map([...recent, ...ordered.slice(0, 6)].map((repo) => [repo.id, repo])).values()].slice(0, 8);
}

function githubBusinessDetails(repo) {
  const slug = repo.html_url.replace(/\/$/, "").split("/").at(-1).toLowerCase();
  const archive = [...(projectArchiveNode?.querySelectorAll("article") || [])].find((card) =>
    [...card.querySelectorAll('a[href]')].some((link) => link.href.replace(/\/$/, "").toLowerCase() === repo.html_url.toLowerCase()));
  const fallback = [...(latestReposNode?.querySelectorAll(".github-live-card") || [])].find((card) =>
    card.dataset.repoUrl === repo.html_url);
  return {
    slug,
    name: archive?.querySelector("h3")?.textContent || fallback?.querySelector("h4 a, h4")?.lastChild?.textContent || repo.name,
    description: (window.siteI18n?.originalText(archive?.querySelector("p")) || archive?.querySelector("p")?.textContent) || repo.description || fallback?.querySelector("p")?.textContent || "Explore this project on GitHub.",
    logo: archive?.querySelector(".proof-artifact-logo img")?.getAttribute("src"),
    homepage: projectWebsite(archive?.querySelector('.proof-actions a:not([href*="github.com"])')?.href) || projectWebsite(repo.homepage),
  };
}

function projectWebsite(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || /(^|\.)github\.com$/i.test(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}

const businessLogos = new Map([
  ["vicorico.fun", "assets/vicorico-mark.svg"],
  ["homesports", "assets/business-icons/homesports.webp"],
  ["tap-time", "assets/business-icons/taptime.svg"],
  ["bvb.lol", "assets/business-icons/bvb-lol.svg"],
]);

const businessIconPaths = new Map([
  ["masscall", "M3 11v2m4-5v8m5-12v16m5-13v10m4-6v2"],
  ["homesports", "M8 5h8l2 3 3 1 1 8-2 2-4-3H8l-4 3-2-2 1-8 3-1 2-3Zm0 4v4m-2-2h4m5 0h.01m3 2h.01"],
  ["libergent", "M9.5 16a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15 15l5.5 5.5"],
  ["distronow", "M3 10v4h5l10 4V6l-10 4H3Zm5 4 2 6h3l-2-5m10-6 2-2m-2 7 2 2"],
  ["clip-ro", "M3 9h18v10H3zM3 9l2-4h16l-2 4M9 5l-2 4m8-4-2 4m-2 3 4 2-4 2z"],
  ["bvb.lol", "M4 20V4m0 16h16M8 15l4-5 4 2 4-6"],
  ["tap-time", "M3 7h18v10H3zM3 11h18m-14 3h4"],
]);

function githubBusinessLogo(business) {
  const mark = document.createElement("span");
  mark.className = "github-business-logo";
  mark.setAttribute("aria-hidden", "true");
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.7");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", businessIconPaths.get(business.slug) || "M8 6 2 12l6 6m8-12 6 6-6 6m-2-15-4 18");
  icon.append(path);
  mark.append(icon);
  const src = businessLogos.get(business.slug) || business.logo;
  if (src) {
    const image = document.createElement("img");
    image.alt = "";
    image.width = 28;
    image.height = 28;
    image.addEventListener("load", () => mark.replaceChildren(image), { once: true });
    image.src = src;
  }
  return mark;
}

function makeGithubCommitCard(repo) {
  const business = githubBusinessDetails(repo);
  const article = document.createElement("article");
  article.className = "github-live-card";
  article.dataset.historyStatus = "loading";
  const title = document.createElement("h4");
  article.dataset.repoUrl = repo.html_url;
  const titleLink = business.homepage ? githubLink(business.homepage, business.name) : document.createElement("span");
  titleLink.textContent = business.name;
  titleLink.prepend(githubBusinessLogo(business));
  title.append(titleLink);
  const description = document.createElement("p");
  description.textContent = business.description;
  const message = document.createElement("button");
  message.type = "button";
  message.className = "github-commit-preview";
  message.textContent = "Latest commits";
  message.setAttribute("aria-label", `Show recent commits from ${business.name}`);
  message.setAttribute("aria-controls", "github-history-panel");
  message.setAttribute("aria-expanded", "false");
  const footer = document.createElement("footer");
  footer.append(message, githubLink(`${repo.html_url}/commits`, "GitHub ↗"));
  article.append(title, description, footer);
  return article;
}

async function getLatestGithubCommits(repo) {
  const key = `vicorico-commits:${repo.full_name}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) || "null");
    if (Array.isArray(cached?.commits) && Date.now() - cached.savedAt < 5 * 60 * 1000) return cached.commits;
  } catch { /* Storage may be disabled. */ }

  const url = new URL(`https://api.github.com/repos/${githubUser}/${encodeURIComponent(repo.name)}/commits`);
  url.searchParams.set("per_page", "5");
  if (repo.default_branch) url.searchParams.set("sha", repo.default_branch);
  const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
  if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
  const commits = await response.json();
  if (!Array.isArray(commits) || !commits[0]?.sha || !commits[0]?.commit?.message) throw new Error("No commits available");
  try { sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), commits })); } catch { /* Storage may be disabled. */ }
  return commits;
}

async function fillGithubCommitCard(repo, card) {
  const message = card.querySelector(".github-commit-preview");
  const footer = card.querySelector("footer");
  try {
    const commits = await getLatestGithubCommits(repo);
    const commit = commits[0];
    card.commitHistory = commits;
    card.dataset.historyStatus = "ready";
    message.title = commit.commit.message.split("\n")[0].trim() || "Untitled commit";
    const date = commit.commit.committer?.date || commit.commit.author?.date;
    const link = githubLink(commit.html_url, `Commit ${commit.sha.slice(0, 7)} ↗`);
    const time = document.createElement("time");
    if (date) {
      time.dateTime = date;
      time.textContent = formatGithubDateTime(date);
    }
    link.title = message.title;
    footer.replaceChildren(message, link, ...(date ? [time] : []));
  } catch {
    card.dataset.historyStatus = "unavailable";
    message.title = "Recent commits unavailable right now. View the project on GitHub.";
  }
  card.dispatchEvent(new Event("github-history-update", { bubbles: true }));
}

async function loadGithubActivity() {
  try {
    const response = await fetch(
      `https://api.github.com/users/${githubUser}/repos?sort=updated&direction=desc&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const allRepos = await response.json();
    sortProjectArchiveByPushDate(allRepos);
    const repos = allRepos.filter((repo) => !repo.fork && !repo.archived);
    const recent = latestGithubRepos(repos);
    if (recent.length === 0) return;
    const cards = recent.map(makeGithubCommitCard);
    setGithubCarouselCards(cards);
    for (let index = 0; index < recent.length; index += 1) {
      await fillGithubCommitCard(recent[index], cards[index]);
    }
  } catch {
    // Keep the linked fallback cards when GitHub is unavailable.
  }
}

function sortProjectArchiveByPushDate(repos) {
  if (!projectArchiveNode) return;
  repos.forEach((repo) => {
    if (repo.pushed_at) projectPushDates.set(repo.full_name.toLowerCase(), repo.pushed_at);
  });
  const cards = [...projectArchiveNode.querySelectorAll("article")];
  cards.sort((a, b) => {
    const aDate = Date.parse(projectPushDates.get(a.dataset.githubRepo) || a.dataset.latestCommit || "") || 0;
    const bDate = Date.parse(projectPushDates.get(b.dataset.githubRepo) || b.dataset.latestCommit || "") || 0;
    return bDate - aDate || Number(a.dataset.archiveOrder) - Number(b.dataset.archiveOrder);
  });
  cards.forEach((card) => {
    const repo = card.dataset.githubRepo;
    const pushedAt = projectPushDates.get(repo);
    const latest = card.querySelector(".proof-last-commit");
    if (pushedAt && latest) {
      latest.dateTime = pushedAt;
      latest.textContent = `Latest update · ${formatGithubDateTime(pushedAt)}`;
    }
    projectArchiveNode.append(card);
  });
}

function readCachedProjectCommitInfo(repo) {
  try {
    const cached = JSON.parse(localStorage.getItem(`vicorico-project-commits:${repo}`) || "null");
    if (Number.isInteger(cached?.count) && cached.count >= 0) {
      return cached;
    }
  } catch { /* Storage may be disabled. */ }
  return null;
}

let projectActivityRequest;
async function getGithubProjectCommitInfo(repo) {
  projectActivityRequest ||= fetch("assets/project-activity.json", { signal: AbortSignal.timeout(8000) })
    .then((response) => {
      if (!response.ok) throw new Error("Project activity snapshot unavailable");
      return response.json();
    });
  const snapshot = await projectActivityRequest;
  const info = snapshot.projects?.[repo.toLowerCase()];
  if (!Number.isInteger(info?.count) || info.count < 0 || !Number.isFinite(info.savedAt)) {
    throw new Error("Project has no saved count");
  }
  const cached = readCachedProjectCommitInfo(repo);
  const latest = cached?.savedAt > info.savedAt ? cached : info;
  try {
    localStorage.setItem(`vicorico-project-commits:${repo}`, JSON.stringify(latest));
  } catch { /* Storage may be disabled. */ }
  return latest;
}

function initProjectCommitCounts() {
  if (!projectArchiveNode) return;
  const pending = [];
  let active = 0;
  let completed = 0;
  let total = 0;
  const entries = [];

  function runPending() {
    while (active < 3 && pending.length) {
      const task = pending.shift();
      active += 1;
      getGithubProjectCommitInfo(task.repo)
        .then((info) => { task.entry.info = info; })
        .catch(() => {
          // Keep a real cached count; otherwise offer the history link without a fake zero.
          if (!task.entry.info) {
            task.badge.textContent = "View commits";
            if (!projectPushDates.has(task.repo.toLowerCase())) task.entry.latest.textContent = "";
          }
        })
        .finally(() => {
          completed += 1;
          active -= 1;
          if (completed === total) sortArchive();
          runPending();
        });
    }
  }

  function sortArchive() {
    entries.sort((a, b) => {
      const aDate = Date.parse(projectPushDates.get(a.repo?.toLowerCase()) || a.info?.latestDate || "") || 0;
      const bDate = Date.parse(projectPushDates.get(b.repo?.toLowerCase()) || b.info?.latestDate || "") || 0;
      return bDate - aDate || a.index - b.index;
    });
    entries.forEach(({ card, info, badge, latest }) => {
      if (info) {
        badge.textContent = `${info.count.toLocaleString()} ${info.count === 1 ? "commit" : "commits"}`;
        badge.title = `Count checked ${formatGithubDateTime(new Date(info.savedAt).toISOString())}`;
        latest.textContent = info.latestDate ? `Latest commit · ${formatGithubDateTime(info.latestDate)}` : "No commits yet";
        if (info.latestDate) latest.dateTime = info.latestDate;
      }
      const pushedAt = projectPushDates.get(card.dataset.githubRepo);
      if (pushedAt) {
        latest.textContent = `Latest update · ${formatGithubDateTime(pushedAt)}`;
        latest.dateTime = pushedAt;
      }
      projectArchiveNode.append(card);
    });
  }

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        pending.push(...[...projectArchiveNode.querySelectorAll("article")]
          .map((card) => card.commitCountTask)
          .filter(Boolean));
      });
      runPending();
    }, { rootMargin: "400px 0px" })
    : null;

  projectArchiveNode.querySelectorAll("article").forEach((card, index) => {
    card.dataset.archiveOrder = String(index);
    const status = card.querySelector(":scope > span");
    if (!status) return;
    const github = [...card.querySelectorAll(".proof-actions a")]
      .find((link) => /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(link.href));
    const meta = document.createElement("div");
    meta.className = "proof-meta";
    const badge = document.createElement(github ? "a" : "span");
    badge.className = "proof-commit-count";
    const latest = document.createElement("time");
    latest.className = "proof-last-commit";
    latest.textContent = github ? "Loading latest commit…" : "Independent project";
    meta.append(badge, latest);
    if (!github) {
      badge.textContent = "Commits not public";
      (card.querySelector(".proof-actions") || status).after(meta);
      entries.push({ card, index, info: null, badge, latest });
      return;
    }

    const repo = new URL(github.href).pathname.slice(1).replace(/\/$/, "");
    card.dataset.githubRepo = repo.toLowerCase();
    const pushedAt = projectPushDates.get(card.dataset.githubRepo);
    if (pushedAt) {
      latest.textContent = `Latest update · ${formatGithubDateTime(pushedAt)}`;
      latest.dateTime = pushedAt;
    }
    badge.href = `${github.href.replace(/\/$/, "")}/commits`;
    badge.target = "_blank";
    badge.rel = "noopener noreferrer";
    const cached = readCachedProjectCommitInfo(repo);
    badge.textContent = cached ? `${cached.count.toLocaleString()} ${cached.count === 1 ? "commit" : "commits"}` : "Loading commits…";
    if (cached) {
      latest.textContent = cached.latestDate ? `Latest commit · ${formatGithubDateTime(cached.latestDate)}` : "No commits yet";
      if (cached.latestDate) latest.dateTime = cached.latestDate;
    }
    (card.querySelector(".proof-actions") || status).after(meta);
    const entry = { card, index, repo, info: cached, badge, latest };
    entries.push(entry);
    entry.task = { repo, badge, entry };
    card.commitCountTask = entry.task;
    if (!observer) pending.push(entry.task);
  });
  total = entries.filter((entry) => entry.task).length;
  if (!total) sortArchive();
  if (observer && total) observer.observe(projectArchiveNode);
  else runPending();
}

function initLanguageMenu() {
  const menu = document.querySelector("[data-language-menu]");
  if (!menu) return;
  document.addEventListener("pointerdown", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
}

function initThemePicker() {
  const menu = document.querySelector("[data-theme-menu]");
  if (!menu) return;
  const picker = menu.querySelector("[data-theme-picker]");
  const panel = menu.querySelector(".theme-options");
  const options = [...menu.querySelectorAll("[data-theme-option]")];
  const themes = new Set(options.map((option) => option.dataset.themeOption));
  let pinned = false;
  const setOpen = (open) => {
    panel.hidden = !open;
    picker.setAttribute("aria-expanded", String(open));
  };
  const selectTheme = (theme) => {
    document.body.dataset.theme = theme;
    options.forEach((option) => option.setAttribute("aria-pressed", String(option.dataset.themeOption === theme)));
  };
  selectTheme(document.body.dataset.theme || "signal");
  picker.addEventListener("click", () => {
    pinned = !pinned;
    setOpen(pinned);
  });
  menu.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setOpen(true);
  });
  menu.addEventListener("pointerleave", () => {
    if (!pinned && !menu.contains(document.activeElement)) setOpen(false);
  });
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget)) { pinned = false; setOpen(false); }
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      pinned = false;
      setOpen(false);
      picker.focus();
    }
    if (event.key === "ArrowDown" && event.target === picker) {
      event.preventDefault();
      setOpen(true);
      options[0].focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!menu.contains(event.target)) { pinned = false; setOpen(false); }
  });
  options.forEach((option) => option.addEventListener("click", () => {
    const theme = option.dataset.themeOption;
    selectTheme(theme);
    try { localStorage.setItem("vicorico-site-theme", theme); } catch { /* Storage may be disabled. */ }
    pinned = false;
    setOpen(false);
    picker.focus();
  }));
}

function initMobileMenu() {
  const button = document.querySelector("[data-mobile-menu]");
  const nav = button?.closest(".portal-nav");
  if (!nav) return;
  function close() {
    button.setAttribute("aria-expanded", "false");
    nav.querySelector("[data-language-menu]")?.removeAttribute("open");
    const themeOptions = nav.querySelector(".theme-options");
    if (themeOptions) themeOptions.hidden = true;
    nav.querySelector("[data-theme-picker]")?.setAttribute("aria-expanded", "false");
  }
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-expanded") === "true") close();
    else button.setAttribute("aria-expanded", "true");
  });
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) || event.target.closest(".portal-nav-items a")) close();
  });
  nav.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      close();
      button.focus();
    }
  });
  window.matchMedia("(max-width: 760px)").addEventListener("change", close);
}

function initTravelMapZoom(canvas, svg) {
  const base = { x: svg.viewBox.baseVal.x, y: svg.viewBox.baseVal.y, width: svg.viewBox.baseVal.width, height: svg.viewBox.baseVal.height };
  let zoom = 1;
  let x = base.x;
  let y = base.y;
  let drag = null;
  let suppressClick = false;
  const controls = [...document.querySelectorAll("[data-map-zoom]")];
  const level = document.querySelector("[data-map-zoom-level]");
  function render() {
    const width = base.width / zoom;
    const height = base.height / zoom;
    x = clamp(x, base.x, base.x + base.width - width);
    y = clamp(y, base.y, base.y + base.height - height);
    svg.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
    svg.classList.toggle("is-zoomed", zoom > 1);
    level.textContent = `${Math.round(zoom * 100)}%`;
    controls.forEach((button) => {
      button.disabled = button.dataset.mapZoom === "in" ? zoom >= 8 : zoom <= 1;
    });
  }
  function setZoom(next) {
    const centerX = x + base.width / zoom / 2;
    const centerY = y + base.height / zoom / 2;
    zoom = clamp(next, 1, 8);
    x = centerX - base.width / zoom / 2;
    y = centerY - base.height / zoom / 2;
    render();
  }
  controls.forEach((button) => button.addEventListener("click", () => {
    const action = button.dataset.mapZoom;
    setZoom(action === "reset" ? 1 : zoom * (action === "in" ? 1.5 : 1 / 1.5));
  }));
  svg.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary) { drag = null; return; }
    if (zoom <= 1 || event.button !== 0) return;
    suppressClick = false;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, moved: false };
  });
  svg.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    suppressClick = true;
    svg.setPointerCapture(event.pointerId);
    const rect = svg.getBoundingClientRect();
    x = drag.x - dx * base.width / zoom / rect.width;
    y = drag.y - dy * base.height / zoom / rect.height;
    render();
  });
  const finish = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
    drag = null;
    window.setTimeout(() => { suppressClick = false; }, 0);
  };
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
  canvas.addEventListener("click", (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  render();
}

async function initTravelMap() {
  const canvas = document.querySelector('[data-travel-map]');
  if (!canvas) return;
  const image = canvas.querySelector('img');
  const tooltip = canvas.querySelector('[data-travel-tooltip]');
  const picker = document.querySelector('[data-travel-picker]');
  const search = document.querySelector('[data-travel-search]');
  const options = document.querySelector('[data-travel-options]');
  const saveButton = document.querySelector('[data-travel-save]');
  const count = document.querySelector('[data-travel-count]');
  const selectedList = document.querySelector('[data-travel-selected]');
  const status = document.querySelector('[data-travel-status]');
  const selectButton = document.querySelector('[data-travel-select]');
  const editor = document.querySelector('[data-travel-editor]');
  const dialog = document.querySelector('[data-travel-auth]');
  const login = document.querySelector('[data-travel-login]');
  const password = document.querySelector('[data-travel-password]');
  const authStatus = document.querySelector('[data-travel-auth-status]');
  const cancelButton = document.querySelector('[data-travel-cancel]');
  const storageKey = 'vicorico-visited-countries-v1';
  const names = new Map();
  let selected = new Set();
  let saved = new Set();
  let localSelection = [];
  let revision = 0;
  let published = false;
  let editing = false;
  let busy = false;
  let refreshing = false;
  let svg;

  async function request(method = 'GET', body) {
    const response = await fetch('/api/travel-map', {
      method, credentials: 'same-origin', cache: 'no-store',
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    let data;
    try { data = await response.json(); } catch { throw new Error('Shared map is unavailable. Please try again.'); }
    if (!response.ok) {
      const error = new Error(data.error || 'Shared map is unavailable. Please try again.');
      error.status = response.status;
      throw error;
    }
    return data;
  }
  function render() {
    svg.dataset.editing = String(editing && !busy);
    svg.querySelectorAll('#countries path').forEach((path) => {
      const visited = selected.has(path.id);
      path.classList.toggle('is-visited', visited);
      path.setAttribute('role', editing ? 'button' : 'img');
      path.setAttribute('tabindex', editing && !busy ? '0' : '-1');
      if (editing) path.setAttribute('aria-pressed', String(visited));
      else path.removeAttribute('aria-pressed');
      path.setAttribute('aria-label', editing ? `${visited ? 'Remove' : 'Add'} ${names.get(path.id)}` : `${names.get(path.id)}${visited ? ' · Visited' : ''}`);
    });
    const ordered = [...selected].sort((a, b) => names.get(a).localeCompare(names.get(b)));
    count.textContent = `${ordered.length} ${ordered.length === 1 ? 'country selected' : 'countries selected'}`;
    selectedList.replaceChildren(...ordered.map((id) => {
      const chip = document.createElement(editing ? 'button' : 'span');
      chip.textContent = `${names.get(id)}${editing ? ' ×' : ''}`;
      if (editing) {
        chip.type = 'button';
        chip.dataset.countryId = id;
        chip.disabled = busy;
        chip.setAttribute('aria-label', `Remove ${names.get(id)}`);
      }
      return chip;
    }));
    editor.hidden = !editing;
    selectButton.hidden = editing;
    search.disabled = busy;
    picker.querySelector('button').disabled = busy;
    cancelButton.disabled = busy;
    const unchanged = selected.size === saved.size && [...selected].every((id) => saved.has(id));
    saveButton.disabled = busy || !editing || (published && unchanged);
  }
  function acceptMap(data) {
    published = Array.isArray(data.countries);
    revision = data.revision;
    saved = new Set((data.countries || []).filter((id) => names.has(id)));
    selected = new Set(published ? saved : localSelection);
    render();
  }
  async function refresh() {
    if (editing || refreshing || dialog.open || document.hidden) return;
    refreshing = true;
    try {
      const data = await request();
      if (editing || dialog.open) return;
      acceptMap(data);
      status.textContent = !published && localSelection.length
        ? 'Your browser’s saved countries are ready. Select, unlock, then save for everyone to publish them.'
        : !published ? 'No countries have been published yet.' : '';
    } catch (error) { if (!editing) status.textContent = error.message; }
    finally { refreshing = false; }
  }
  function toggle(id) {
    if (!editing || busy || !names.has(id)) return;
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    render();
    status.textContent = 'Changes are ready to save for everyone.';
  }
  function showLogin() {
    authStatus.textContent = '';
    password.value = '';
    dialog.showModal();
    password.focus();
  }
  try {
    const response = await fetch(image.getAttribute('src'));
    if (!response.ok) throw new Error('Map unavailable');
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    if (doc.querySelector('parsererror')) throw new Error('Map unavailable');
    svg = document.importNode(doc.documentElement, true);
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Visited countries');
    svg.querySelectorAll('#countries path').forEach((path) => names.set(path.id, path.dataset.country));
    options.replaceChildren(...[...names.values()].sort().map((name) => {
      const option = document.createElement('option'); option.value = name; return option;
    }));
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) localSelection = stored.filter((id) => names.has(id));
    } catch { /* Keep public map usable when browser storage is unavailable. */ }
    image.replaceWith(svg);
    initTravelMapZoom(canvas, svg);
    selected = new Set(localSelection);
    render();
    selectButton.disabled = false;
    await refresh();
  } catch {
    status.textContent = 'Map selection is unavailable right now.';
    return;
  }
  selectButton.addEventListener('click', showLogin);
  document.querySelector('[data-travel-auth-cancel]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { password.value = ''; });
  login.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = login.querySelector('[type="submit"]');
    if (submit.disabled) return;
    submit.disabled = true;
    const value = password.value;
    password.value = '';
    authStatus.textContent = 'Checking password…';
    try {
      const data = await request('POST', { password: value });
      if (!dialog.open) { await request('DELETE'); return; }
      if (editing && data.revision !== revision) throw new Error('The map changed in another session. Cancel and select again to load the latest version.');
      if (!editing) acceptMap(data);
      editing = true;
      dialog.close();
      render();
      status.textContent = !published && localSelection.length
        ? 'Your saved countries are loaded. Save for everyone to publish them.'
        : 'Select countries, then save for everyone.';
    } catch (error) { authStatus.textContent = error.message; }
    finally { submit.disabled = false; }
  });
  canvas.addEventListener('click', (event) => {
    const path = event.target.closest('#countries path');
    if (path) toggle(path.id);
  });
  canvas.addEventListener('keydown', (event) => {
    if (!editing || !['Enter', ' '].includes(event.key)) return;
    const path = event.target.closest('#countries path');
    if (path) { event.preventDefault(); toggle(path.id); }
  });
  canvas.addEventListener('pointermove', (event) => {
    const path = event.target.closest('#countries path');
    if (!path || event.pointerType === 'touch') { tooltip.hidden = true; return; }
    const rect = canvas.getBoundingClientRect();
    tooltip.textContent = names.get(path.id);
    tooltip.style.left = `${clamp(event.clientX - rect.left, 55, rect.width - 55)}px`;
    tooltip.style.top = `${event.clientY - rect.top}px`;
    tooltip.hidden = false;
  });
  canvas.addEventListener('pointerleave', () => { tooltip.hidden = true; });
  picker.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!editing || busy) return;
    const query = search.value.trim().toLocaleLowerCase();
    const match = [...names].find(([, name]) => name.toLocaleLowerCase() === query)
      || [...names].find(([, name]) => name.toLocaleLowerCase().startsWith(query));
    if (!query || !match) { status.textContent = 'Choose a country from the suggestions.'; return; }
    selected.add(match[0]); search.value = ''; render();
    status.textContent = 'Changes are ready to save for everyone.';
  });
  selectedList.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-country-id]');
    if (chip) toggle(chip.dataset.countryId);
  });
  cancelButton.addEventListener('click', async () => {
    editing = false;
    selected = new Set(published ? saved : localSelection);
    render();
    try { await request('DELETE'); } catch { /* Server sessions expire automatically. */ }
    await refresh();
  });
  saveButton.addEventListener('click', async () => {
    if (!editing || busy) return;
    busy = true; render(); status.textContent = 'Saving for everyone…';
    try {
      const data = await request('PUT', { countries: [...selected], revision });
      localSelection = data.countries;
      try { localStorage.setItem(storageKey, JSON.stringify(localSelection)); } catch { /* Server save is authoritative. */ }
      editing = false;
      acceptMap(data);
      status.textContent = 'Saved for everyone.';
    } catch (error) {
      status.textContent = error.message;
      if (error.status === 401) showLogin();
    } finally { busy = false; render(); }
  });
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.setInterval(refresh, 60000);
}

function whenNear(elements, load) {
  const targets = elements.filter(Boolean);
  if (!targets.length) return;
  if (!("IntersectionObserver" in window)) {
    load();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    load();
  }, { rootMargin: "360px 0px" });
  targets.forEach((element) => observer.observe(element));
}

export function initPortfolio() {
  initThemePicker();
  initLanguageMenu();
  initMobileMenu();
  initPortalArt();
  initBioComic();
  initFlowArt();
  initProjectCommitCounts();
  whenNear([githubCarouselNode, projectArchiveNode], () => {
    initGithubCarousel();
    loadGithubActivity();
  });
  whenNear([document.querySelector("[data-travel-map]")], initTravelMap);
}
