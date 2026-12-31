(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.querySelector(".top");
  const rail = document.getElementById("sectionRail");
  const drawer = document.getElementById("mobileDrawer");
  const trigger = header.querySelector(".menu");
  const links = drawer.querySelector(".drawer-links");
  const preference = document.getElementById("reduce-motion");
  const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionKey = "readaloud-site-reduce-motion";
  const stops = [
    ["overview", "Overview"], ["demo", "Live demo"], ["workspace", "Workspace"],
    ["questions", "FAQ"], ["access", "Windows access"]
  ].map(([id, title]) => ({ id, title, section: document.getElementById(id) }));
  const desktopLinks = [...header.querySelectorAll("#site-nav a, .nav-cta")];
  const faqSlot = document.querySelector(".info-slot");
  const faqAside = document.querySelector(".info-aside");
  const hero = stops[0].section;
  let active = -1;
  let frame = 0;
  let tipTimer;
  let destination = null;
  let requestedStill = false;
  try { requestedStill = localStorage.getItem(motionKey) === "1"; } catch { /* Storage is optional. */ }

  function applyMotionPreference() {
    const still = systemMotion.matches || requestedStill;
    root.toggleAttribute("data-reduced-motion", still);
    preference.checked = still;
    preference.disabled = systemMotion.matches;
    window.dispatchEvent(new Event("readaloud:motionchange"));
    schedule();
  }

  preference.addEventListener("change", () => {
    requestedStill = preference.checked;
    try { localStorage.setItem(motionKey, requestedStill ? "1" : "0"); } catch { /* Applies for this visit. */ }
    applyMotionPreference();
  });
  systemMotion.addEventListener("change", applyMotionPreference);

  for (const stop of stops) {
    stop.section.tabIndex = -1;
    const tick = document.createElement("a");
    tick.href = "#" + stop.id;
    tick.setAttribute("aria-label", stop.title);
    tick.className = "rail-stop";
    const tip = document.createElement("span");
    tip.className = "rail-tip";
    tip.textContent = stop.title;
    tip.setAttribute("aria-hidden", "true");
    tick.append(tip);
    rail.append(tick);
    const row = document.createElement("a");
    row.href = tick.getAttribute("href");
    row.textContent = stop.title;
    links.append(row);
    stop.tick = tick;
    stop.row = row;
  }

  function setCurrent(link, current) {
    if (current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  function sectionAt(y, bounds) {
    const index = bounds.findLastIndex((rect) => rect.top <= y);
    return Math.max(0, index);
  }
  const getChromeBottom = () => Math.ceil(header.getBoundingClientRect().bottom);
  window.readAloudChromeBottom = getChromeBottom;

  function pinSetup(top) {
    const slot = faqSlot.getBoundingClientRect();
    const height = faqAside.offsetHeight;
    const enabled = innerWidth > 820 && !root.hasAttribute("data-reduced-motion")
      && height + top + 16 < innerHeight && slot.height > height + 1;
    let state = "";
    if (enabled && slot.top <= top) state = slot.bottom > top + height ? "fixed" : "end";
    if (state === "fixed") {
      faqAside.style.setProperty("--pin-x", slot.left + "px");
      faqAside.style.setProperty("--pin-width", slot.width + "px");
      faqAside.style.setProperty("--pin-top", top + "px");
    }
    if (faqAside.dataset.pin !== state) faqAside.dataset.pin = state;
  }

  function update() {
    frame = 0;
    header.classList.toggle("is-floating", scrollY > 32);
    const chrome = getChromeBottom();
    root.style.setProperty("--chrome-h", chrome + "px");
    const bounds = stops.map(({ section }) => section.getBoundingClientRect());
    const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
    const current = bottom ? stops.length - 1 : sectionAt(Math.min(innerHeight * .36, chrome + 100), bounds);
    if (current !== active) {
      active = current;
      stops.forEach(({ row, tick }, i) => {
        setCurrent(row, i === active);
        setCurrent(tick, i === active);
        tick.tabIndex = i === active ? 0 : -1;
      });
      desktopLinks.forEach((link) => setCurrent(link, link.hash === "#" + stops[current].id));
    }
    const darkAt = (y) => stops[sectionAt(y, bounds)].section.dataset.tone === "dark";
    header.classList.toggle("is-on-dark", darkAt(chrome * .65));
    rail.classList.toggle("is-on-dark", darkAt(innerHeight / 2));
    const beat = root.hasAttribute("data-reduced-motion") ? 1 :
      Math.max(0, Math.min(1, (-bounds[0].top / Math.max(1, bounds[0].height) - .06) / .25));
    hero.style.setProperty("--cue-shift", beat.toFixed(3));
    pinSetup(chrome + 24);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function showLabel(index) {
    clearTimeout(tipTimer);
    stops.forEach(({tick}, i) => tick.classList.toggle("is-scrubbed", i === index));
    tipTimer = setTimeout(() => stops.forEach(({tick}) => tick.classList.remove("is-scrubbed")), 1500);
  }
  rail.addEventListener("keydown", (event) => {
    const i = stops.findIndex(({tick}) => tick === event.target);
    if (i < 0) return;
    const next = { ArrowDown: Math.min(stops.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: stops.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    stops[next].tick.focus();
    showLabel(next);
  });
  let scrub = null;
  rail.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    const i = stops.findIndex(({tick}) => tick === event.target.closest("a"));
    if (i < 0) return;
    scrub = { id: event.pointerId, first: i, index: i };
    rail.setPointerCapture(event.pointerId);
    showLabel(i);
  });
  rail.addEventListener("pointermove", (event) => {
    if (scrub?.id !== event.pointerId) return;
    const index = stops.findIndex(({tick}) => {
      const rect = tick.getBoundingClientRect();
      return event.clientY >= rect.top && event.clientY <= rect.bottom;
    });
    if (index >= 0 && index !== scrub.index) { scrub.index = index; showLabel(index); }
  });
  rail.addEventListener("pointerup", (event) => {
    if (scrub?.id !== event.pointerId) return;
    const target = stops[scrub.index].tick;
    scrub = null;
    rail.releasePointerCapture(event.pointerId);
    target.click();
  });
  rail.addEventListener("pointercancel", () => { scrub = null; });

  function closeDrawer() { if (drawer.open) drawer.close(); }
  trigger.addEventListener("click", () => {
    update();
    const bounds = stops.map(({section}) => section.getBoundingClientRect());
    const backdrop = stops[sectionAt(Math.min(190, innerHeight / 3), bounds)].section;
    drawer.classList.toggle("is-on-dark", backdrop.dataset.tone === "dark");
    drawer.showModal();
    document.body.classList.add("modal-open");
    trigger.setAttribute("aria-expanded", "true");
    stops[active].row.focus({preventScroll:true});
    window.dispatchEvent(new Event("readaloud:drawerchange"));
  });
  drawer.querySelector(".drawer-close").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) {
      const rect = drawer.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeDrawer();
    }
  });
  links.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    destination = document.getElementById(link.hash.slice(1));
    closeDrawer();
  });
  drawer.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    trigger.setAttribute("aria-expanded", "false");
    if (destination) {
      if (location.hash !== "#" + destination.id) location.hash = destination.id;
      else destination.scrollIntoView();
      destination.focus({preventScroll:true});
      destination = null;
    } else trigger.focus({preventScroll:true});
    window.dispatchEvent(new Event("readaloud:drawerchange"));
    schedule();
  });
  rail.hidden = false;
  trigger.hidden = typeof drawer.showModal !== "function";
  root.classList.add("has-section-nav");
  window.addEventListener("scroll", schedule, {passive:true});
  window.addEventListener("resize", schedule);
  header.addEventListener("transitionend", schedule);
  document.fonts.ready.then(schedule);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(schedule);
    [header, faqSlot, faqAside, ...stops.map(stop => stop.section)].forEach(node => observer.observe(node));
  }
  applyMotionPreference();
  update();
})();
