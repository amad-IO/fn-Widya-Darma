import { useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function InlineEditorPanel({ children, className = "min-w-0" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <motion.div
      ref={panel}
      tabIndex={-1}
      className={className}
      initial={reduced ? false : { opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, delay: reduced ? 0 : 0.16 }}
    >
      {children}
    </motion.div>
  );
}
