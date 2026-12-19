"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate } from "framer-motion";
import HeroSpotlight from "@/components/shared/HeroSpotlight";
import styles from "./HeroScrollPin.module.css";

type HeroScrollPinProps = {
  children: ReactNode;
  epic: ReactNode;
  background: { src: string; position: string };
  unoptimized: boolean;
};

export default function HeroScrollPin({ children, epic, background, unoptimized }: HeroScrollPinProps) {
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
    let overflowHeight = 0;
    let showingEpic: boolean | undefined;
    let progress = 0;
    let transition: { stop(): void } | undefined;

    const render = (value: number) => {
      progress = value;
      root.style.setProperty("--hero-progress", String(value));
      firstPanel.inert = value >= 0.58;
      epicPanel.inert = value < 0.76;
    };

    const update = () => {
      frame = 0;
      const scroll = -root.getBoundingClientRect().top - overflowHeight;
      // Separate thresholds prevent tiny trackpad movements from restarting the transition.
      const next = scroll > (showingEpic ? 3 : 12);
      if (next === showingEpic && !reducedMotion.matches) return;
      const initial = showingEpic === undefined;
      showingEpic = next;
      transition?.stop();
      const target = Number(next);
      if (initial || reducedMotion.matches) {
        render(target);
        return;
      }
      transition = animate(progress, target, {
        duration: 1.35 * Math.abs(target - progress),
        ease: "linear",
        onUpdate: render,
      });
    };

    const measure = () => {
      const viewportHeight = window.innerHeight;
      root.style.setProperty("--hero-viewport", `${viewportHeight}px`);
      const firstHeight = firstPanel.offsetHeight;
      // Short viewports can reveal the rest of the welcome cards before the stage pins.
      overflowHeight = Math.max(0, firstHeight - viewportHeight);
      root.style.setProperty("--hero-overflow", `${overflowHeight}px`);
      root.setAttribute("data-pinned", "");
      update();
    };

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(firstPanel);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      transition?.stop();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.track}>
      <HeroSpotlight className={styles.stage} background={background} unoptimized={unoptimized}>
        <div ref={firstRef} className={styles.firstPanel}>{children}</div>
        <div ref={epicRef} className={styles.epicPanel}>{epic}</div>
      </HeroSpotlight>
    </div>
  );
}
