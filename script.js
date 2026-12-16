(() => {
  "use strict";
  const nav = document.getElementById("nav");
  const menu = document.getElementById("menu-toggle");
  function closeMenu() {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menú");
  }
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  window.matchMedia("(min-width: 800px)").addEventListener("change", closeMenu);

  const dialog = document.getElementById("intro");
  const video = document.getElementById("intro-video");
  const skip = document.getElementById("skip-intro");
  const progress = document.getElementById("intro-progress");
  const replay = document.getElementById("replay-intro");
  const page = [document.querySelector(".skip-link"), document.querySelector("header"), document.querySelector("main"), document.querySelector("footer")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const key = "theman-intro-seen-v2";
  let timeout;
  let previousFocus;
  function didSeeIntro() {
    try { return sessionStorage.getItem(key) === "1"; } catch { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(key, "1"); } catch { /* storage may be blocked */ }
  }
  function closeIntro() {
    if (dialog.hidden) return;
    clearTimeout(timeout);
    video.pause();
    video.removeAttribute("src");
    video.load();
    dialog.hidden = true;
    document.body.classList.remove("intro-open");
    page.forEach(el => { el.inert = false; });
    markSeen();
    if (previousFocus && previousFocus !== document.body) previousFocus.focus({ preventScroll: true });
    else document.querySelector(".brand").focus({ preventScroll: true });
  }
  function startIntro() {
    if (!dialog.hidden) return;
    const mobile = window.matchMedia("(max-width: 799px)").matches;
    previousFocus = document.activeElement;
    progress.style.width = "0%";
    video.poster = mobile ? "assets/intro-poster-mobile.jpg" : "assets/intro-poster-desktop.jpg";
    video.src = mobile ? "assets/intro-mobile.mp4" : "assets/intro-desktop.mp4";
    video.muted = true;
    video.playsInline = true;
    dialog.hidden = false;
    document.body.classList.add("intro-open");
    page.forEach(el => { el.inert = true; });
    skip.focus({ preventScroll: true });
    // Avoid blocking the page if media cannot autoplay or load.
    timeout = setTimeout(closeIntro, 9000);
    const playback = video.play();
    if (playback) playback.catch(closeIntro);
  }
  skip.addEventListener("click", closeIntro);
  video.addEventListener("ended", closeIntro);
  video.addEventListener("error", closeIntro);
  video.addEventListener("timeupdate", () => {
    if (Number.isFinite(video.duration) && video.duration > 0) progress.style.width = (100 * video.currentTime / video.duration) + "%";
  });
  replay.addEventListener("click", startIntro);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      if (!dialog.hidden) closeIntro();
      else if (nav.classList.contains("open")) { closeMenu(); menu.focus(); }
    }
    if (event.key === "Tab" && !dialog.hidden) {
      event.preventDefault();
      skip.focus();
    }
  });
  reduceMotion.addEventListener("change", event => { if (event.matches) closeIntro(); });
  if (!reduceMotion.matches && !didSeeIntro() && !location.hash) startIntro();
})();
