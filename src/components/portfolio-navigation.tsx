"use client";

import { ArrowUpRight, FileText, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type TouchEvent } from "react";

import { profile } from "@/lib/content";
import { PortraitMark } from "./portrait-mark";
import styles from "./portfolio-nav.module.css";

const stops = [
  { id: "top", label: "Home" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Story" },
  { id: "notes", label: "Research" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

type Stop = typeof stops[number]["id"];

function getChromeBottom(bar: HTMLElement) {
  return Math.ceil(bar.getBoundingClientRect().bottom);
}

export function PortfolioNavigation({ resume }: { resume: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const refresh = useRef<() => void>(() => {});
  const hideLabel = useRef<number | undefined>(undefined);
  const [current, setCurrent] = useState<Stop>("top");
  const [onDark, setOnDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrubbed, setScrubbed] = useState<Stop | null>(null);

  useEffect(() => {
    const glass = bar.current;
    if (!glass) return;
    const root = document.documentElement;
    const page = document.getElementById("top");
    const darkBands = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-tone="dark"]'));
    const desktop = matchMedia("(min-width: 721px)");
    let tops: number[] = [];
    let darkRanges: [number, number][] = [];
    let clearance = 0;
    let distance = 1;
    let frame = 0;
    let measureFrame = 0;
    let lastStop: Stop | undefined;
    let wasDark: boolean | undefined;
    let floating: boolean | undefined;

    const measureChrome = () => {
      const bottom = getChromeBottom(glass);
      if (clearance === bottom + 10) return;
      clearance = bottom + 10;
      root.style.setProperty("--chrome-bottom", `${bottom}px`);
      root.style.setProperty("--nav-clearance", `${clearance}px`);
      window.dispatchEvent(new CustomEvent("portfolio:chrome-resize", { detail: { clearance } }));
    };

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      if (floating !== (y > 32)) {
        floating = y > 32;
        glass.dataset.floating = String(floating);
        measureChrome();
      }
      const smile = .7 * Math.min(1, y / 500) + .3 * Math.min(1, y / distance);
      glass.style.setProperty("--nav-progress", smile.toFixed(3));

      const readingLine = y + Math.max(clearance + 2, window.innerHeight * .28);
      let index = stops.length - 1;
      while (index > 0 && tops[index] > readingLine && y < distance - 1) index--;
      const stop = stops[index].id;
      if (stop !== lastStop) {
        lastStop = stop;
        setCurrent(stop);
      }
      const railCenter = y + window.innerHeight / 2;
      const dark = darkRanges.some(([top, bottom]) => railCenter >= top && railCenter < bottom);
      if (dark !== wasDark) {
        wasDark = dark;
        setOnDark(dark);
      }
    };

    const measure = () => {
      measureFrame = 0;
      const y = window.scrollY;
      tops = stops.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? y + section.getBoundingClientRect().top : Infinity;
      });
      darkRanges = darkBands.map(section => {
        const rect = section.getBoundingClientRect();
        return [rect.top + y, rect.bottom + y];
      });
      distance = Math.max(1, root.scrollHeight - window.innerHeight);
      measureChrome();
      update();
    };
    const queueMeasure = () => {
      if (!measureFrame) measureFrame = requestAnimationFrame(measure);
    };
    const queueScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const closeWideMenu = () => { if (desktop.matches) drawer.current?.close(); };
    const sizes = new ResizeObserver(queueMeasure);
    const observeSections = () => {
      sizes.disconnect();
      sizes.observe(document.body);
      for (const { id } of stops) {
        const section = document.getElementById(id);
        if (section) sizes.observe(section);
      }
      darkBands.forEach(section => sizes.observe(section));
      queueMeasure();
    };
    // Changing the portfolio focus replaces the project section, even when its height stays the same.
    const sectionsChanged = new MutationObserver(observeSections);
    if (page) sectionsChanged.observe(page, { childList: true });
    observeSections();
    // A changing pill width can alter its height. Its transform needs a final read too.
    const glassSize = new ResizeObserver(measureChrome);
    glassSize.observe(glass);
    glass.addEventListener("transitionend", measureChrome);
    window.addEventListener("scroll", queueScroll, { passive: true });
    window.addEventListener("resize", queueMeasure);
    desktop.addEventListener("change", closeWideMenu);
    refresh.current = measure;
    measure();
    return () => {
      refresh.current = () => {};
      sizes.disconnect();
      sectionsChanged.disconnect();
      glassSize.disconnect();
      glass.removeEventListener("transitionend", measureChrome);
      window.removeEventListener("scroll", queueScroll);
      window.removeEventListener("resize", queueMeasure);
      desktop.removeEventListener("change", closeWideMenu);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      clearTimeout(hideLabel.current);
      root.style.removeProperty("--chrome-bottom");
      root.style.removeProperty("--nav-clearance");
    };
  }, []);

  const showDrawer = () => {
    refresh.current();
    setScrubbed(null);
    drawer.current?.showModal();
    setOpen(true);
  };
  const closeDrawer = () => drawer.current?.close();

  const scrubStop = (event: TouchEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const fraction = (event.changedTouches[0].clientY - bounds.top) / bounds.height;
    const index = Math.min(stops.length - 1, Math.max(0, Math.floor(fraction * stops.length)));
    return stops[index].id;
  };
  const previewStop = (event: TouchEvent<HTMLElement>) => {
    clearTimeout(hideLabel.current);
    setScrubbed(scrubStop(event));
  };
  const jumpToScrubbed = (event: TouchEvent<HTMLElement>) => {
    event.preventDefault();
    const id = scrubStop(event);
    setScrubbed(id);
    rail.current?.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`)?.click();
    hideLabel.current = window.setTimeout(() => setScrubbed(null), 1600);
  };
  const currentLocation = (id: Stop) => current === id ? "location" as const : undefined;

  return (
    <>
      <header className={styles.header}>
        <div ref={bar} className={styles.glass}>
          <div className={styles.bar}>
            <a href="#top" className={styles.name}>Patrick Selby</a>
            <nav className={styles.links} aria-label="Sections">
              {stops.slice(1, -1).map(({ id, label }) => (
                <a key={id} href={`#${id}`} aria-current={currentLocation(id)}>{label}</a>
              ))}
            </nav>
            <a href={resume} className={styles.resume} target="_blank" rel="noopener noreferrer">Resume</a>
            <button type="button" className={styles.menuButton} aria-label="Open menu" aria-haspopup="dialog"
              aria-controls="mobileDrawer" aria-expanded={open} onClick={showDrawer}>
              <Menu size={17} aria-hidden="true" /> Menu
            </button>
            <a href="#top" className={styles.portrait} aria-label="Back to top, Patrick’s portrait"><PortraitMark /></a>
          </div>
        </div>
      </header>

      <nav id="sectionRail" ref={rail} className={styles.rail} aria-label="Section index" inert={open}
        data-dark={onDark} onTouchStart={previewStop} onTouchMove={previewStop}
        onTouchEnd={jumpToScrubbed} onTouchCancel={() => setScrubbed(null)}>
        {stops.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={currentLocation(id)}
            data-preview={scrubbed === id} data-short={id === "top" || id === "contact"}>
            <span className={styles.tick} aria-hidden="true" />
            <span className={styles.tip} aria-hidden="true">{label}</span>
          </a>
        ))}
      </nav>

      <dialog ref={drawer} id="mobileDrawer" aria-labelledby="menu-title" className={styles.drawer}
        data-dark={onDark} onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDrawer();
        }}>
        <div className={styles.drawerHead}>
          <h2 id="menu-title">Menu</h2>
          <button type="button" onClick={closeDrawer} aria-label="Close menu"><X size={20} aria-hidden="true" /></button>
        </div>
        <nav aria-label="Menu sections" className={styles.drawerRows}>
          {stops.map(({ id, label }) => (
            <a key={id} href={`#${id}`} onClick={closeDrawer} aria-current={currentLocation(id)}>
              <span className={styles.tick} aria-hidden="true" />{label}
              {current === id && <small>Now</small>}
            </a>
          ))}
        </nav>
        <div className={styles.drawerActions}>
          <a href={resume} target="_blank" rel="noopener noreferrer" onClick={closeDrawer}>
            <FileText size={15} aria-hidden="true" /> Resume
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" onClick={closeDrawer}>
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a href={`mailto:${profile.email}`} onClick={closeDrawer}>Email <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </dialog>
    </>
  );
}
