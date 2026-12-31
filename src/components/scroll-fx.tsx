"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePortfolioMotion } from "@/components/portfolio-motion";
import "@/app/portfolio-work.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** The experience conversation becomes a normal list on touchscreens and short screens. */
export function usePinnedLayout() {
  const { reduced } = usePortfolioMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 720px) and (hover: hover) and (pointer: fine)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return wide && !reduced;
}

export function HorizontalScroll({
  header, children, count, className,
}: {
  header: ReactNode;
  children: ReactNode;
  count: number;
  className?: string;
}) {
  const { reduced } = usePortfolioMotion();
  const galleryId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<((index: number) => void) | null>(null);
  const restoreRef = useRef<number | null>(null);
  const [current, setCurrent] = useState(0);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const content = contentRef.current!;
    const rail = railRef.current!;
    const track = trackRef.current!;
    const cards = Array.from(track.children) as HTMLElement[];
    if (!cards.length) return;
    const chrome = document.querySelector("header");
    const desktop = matchMedia("(min-width: 1000px) and (min-height: 561px) and (hover: hover) and (pointer: fine)");
    let pinned = false;
    let offsets: number[] = [];
    let travel = 0;
    let fanDistance = 0;
    let range = 0;
    let frame = 0;
    let lastIndex = -1;
    let disposed = false;
    section.dataset.enhanced = "";
    const chromeBottom = () => Math.max(0, chrome?.getBoundingClientRect().bottom ?? 0);

    function activeCard() {
      const x = rail.scrollLeft;
      let nearest = 0;
      for (let i = 1; i < offsets.length; i++) {
        if (Math.abs(offsets[i] - x) < Math.abs(offsets[nearest] - x)) nearest = i;
      }
      if (lastIndex !== nearest) {
        lastIndex = nearest;
        setCurrent(nearest);
      }
    }
    function paint() {
      frame = 0;
      if (!pinned) return;
      const top = chromeBottom();
      const local = top - section.getBoundingClientRect().top;
      const pin = local < 0 ? "before" : local >= range ? "after" : "fixed";
      if (section.dataset.pin !== pin) section.dataset.pin = pin;
      stage.style.setProperty("--work-top", top + "px");
      const unfold = clamp((local / fanDistance - .20) / .80, 0, 1);
      const fold = 1 - unfold * unfold * (3 - 2 * unfold);
      track.style.setProperty("--fold", fold.toFixed(4));
      rail.scrollLeft = clamp((local - fanDistance) / .78, 0, travel);
      activeCard();
    }
    function schedule() {
      if (pinned && !frame) frame = requestAnimationFrame(paint);
    }
    function measure() {
      if (disposed) return;
      const first = cards[0];
      travel = Math.max(0, rail.scrollWidth - rail.clientWidth);
      offsets = cards.map(card => clamp(card.offsetLeft + card.offsetWidth / 2 - rail.clientWidth / 2, 0, travel));
      cards.forEach((card, i) => {
        const depth = Math.min(i, 3);
        card.style.setProperty("--stack-x", (first.offsetLeft - card.offsetLeft + depth * 32) + "px");
        card.style.setProperty("--stack-y", (depth * 3) + "px");
        card.style.setProperty("--stack-angle", [-1.5, 1.8, 3.6, 5.3][depth] + "deg");
        card.style.setProperty("--stack-shrink", String(depth * .028));
        card.style.setProperty("--stack-layer", String(cards.length - i));
      });
      const available = innerHeight - Math.max(chromeBottom(), 76);
      pinned = desktop.matches && !reduced && travel > 1 && content.offsetHeight <= available;
      section.toggleAttribute("data-scrub", pinned);
      if (pinned) {
        stage.style.setProperty("--work-room", available + "px");
        fanDistance = Math.min(340, innerHeight * .38);
        range = fanDistance + travel * .78 + Math.min(100, innerHeight * .1);
        section.style.height = (available + range) + "px";
        paint();
      } else {
        section.style.removeProperty("height");
        delete section.dataset.pin;
        activeCard();
      }
    }
    function select(index: number, instant = false) {
      const target = clamp(index, 0, cards.length - 1);
      if (pinned) {
        const start = scrollY + section.getBoundingClientRect().top - chromeBottom();
        // Use the same distance as the vertical scrub so wheel and keyboard stay in sync.
        window.scrollTo({ top: start + fanDistance + offsets[target] * .78, behavior: "instant" });
        paint();
      } else {
        rail.scrollTo({ left: offsets[target], behavior: reduced || instant ? "instant" : "smooth" });
      }
    }
    selectRef.current = select;
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLVideoElement) return;
      const next = { ArrowLeft: lastIndex - 1, ArrowRight: lastIndex + 1, Home: 0, End: cards.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next, true);
      if (event.target !== rail) {
        const destination = cards[clamp(next, 0, cards.length - 1)];
        (destination.querySelector<HTMLElement>("a[href]") ?? rail).focus({ preventScroll: true });
      }
    }
    function focusCard(event: FocusEvent) {
      const target = event.target as HTMLElement;
      const index = cards.findIndex(card => card.contains(target));
      if (index < 0) return;
      if (index !== lastIndex || (pinned && Math.abs(rail.scrollLeft - offsets[index]) > 2)) select(index, true);
    }
    function horizontalWheel(event: WheelEvent) {
      if (!pinned || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.scrollBy({ top: event.deltaX * .78, behavior: "instant" });
    }

    measure();
    if (restoreRef.current !== null) {
      if (!pinned) window.scrollBy({ top: section.getBoundingClientRect().top - chromeBottom(), behavior: "instant" });
      select(restoreRef.current, true);
      restoreRef.current = null;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    observer.observe(track);
    const onRailScroll = () => { if (!pinned) activeCard(); };
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    desktop.addEventListener("change", measure);
    rail.addEventListener("keydown", keydown);
    rail.addEventListener("focusin", focusCard);
    rail.addEventListener("wheel", horizontalWheel, { passive: false });
    rail.addEventListener("scroll", onRailScroll, { passive: true });
    document.fonts.ready.then(measure);
    return () => {
      disposed = true;
      const bounds = section.getBoundingClientRect();
      if (bounds.top <= chromeBottom() + 8 && bounds.bottom > chromeBottom() + 120) {
        restoreRef.current = Math.max(lastIndex, 0);
      }
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", schedule);
      desktop.removeEventListener("change", measure);
      rail.removeEventListener("keydown", keydown);
      rail.removeEventListener("focusin", focusCard);
      rail.removeEventListener("wheel", horizontalWheel);
      rail.removeEventListener("scroll", onRailScroll);
      cancelAnimationFrame(frame);
      selectRef.current = null;
      section.style.removeProperty("height");
      delete section.dataset.pin;
      delete section.dataset.scrub;
      delete section.dataset.enhanced;
    };
  }, [count, reduced]);

  return (
    <section ref={sectionRef} className={cn("work-gallery", className)} aria-label="Selected work">
      <div className="work-stage" ref={stageRef}>
        <div className="work-stage-content" ref={contentRef}>
          <div className="work-heading">{header}</div>
          <div ref={railRef} id={galleryId} className="work-rail" role="region" aria-label="Project cards" tabIndex={0}>
            <div ref={trackRef} className="work-track">{children}</div>
          </div>
          {count > 1 && (
            <div className="work-controls" role="group" aria-label="Project navigation">
              <button type="button" aria-label="Previous project" aria-controls={galleryId}
                aria-disabled={current === 0} onClick={() => current > 0 && selectRef.current?.(current - 1)}>
                <ChevronLeft aria-hidden="true" />
              </button>
              <output aria-live="off"><span className="sr-only">Project </span>{current + 1}<span aria-hidden="true"> / </span><span className="sr-only"> of </span>{count}</output>
              <button type="button" aria-label="Next project" aria-controls={galleryId}
                aria-disabled={current === count - 1} onClick={() => current < count - 1 && selectRef.current?.(current + 1)}>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function DriftCard({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  return <div className={cn("work-card", className)} data-project-index={index}>{children}</div>;
}

/**
 * Hover tilt with a spotlight: the card leans toward the cursor and a soft
 * light follows the pointer. Springs keep it smooth; touch and reduced motion
 * get a plain card.
 */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const { reduced } = usePortfolioMotion();
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, rgba(0,113,227,0.14), transparent 60%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 12);
    rx.set((0.5 - py) * 10);
    mx.set(px * 100);
    my.set(py * 100);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reduced ? undefined : { rotateX: rx, rotateY: ry }}
      className={cn("group/tilt relative h-full [transform-style:preserve-3d]", className)}
    >
      {children}
      <motion.div
        style={{ background: glow }}
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
      />
    </motion.div>
  );
}
