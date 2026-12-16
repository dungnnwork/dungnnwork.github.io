(() => {
  const root = document.documentElement;
  const projectsById = new Map(doaProjects.map(project => [project.id, project]));
  // The Gallery shows only real photos. The home strip keeps the project illustrations
  // and opens the Gallery when a card is clicked.
  const galleryPhotos = [...doaPhotos];
  const photosById = new Map(galleryPhotos.map(photo => [photo.id, photo]));
  const stripCovers = ["smart-locker", "access-control", "hrm"].map(id => projectsById.get(id));
  const stripDetails = stripCovers.filter(project => project.detail).map(project => ({
    ...project.detail,
    id: `${project.id}-detail`,
    name: `${project.name} · ${project.detail.name}`,
  }));
  const reelItems = {
    left: ["smart-locker", "access-control", "hrm"].map(id => projectsById.get(id)),
    right: ["hrm", "smart-locker", "access-control"].map(id => projectsById.get(id)),
    horizontal: [...stripCovers, ...stripDetails],
  };
  const panel = document.querySelector("#portfolio-panel");
  const panelMenuTitle = panel.querySelector("[data-panel-menu-title]");
  const panelDuration = 520;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const views = new Map([...panel.querySelectorAll("[data-panel-view]")].map(view => [view.dataset.panelView, view]));
  const navigation = [...document.querySelectorAll("nav [data-route]")];
  const hero = document.querySelector(".hero");
  hero.style.setProperty("--gallery-photo-count", galleryPhotos.length);
  const reelMotion = createReelMotion(hero, panel, reducedMotion);
  let openTrigger;
  let openRoute;
  let routeRevision = 0;
  let enteringScene = false;
  let returningHome;
  let panelOpening;

  function makeImage(project) {
    const image = document.createElement("img");
    image.alt = project.alt;
    image.width = 512;
    image.height = 512;
    image.decoding = "async";
    image.src = project.image;
    if (project.focus) image.style.objectPosition = project.focus;
    return image;
  }

  function makePhotoLink(photo, className, route = "project") {
    const link = document.createElement("a");
    link.className = className;
    link.href = `#${route}-${photo.id}`;
    link.setAttribute("data-route", "");
    return link;
  }

  for (const [side, photos] of Object.entries(reelItems)) {
    const isHorizontal = side === "horizontal";
    const track = document.querySelector(`[data-reel="${side}"] > .reel-track`);
    const set = document.createElement("div");
    set.className = "reel-set";
    for (const [index, photo] of photos.entries()) {
      // Home-strip cards open the Gallery at a real photo; side-reel cards open the project.
      const target = isHorizontal ? galleryPhotos[index % galleryPhotos.length] : photo;
      const link = makePhotoLink(target, "reel-card", isHorizontal ? "photo" : "project");
      if (isHorizontal) {
        link.setAttribute("aria-controls", "photo-gallery");
      } else {
        link.setAttribute("aria-haspopup", "dialog");
        link.setAttribute("aria-controls", "portfolio-panel");
      }
      link.setAttribute("aria-label", isHorizontal ? "Mở thư viện ảnh" : photo.name);
      const image = makeImage(photo);
      const highlight = image.cloneNode();
      highlight.className = "reel-card-highlight";
      highlight.alt = "";
      const media = document.createElement("span");
      media.className = "reel-card-media";
      media.append(image, highlight);
      link.append(media);
      set.append(link);
    }
    track.append(set);
    reelMotion.add(track, set);
  }

  const menuTransition = createMenuTransition(hero, reelMotion.verticalReels);
  const contentScenes = new Map([
    ["gallery", createPhotoGallery(hero, galleryPhotos)],
    ["skills", createSkillsScene(hero)],
  ]);

  const projectList = panel.querySelector("[data-project-list]");
  for (const project of doaProjects) {
    const link = makePhotoLink(project, "project-card");
    const image = makeImage(project);
    image.alt = "";
    image.loading = "lazy";
    const copy = document.createElement("div");
    copy.className = "project-card-copy";
    const category = document.createElement("p");
    category.className = "project-card-category";
    category.textContent = project.category;
    const name = document.createElement("h3");
    name.textContent = project.name;
    copy.append(category, name);
    link.append(image, copy);
    projectList.append(link);
  }

  const projectView = views.get("project");
  const projectTitle = projectView.querySelector("[data-project-title]");
  projectTitle.setAttribute("aria-live", "polite");
  const projectImage = projectView.querySelector("[data-project-image]");
  const projectCategory = projectView.querySelector("[data-project-category]");
  const projectDescription = projectView.querySelector("[data-project-description]");

  function readRoute() {
    const key = location.hash.slice(1);
    if (key === "skills") return { key, view: key };
    const photo = key === "gallery" ? galleryPhotos[0] : key.startsWith("photo-") && photosById.get(key.slice(6));
    if (photo) return { key, view: "gallery", photo };
    const project = key.startsWith("project-") && projectsById.get(key.slice(8));
    if (project) return { key, view: "project", project };
    if (key !== "project" && views.has(key)) return { key, view: key };
    return { key: "home", view: "home" };
  }

  function showProject(project) {
    projectTitle.textContent = project.name;
    projectCategory.textContent = project.category;
    projectDescription.textContent = project.description;
    projectImage.alt = project.alt;
    projectImage.src = project.image;
  }

  function canAnimatePanel() {
    return !reducedMotion.matches && root.dataset.motion !== "paused" && typeof panel.animate === "function";
  }

  function createPanelReveal() {
    const { left, top, width, height } = panel.getBoundingClientRect();
    const viewport = window.visualViewport;
    const dotSize = 8;
    const x = (viewport?.offsetLeft ?? 0) + (viewport?.width ?? root.clientWidth) / 2 - left - dotSize / 2;
    const y = (viewport?.offsetTop ?? 0) + (viewport?.height ?? root.clientHeight) / 2 - top - dotSize / 2;
    const dot = {
      transform: `translate(${x}px, ${y}px) scale(${dotSize / width}, ${dotSize / height})`,
      backgroundColor: "var(--accent)",
    };
    const timing = { duration: panelDuration, fill: "both" };
    return [
      panel.animate([
        dot,
        { ...dot, offset: .1, easing: "cubic-bezier(.38, .08, .23, 1)" },
        { transform: "translate(0px, 0px) scale(1, 1)", backgroundColor: "var(--paper)" },
      ], timing),
      ...[...panel.children].map(element => element.animate([
        { opacity: 0 },
        { opacity: 0, offset: .62 },
        { opacity: 1 },
      ], timing)),
    ];
  }

  function openPanel() {
    panel.showModal();
    if (!canAnimatePanel()) return;
    const animations = createPanelReveal();
    panelOpening = animations;
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (panelOpening !== animations) return;
      panelOpening = undefined;
      for (const animation of animations) animation.cancel();
    });
  }

  async function hidePanel() {
    panel.dataset.panelExit = "";
    const opening = panelOpening;
    panelOpening = undefined;
    let animations = opening ?? [];
    if (canAnimatePanel()) {
      if (!opening) {
        animations = createPanelReveal();
        for (const animation of animations) animation.currentTime = panelDuration;
      }
      if (animations[0].currentTime > 0) {
        for (const animation of animations) animation.reverse();
        await Promise.allSettled(animations.map(animation => animation.finished));
      }
    }
    panel.close();
    for (const animation of animations) animation.cancel();
    delete panel.dataset.panelExit;
  }

  async function returnHome() {
    const trigger = openTrigger;
    openTrigger = null;
    if (panel.open) await hidePanel();
    delete panel.dataset.menuPanel;
    panelMenuTitle.hidden = true;
    for (const scene of contentScenes.values()) await scene.hide();
    await menuTransition.exit();
    await new Promise(requestAnimationFrame);

    if (openRoute?.view !== "home") return;
    const fallback = hero.querySelector('.brand a[href="#home"]');
    const reel = trigger?.closest(".reel");
    const reelLink = reel && [...reel.querySelectorAll(".reel-set:first-child a")].find(link => link.hash === trigger.hash);
    const target = reelLink ?? (trigger?.isConnected && !trigger.closest("[aria-hidden='true']") ? trigger : fallback);
    target?.focus({ preventScroll: true });
  }

  async function renderRoute(trigger) {
    const route = readRoute();
    const previous = openRoute;
    if (route.key === previous?.key) return;
    const revision = ++routeRevision;
    openRoute = route;

    const section = route.project ? "projects" : route.view;
    const sectionLink = navigation.find(link => link.hash === `#${section}`);
    for (const link of navigation) {
      if (link === sectionLink) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }

    const scene = contentScenes.get(route.view);
    const switchesScene = contentScenes.get(previous?.view) !== scene;
    if (previous && previous.view !== "home" && (route.view === "home" || switchesScene)) {
      enteringScene = false;
      returningHome ??= returnHome().finally(() => { returningHome = undefined; });
    }
    if (route.view === "home") return;

    if (returningHome) await returningHome;
    if (revision !== routeRevision) return;
    if (scene) {
      if (previous?.view !== route.view) openTrigger = trigger;
      await scene.show(route.photo);
      return;
    }
    if (enteringScene) {
      enteringScene = false;
      menuTransition.reset();
    }

    if (!panel.open) {
      openTrigger = trigger;
      if (trigger?.matches(".hero-nav a") && !route.project) {
        enteringScene = true;
        const staged = await menuTransition.enter(trigger);
        if (revision !== routeRevision) return;
        if (readRoute().key !== route.key) {
          renderRoute();
          return;
        }
        if (!trigger.isConnected || trigger.hash !== `#${route.key}`) {
          closePanel();
          return;
        }
        enteringScene = false;

        if (staged) {
          panel.dataset.menuPanel = "";
          if (hero.contains(document.activeElement)) document.activeElement.blur();
        }
      }
    }

    if (route.project) showProject(route.project);
    const activeView = views.get(route.view);
    for (const view of views.values()) view.hidden = view !== activeView;
    const heading = activeView.querySelector("h2");
    const menuPanel = panel.hasAttribute("data-menu-panel");
    if (menuPanel) {
      const label = sectionLink?.textContent.trim() || heading.textContent;
      if (panelMenuTitle.textContent !== label) panelMenuTitle.textContent = label;
      panelMenuTitle.hidden = false;
    }
    const title = menuPanel && !route.project ? panelMenuTitle : heading;
    panel.setAttribute("aria-labelledby", title.id);
    if (!panel.open) openPanel();
    if (!trigger?.matches("[data-project-step]")) {
      panel.scrollTop = 0;
      title.focus({ preventScroll: true });
    }
  }

  function navigate(hash, trigger, replace = false) {
    if (location.hash !== hash) {
      if (replace) history.replaceState(null, "", hash);
      else history.pushState(null, "", hash);
    }
    renderRoute(trigger);
  }

  function closePanel() {
    navigate("#home", null, true);
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-route]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (returningHome || (enteringScene && link.hash !== "#home")) return;
    navigate(link.hash, link, openRoute?.view === "gallery" && link.matches(".gallery-thumb"));
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || panel.open || (!enteringScene && !contentScenes.has(openRoute?.view))) return;
    event.preventDefault();
    closePanel();
  });

  panel.querySelector("[data-close-panel]").addEventListener("click", closePanel);
  hero.querySelector("[data-gallery-close]").addEventListener("click", closePanel);
  hero.querySelector("[data-skills-close]").addEventListener("click", closePanel);
  panel.addEventListener("cancel", event => {
    event.preventDefault();
    closePanel();
  });
  panel.addEventListener("close", () => {
    if (!panel.open && views.has(openRoute?.view) && !returningHome) closePanel();
  });

  let downOnBackdrop = false;
  panel.addEventListener("pointerdown", event => {
    const bounds = panel.getBoundingClientRect();
    downOnBackdrop = event.target === panel && (
      event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom
    );
  });
  panel.addEventListener("click", event => {
    if (downOnBackdrop && event.target === panel) closePanel();
    downOnBackdrop = false;
  });

  for (const button of projectView.querySelectorAll("[data-project-step]")) {
    button.addEventListener("click", () => {
      if (returningHome || !openRoute?.project) return;
      const index = doaProjects.indexOf(openRoute.project);
      const nextIndex = (index + Number(button.dataset.projectStep) + doaProjects.length) % doaProjects.length;
      navigate(`#project-${doaProjects[nextIndex].id}`, button, true);
    });
  }

  window.addEventListener("hashchange", () => renderRoute());
  window.addEventListener("popstate", () => renderRoute());
  renderRoute();

  const motionToggle = document.querySelector("[data-motion-toggle]");
  let choseMotion = false;

  function setMotion(paused) {
    const label = paused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động";
    root.dataset.motion = paused ? "paused" : "running";
    motionToggle.setAttribute("aria-pressed", String(paused));
    motionToggle.setAttribute("aria-label", label);
    motionToggle.title = label;
  }

  setMotion(reducedMotion.matches);
  motionToggle.addEventListener("click", () => {
    choseMotion = true;
    setMotion(root.dataset.motion !== "paused");
  });
  reducedMotion.addEventListener("change", event => {
    if (!choseMotion) setMotion(event.matches);
  });

  const fullscreenToggle = document.querySelector("[data-fullscreen-toggle]");
  const controlsStatus = document.querySelector("[data-controls-status]");
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
  let changingFullscreen = false;

  function syncFullscreen() {
    const active = Boolean(fullscreenElement());
    const label = active ? "Thoát toàn màn hình" : "Toàn màn hình";
    fullscreenToggle.setAttribute("aria-pressed", String(active));
    fullscreenToggle.setAttribute("aria-label", label);
    fullscreenToggle.title = label;
  }

  function reportFullscreenError() {
    controlsStatus.textContent = "Không thể đổi chế độ toàn màn hình trong cửa sổ này.";
  }

  syncFullscreen();
  for (const event of ["fullscreenchange", "webkitfullscreenchange"]) {
    document.addEventListener(event, syncFullscreen);
  }
  for (const event of ["fullscreenerror", "webkitfullscreenerror"]) {
    document.addEventListener(event, reportFullscreenError);
  }

  fullscreenToggle.addEventListener("click", async () => {
    if (changingFullscreen) return;
    controlsStatus.textContent = "";
    changingFullscreen = true;

    try {
      if (fullscreenElement()) {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.webkitExitFullscreen();
      } else if (document.fullscreenEnabled && typeof root.requestFullscreen === "function") {
        await root.requestFullscreen();
      } else if (document.webkitFullscreenEnabled && typeof root.webkitRequestFullscreen === "function" && typeof document.webkitExitFullscreen === "function") {
        await root.webkitRequestFullscreen();
      } else {
        reportFullscreenError();
      }
    } catch {
      reportFullscreenError();
    } finally {
      changingFullscreen = false;
      syncFullscreen();
    }
  });

  const contactForm = panel.querySelector("[data-contact-form]");
  const contactStatus = contactForm.querySelector("[data-contact-status]");
  const contactEmail = "dungnn.work@gmail.com";

  contactForm.addEventListener("input", () => { contactStatus.textContent = ""; });

  const submitButton = contactForm.querySelector('button[type="submit"]');

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    const fields = new FormData(contactForm);
    const name = fields.get("name").trim();
    const email = fields.get("email").trim();
    const message = fields.get("message").trim();
    submitButton.disabled = true;
    contactStatus.textContent = "Đang gửi tin nhắn...";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name, email, message,
          access_key: "0a1a9cb7-0ca6-4250-b2ee-0f3f3bbe4e3b",
          subject: `Liên hệ từ portfolio: ${name}`,
          from_name: "Portfolio dungnnwork.github.io",
          replyto: email,
          botcheck: fields.get("_honey") ? true : "",
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== "true") {
        const reason = result.message || `Lỗi máy chủ (${response.status}).`;
        contactStatus.textContent = `Chưa gửi được: ${reason}`;
        return;
      }
      contactForm.reset();
      contactStatus.textContent = "Đã gửi tin nhắn. Cảm ơn bạn, mình sẽ phản hồi sớm.";
    } catch (error) {
      contactStatus.textContent = error.name === "AbortError"
        ? `Máy chủ phản hồi quá lâu. Bạn thử lại sau hoặc email trực tiếp tới ${contactEmail}.`
        : `Chưa gửi được (lỗi mạng). Bạn thử lại sau hoặc email trực tiếp tới ${contactEmail}.`;
    } finally {
      clearTimeout(timer);
      submitButton.disabled = false;
    }
  });
})();
