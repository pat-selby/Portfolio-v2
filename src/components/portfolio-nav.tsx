"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { SocialLinks } from "@/components/socials";
import { usePortfolioMotion } from "@/components/portfolio-motion";
import { profile } from "@/lib/content";
import "@/app/portfolio-nav.css";

const stops = [
  { id: "top", label: "Overview" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "leadership", label: "Leadership & skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;
type StopId = typeof stops[number]["id"];
const primary = stops.filter(stop => stop.id !== "top");

function darkAt(height: number) {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-section-tone='dark']")).some(element => {
    const rect = element.getBoundingClientRect();
    return rect.top <= height && height < rect.bottom;
  });
}

function jump(id: StopId) {
  const target = document.getElementById(id);
  if (!target) return;
  if (location.hash === "#" + id) target.scrollIntoView({ block: "start" });
  else location.hash = id;
  target.focus({ preventScroll: true });
}

function modified(event: MouseEvent<HTMLAnchorElement>) {
  return event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

export function PortfolioNav({ resume }: { resume: string }) {
  const { reduced, systemReduced, setUserReduced } = usePortfolioMotion();
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLElement>(null);
  const destination = useRef<StopId | null>(null);
  const touch = useRef<{ pointer: number; index: number } | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastTouch = useRef(0);
  const [hint, setHint] = useState(-1);
  const [enhanced, setEnhanced] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerDark, setDrawerDark] = useState(false);
  const [chrome, setChrome] = useState({ active: 0, floating: false, headerDark: false, railDark: false });

  useEffect(() => {
    const bar = header.current;
    if (!bar || typeof dialog.current?.showModal !== "function") return;
    setEnhanced(true);
    let frame = 0;
    let lastBottom = -1;
    const sections = stops.map(stop => document.getElementById(stop.id));
    const sync = () => {
      frame = 0;
      const bottom = Math.ceil(bar.getBoundingClientRect().bottom);
      if (bottom !== lastBottom) {
        document.documentElement.style.setProperty("--portfolio-chrome-bottom", bottom + "px");
        lastBottom = bottom;
      }
      const readingLine = Math.min(innerHeight * 0.38, bottom + 112);
      let active = 0;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= readingLine) active = index;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = stops.length - 1;
      const state = { active, floating: scrollY > 32, headerDark: darkAt(bottom / 2), railDark: darkAt(innerHeight / 2) };
      setChrome(previous =>
        previous.active === state.active && previous.floating === state.floating &&
        previous.headerDark === state.headerDark && previous.railDark === state.railDark ? previous : state);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    bar.addEventListener("transitionend", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(bar);
    sections.forEach(section => { if (section) observer.observe(section); });
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      bar.removeEventListener("transitionend", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(hintTimer.current);
      document.documentElement.style.removeProperty("--portfolio-chrome-bottom");
    };
  }, []);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: StopId) => {
    if (modified(event)) return;
    event.preventDefault();
    if (dialog.current?.open) {
      destination.current = id;
      dialog.current.close();
    } else jump(id);
  };
  const openMenu = () => {
    const menu = dialog.current;
    if (!menu || menu.open) return;
    setDrawerDark(darkAt(Math.min(156, innerHeight / 3)));
    menu.showModal();
    setMenuOpen(true);
    menu.querySelector<HTMLAnchorElement>('[aria-current="location"]')?.focus({ preventScroll: true });
  };
  const closeMenu = () => {
    setMenuOpen(false);
    const next = destination.current;
    destination.current = null;
    if (next) jump(next);
    else trigger.current?.focus({ preventScroll: true });
  };
  const railKey = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const next = ({
      ArrowDown: Math.min(index + 1, stops.length - 1), ArrowUp: Math.max(0, index - 1),
      Home: 0, End: stops.length - 1,
    } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    rail.current?.querySelectorAll<HTMLAnchorElement>("a")[next]?.focus({ preventScroll: true });
  };
  const showHint = (index: number) => {
    clearTimeout(hintTimer.current);
    setHint(index);
    hintTimer.current = setTimeout(() => setHint(-1), 1500);
  };
  const railIndex = (event: PointerEvent<HTMLElement>) => {
    const links = event.currentTarget.querySelectorAll<HTMLAnchorElement>("a");
    return Array.from(links).findIndex(link => {
      const rect = link.getBoundingClientRect();
      return rect.top <= event.clientY && rect.bottom > event.clientY;
    });
  };
  const startTouch = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    const index = railIndex(event);
    if (index < 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    touch.current = { pointer: event.pointerId, index };
    showHint(index);
  };
  const moveTouch = (event: PointerEvent<HTMLElement>) => {
    if (touch.current?.pointer !== event.pointerId) return;
    const index = railIndex(event);
    if (index < 0 || touch.current.index === index) return;
    touch.current.index = index;
    showHint(index);
  };
  const endTouch = (event: PointerEvent<HTMLElement>) => {
    if (touch.current?.pointer !== event.pointerId) return;
    const index = touch.current.index;
    touch.current = null;
    lastTouch.current = performance.now();
    event.currentTarget.releasePointerCapture(event.pointerId);
    jump(stops[index].id);
    showHint(index);
  };

  return (
    <>
      <a className="pf-skip" href="#top" onClick={event => go(event, "top")}>Skip to content</a>
      <header ref={header} className="pf-chrome" data-enhanced={enhanced || undefined} data-floating={chrome.floating || undefined} data-dark={chrome.headerDark || undefined} data-still={reduced || undefined}>
        <div className="pf-bar">
          <a className="pf-brand" href="#top" onClick={event => go(event, "top")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatar} width={32} height={32} alt="" />
            {profile.name}
          </a>
          <nav id="portfolio-nav" className="pf-primary" aria-label="Main navigation">
            {primary.map(stop => <a key={stop.id} href={"#" + stop.id} className={stop.id === "leadership" ? "pf-fallback-link" : undefined} aria-current={stops[chrome.active].id === stop.id ? "location" : undefined} onClick={event => go(event, stop.id)}>{stop.id === "leadership" ? "Leadership" : stop.label}</a>)}
          </nav>
          <a className="pf-resume" href={resume} target="_blank" rel="noopener noreferrer">Resume <ArrowUpRight size={14} aria-hidden="true" /></a>
          <button ref={trigger} className="pf-menu-button" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="portfolio-menu" aria-expanded={menuOpen} onClick={openMenu}><Menu size={18} aria-hidden="true" /></button>
        </div>
      </header>

      {enhanced && <nav ref={rail} className="pf-index" aria-label="Page sections" data-dark={chrome.railDark || undefined} data-still={reduced || undefined}
        onPointerDown={startTouch} onPointerMove={moveTouch} onPointerUp={endTouch} onPointerCancel={() => { touch.current = null; setHint(-1); }}
        onClickCapture={event => { if (event.detail && lastTouch.current && performance.now() - lastTouch.current < 500) { event.preventDefault(); event.stopPropagation(); } }}>
        {stops.map((stop, index) => <a key={stop.id} href={"#" + stop.id} aria-label={stop.label} aria-current={index === chrome.active ? "location" : undefined} tabIndex={index === chrome.active ? 0 : -1} data-hint={hint === index || undefined}
          onKeyDown={event => railKey(event, index)} onClick={event => go(event, stop.id)}><span className="pf-index-line" aria-hidden="true" /><span className="pf-index-name" aria-hidden="true">{stop.label}</span></a>)}
      </nav>}

      <dialog ref={dialog} id="portfolio-menu" className="pf-drawer" data-dark={drawerDark || undefined} data-still={reduced || undefined} aria-labelledby="pf-menu-title"
        onClose={closeMenu} onClick={event => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
        }}>
        <div className="pf-menu-head"><strong id="pf-menu-title">Menu</strong><button className="pf-close" type="button" aria-label="Close menu" onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button></div>
        <nav className="pf-menu-links" aria-label="Sections">
          {stops.map((stop, index) => <a key={stop.id} href={"#" + stop.id} aria-current={index === chrome.active ? "location" : undefined} onClick={event => go(event, stop.id)}>{stop.label}</a>)}
        </nav>
        <div className="pf-menu-tools">
          <label><input type="checkbox" checked={reduced} disabled={systemReduced} onChange={event => setUserReduced(event.currentTarget.checked)} />Reduce motion{systemReduced && <span className="pf-system">System setting</span>}</label>
          <SocialLinks size="sm" className="pf-menu-social" />
        </div>
      </dialog>
    </>
  );
}
