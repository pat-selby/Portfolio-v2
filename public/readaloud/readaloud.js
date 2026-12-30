"use strict";

const element = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupMenu() {
  const trigger = document.querySelector(".menu");
  const nav = element("site-nav");
  const setOpen = (open) => {
    trigger.setAttribute("aria-expanded", String(open));
    trigger.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  };
  trigger.addEventListener("click", () => {
    const opening = !nav.classList.contains("is-open");
    setOpen(opening);
    if (opening) nav.querySelector("a").focus();
  });
  nav.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget) && event.relatedTarget !== trigger) setOpen(false);
  });
  document.addEventListener("click", (e) => {
    if (!trigger.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      trigger.focus();
    }
  });
  matchMedia("(max-width: 680px)").addEventListener("change", () => setOpen(false));
}

function setupVideos() {
  const hero = document.querySelector(".hero-motion");
  const control = document.querySelector(".motion-toggle");
  const dialog = element("film");
  const player = element("product-film");
  const launch = document.querySelector("[data-film]");
  const network = navigator.connection;
  let onScreen = false;
  let userPaused = false;
  let failed = false;
  let tryCueOnClose = false;
  const chapterButtons = Array.from(document.querySelectorAll(".film-controls [data-time]"));
  function currentChapter() {
    const latest = chapterButtons.filter((button) => Number(button.dataset.time) <= player.currentTime).at(-1);
    chapterButtons.forEach((button) => {
      if (button === latest && Number(button.dataset.time) > 0) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  player.addEventListener("timeupdate", currentChapter);
  chapterButtons.forEach((button) => button.addEventListener("click", () => {
    player.currentTime = Number(button.dataset.time);
    player.play().catch(() => {});
  }));
  element("try-film-cue").addEventListener("click", (e) => {
    e.preventDefault();
    tryCueOnClose = true;
    dialog.close();
  });
  function showPlaybackState() {
    const verb = hero.paused ? "Play" : "Pause";
    control.dataset.paused = String(hero.paused);
    control.setAttribute("aria-label", verb + " background motion");
    control.querySelector(".motion-copy").textContent = verb + " motion";
  }
  function sync() {
    control.hidden = reducedMotion.matches || Boolean(network?.saveData) || failed;
    if (control.hidden || !onScreen || document.hidden || dialog.open || userPaused) {
      hero.pause();
      if (control.hidden) hero.classList.remove("playing");
    } else {
      if (!hero.hasAttribute("src")) hero.src = hero.dataset.src;
      hero.play().catch(showPlaybackState);
    }
    showPlaybackState();
  }
  hero.addEventListener("playing", () => {
    hero.classList.add("playing");
    showPlaybackState();
  });
  hero.addEventListener("error", () => { failed = true; sync(); });
  control.addEventListener("click", () => { userPaused = !hero.paused; sync(); });
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", sync);
  network?.addEventListener("change", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    }).observe(document.querySelector(".hero"));
  } else {
    onScreen = true;
    sync();
  }
  launch.addEventListener("click", (e) => {
    if (typeof dialog.showModal !== "function" || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    dialog.showModal();
    document.body.classList.add("modal-open");
    sync();
    if (!player.hasAttribute("src")) player.src = launch.href;
    player.currentTime = 0;
    player.play().catch(() => { /* Playback can also be started with native controls. */ });
  });
  element("close-film").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (e.clientX < bounds.left || e.clientX > bounds.right ||
        e.clientY < bounds.top || e.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    player.pause();
    document.body.classList.remove("modal-open");
    if (tryCueOnClose) {
      tryCueOnClose = false;
      document.querySelector('[data-cue="0"]').click();
      element("edition").value = "WEB";
      element("demo").dispatchEvent(new Event("reset-sample"));
      element("demo").scrollIntoView();
      element("run-cue").focus({ preventScroll: true });
    } else launch.focus({ preventScroll: true });
    sync();
  });
}

function setupWorkspace() {
  const tabs = Array.from(document.querySelectorAll(".workspace-tabs [role=tab]"));
  function select(index) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      element(tab.getAttribute("aria-controls")).hidden = !active;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (e) => {
      const destination = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0, End: tabs.length - 1
      }[e.key];
      if (destination === undefined) return;
      e.preventDefault();
      select(destination);
      tabs[destination].focus();
    });
  });
}

function setupDemo() {
  const samples = [
    "Ephesians chapter two, verse ten.",
    "Let’s read Psalm one nineteen, verse one hundred and five in the ",
    "Paul makes a similar point in First Thessalonians chapter five, verse eighteen."
  ];
  const editions = { WEB: "World English Bible", BSB: "Berean Standard Bible" };
  const choices = Array.from(document.querySelectorAll("[data-cue]"));
  const edition = element("edition");
  const approval = element("approval");
  const approve = element("approve");
  const run = element("run-cue");
  const progress = document.querySelector(".cue-progress");
  const voiceToggle = element("voice-toggle");
  const synthesis = window.speechSynthesis;
  let voice;
  let voiced = false;
  let selected = 0;
  let phase = "ready";
  let timeout;
  const reference = () => choices[selected].querySelector("small").textContent;
  const spokenCue = () => selected === 1 ? samples[selected] + editions[edition.value] + "." : samples[selected];
  const label = () => reference() + " · " + edition.value;
  const status = (heading, description) => {
    element("preview-heading").textContent = heading;
    element("demo-transcript").textContent = description;
  };
  function discoverVoice() {
    voice = synthesis?.getVoices().find((v) => v.localService && /^en([-_]|$)/i.test(v.lang));
    voiceToggle.hidden = !voice;
  }
  discoverVoice();
  synthesis?.addEventListener("voiceschanged", discoverVoice);
  voiceToggle.addEventListener("click", () => {
    voiced = !voiced;
    voiceToggle.textContent = voiced ? "Voice on" : "Voice off";
    voiceToggle.setAttribute("aria-pressed", String(voiced));
    if (!voiced) synthesis?.cancel();
  });
  function reset() {
    clearTimeout(timeout);
    if (voiced) synthesis?.cancel();
    approve.hidden = true;
    run.setAttribute("aria-disabled", "false");
    element("run-label").textContent = "Play sample cue";
    phase = "ready";
    progress.dataset.current = phase;
    status("Sample transcript", "“" + spokenCue() + "”");
  }
  function sendLive() {
    if (phase !== "preview") return;
    const restoreFocus = document.activeElement === approve;
    phase = "live";
    progress.dataset.current = phase;
    element("live-ref").textContent = reference();
    element("live-text").textContent = editions[edition.value];
    element("live-edition").textContent = edition.value;
    const monitor = element("demo-slide");
    monitor.classList.remove("slide-flash");
    void monitor.offsetWidth;
    monitor.classList.add("slide-flash");
    status("Live on the audience screen", label());
    element("announce").textContent = label() + " is live.";
    approve.hidden = true;
    run.setAttribute("aria-disabled", "false");
    element("run-label").textContent = "Replay sample cue";
    if (restoreFocus) run.focus({ preventScroll: true });
  }
  function showPreview() {
    phase = "preview";
    progress.dataset.current = phase;
    clearTimeout(timeout);
    const passingMention = selected === 2;
    status(passingMention ? "In the queue · current slide held" : "Preview", label());
    element("announce").textContent = passingMention ? label() + " queued. The audience screen stays on the current reading." : "Preview ready for " + label() + ".";
    approve.hidden = !(approval.checked || passingMention);
    if (!approve.hidden) {
      run.setAttribute("aria-disabled", "false");
      element("run-label").textContent = "Replay sample cue";
    } else {
      timeout = setTimeout(sendLive, reducedMotion.matches ? 250 : 800);
    }
  }
  choices.forEach((button, i) => button.addEventListener("click", () => {
    if (selected === i) return;
    selected = i;
    if (i === 1) edition.value = "BSB";
    choices.forEach((choice, index) => {
      choice.classList.toggle("is-selected", index === i);
      choice.setAttribute("aria-pressed", String(index === i));
    });
    reset();
    element("announce").textContent = "Selected " + label() + ".";
  }));
  edition.addEventListener("change", () => {
    if (phase === "reading" || phase === "ready") reset();
    else showPreview();
  });
  approval.addEventListener("change", () => {
    if (phase === "preview") showPreview();
  });
  element("demo").addEventListener("reset-sample", reset);
  approve.addEventListener("click", sendLive);
  run.addEventListener("click", () => {
    if (run.getAttribute("aria-disabled") === "true") return;
    reset();
    phase = "reading";
    progress.dataset.current = phase;
    run.setAttribute("aria-disabled", "true");
    element("run-label").textContent = "Playing sample…";
    const cue = spokenCue();
    const words = cue.split(" ");
    if (voiced && voice) {
      const spoken = new SpeechSynthesisUtterance(cue);
      spoken.voice = voice;
      synthesis.speak(spoken);
    }
    let count = reducedMotion.matches ? words.length : 0;
    function revealWords() {
      count = Math.min(count + 1, words.length);
      status("Sample transcript", "“" + words.slice(0, count).join(" ") + (count === words.length ? "”" : "…"));
      timeout = count === words.length ? setTimeout(showPreview, 300) : setTimeout(revealWords, 160);
    }
    revealWords();
  });
}

setupMenu();
setupVideos();
setupWorkspace();
setupDemo();
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((section) => reveal.observe(section));
}
