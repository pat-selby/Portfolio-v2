"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The slot reserves the panel’s natural height while the panel is fixed.
 * Only a layout change needs a fresh measurement; scroll uses document coordinates.
 */
export function useSectionPin(
  slotRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  onScroll?: (offset: number, travel: number) => void,
) {
  const geometry = useRef({ start: 0, travel: 0 });
  const notify = useRef(onScroll);
  useClientLayoutEffect(() => { notify.current = onScroll; }, [onScroll]);

  useClientLayoutEffect(() => {
    const slot = slotRef.current;
    const panel = panelRef.current;
    if (!enabled || !slot || !panel) return;

    let frame = 0;
    let needsMeasure = true;
    function draw() {
      frame = 0;
      if (!slot || !panel) return;
      if (needsMeasure) {
        needsMeasure = false;
        const rect = slot.getBoundingClientRect();
        // Update the fixed width before measuring height after a responsive reflow.
        slot.style.setProperty("--pin-width", `${rect.width}px`);
        slot.style.setProperty("--pin-left", `${rect.left}px`);
        const height = panel.getBoundingClientRect().height;
        slot.style.setProperty("--pin-height", `${height}px`);
        const clearance = parseFloat(getComputedStyle(slot).scrollMarginTop) || 0;
        geometry.current = {
          start: window.scrollY + rect.top - clearance,
          travel: Math.max(0, slot.getBoundingClientRect().height - height),
        };
      }

      const { start, travel } = geometry.current;
      const offset = window.scrollY - start;
      const state = offset < 0 || travel === 0 ? "before" : offset < travel ? "fixed" : "after";
      if (slot.dataset.pinState !== state) slot.dataset.pinState = state;
      notify.current?.(offset, travel);
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const resize = () => { needsMeasure = true; queue(); };
    const observer = new ResizeObserver(resize);
    observer.observe(slot);
    observer.observe(panel);
    observer.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", resize);
    window.addEventListener("portfolio:chrome-resize", resize);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", resize);
      window.removeEventListener("portfolio:chrome-resize", resize);
      delete slot.dataset.pinState;
      for (const name of ["--pin-width", "--pin-left", "--pin-height"]) slot.style.removeProperty(name);
    };
  }, [slotRef, panelRef, enabled]);

  return geometry;
}
