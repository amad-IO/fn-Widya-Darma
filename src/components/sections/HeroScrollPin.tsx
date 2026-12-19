"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./HeroScrollPin.module.css";

export default function HeroScrollPin({ children, epic }: { children: ReactNode; epic: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const epicRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const firstPanel = firstRef.current;
    const epicPanel = epicRef.current;
    if (!root || !firstPanel || !epicPanel) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pinDistance = 0;
    let overflowHeight = 0;

    const update = () => {
      frame = 0;
      if (!pinDistance) return;
      const scroll = -root.getBoundingClientRect().top - overflowHeight;
      const position = scroll / pinDistance;
      const progress = reducedMotion.matches
        ? Number(position >= 0.36)
        : Math.min(1, Math.max(0, (position - 0.1) / 0.57));
      root.style.setProperty("--hero-progress", String(progress));
      firstPanel.inert = progress >= 0.58;
      epicPanel.inert = progress < 0.76;
    };

    const measure = () => {
      const viewportHeight = window.innerHeight;
      root.style.setProperty("--hero-viewport", `${viewportHeight}px`);
      const firstHeight = firstPanel.offsetHeight;
      // Short viewports can reveal the rest of the welcome cards before the stage pins.
      overflowHeight = Math.max(0, firstHeight - viewportHeight);
      root.style.setProperty("--hero-overflow", `${overflowHeight}px`);
      root.setAttribute("data-pinned", "");
      pinDistance = root.offsetHeight - Math.max(viewportHeight, firstHeight);
      update();
    };

    function onScroll() {
      if (pinDistance && !frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(firstPanel);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.track}>
      <div className={styles.stage}>
        <div ref={firstRef} className={styles.firstPanel}>{children}</div>
        <div ref={epicRef} className={styles.epicPanel}>{epic}</div>
      </div>
    </div>
  );
}
