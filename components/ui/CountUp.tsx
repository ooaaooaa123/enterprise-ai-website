"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  value: string;
  className?: string;
}

/** 解析 "500+"、"99.9%"、"6" 等格式，返回数值和后缀 */
function parseValue(raw: string): { number: number; suffix: string } {
  const match = raw.match(/^([\d.]+)(.*)$/);
  if (!match) return { number: 0, suffix: raw };
  return { number: parseFloat(match[1]), suffix: match[2] ?? "" };
}

export default function CountUp({ value, className }: CountUpProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const { number, suffix } = parseValue(value);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    // 关闭动效时直接显示最终值
    if (reduced) {
      setCurrent(number);
      return;
    }

    const duration = 1500;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // ease-out-cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(eased * number);
      if (progress < 1) requestAnimationFrame(tick);
      else setCurrent(number);
    };

    requestAnimationFrame(tick);
  }, [isInView, reduced, number]);

  const isInteger = Number.isInteger(number);
  const display = isInteger
    ? Math.round(current).toString()
    : current.toFixed(1);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
