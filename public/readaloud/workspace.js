"use strict";

(() => {
  const chapter = document.querySelector(".desk-chapter");
  if (!chapter) return;
  const track = chapter.querySelector(".desk-track");
  const stage = chapter.querySelector(".desk-stage");
  const inner = chapter.querySelector(".desk-inner");
  const deck = chapter.querySelector(".desk-deck");
  const tablist = chapter.querySelector(".desk-tabs");
  const tabs = [...tablist.querySelectorAll("a")];
  const cards = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const header = document.querySelector(".top");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stops = [0.24, 0.54, 0.84];
  const last = cards.length - 1;
  let active = 0;
  let travel = 0;
  let cardWidth = 0;
  let frame = 0;
  let previousProgress = -1;
  let startTouch = null;
  let suppressClickUntil = 0;

  function clamp(value, lo = 0, hi = 1) {
    return Math.max(lo, Math.min(hi, value));
  }
  function headerBottom() {
    const bottom = window.readAloudChromeBottom?.() ?? header?.getBoundingClientRect().bottom ?? 0;
    return Math.max(0, Math.min(bottom, innerHeight / 3));
  }
  function select(index) {
    const moveFocus = cards.some((card, i) => i !== index && card.contains(document.activeElement));
    if (moveFocus) tabs[index].focus({ preventScroll: true });
    active = index;
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const card = cards[i];
      card.hidden = !travel && !selected;
      card.inert = !selected;
      card.setAttribute("aria-hidden", String(!selected));
    });
  }
  function draw(progress) {
    if (progress === previousProgress) return;
    previousProgress = progress;
    const spread = clamp((progress - 0.07) / (stops[0] - 0.07));
    const ease = spread * spread * (3 - 2 * spread);
    const slide = last * clamp((progress - stops[0]) / (stops[last] - stops[0]));
    const next = Math.round(slide);
    if (active !== next) select(next);
    const tuck = Math.min(31, cardWidth * 0.055);
    const step = cardWidth + Math.min(28, cardWidth * 0.045);
    cards.forEach((card, i) => {
      const distance = i - slide;
      const offset = Math.min(Math.abs(distance), 1);
      const x = (i - 0.5) * tuck * (1 - ease) + distance * step * ease;
      const y = -i * 3 * (1 - ease) + offset * 5 * ease;
      const rotation = (i ? i * 2.8 : -0.9) * (1 - ease);
      const scale = (1 - i * 0.027) * (1 - ease) + (1 - offset * 0.035) * ease;
      card.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      card.style.zIndex = String(100 - Math.round(Math.abs(distance) * 12));
    });
  }
  function position() {
    frame = 0;
    if (!travel) return;
    const rect = track.getBoundingClientRect();
    const top = headerBottom();
    const offset = top - rect.top;
    const pin = offset < 0 ? "before" : offset > travel ? "after" : "fixed";
    if (pin === "fixed") {
      stage.style.setProperty("--desk-top", top + "px");
      stage.style.setProperty("--desk-left", rect.left + "px");
      stage.style.setProperty("--desk-width", rect.width + "px");
    }
    if (track.dataset.pin !== pin) track.dataset.pin = pin;
    draw(clamp(offset / travel));
  }
  function requestPosition() {
    if (travel && !frame) frame = requestAnimationFrame(position);
  }
  function moveTo(index) {
    if (!travel) {
      select(index);
      return;
    }
    const y = scrollY + track.getBoundingClientRect().top - headerBottom() + stops[index] * travel;
    window.scrollTo({ top: y, behavior: "instant" });
    position();
  }
  function measure() {
    const wasPinned = track.dataset.pin === "fixed";
    const wasScrubbing = Boolean(travel);
    const spacing = getComputedStyle(stage);
    const naturalHeight = inner.offsetHeight + parseFloat(spacing.paddingTop) + parseFloat(spacing.paddingBottom);
    const room = Math.floor(innerHeight - Math.max(headerBottom(), 76));
    // A short stage must leave the header, captions and all three tabs reachable.
    const calm = reduced.matches || document.documentElement.hasAttribute("data-reduced-motion");
    const canPin = !calm && innerHeight > 560 && naturalHeight <= room;
    travel = canPin ? Math.round(clamp(innerHeight * 1.45, 690, 1320)) : 0;
    stage.style.setProperty("--desk-room", room + "px");
    chapter.toggleAttribute("data-scrub", canPin);
    track.style.height = canPin ? room + travel + "px" : "";
    if (!canPin) {
      delete track.dataset.pin;
      cards.forEach(card => {
        card.style.removeProperty("transform");
        card.style.removeProperty("z-index");
      });
    }
    select(active);
    cardWidth = cards[active].offsetWidth;
    previousProgress = -1;
    if (wasScrubbing && !canPin && wasPinned) {
      window.scrollTo({ top: scrollY + track.getBoundingClientRect().top - headerBottom(), behavior: "instant" });
    }
    position();
  }
  function followFragment() {
    const index = cards.findIndex(card => "#" + card.id === location.hash);
    if (index !== -1) moveTo(index);
  }
  function setupLightbox() {
    const dialog = chapter.querySelector(".desk-lightbox");
    if (typeof dialog.showModal !== "function") return;
    const title = dialog.querySelector("strong");
    const view = dialog.querySelector(".desk-lightbox-view");
    const image = view.querySelector("img");
    const sizeButton = dialog.querySelector(".desk-size-button");
    const closeButton = dialog.querySelector(".desk-close-button");
    const launchers = cards.map(card => card.querySelector(".desk-screen"));
    let launcher;
    let originY = 0;
    let opening;

    function checkSize() {
      if (!dialog.open || dialog.hasAttribute("data-actual")) return;
      sizeButton.hidden = !image.naturalWidth ||
        (image.naturalWidth <= image.clientWidth + 1 && image.naturalHeight <= image.clientHeight + 1);
    }
    function setActual(actual) {
      dialog.toggleAttribute("data-actual", actual);
      sizeButton.setAttribute("aria-pressed", String(actual));
      view.tabIndex = actual ? 0 : -1;
      view.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (actual) view.focus({ preventScroll: true });
      else checkSize();
    }
    launchers.forEach((link, i) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.setAttribute("aria-label", "View the full-size " + tabs[i].textContent + " screenshot");
      link.addEventListener("click", event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const thumb = link.querySelector("img");
        const start = link.getBoundingClientRect();
        launcher = link;
        originY = scrollY;
        title.textContent = tabs[i].textContent;
        image.alt = thumb.alt;
        const sourceWidth = Number(thumb.getAttribute("width"));
        image.width = sourceWidth;
        image.height = Number(thumb.getAttribute("height"));
        image.src = link.href;
        dialog.style.setProperty("--desk-source-width", sourceWidth + "px");
        dialog.showModal();
        document.body.classList.add("modal-open");
        closeButton.focus({ preventScroll: true });
        setActual(false);
        if (!reduced.matches && !document.documentElement.hasAttribute("data-reduced-motion")) {
          const end = dialog.getBoundingClientRect();
          const dy = clamp(start.top + start.height / 2 - end.top - end.height / 2, -46, 46);
          opening = dialog.animate([
            { opacity: 0.5, transform: `translateY(${dy}px) scale(${clamp(start.width / end.width, 0.89, 1)})` },
            { opacity: 1, transform: "none" }
          ], { duration: 200, easing: "cubic-bezier(.22,.75,.18,1)" });
        }
        window.dispatchEvent(new Event("readaloud:modalchange"));
      });
    });
    image.addEventListener("load", checkSize);
    window.addEventListener("resize", checkSize, { passive: true });
    sizeButton.addEventListener("click", () => setActual(!dialog.hasAttribute("data-actual")));
    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
      opening?.cancel();
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("modal-open");
      window.scrollTo({ top: originY, behavior: "instant" });
      position();
      if (launcher?.closest("[inert]")) moveTo(launchers.indexOf(launcher));
      launcher?.focus({ preventScroll: true });
      window.dispatchEvent(new Event("readaloud:modalchange"));
    });
  }
  tablist.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    const card = cards[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", card.id);
    card.setAttribute("role", "tabpanel");
    tab.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      moveTo(index);
    });
    tab.addEventListener("keydown", event => {
      const destination = {
        ArrowLeft: (index + last) % cards.length,
        ArrowRight: (index + 1) % cards.length,
        Home: 0, End: last, " ": index
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      tabs[destination].focus({ preventScroll: true });
      moveTo(destination);
    });
  });
  deck.addEventListener("touchstart", event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  deck.addEventListener("touchcancel", () => { startTouch = null; }, { passive: true });
  deck.addEventListener("touchend", event => {
    if (!startTouch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - startTouch.clientX;
    const dy = end.clientY - startTouch.clientY;
    startTouch = null;
    if (Math.abs(dx) < 44 || Math.abs(dx) <= Math.abs(dy) * 1.35) return;
    suppressClickUntil = performance.now() + 400;
    moveTo(clamp(active + (dx < 0 ? 1 : -1), 0, last));
  }, { passive: true });
  deck.addEventListener("click", event => {
    if (performance.now() < suppressClickUntil) event.preventDefault();
  }, true);
  chapter.setAttribute("data-enhanced", "");
  setupLightbox();
  select(0);
  measure();
  followFragment();
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(inner);
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("scroll", requestPosition, { passive: true });
  window.addEventListener("readaloud:motionchange", measure);
  window.addEventListener("hashchange", followFragment);
  reduced.addEventListener("change", measure);
})();
