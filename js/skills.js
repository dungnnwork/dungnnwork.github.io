function createSkillsScene(hero) {
  const view = hero.querySelector("[data-skills-view]");
  const close = view.querySelector("[data-skills-close]");
  const scroll = view.querySelector(".skills-scroll");
  const columns = view.querySelectorAll(".skills-column");
  const rowTemplate = view.querySelector("[data-skills-row]");
  const skills = [...view.querySelectorAll("[data-skills-source] li")];
  const menu = hero.querySelector(".hero-menu");
  const labels = [...menu.querySelectorAll(".brand, .hero-nav a")];
  const portrait = hero.querySelector(".hero-portrait");
  const controls = hero.querySelector(".hero-controls");
  const rails = [...hero.querySelectorAll(".reel--left, .reel--right")];
  const bottom = [...hero.querySelectorAll(".reel--horizontal, .ticker--horizontal")];
  const ribbons = [...hero.querySelectorAll(".ticker--vertical")];
  const homeControls = [menu, controls, ...rails, ...bottom];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const labelStart = 85;
  const labelStagger = 47;
  const labelTravel = 390;
  const clearAt = labelStart + (labels.length - 1) * labelStagger + labelTravel;
  const spreadStart = clearAt + 95;
  const spreadEnd = spreadStart + 520;
  const rowsStart = spreadEnd + 70;
  const rowStagger = 125;
  const meterDelay = 225;
  const meterTravel = 510;
  const lastRow = Math.ceil(skills.length / ribbons.length) - 1;
  const duration = rowsStart + lastRow * rowStagger + meterDelay + meterTravel + 125;
  const ease = "cubic-bezier(.42, .08, .34, 1)";
  let animations = [];
  let movement;
  let revision = 0;
  let originFrame = 0;

  const rows = ribbons.flatMap((ribbon, side) => {
    const track = ribbon.querySelector(".ticker-track");
    const set = document.createElement("div");
    set.className = "ticker-set";

    const columnRows = skills.filter((_, index) => index % ribbons.length === side).map((skill, index) => {
      const name = skill.textContent.trim();
      const { icon, level } = skill.dataset;
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      const label = row.querySelector(".skill-name");
      const progress = row.querySelector(".skill-track");
      const score = row.querySelector(".skill-score");
      const token = document.createElement("span");

      label.id = `skill-${icon}`;
      label.textContent = token.textContent = name;
      row.querySelector(".skill-icon").src = `images/icons/skill-${icon}.svg`;
      row.style.setProperty("--skill-level", Number(level) / 100);
      progress.setAttribute("aria-labelledby", label.id);
      progress.setAttribute("aria-valuenow", level);
      score.textContent = `${level}%`;
      columns[side].append(row);
      set.append(token);

      return { index, row, title: row.querySelector(".skill-title"), progress,
        fill: progress.firstElementChild, score, track, token };
    });

    const repeat = set.cloneNode(true);
    track.append(set, repeat);
    for (const entry of columnRows) entry.repeatToken = repeat.children[entry.index];
    return columnRows;
  });

  function syncOrigins() {
    for (const { row, title, track, token, repeatToken } of rows) {
      const target = row.getBoundingClientRect();
      const targetY = target.top + title.offsetHeight / 2;
      const tape = track.getBoundingClientRect();
      const centers = [token, repeatToken].map(label => {
        const rect = label.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const nearest = Math.abs(centers[0] - targetY) < Math.abs(centers[1] - targetY) ? centers[0] : centers[1];
      const sourceY = Math.max(0, Math.min(innerHeight, nearest));
      title.style.setProperty("--skill-origin-x", `${tape.left + tape.width / 2 - target.left - target.width / 2}px`);
      title.style.setProperty("--skill-origin-y", `${sourceY - targetY}px`);
    }
  }

  function refreshOriginsBeforeFlight() {
    originFrame = 0;
    if (hero.dataset.skillsScene !== "opening") return;
    if (animations[0].currentTime >= spreadEnd) syncOrigins();
    else originFrame = requestAnimationFrame(refreshOriginsBeforeFlight);
  }

  function buildScene(time) {
    function animate(element, from, to, start, end) {
      const frames = [
        ...(start ? [{ ...from, offset: 0 }] : []),
        { ...from, offset: start / duration, easing: ease },
        { ...to, offset: end / duration },
        ...(end < duration ? [{ ...to, offset: 1 }] : []),
      ];
      const animation = element.animate(frames, { duration, fill: "both" });
      animation.pause();
      animation.currentTime = time;
      animations.push(animation);
    }

    function move(element, from, to, start, end) {
      animate(element, { transform: from }, { transform: to }, start, end);
    }

    rails.forEach(rail => move(rail, "translateX(0px)",
      rail.matches(".reel--left") ? "translateX(calc(-50vw - 2rem))" : "translateX(calc(50vw + 2rem))", 0, 500));
    move(portrait, "translate(-50%, 0px)", "translate(-50%, calc(100% + 2rem))", 0, 530);
    bottom.forEach(element => move(element, "translateY(0px)", "translateY(calc(var(--hero-height) + 2rem))", 65, 555));
    move(controls, "translateY(0px)", "translateY(calc(100% + var(--controls-bottom) + 1.5rem))", 65, 555);

    labels.forEach((label, index) => {
      const start = labelStart + index * labelStagger;
      move(label, "translateY(0px)", "translateY(calc(0px - clamp(25rem, 70svh, 55rem)))", start, start + labelTravel);
    });

    for (const ribbon of ribbons) {
      animate(ribbon, { opacity: getComputedStyle(ribbon).opacity }, { opacity: .9 }, 115, clearAt);
      animate(ribbon, { width: "var(--ribbon-width)" }, { width: "calc(100% - var(--ribbon-inset))" }, spreadStart, spreadEnd);
      animate(ribbon.querySelector(".ticker-track"), { opacity: 1 }, { opacity: 0 }, rowsStart, rowsStart + 280);
    }

    for (const { index, title, progress, fill, score } of rows) {
      const start = rowsStart + index * rowStagger;
      const fillsAt = start + meterDelay;
      const fullAt = fillsAt + meterTravel;
      animate(title,
        { opacity: 0, transform: "translate(var(--skill-origin-x), var(--skill-origin-y)) rotate(90deg) scale(.55)" },
        { opacity: 1, transform: "translate(0, 0) rotate(0deg) scale(1)" }, start, start + 440);
      animate(progress, { opacity: 0 }, { opacity: 1 }, start + 160, fillsAt + 90);
      animate(fill, { transform: "scaleX(0)" }, { transform: "scaleX(var(--skill-level))" }, fillsAt, fullAt);
      animate(score, { opacity: 0 }, { opacity: 1 }, fullAt, fullAt + 110);
    }

    animate(close, { opacity: 0 }, { opacity: 1 }, duration - 150, duration);
    syncOrigins();
  }

  function finish(open) {
    cancelAnimationFrame(originFrame);
    originFrame = 0;
    view.hidden = view.inert = !open;
    if (open) hero.dataset.skillsScene = "ready";
    else delete hero.dataset.skillsScene;
    for (const element of homeControls) element.inert = open;
    for (const animation of animations) animation.cancel();
    animations = [];
    if (open) close.focus({ preventScroll: true });
  }

  function change(open) {
    const state = hero.dataset.skillsScene;
    if (open ? state === "ready" : !state) return;
    const phase = open ? "opening" : "closing";
    if (state === phase) return movement;
    const run = ++revision;
    const animate = !reducedMotion.matches && document.documentElement.dataset.motion !== "paused"
      && typeof view.animate === "function";
    if (!animate || (!open && state === "opening" && animations[0]?.currentTime <= 0)) {
      finish(open);
      return;
    }

    hero.dataset.skillsScene = phase;
    view.hidden = false;
    view.inert = true;
    if (open && !state) scroll.scrollTop = 0;
    for (const element of homeControls) element.inert = true;
    if (!animations.length) buildScene(open ? 0 : duration);
    cancelAnimationFrame(originFrame);
    originFrame = open ? requestAnimationFrame(refreshOriginsBeforeFlight) : 0;
    for (const animation of animations) {
      animation.updatePlaybackRate(open ? 1 : -1);
      animation.play();
    }
    movement = Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (run === revision) finish(open);
    });
    return movement;
  }

  window.addEventListener("resize", () => {
    if (animations.length) syncOrigins();
  });

  return { show: () => change(true), hide: () => change(false) };
}
