function createPhotoGallery(hero, photos) {
  const view = hero.querySelector("[data-gallery-view]");
  const photo = hero.querySelector("[data-gallery-image]");
  const caption = hero.querySelector("[data-gallery-caption]");
  const close = hero.querySelector("[data-gallery-close]");
  const thumbs = hero.querySelector("[data-gallery-thumbs]");
  const horizontal = thumbs.closest(".reel--horizontal");
  const track = horizontal.querySelector(".reel-track");
  const dockFrame = document.createElement("div");
  dockFrame.className = "gallery-dock-frame";
  dockFrame.setAttribute("aria-hidden", "true");
  horizontal.append(dockFrame);
  const ribbon = hero.querySelector(".ticker--horizontal");
  const ribbonTrack = ribbon.querySelector(".ticker-track");
  const portrait = hero.querySelector(".hero-portrait");
  const menu = hero.querySelector(".hero-menu");
  const controls = hero.querySelector(".hero-controls");
  const labels = [...menu.querySelectorAll(".brand, .hero-nav a")];
  const rails = [...hero.querySelectorAll(".reel--left, .reel--right")];
  const sideTracks = [...rails, ...hero.querySelectorAll(".ticker--vertical")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const thumbnails = new Map();
  const labelsStart = 480;
  const labelStagger = 82;
  const labelDuration = 310;
  const dockStart = labelsStart + (labels.length - 1) * labelStagger + labelDuration;
  const dockEnd = dockStart + 620;
  const duration = dockEnd + 235;
  const departure = "cubic-bezier(.42, .06, .45, 1)";
  const settle = "cubic-bezier(.22, .65, .27, 1)";
  const dockEase = "cubic-bezier(.34, 0, .24, 1)";
  const cut = "steps(1, end)";
  let activeThumb;
  let animations = [];
  let movement;
  let revision = 0;
  let firstCard = 0;
  let dockTiles = [];

  const ribbonScale = Number(getComputedStyle(hero).getPropertyValue("--gallery-ribbon-scale"));
  const ribbonCopies = ribbonScale > 0 ? Math.ceil(1 / ribbonScale) + 1 : ribbonTrack.childElementCount;
  while (ribbonTrack.childElementCount < ribbonCopies) {
    ribbonTrack.append(ribbonTrack.firstElementChild.cloneNode(true));
  }
  ribbonTrack.style.setProperty("--ticker-copies", ribbonTrack.childElementCount);

  for (const item of photos) {
    const link = document.createElement("a");
    link.className = "gallery-thumb";
    link.href = `#photo-${item.id}`;
    link.setAttribute("data-route", "");
    link.setAttribute("aria-label", item.name);
    const image = document.createElement("img");
    image.src = item.image;
    if (item.focus) image.style.objectPosition = item.focus;
    image.alt = "";
    image.width = 512;
    image.height = 512;
    image.decoding = "async";
    link.append(image);
    thumbs.append(link);
    thumbnails.set(item.id, link);
  }

  function centerSelectedThumb() {
    const rail = thumbs.getBoundingClientRect();
    const link = activeThumb.getBoundingClientRect();
    if (link.left < rail.left || link.right > rail.right) {
      thumbs.scrollLeft += (link.left + link.right - rail.left - rail.right) / 2;
    }
  }

  function selectPhoto(item) {
    const thumb = thumbnails.get(item.id);
    if (thumb === activeThumb) return;
    activeThumb?.removeAttribute("aria-current");
    activeThumb = thumb;
    activeThumb.setAttribute("aria-current", "true");
    photo.src = item.image;
    photo.alt = item.alt;
    caption.textContent = item.name;
  }

  function arrangeThumbnails() {
    const cards = [...track.querySelectorAll(".reel-card")];
    const left = horizontal.getBoundingClientRect().left;
    firstCard = Math.max(0, cards.findIndex(card => card.getBoundingClientRect().right > left));
    // The home strip and the Gallery hold different photos, so cards land on thumbnails by position.
    thumbs.append(...thumbnails.values());
    centerSelectedThumb();
  }

  function syncDockTiles() {
    if (!dockTiles.length) return;
    const cards = track.querySelectorAll(".reel-card");
    const reel = horizontal.getBoundingClientRect();
    const size = getComputedStyle(dockTiles[0].image);
    const thumbWidth = parseFloat(size.width);
    const thumbHeight = parseFloat(size.height);
    for (const { index, image, photoImage, thumb } of dockTiles) {
      const card = cards[index]?.getBoundingClientRect();
      for (const tile of [image, photoImage]) if (tile) tile.hidden = !card;
      if (!card) continue;
      const end = thumb ? thumb.getBoundingClientRect().left - reel.left
        : index < firstCard ? -card.width : reel.width + card.width;
      for (const tile of [image, photoImage]) {
        if (!tile) continue;
        tile.style.setProperty("--tile-start", `${card.left - reel.left}px`);
        tile.style.setProperty("--tile-start-scale", `${card.width / thumbWidth}, ${card.height / thumbHeight}`);
        tile.style.setProperty("--tile-end", `${end}px`);
      }
    }
  }

  function motionEnabled() {
    return !reducedMotion.matches && document.documentElement.dataset.motion !== "paused"
      && typeof view.animate === "function";
  }

  function cancelAnimations() {
    revision += 1;
    for (const animation of animations) animation.cancel();
    animations = [];
    dockFrame.replaceChildren();
    dockTiles = [];
    hero.style.removeProperty("--gallery-scroll-offset");
    for (const label of labels) label.style.removeProperty("--gallery-label-lift");
  }

  function setGalleryAccessible(available) {
    view.inert = thumbs.inert = !available;
  }

  function finishOpening() {
    hero.dataset.galleryScene = "ready";
    view.hidden = thumbs.hidden = false;
    setGalleryAccessible(true);
    cancelAnimations();
    centerSelectedThumb();
    close.focus({ preventScroll: true });
  }

  function finishClosing() {
    view.hidden = thumbs.hidden = true;
    setGalleryAccessible(false);
    menu.inert = track.inert = controls.inert = false;
    for (const rail of rails) rail.inert = false;
    delete hero.dataset.galleryScene;
    cancelAnimations();
  }

  function syncOffsets() {
    const stageTop = hero.getBoundingClientRect().top;
    const menuTop = menu.offsetTop;
    const labelEnds = labels.map(label => menuTop + label.offsetTop + label.offsetHeight + 20);
    hero.style.setProperty("--gallery-scroll-offset", `${-stageTop}px`);
    labels.forEach((label, index) => label.style.setProperty("--gallery-label-lift", `${-labelEnds[index]}px`));
    syncDockTiles();
  }

  function makeAnimations(time) {
    syncOffsets();

    function addAnimation(element, frames) {
      const animation = element.animate(frames, { duration, fill: "both" });
      animation.pause();
      animation.currentTime = time;
      animations.push(animation);
    }

    function animate(element, start, end, from, to, easing = departure) {
      const frames = [];
      if (start > 0) frames.push({ ...from, offset: 0 });
      frames.push({ ...from, offset: start / duration, easing });
      frames.push({ ...to, offset: end / duration });
      if (end < duration) frames.push({ ...to, offset: 1 });
      addAnimation(element, frames);
    }

    animate(portrait, 0, labelsStart,
      { transform: "translate(-50%, 0px)" }, { transform: "translate(-50%, calc(100% + 2rem))" });

    for (const strip of sideTracks) {
      const goesLeft = strip.matches(".reel--left, .ticker--left");
      animate(strip, 65, labelsStart,
        { transform: "translateX(0px)" },
        { transform: `translateX(calc(${goesLeft ? "-50vw - 2rem" : "50vw + 2rem"}))` });
    }

    labels.forEach((label, index) => {
      const start = labelsStart + index * labelStagger;
      animate(label, start, start + labelDuration,
        { transform: "translateY(0px)" }, { transform: "translateY(var(--gallery-label-lift))" });
    });

    animate(horizontal, dockStart, dockEnd,
      { transform: "translateY(0px)", height: "var(--horizontal-height)" },
      { transform: "translateY(calc(var(--gallery-thumb-top) - var(--horizontal-top) + var(--gallery-scroll-offset)))",
        height: "var(--gallery-thumb-height)" }, dockEase);

    animate(ribbon, dockStart, dockEnd,
      { transform: "translateY(0px)", height: "var(--ticker-height)" },
      { transform: "translateY(calc(var(--gallery-ribbon-top) - var(--ticker-top) + var(--gallery-scroll-offset)))",
        height: "var(--gallery-ribbon-height)" }, dockEase);

    animate(controls, dockStart, dockEnd,
      { transform: "translateY(0px)" },
      { transform: "translateY(calc(100% + var(--controls-bottom) + 2rem))" }, dockEase);

    animate(ribbonTrack, dockStart, dockEnd, { scale: 1 }, { scale: "var(--gallery-ribbon-scale)" }, dockEase);

    const cards = [...track.querySelectorAll(".reel-card")];
    const reel = horizontal.getBoundingClientRect();
    // Match the visible order of the loop so the same photos can land in the thumbnail row.
    const thumbLinks = [...thumbnails.values()];
    cards.forEach((card, index) => {
      const link = index >= firstCard ? thumbLinks[index - firstCard] : undefined;
      const bounds = card.getBoundingClientRect();
      if (!link && (bounds.right <= reel.left - bounds.width || bounds.left >= reel.right + bounds.width)) return;
      const image = card.querySelector("img").cloneNode();
      image.alt = "";
      dockFrame.append(image);
      // The card shows a project illustration; cross-fade it into the real photo as it lands.
      let photoImage;
      if (link) {
        photoImage = link.querySelector("img").cloneNode();
        photoImage.alt = "";
        dockFrame.append(photoImage);
      }
      dockTiles.push({ index, image, photoImage, thumb: link?.querySelector("img") });
      const from = { transform: "translateX(var(--tile-start)) scale(var(--tile-start-scale))", outlineColor: "transparent" };
      const to = { transform: "translateX(var(--tile-end)) scale(1)",
        outlineColor: link === activeThumb ? "var(--signal)" : "transparent" };
      animate(image, dockStart, dockEnd, { ...from, opacity: 1 }, { ...to, opacity: 0 }, dockEase);
      if (photoImage) {
        animate(photoImage, dockStart, dockEnd, { ...from, opacity: 0 },
          { ...to, opacity: link === activeThumb ? 1 : .68 }, dockEase);
      }
    });
    syncDockTiles();
    animate(track, 0, dockStart, { opacity: 1 }, { opacity: 0 }, cut);
    addAnimation(dockFrame, [
      { opacity: 0, offset: 0, easing: cut },
      { opacity: 1, offset: dockStart / duration, easing: cut },
      { opacity: 0, offset: dockEnd / duration },
      { opacity: 0, offset: 1 },
    ]);
    animate(thumbs, 0, dockEnd, { opacity: 0 }, { opacity: 1 }, cut);
    animate(view, dockEnd, duration,
      { opacity: 0, transform: "translateY(.65rem)" }, { opacity: 1, transform: "translateY(0px)" }, settle);
  }

  function play(direction, finish) {
    const run = ++revision;
    for (const animation of animations) {
      animation.updatePlaybackRate(direction);
      animation.play();
    }
    movement = Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (run === revision) finish();
    });
    return movement;
  }

  function show(item) {
    selectPhoto(item);
    const state = hero.dataset.galleryScene;
    if (state === "ready") {
      centerSelectedThumb();
      return;
    }
    if (state === "opening") return movement;

    menu.inert = track.inert = controls.inert = true;
    for (const rail of rails) rail.inert = true;
    hero.dataset.galleryScene = "opening";
    view.hidden = thumbs.hidden = false;
    arrangeThumbnails();
    if (!motionEnabled()) {
      finishOpening();
      return;
    }

    setGalleryAccessible(false);
    if (!animations.length) makeAnimations(0);
    return play(1, finishOpening);
  }

  function hide() {
    const state = hero.dataset.galleryScene;
    if (!state) return;
    if (state === "closing") return movement;
    if (!motionEnabled() || (state === "opening" && animations[0].currentTime <= 0)) {
      finishClosing();
      return;
    }

    hero.dataset.galleryScene = "closing";
    setGalleryAccessible(false);
    if (!animations.length) makeAnimations(duration);
    return play(-1, finishClosing);
  }

  function updateOffsetsWhileMoving() {
    const state = hero.dataset.galleryScene;
    if (state === "opening" || state === "ready") centerSelectedThumb();
    if (animations.length) syncOffsets();
  }

  window.addEventListener("resize", updateOffsetsWhileMoving);
  window.addEventListener("scroll", updateOffsetsWhileMoving, { passive: true });

  hero.addEventListener("keydown", event => {
    if (hero.dataset.galleryScene !== "ready" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const links = [...thumbnails.values()];
    const next = links[(links.indexOf(activeThumb) + direction + links.length) % links.length];
    const moveFocus = thumbs.contains(document.activeElement);
    next.click();
    if (moveFocus) next.focus({ preventScroll: true });
  });

  return { show, hide };
}
