"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export function AutoScrollRail({
  children,
  className = "",
  speed = 18,
  trackClassName = ""
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
  trackClassName?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const directionRef = useRef(1);
  const lastTimeRef = useRef<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let frameId = 0;

    function tick(time: number) {
      const rail = railRef.current;

      if (rail && !isPaused) {
        const lastTime = lastTimeRef.current ?? time;
        const deltaSeconds = (time - lastTime) / 1000;
        const maxScroll = rail.scrollWidth - rail.clientWidth;

        if (maxScroll > 0) {
          const nextScroll = rail.scrollLeft + directionRef.current * speed * deltaSeconds;
          if (nextScroll >= maxScroll) {
            rail.scrollLeft = maxScroll;
            directionRef.current = -1;
          } else if (nextScroll <= 0) {
            rail.scrollLeft = 0;
            directionRef.current = 1;
          } else {
            rail.scrollLeft = nextScroll;
          }
        }

        lastTimeRef.current = time;
      } else {
        lastTimeRef.current = time;
      }

      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPaused, speed]);

  return (
    <div
      className={`auto-scroll-rail ${className}`}
      onPointerCancel={() => setIsPaused(false)}
      onPointerDown={() => setIsPaused(true)}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onPointerUp={() => setIsPaused(true)}
      ref={railRef}
    >
      <div className={`auto-scroll-track ${trackClassName}`}>{children}</div>
    </div>
  );
}
