"use client";

import { useEffect, useRef } from "react";
import { usePortfolioMotion } from "@/components/portfolio-motion";

/** The slot preserves document height as its child moves from flow to fixed to the slot's end. */
export function useSectionPin(kind: "paired" | "chapter", enabled = true) {
  const slot = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const { reduced } = usePortfolioMotion();

  useEffect(() => {
    const holder = slot.current;
    const panel = pin.current;
    if (!holder || !panel || !enabled || reduced) return;
    const bar = document.querySelector("header");
    let frame = 0;

    function update() {
      frame = 0;
      if (!holder || !panel) return;
      const rect = holder.getBoundingClientRect();
      const top = (bar?.getBoundingClientRect().bottom ?? 56) + (kind === "paired" ? 14 : 0);
      const available = window.innerHeight - top;
      if (kind === "chapter") panel.style.setProperty("--chapter-room", available + "px");
      const height = panel.offsetHeight;
      const viable = height <= available + 1 && rect.height > height + 1;
      if (!viable || rect.top > top) {
        panel.removeAttribute("data-pin");
      } else if (rect.bottom <= top + height) {
        panel.dataset.pin = "end";
      } else {
        panel.style.setProperty("--pin-left", rect.left + "px");
        panel.style.setProperty("--pin-width", rect.width + "px");
        panel.style.setProperty("--pin-top", top + "px");
        panel.dataset.pin = "fixed";
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    const observer = new ResizeObserver(schedule);
    for (const el of [holder, panel, bar]) if (el) observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    bar?.addEventListener("transitionend", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      bar?.removeEventListener("transitionend", schedule);
      cancelAnimationFrame(frame);
      panel.removeAttribute("data-pin");
    };
  }, [enabled, kind, reduced]);
  return { slot, pin };
}
