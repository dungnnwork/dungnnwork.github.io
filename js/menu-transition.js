function createMenuTransition(hero, verticalReels) {
  const menuLinks = [...hero.querySelectorAll(".hero-nav a")];
  const brand = hero.querySelector(".brand");
  const portrait = hero.querySelector(".hero-portrait");
  const controls = hero.querySelector(".hero-controls");
  const rails = [...hero.querySelectorAll(".reel--left, .reel--right")];
  const titleAnchor = hero.querySelector(".menu-title-anchor");
  const aboutTitleAnchor = hero.querySelector(".menu-title-anchor--about");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const accelerate = 120;
  const burst = 1000;
  const brake = 160;
  const topSpeed = 50;
  const railsLeaveAt = accelerate + burst + brake + 45;
  const railsDockedAt = railsLeaveAt + 495;
  const recededAt = railsDockedAt + 521;
  const duration = recededAt + 444;
  const railsLeave = railsLeaveAt / duration;
  const railsDocked = railsDockedAt / duration;
  const receded = recededAt / duration;
  const ease = "cubic-bezier(.24, .62, .26, 1)";
  const liftEase = "cubic-bezier(.48, 0, .32, 1)";
  let selected;
  let bounds;
  let animations = [];
  let stopBoost;
  let revision = 0;
  let atTitle = false;

  function clearAnimations() {
    revision += 1;
    stopBoost?.(false);
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function reset() {
    clearAnimations();
    selected?.removeAttribute("data-menu-selected");
    hero.removeAttribute("data-menu-scene");
    selected = undefined;
    atTitle = false;
  }

  function rampTravel(time, length, start, end) {
    const progress = Math.max(0, Math.min(1, time / length));
    const easedArea = progress ** 3 * (1 - progress / 2);
    return length * (start * progress + (end - start) * easedArea);
  }

  function boostReels() {
    const positions = verticalReels.map(reel => ({ reel, start: reel.phase, duration: reel.duration }));
    return new Promise(resolve => {
      let elapsed = 0;
      let previousFrame;
      let frame;
      stopBoost = completed => {
        cancelAnimationFrame(frame);
        stopBoost = undefined;
        resolve(completed);
      };

      function advance(now) {
        elapsed += Math.max(0, Math.min(now - (previousFrame ?? now), 32));
        previousFrame = now;
        const cruising = Math.max(0, Math.min(burst, elapsed - accelerate));
        const travel = rampTravel(elapsed, accelerate, 1, topSpeed) + cruising * topSpeed
          + rampTravel(elapsed - accelerate - burst, brake, topSpeed, 0);
        for (const { reel, start, duration } of positions) reel.seek(start + travel / duration);
        if (elapsed >= railsLeaveAt) stopBoost(true);
        else frame = requestAnimationFrame(advance);
      }

      frame = requestAnimationFrame(advance);
    });
  }

  function makeScene(time) {
    clearAnimations();
    bounds = hero.getBoundingClientRect();
    const label = selected.getBoundingClientRect();
    const isAbout = selected.hash === "#about";
    const title = (isAbout ? aboutTitleAnchor : titleAnchor).getBoundingClientRect();
    const scale = title.height / label.height;
    const lift = title.top + title.height / 2 - label.top - label.height / 2;
    const offset = isAbout
      ? title.left - label.left - label.width / 2
        + (label.width / 2 - parseFloat(getComputedStyle(selected).paddingInlineStart)) * scale
      : 0;
    const flight = `translate(${offset}px, ${lift}px) scale(${scale})`;

    function animate(element, keyframes) {
      const animation = element.animate(keyframes, { duration, fill: "both" });
      animation.pause();
      animation.currentTime = time;
      animations.push(animation);
    }

    function retreat(element, end, start = {}) {
      animate(element, [
        { ...start, offset: 0 },
        { ...start, easing: ease, offset: railsDocked },
        { ...end, offset: receded },
        { ...end, offset: 1 },
      ]);
    }

    for (const link of menuLinks) {
      if (link === selected) continue;
      const rect = link.getBoundingClientRect();
      const drift = (label.top + label.height / 2 - rect.top - rect.height / 2) * .25;
      retreat(link,
        { transform: `translateY(${drift}px) scale(.72)`, opacity: 0, filter: "blur(3px)" },
        { transform: "none", opacity: 1, filter: "blur(0px)" });
    }

    retreat(brand,
      { transform: "translateY(-16px) scale(.82)", opacity: 0, filter: "blur(3px)" },
      { transform: "none", opacity: 1, filter: "blur(0px)" });
    retreat(controls, { opacity: 0 }, { opacity: 1 });
    retreat(portrait,
      { transform: "translate(-50%, -24%) scale(.8)" },
      { transform: "translate(-50%, 0) scale(1)" });

    animate(selected, [
      { transform: "none", offset: 0 },
      { transform: "none", easing: liftEase, offset: receded },
      { transform: flight, offset: 1 },
    ]);

    for (const reel of rails) {
      const rect = reel.getBoundingClientRect();
      const left = reel.matches(".reel--left");
      const inset = left ? rect.left - bounds.left : bounds.right - rect.right;
      const shift = left
        ? `calc(var(--stage-rail-edge) - ${inset}px)`
        : `calc(${inset}px - var(--stage-rail-edge))`;
      const align = `translateX(${shift})`;
      animate(reel, [
        { transform: "none", offset: 0 },
        { transform: "none", easing: ease, offset: railsLeave },
        { transform: align, offset: railsDocked },
        { transform: align, offset: 1 },
      ]);
    }
  }

  function play(direction) {
    const run = ++revision;
    for (const animation of animations) {
      animation.playbackRate = direction;
      animation.play();
    }
    return Promise.allSettled(animations.map(animation => animation.finished)).then(() => run === revision);
  }

  async function enter(link) {
    reset();
    selected = link;
    selected.setAttribute("data-menu-selected", "");
    if (preference.matches || document.documentElement.dataset.motion === "paused" || typeof link.animate !== "function") {
      hero.dataset.menuScene = "static";
      return true;
    }
    hero.setAttribute("data-menu-scene", "");
    if (!(await boostReels())) return false;
    makeScene(railsLeaveAt);
    atTitle = await play(1);
    return atTitle;
  }

  async function exit() {
    if (!selected) return;
    atTitle = false;
    const time = Number(animations[0]?.currentTime) || 0;
    if (preference.matches || time <= railsLeaveAt) {
      reset();
      return;
    }

    const viewport = hero.getBoundingClientRect();
    if (Math.abs(viewport.width - bounds.width) > 1 || Math.abs(viewport.height - bounds.height) > 1
        || Math.abs(viewport.top - bounds.top) > 1) {
      makeScene(time);
    }
    hero.dataset.menuScene = "returning";
    for (const animation of animations) {
      animation.effect.updateTiming({ delay: -railsLeaveAt });
      animation.currentTime = time - railsLeaveAt;
    }
    if (await play(-1)) reset();
  }

  window.addEventListener("resize", () => {
    if (atTitle) makeScene(duration);
  });

  return { enter, exit, reset };
}
