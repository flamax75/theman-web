(() => {
  "use strict";
  const nav = document.getElementById("nav");
  const menu = document.getElementById("menu-toggle");
  const header = document.getElementById("cabecera");
  function closeMenu(returnFocus = false) {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
    if (returnFocus) menu.focus();
  }
  menu.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("menu-open", open);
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
    }), { rootMargin: "0px 0px -8%", threshold: .12 });
    revealItems.forEach(item => observer.observe(item));
  }

  const installCard = document.getElementById("install-card");
  const installClose = document.getElementById("install-close");
  const installButton = document.getElementById("install-button");
  const androidPanel = document.getElementById("install-android");
  const androidHelp = document.getElementById("android-help");
  const iosPanel = document.getElementById("install-ios");
  const installDismissedKey = "theman-install-dismissed-v1";
  let deferredInstallPrompt = null;
  let installOfferRequested = false;
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = () => /android/i.test(navigator.userAgent);
  function wasInstallDismissed() { try { return localStorage.getItem(installDismissedKey) === "1"; } catch { return false; } }
  function hideInstallCard(remember = false) {
    installCard.hidden = true;
    if (remember) try { localStorage.setItem(installDismissedKey, "1"); } catch { /* almacenamiento bloqueado */ }
  }
  function showInstallOffer() {
    if (installOfferRequested || isStandalone() || wasInstallDismissed()) return;
    installOfferRequested = true;
    if (isIOS()) { iosPanel.hidden = false; installCard.hidden = false; }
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
    if (!installCard.hidden && !isIOS()) { androidPanel.hidden = false; installButton.hidden = false; androidHelp.hidden = true; }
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
  const introKey = "theman-intro-seen-v3";
  let introTimeout, previousFocus, introCompleted = false;
  function didSeeIntro() { try { return sessionStorage.getItem(introKey) === "1"; } catch { return false; } }
  function markIntroSeen() { try { sessionStorage.setItem(introKey, "1"); } catch { /* almacenamiento bloqueado */ } }
  function scheduleInstallOffer() { if (!introCompleted) { introCompleted = true; setTimeout(showInstallOffer, 1300); } }
  function closeIntro({ showInstall = true } = {}) {
    if (dialog.hidden) { if (showInstall) scheduleInstallOffer(); return; }
    clearTimeout(introTimeout); video.pause(); video.removeAttribute("src"); video.load(); dialog.hidden = true;
    document.body.classList.remove("intro-open"); page.forEach(element => { element.inert = false; }); markIntroSeen();
    if (previousFocus && previousFocus !== document.body) previousFocus.focus({ preventScroll: true }); else document.querySelector(".brand").focus({ preventScroll: true });
    if (showInstall) scheduleInstallOffer();
  }
  function startIntro(isReplay = false) {
    if (!dialog.hidden) return;
    const mobile = matchMedia("(max-width: 859px)").matches;
    previousFocus = document.activeElement; progress.style.width = "0%";
    video.poster = mobile ? "assets/intro-poster-mobile.jpg" : "assets/intro-poster-desktop.jpg";
    video.src = mobile ? "assets/intro-mobile.mp4" : "assets/intro-desktop.mp4";
    video.muted = true; video.playsInline = true; dialog.hidden = false; document.body.classList.add("intro-open");
    page.forEach(element => { element.inert = true; }); skip.focus({ preventScroll: true });
    introTimeout = setTimeout(() => closeIntro({ showInstall: !isReplay }), 10000);
    const playback = video.play(); if (playback) playback.catch(() => closeIntro({ showInstall: !isReplay }));
  }
  skip.addEventListener("click", () => closeIntro());
  video.addEventListener("ended", () => closeIntro());
  video.addEventListener("error", () => closeIntro());
  video.addEventListener("timeupdate", () => { if (Number.isFinite(video.duration) && video.duration > 0) progress.style.width = `${100 * video.currentTime / video.duration}%`; });
  replay.addEventListener("click", () => startIntro(true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (!dialog.hidden) closeIntro(); else if (nav.classList.contains("open")) closeMenu(true); else if (!installCard.hidden) hideInstallCard(true);
    }
    if (event.key === "Tab" && !dialog.hidden) { event.preventDefault(); skip.focus(); }
  });
  reduceMotion.addEventListener("change", event => { if (event.matches) closeIntro(); });
  if (!reduceMotion.matches && !didSeeIntro() && !location.hash) startIntro(); else addEventListener("load", scheduleInstallOffer, { once: true });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
    addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("./service-worker.js", { scope: "./" });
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
