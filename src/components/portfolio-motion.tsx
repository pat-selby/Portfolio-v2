"use client";

import { MotionConfig } from "motion/react";
import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";

import "@/app/portfolio-motion.css";

const preferenceKey = "portfolio-reduce-motion";
const localChange = "portfolio:motion-preference";
const systemQuery = "(prefers-reduced-motion: reduce)";
let unsavedPreference: boolean | undefined;

function readUserPreference() {
  if (unsavedPreference !== undefined) return unsavedPreference;
  try {
    return localStorage.getItem(preferenceKey) === "1";
  } catch {
    return false;
  }
}

function setUserReduced(value: boolean) {
  try {
    localStorage.setItem(preferenceKey, value ? "1" : "0");
    unsavedPreference = undefined;
  } catch {
    unsavedPreference = value;
  }
  window.dispatchEvent(new Event(localChange));
}

function watchUserPreference(notify: () => void) {
  const fromAnotherTab = (event: StorageEvent) => {
    if (event.key === preferenceKey || event.key === null) notify();
  };
  window.addEventListener(localChange, notify);
  window.addEventListener("storage", fromAnotherTab);
  return () => {
    window.removeEventListener(localChange, notify);
    window.removeEventListener("storage", fromAnotherTab);
  };
}

function watchSystemPreference(notify: () => void) {
  const query = window.matchMedia(systemQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const MotionPreference = createContext({
  reduced: true,
  systemReduced: true,
  userReduced: false,
  setUserReduced,
});

export function usePortfolioMotion() {
  return useContext(MotionPreference);
}

export function PortfolioMotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useSyncExternalStore(
    watchSystemPreference,
    () => window.matchMedia(systemQuery).matches,
    () => true,
  );
  const userReduced = useSyncExternalStore(watchUserPreference, readUserPreference, () => false);
  const reduced = systemReduced || userReduced;

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-reduced-motion", reduced);
    return () => root.removeAttribute("data-reduced-motion");
  }, [reduced]);

  return (
    <MotionPreference.Provider value={{ reduced, systemReduced, userReduced, setUserReduced }}>
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
    </MotionPreference.Provider>
  );
}

/** One semantic list; a second, inert copy provides a seamless return to the first result. */
export function ResultsStrip({ children }: { children: ReactNode }) {
  const { reduced } = usePortfolioMotion();
  const region = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLUListElement>(null);
  const items = Children.map(children, (child) => <li>{child}</li>);

  useEffect(() => {
    const viewport = region.current;
    const list = first.current;
    if (reduced || !viewport || !list) return;

    let visible = false;
    let interacting = false;
    let hovering = false;
    let frame = 0;
    let lastFrame = 0;
    let fraction = 0;
    let resumeTimer = 0;
    let period = list.offsetWidth;

    function update() {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      if (!viewport || !visible || document.hidden || hovering || interacting || viewport.matches(":focus-within")) return;
      frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      if (!viewport) return;
      if (lastFrame && period > 0) {
        fraction += Math.min(now - lastFrame, 60) * 0.032;
        const pixels = Math.floor(fraction);
        if (pixels > 0) {
          viewport.scrollLeft = (viewport.scrollLeft + pixels) % period;
          fraction -= pixels;
        }
      }
      lastFrame = now;
      frame = requestAnimationFrame(tick);
    }
    const pause = () => { interacting = true; clearTimeout(resumeTimer); update(); };
    const resume = () => {
      if (!interacting) return;
      clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => { interacting = false; update(); }, 1500);
    };
    const wheel = () => { pause(); resume(); };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") { hovering = true; update(); } };
    const leave = () => { hovering = false; update(); };
    const afterBlur = () => { queueMicrotask(update); };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const geometry = new ResizeObserver(() => { period = list.offsetWidth; });
    visibility.observe(viewport);
    geometry.observe(list);
    viewport.addEventListener("pointerenter", enter);
    viewport.addEventListener("pointerleave", leave);
    viewport.addEventListener("pointerdown", pause);
    window.addEventListener("pointerup", resume);
    window.addEventListener("pointercancel", resume);
    viewport.addEventListener("wheel", wheel, { passive: true });
    viewport.addEventListener("focusin", update);
    viewport.addEventListener("focusout", afterBlur);
    document.addEventListener("visibilitychange", update);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      clearTimeout(resumeTimer);
      visibility.disconnect();
      geometry.disconnect();
      viewport.removeEventListener("pointerenter", enter);
      viewport.removeEventListener("pointerleave", leave);
      viewport.removeEventListener("pointerdown", pause);
      window.removeEventListener("pointerup", resume);
      window.removeEventListener("pointercancel", resume);
      viewport.removeEventListener("wheel", wheel);
      viewport.removeEventListener("focusin", update);
      viewport.removeEventListener("focusout", afterBlur);
      document.removeEventListener("visibilitychange", update);
    };
  }, [reduced]);

  return (
    <div ref={region} className="portfolio-results" data-flow={reduced ? undefined : ""}
      role="group" aria-label="Portfolio results" tabIndex={reduced ? undefined : 0}>
      <ul ref={first}>{items}</ul>
      {!reduced && <ul aria-hidden="true" inert>{items}</ul>}
    </div>
  );
}

export function PortfolioFilm({ src, poster, label }: { src: string; poster: string; label: string }) {
  const { reduced } = usePortfolioMotion();
  const film = useRef<HTMLVideoElement>(null);
  const previous = useRef(reduced);
  useEffect(() => {
    if (reduced && !previous.current) film.current?.pause();
    previous.current = reduced;
  }, [reduced]);

  return (
    <video ref={film} src={src} poster={poster}
      className="mx-auto aspect-video w-full object-contain" controls playsInline
      preload="none" aria-label={label} />
  );
}
