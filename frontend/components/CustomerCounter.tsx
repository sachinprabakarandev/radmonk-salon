"use client";

import { useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";

type CustomerCounterProps = {
  total: number;
};

export function CustomerCounter({ total }: CustomerCounterProps) {
  const [count, setCount] = useState(0);
  const counterRef = useRef<HTMLDivElement | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const node = counterRef.current;

    if (!node) {
      return undefined;
    }

    const runCounter = () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      const duration = 1100;
      const startTime = performance.now();
      setCount(0);

      const tick = (time: number) => {
        const progress = Math.min((time - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(easedProgress * total));

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(tick);
        }
      };

      animationRef.current = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runCounter();
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [total]);

  return (
    <div ref={counterRef} className="rounded-2xl border border-ink/10 bg-ink p-5 text-porcelain shadow-soft">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-porcelain/55">Happy customers</p>
          <p className="mt-1 text-sm text-porcelain/68">Trusted by look-conscious individuals across our locations.</p>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
          <Users size={20} />
        </div>
      </div>
      <div className="font-display text-6xl font-semibold leading-none sm:text-7xl">
        {count.toLocaleString("en-IN")}+
      </div>
    </div>
  );
}
