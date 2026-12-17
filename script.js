(() => {
  "use strict";
  const nav = document.getElementById("nav");
  const menu = document.getElementById("menu-toggle");
  const header = document.getElementById("cabecera");
  const menuBackground = [document.querySelector("main"), document.querySelector("footer"), document.querySelector(".floating-call"), document.getElementById("install-card")];
  let menuScrollY = 0;
  function closeMenu(returnFocus = false) {
    if (!nav.classList.contains("open")) return;
    nav.classList.remove("open");
    header.classList.remove("menu-active");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
    document.body.style.removeProperty("top");
    menuBackground.forEach(element => { element.inert = false; });
    window.scrollTo(0, menuScrollY);
    if (returnFocus) menu.focus();
  }
  menu.addEventListener("click", () => {
    if (nav.classList.contains("open")) { closeMenu(); return; }
    nav.classList.add("open");
    header.classList.add("menu-active");
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "Cerrar menú");
    menuScrollY = window.scrollY;
    document.body.style.top = `-${menuScrollY}px`;
    document.body.classList.add("menu-open");
    menuBackground.forEach(element => { element.inert = true; });
    nav.querySelector("a")?.focus({ preventScroll: true });
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("click", event => { if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
  window.matchMedia("(min-width: 860px)").addEventListener("change", () => closeMenu());
  window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealItems = document.querySelectorAll(".reveal:not(.is-visible)");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) revealItems.forEach(item => item.classList.add("is-visible"));
  else {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { rootMargin: "0px 0px -7%", threshold: .1 });
    revealItems.forEach(item => observer.observe(item));
  }

  const animatedTitles = [...document.querySelectorAll("main h1, main h2")];
  let titleObserver = null;

  function stableRandom(seed) {
    const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function splitTextNode(node, titleIndex, state) {
    const fragment = document.createDocumentFragment();
    const parts = node.textContent.split(/(\s+)/);
    parts.forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        const space = document.createElement("span");
        space.className = "title-space";
        space.setAttribute("aria-hidden", "true");
        space.textContent = part;
        fragment.append(space);
        return;
      }
      const word = document.createElement("span");
      word.className = "title-word";
      word.setAttribute("aria-hidden", "true");
      [...part].forEach(character => {
        const index = state.letter++;
        const letter = document.createElement("span");
        letter.className = "title-letter";
        letter.textContent = character;
        const seed = titleIndex * 97 + index * 13 + 1;
        const horizontal = Math.round((stableRandom(seed) * 2 - 1) * 58);
        const vertical = Math.round((stableRandom(seed + 3) * 2 - 1) * 46);
        const rotation = ((stableRandom(seed + 7) * 2 - 1) * 10).toFixed(2);
        const delay = (stableRandom(seed + 11) * .34).toFixed(3);
        const duration = (1.55 + stableRandom(seed + 17) * .35).toFixed(3);
        letter.style.setProperty("--letter-x", `${horizontal}px`);
        letter.style.setProperty("--letter-y", `${vertical}px`);
        letter.style.setProperty("--letter-rotate", `${rotation}deg`);
        letter.style.setProperty("--letter-delay", `${delay}s`);
        letter.style.setProperty("--letter-duration", `${duration}s`);
        word.append(letter);
      });
      fragment.append(word);
    });
    node.replaceWith(fragment);
  }

  function prepareTitle(title, titleIndex) {
    const accessibleCopy = title.cloneNode(true);
    accessibleCopy.querySelectorAll("br").forEach(lineBreak => lineBreak.replaceWith(" "));
    const accessibleText = accessibleCopy.textContent.replace(/\s+/g, " ").trim();
    title.setAttribute("aria-label", accessibleText);
    title.classList.add("title-motion");
    const state = { letter: 0 };
    const textNodes = [];
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => splitTextNode(node, titleIndex, state));
  }

  function assembleTitle(title) {
    if (!title || title.classList.contains("is-assembled")) return;
    title.classList.add("is-assembled");
    window.setTimeout(() => title.classList.add("is-settled"), 2250);
    titleObserver?.unobserve(title);
  }

  function initTitleMotion() {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    animatedTitles.forEach(prepareTitle);
    document.documentElement.classList.add("motion-ready");
    titleObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const behindIntro = entry.target.matches(".hero h1") && !dialog.hidden;
      if (!behindIntro) assembleTitle(entry.target);
    }), { rootMargin: "0px 0px -10%", threshold: .35 });
    animatedTitles.forEach(title => titleObserver.observe(title));
  }

  const focusSurfaces = document.querySelectorAll(".treatment-card, .about-copy, .philosophy-inner, .contact-details");
  focusSurfaces.forEach(surface => surface.classList.add("scroll-surface"));
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const focusObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle("is-scroll-focus", entry.isIntersecting);
    }), { rootMargin: "-31% 0px -31%", threshold: .12 });
    focusSurfaces.forEach(surface => focusObserver.observe(surface));
  }

  const installCard = document.getElementById("install-card");
  const installClose = document.getElementById("install-close");
  const installButton = document.getElementById("install-button");
  const androidPanel = document.getElementById("install-android");
  const androidHelp = document.getElementById("android-help");
  const iosPanel = document.getElementById("install-ios");
  const inAppPanel = document.getElementById("install-inapp");
  const inAppAndroid = document.getElementById("install-inapp-android");
  const inAppIOS = document.getElementById("install-inapp-ios");
  const installDismissedKey = "theman-install-dismissed-v2";
  let deferredInstallPrompt = null;
  let installOfferRequested = false;
  const userAgent = navigator.userAgent;
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = () => /android/i.test(userAgent);
  const isInAppBrowser = () => /FBAN|FBAV|Instagram|Line\/|Twitter|LinkedInApp|GSA\/|TikTok|musical_ly|BytedanceWebview/i.test(userAgent) || (isAndroid() && /;\s*wv\)|\bwv\b/i.test(userAgent));
  function wasInstallDismissed() { try { return localStorage.getItem(installDismissedKey) === "1"; } catch { return false; } }
  function hideInstallCard(remember = false) {
    installCard.hidden = true;
    if (remember) try { localStorage.setItem(installDismissedKey, "1"); } catch { /* almacenamiento bloqueado */ }
  }
  function showInstallOffer() {
    if (installOfferRequested || isStandalone() || wasInstallDismissed()) return;
    installOfferRequested = true;
    if (isInAppBrowser()) {
      inAppPanel.hidden = false;
      if (isIOS()) inAppIOS.hidden = false;
      else inAppAndroid.hidden = false;
      installCard.hidden = false;
    }
    else if (isIOS()) { iosPanel.hidden = false; installCard.hidden = false; }
    else if (isAndroid()) {
      androidPanel.hidden = false;
      installButton.hidden = !deferredInstallPrompt;
      androidHelp.hidden = Boolean(deferredInstallPrompt);
      installCard.hidden = false;
    } else if (deferredInstallPrompt) {
      androidPanel.hidden = false; installButton.hidden = false; androidHelp.hidden = true; installCard.hidden = false;
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); deferredInstallPrompt = event;
    if (!installCard.hidden && !isIOS() && !isInAppBrowser()) { androidPanel.hidden = false; installButton.hidden = false; androidHelp.hidden = true; }
  });
  window.addEventListener("appinstalled", () => { deferredInstallPrompt = null; hideInstallCard(true); });
  installClose.addEventListener("click", () => hideInstallCard(true));
  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) { installButton.hidden = true; androidHelp.hidden = false; return; }
    deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null; hideInstallCard(true);
  });

  const dialog = document.getElementById("intro");
  const video = document.getElementById("intro-video");
  const skip = document.getElementById("skip-intro");
  const progress = document.getElementById("intro-progress");
  const replay = document.getElementById("replay-intro");
  const page = [document.querySelector(".skip-link"), header, document.querySelector("main"), document.querySelector("footer"), document.querySelector(".floating-call")];
  const INTRO_VIDEO_MS = 4150;
  const INTRO_HOLD_MS = 350;
  const INTRO_FADE_MS = 500;
  let introReadyTimeout, introPlaybackTimeout, introHoldTimeout, introFadeTimeout, previousFocus;
  let introCompleted = false;
  let introStarted = false;
  let introClosing = false;
  let introIsReplay = false;
  function scheduleInstallOffer() { if (!introCompleted) { introCompleted = true; setTimeout(showInstallOffer, 1300); } }
  function clearIntroTimers() {
    clearTimeout(introReadyTimeout);
    clearTimeout(introPlaybackTimeout);
    clearTimeout(introHoldTimeout);
    clearTimeout(introFadeTimeout);
  }
  function finishIntro(showInstall) {
    clearIntroTimers();
    video.pause();
    video.removeAttribute("src");
    video.load();
    dialog.hidden = true;
    dialog.classList.remove("is-closing");
    document.body.classList.remove("intro-open");
    page.forEach(element => { element.inert = false; });
    introStarted = false;
    introClosing = false;
    if (previousFocus && previousFocus !== document.body) previousFocus.focus({ preventScroll: true });
    else document.querySelector(".brand").focus({ preventScroll: true });
    assembleTitle(document.querySelector(".hero h1"));
    if (showInstall) scheduleInstallOffer();
  }
  function closeIntro({ showInstall = true, immediate = false } = {}) {
    if (dialog.hidden) { if (showInstall) scheduleInstallOffer(); return; }
    if (introClosing) return;
    introClosing = true;
    clearIntroTimers();
    video.pause();
    if (immediate || reduceMotion.matches) { finishIntro(showInstall); return; }
    dialog.classList.add("is-closing");
    introFadeTimeout = setTimeout(() => finishIntro(showInstall), INTRO_FADE_MS);
  }
  function playPreparedIntro() {
    if (dialog.hidden || introClosing || introStarted || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    introStarted = true;
    clearTimeout(introReadyTimeout);
    if (Number.isFinite(video.duration) && video.duration > 0) {
      const playbackRate = Math.min(.9, Math.max(.5, video.duration / (INTRO_VIDEO_MS / 1000)));
      video.defaultPlaybackRate = playbackRate;
      video.playbackRate = playbackRate;
    }
    const playback = video.play();
    if (playback) playback.catch(() => closeIntro({ showInstall: !introIsReplay }));
    introPlaybackTimeout = setTimeout(() => closeIntro({ showInstall: !introIsReplay }), 10000);
  }
  function startIntro(isReplay = false) {
    if (!dialog.hidden) return;
    const mobile = matchMedia("(max-width: 859px)").matches;
    clearIntroTimers();
    introStarted = false;
    introClosing = false;
    introIsReplay = isReplay;
    previousFocus = document.activeElement;
    progress.style.width = "0%";
    dialog.classList.remove("is-closing");
    video.poster = mobile ? "assets/intro-poster-mobile.jpg" : "assets/intro-poster-desktop.jpg";
    video.src = mobile ? "assets/intro-mobile.mp4" : "assets/intro-desktop.mp4";
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.playbackRate = 1;
    dialog.hidden = false;
    document.body.classList.add("intro-open");
    page.forEach(element => { element.inert = true; }); skip.focus({ preventScroll: true });
    introReadyTimeout = setTimeout(() => closeIntro({ showInstall: !isReplay }), 4500);
    video.load();
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) playPreparedIntro();
  }
  skip.addEventListener("click", () => closeIntro({ showInstall: !introIsReplay }));
  video.addEventListener("canplay", playPreparedIntro);
  video.addEventListener("ended", () => {
    clearTimeout(introPlaybackTimeout);
    progress.style.width = "100%";
    introHoldTimeout = setTimeout(() => closeIntro({ showInstall: !introIsReplay }), INTRO_HOLD_MS);
  });
  video.addEventListener("error", () => closeIntro({ showInstall: !introIsReplay }));
  video.addEventListener("timeupdate", () => { if (Number.isFinite(video.duration) && video.duration > 0) progress.style.width = `${100 * video.currentTime / video.duration}%`; });
  replay.addEventListener("click", () => startIntro(true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (!dialog.hidden) closeIntro(); else if (nav.classList.contains("open")) closeMenu(true); else if (!installCard.hidden) hideInstallCard(true);
    }
    if (event.key === "Tab" && !dialog.hidden) { event.preventDefault(); skip.focus(); }
  });
  reduceMotion.addEventListener("change", event => {
    if (event.matches) {
      closeIntro({ immediate: true });
      animatedTitles.forEach(title => title.classList.add("is-assembled", "is-settled"));
      focusSurfaces.forEach(surface => surface.classList.remove("is-scroll-focus"));
      titleObserver?.disconnect();
    }
  });
  initTitleMotion();
  if (!reduceMotion.matches) startIntro(); else addEventListener("load", scheduleInstallOffer, { once: true });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
    addEventListener("load", async () => {
      try {
        const hadController = Boolean(navigator.serviceWorker.controller);
        let reloadingForUpdate = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (!hadController || reloadingForUpdate || sessionStorage.getItem("theman-sw-reloaded-v5") === "1") return;
          reloadingForUpdate = true;
          sessionStorage.setItem("theman-sw-reloaded-v5", "1");
          location.reload();
        });
        const registration = await navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" });
        await registration.update();
        if (registration.waiting) registration.waiting.postMessage({ type: "SKIP_WAITING" });
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (worker) worker.addEventListener("statechange", () => { if (worker.state === "installed" && navigator.serviceWorker.controller) worker.postMessage({ type: "SKIP_WAITING" }); });
        });
      } catch (error) { console.warn("No se pudo registrar la aplicación sin conexión.", error); }
    });
  }
})();
