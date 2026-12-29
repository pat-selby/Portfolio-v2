"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import type { Project } from "@/lib/content";
import { ProjectCard } from "./project-card";
import { useSectionPin } from "./use-section-pin";
import styles from "./project-deck.module.css";

const dealStart = 0.035;
const dealEnd = 0.20;
const fanAngles = [-2.8, 1.8, 5.2, 8.2];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const number = (value: number) => String(value).padStart(2, "0");

export function ProjectDeck({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;
  return <Deck key={projects.map(project => project.id).join("/")} projects={projects} />;
}

function Deck({ projects }: { projects: Project[] }) {
  const slot = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const geometry = useRef({ stride: 0, maxX: 0, lastAutoX: 0 });
  const manualPan = useRef(false);
  const gestureUntil = useRef(0);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const currentIndex = useRef(-1);
  const [active, setActive] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);
  const last = projects.length - 1;

  const markActive = useCallback((index: number) => {
    if (currentIndex.current === index) return;
    currentIndex.current = index;
    setActive(index);
  }, []);

  const cancelPan = useCallback(() => {
    clearTimeout(snapTimer.current);
    manualPan.current = false;
    gestureUntil.current = 0;
    if (rail.current) delete rail.current.dataset.manual;
  }, []);

  const progressChanged = useCallback((offset: number, travel: number) => {
    const row = rail.current;
    const layout = geometry.current;
    if (!row || !pinned || !travel || !layout.stride) return;
    const progress = clamp(offset / travel);
    const dealing = clamp((progress - dealStart) / (dealEnd - dealStart));
    const fold = 1 - dealing * dealing * (3 - 2 * dealing);
    const folded = fold.toFixed(4);
    if (row.style.getPropertyValue("--fold") !== folded) row.style.setProperty("--fold", folded);
    const phase = fold > .001 ? "fan" : "open";
    if (row.dataset.phase !== phase) row.dataset.phase = phase;

    const pan = clamp((progress - dealEnd) / (1 - dealEnd));
    const x = pan * layout.maxX;
    if (!manualPan.current && Math.abs(row.scrollLeft - x) > .6) {
      layout.lastAutoX = x;
      row.scrollLeft = x;
    }
    markActive(Math.round(pan * last));
  }, [last, markActive, pinned]);

  const pin = useSectionPin(slot, stage, pinned, progressChanged);

  useEffect(() => {
    const root = slot.current;
    const panel = stage.current;
    const row = rail.current;
    if (!root || !panel || !row) return;
    const cards = Array.from(row.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const first = cards[0];
      const stride = cards[1] ? cards[1].offsetLeft - first.offsetLeft : 0;
      const cardWidth = first.offsetWidth;
      const compact = row.clientWidth < 760;
      const rotation = compact ? .70 : window.innerHeight <= 760 ? .82 : 1;
      // All cards after the fourth sit behind the last visible corner.
      const peek = Math.min(compact ? 10 : 35, cardWidth * .047);
      cards.forEach((card, i) => {
        const layer = Math.min(i, 3);
        const fanX = (layer - 1.4) * peek;
        card.style.setProperty("--fold-x", `${fanX - i * stride}px`);
        card.style.setProperty("--angle", `${fanAngles[layer] * rotation}deg`);
      });
      geometry.current.stride = stride;
      geometry.current.maxX = stride * last;
      const clearance = parseFloat(getComputedStyle(root).scrollMarginTop) || 0;
      const height = panel.offsetHeight;
      const fits = height + clearance + 2 <= window.innerHeight;
      const enabled = last > 0 && !reduce.matches && window.innerHeight > 560 && fits;
      root.style.setProperty("--stage-height", `${height}px`);
      setPinned(enabled);
      if (!enabled) {
        row.style.removeProperty("--fold");
        delete row.dataset.phase;
        markActive(stride ? Math.min(last, Math.round(row.scrollLeft / stride)) : 0);
      }
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(panel);
    sizes.observe(cards[0]);
    window.addEventListener("resize", measure);
    window.addEventListener("portfolio:chrome-resize", measure);
    window.addEventListener("pointerdown", cancelPan, true);
    window.addEventListener("keydown", cancelPan, true);
    window.addEventListener("hashchange", cancelPan);
    reduce.addEventListener("change", measure);
    measure();
    return () => {
      sizes.disconnect();
      clearTimeout(snapTimer.current);
      window.removeEventListener("resize", measure);
      window.removeEventListener("portfolio:chrome-resize", measure);
      window.removeEventListener("pointerdown", cancelPan, true);
      window.removeEventListener("keydown", cancelPan, true);
      window.removeEventListener("hashchange", cancelPan);
      reduce.removeEventListener("change", measure);
    };
  }, [last, markActive, cancelPan]);

  const scrollPage = (top: number) => {
    window.scrollTo({ top, behavior: "instant" });
  };

  const goTo = (index: number) => {
    const row = rail.current;
    if (!row) return;
    cancelPan();
    const position = pin.current;
    if (pinned && position.travel > 0) {
      const progress = dealEnd + (1 - dealEnd) * index / last;
      scrollPage(Math.round(position.start + position.travel * progress));
    } else {
      row.scrollTo({ left: index * geometry.current.stride, behavior: "instant" });
    }
    markActive(index);
  };

  const finishPan = () => {
    const row = rail.current;
    if (!row || !manualPan.current || touchOrigin.current) return;
    goTo(Math.max(0, Math.min(last, Math.round(row.scrollLeft / geometry.current.stride))));
  };

  // Geometry changes and native fragment jumps can also fire rail scroll events.
  // Only a horizontal gesture may move the page to match this scroller.
  const onPan = () => {
    const row = rail.current;
    const layout = geometry.current;
    if (!row || !layout.stride) return;
    const x = Math.max(0, Math.min(layout.maxX, row.scrollLeft));
    if (pinned) {
      if (row.dataset.phase !== "open" || performance.now() > gestureUntil.current || Math.abs(x - layout.lastAutoX) < 2) return;
      manualPan.current = true;
      row.dataset.manual = "true";
      layout.lastAutoX = x;
      gestureUntil.current = performance.now() + 250;
      const progress = dealEnd + (1 - dealEnd) * x / layout.maxX;
      scrollPage(Math.round(pin.current.start + pin.current.travel * progress));
      clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(finishPan, 200);
    }
    markActive(Math.round(x / layout.stride));
  };

  const endTouch = () => {
    touchOrigin.current = null;
    if (manualPan.current) {
      clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(finishPan, 200);
    }
  };

  const index = active ?? 0;
  return (
    <section id="projects" aria-labelledby="projects-title" ref={slot}
      className={`pin-slot ${styles.deck}`} data-scrub={pinned} style={{ "--steps": last } as CSSProperties}>
      <div ref={stage} className={`pin-panel ${styles.stage}`}>
        <header className={styles.heading}>
          <h2 id="projects-title">Selected work.</h2>
          <a href="#notes" aria-label="Read my phishing research">Phishing study <ArrowUpRight aria-hidden="true" size={16} /></a>
        </header>
        <div ref={rail} className={styles.rail} onScroll={onPan}
          onWheel={event => {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) gestureUntil.current = performance.now() + 250;
            else cancelPan();
          }}
          onTouchStart={event => {
            const touch = event.touches[0];
            touchOrigin.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchMove={event => {
            const origin = touchOrigin.current;
            if (!origin || event.touches.length !== 1) return;
            const touch = event.touches[0];
            const dx = Math.abs(touch.clientX - origin.x);
            if (dx > 5 && dx > Math.abs(touch.clientY - origin.y)) gestureUntil.current = performance.now() + 250;
            else cancelPan();
          }}
          onTouchEnd={endTouch} onTouchCancel={endTouch}>
          {projects.map((project, i) => {
            const layer = Math.min(i, 3);
            const behind = active !== null && active !== i;
            return (
              <div className={styles.slot} key={project.id}
                style={{ "--layer": layer, "--order": projects.length - i } as CSSProperties}>
                <div className={styles.sleeve}>
                  <div inert={behind} className={styles.face}>
                    <ProjectCard project={project} wide />
                  </div>
                  <span className={styles.ordinal} aria-hidden="true">{number(i + 1)}</span>
                  {behind && <button type="button" tabIndex={-1} className={styles.peek}
                    aria-label={`Show ${project.title}`} onClick={() => goTo(i)} />}
                </div>
              </div>
            );
          })}
        </div>
        <div className={styles.controls} role="group" aria-label="Project choices">
          <div className={styles.selectWrap}>
            <span aria-hidden="true" className={styles.count}>{number(index + 1)} / {number(projects.length)}</span>
            <select aria-label="Select a project" value={index} onChange={event => goTo(Number(event.target.value))}>
              {projects.map((project, i) => <option key={project.id} value={i}>{project.title}</option>)}
            </select>
            <ChevronDown aria-hidden="true" size={14} />
          </div>
          <div className={styles.arrows}>
            <button type="button" aria-label="Previous project" disabled={index === 0} onClick={() => goTo(index - 1)}>
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next project" disabled={index === last} onClick={() => goTo(index + 1)}>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
