function createReelMotion(hero, panel, reducedMotion) {
  const root = document.documentElement;
  const compact = matchMedia("(max-width: 47rem)");
  const reels = [];
  const verticalReels = [];
  let frame;
  let lastTime;

  function schedule() {
    if (frame === undefined && !document.hidden) frame = requestAnimationFrame(advance);
  }

  function advance(time) {
    frame = undefined;
    // Discard lag from a dropped frame so returning to a reel never catches up in one jump.
    const elapsed = Math.max(0, Math.min(time - (lastTime ?? time), 32));
    lastTime = time;
    const menu = hero.dataset.menuScene;
    const gallery = hero.dataset.galleryScene;
    const blocked = document.hidden || root.dataset.motion === "paused"
      || (reducedMotion.matches && root.dataset.motion !== "running")
      || (panel.open && !panel.hasAttribute("data-menu-panel"));
    let moving = false;
    for (const reel of reels) {
      if (blocked || gallery === "ready" || hero.dataset.skillsScene === "ready"
          || (reel.horizontal ? gallery !== undefined : menu !== undefined && menu !== "returning")) {
        reel.speed = 1;
        continue;
      }
      const held = reel.hovered || reel.focused;
      const nextSpeed = held ? Math.max(0, reel.speed - elapsed / 150) : Math.min(1, reel.speed + elapsed / 200);
      if (elapsed && reel.speed + nextSpeed > 0) {
        const phase = reel.phase + elapsed * (reel.speed + nextSpeed) / (2 * reel.duration);
        // Keep the hovered card on the same copy until the cursor leaves the reel.
        if (!held || phase < 1) reel.seek(phase);
      }
      reel.speed = nextSpeed;
      moving ||= !held || nextSpeed > 0;
    }
    if (moving) schedule();
    else lastTime = undefined;
  }

  const sceneChanges = new MutationObserver(schedule);
  sceneChanges.observe(hero, { attributeFilter: ["data-menu-scene", "data-gallery-scene", "data-skills-scene"] });
  sceneChanges.observe(root, { attributeFilter: ["data-motion"] });
  sceneChanges.observe(panel, { attributeFilter: ["open", "data-menu-panel"] });
  document.addEventListener("visibilitychange", () => {
    lastTime = undefined;
    for (const reel of reels) reel.hovered = false;
    schedule();
  });

  function add(track, set) {
    const element = track.parentElement;
    const side = element.dataset.reel;
    const horizontal = side === "horizontal";
    const reverse = side === "right";
    const axisSize = horizontal ? "width" : "height";
    const startEdge = horizontal ? "left" : "top";
    const endEdge = horizontal ? "right" : "bottom";
    const lengthFactor = set.childElementCount / 6;
    const timing = {
      left: { wide: 44000, compact: 25000, offset: 12000 },
      right: { wide: 52000, compact: 31000, offset: 17000 },
      horizontal: { wide: 58000 * lengthFactor, compact: 38000 * lengthFactor, offset: 19000 },
    }[side];
    const duration = () => compact.matches ? timing.compact : timing.wide;
    const cycle = duration();
    const reel = {
      horizontal, duration: cycle, phase: timing.offset / cycle, step: 0,
      speed: 1, hovered: false, focused: false,
      seek(phase) {
        reel.phase = phase - Math.floor(phase);
        const shift = -reel.step * (reverse ? 1 - reel.phase : reel.phase);
        track.style.transform = horizontal ? `translate3d(${shift}px, 0, 0)` : `translate3d(0, ${shift}px, 0)`;
      },
    };
    reels.push(reel);
    if (!horizontal) verticalReels.push(reel);

    const duplicate = set.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    for (const link of duplicate.querySelectorAll("a")) link.tabIndex = -1;
    function fill() {
      const step = set.getBoundingClientRect()[axisSize];
      if (!step) return;
      const copies = Math.max(2, 1 + Math.ceil(element.getBoundingClientRect()[axisSize] / step));
      while (track.childElementCount < copies) track.append(duplicate.cloneNode(true));
      while (track.childElementCount > copies) track.lastElementChild.remove();
      reel.duration = duration();
      if (step !== reel.step) {
        reel.step = step;
        reel.seek(reel.phase);
      }
    }
    fill();
    if (typeof ResizeObserver === "function") {
      const resize = new ResizeObserver(fill);
      resize.observe(element);
      resize.observe(set);
    } else {
      window.addEventListener("resize", fill);
    }
    compact.addEventListener("change", fill);

    function hold(event, hovered) {
      if (event.pointerType !== "mouse" || reel.hovered === hovered) return;
      reel.hovered = hovered;
      schedule();
    }
    for (const type of ["pointerenter", "pointermove"]) {
      element.addEventListener(type, event => hold(event, true), { passive: true });
    }
    for (const type of ["pointerleave", "pointercancel"]) element.addEventListener(type, event => hold(event, false));

    element.addEventListener("focusout", () => {
      reel.focused = false;
      schedule();
    });
    element.addEventListener("focusin", ({ target }) => {
      reel.focused = target.matches(".reel-card:focus-visible");
      schedule();
      if (!reel.focused || !set.contains(target) || !reel.step
          || hero.hasAttribute("data-menu-scene") || hero.hasAttribute("data-gallery-scene")) return;

      const card = target.getBoundingClientRect();
      const bounds = element.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportStart = (horizontal ? viewport?.offsetLeft : viewport?.offsetTop) ?? 0;
      const viewportSize = viewport?.[axisSize] ?? (horizontal ? innerWidth : innerHeight);
      const start = Math.max(bounds[startEdge], viewportStart);
      const end = Math.min(bounds[endEdge], viewportStart + viewportSize);
      const visibleSize = Math.min(card[endEdge], end) - Math.max(card[startEdge], start);
      if (end <= start) return;
      if (visibleSize >= .65 * Math.min(card[axisSize], end - start)) {
        if (!horizontal || [.15, .5, .85].some(position => target.contains(document.elementFromPoint(
          card.left + card.width * position, card.top + card.height / 2)))) {
          reel.speed = 0;
          return;
        }
      }

      const currentShift = track.getBoundingClientRect()[startEdge] - bounds[startEdge];
      const desiredStart = horizontal
        ? Math.max(start, start + (end - start) / 4 - card.width / 2)
        : (start + end - card.height) / 2;
      const shift = Math.max(-reel.step, Math.min(0, currentShift + desiredStart - card[startEdge]));
      const phase = reverse ? 1 + shift / reel.step : -shift / reel.step;
      reel.speed = 0;
      reel.seek(Math.min(1 - 1 / reel.duration, phase));
    });
    schedule();
  }

  return { add, verticalReels };
}
