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

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 650px)");
    let frame = 0;
    let pinDistance = 0;

    function update() {
      frame = 0;
      if (!root || !firstPanel || !epicPanel || !pinDistance) return;
      const scroll = -root.getBoundingClientRect().top;
      // Leave time to read each settled panel before the pin releases.
      const progress = Math.min(1, Math.max(0, (scroll / pinDistance - 0.2) / 0.45));
      root.style.setProperty("--epic-reveal", String(progress));
      firstPanel.inert = progress >= 0.5;
      epicPanel.inert = progress < 0.5;
    }

    function measure() {
      if (!root || !firstPanel || !epicPanel) return;
      const fitsViewport = firstPanel.offsetHeight <= window.innerHeight + 2;
      root.toggleAttribute("data-pinned", motion.matches && fitsViewport);
      pinDistance = root.hasAttribute("data-pinned") ? root.offsetHeight - firstPanel.offsetHeight : 0;
      if (pinDistance) {
        update();
      } else {
        root.style.removeProperty("--epic-reveal");
        firstPanel.inert = false;
        epicPanel.inert = false;
      }
    }

    function onScroll() {
      if (pinDistance && !frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(firstPanel);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", measure);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", measure);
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
