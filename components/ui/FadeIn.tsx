"use client";

import { m, useReducedMotion } from "framer-motion";

const EASE = [0.25, 0.4, 0.25, 1] as const;
const DURATION = 0.5;

// ─── Hero 进场（页面加载即播放，不依赖滚动）───────────────────────
interface FadeInHeroProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function FadeInHero({
  children,
  delay = 0,
  className,
}: FadeInHeroProps) {
  const reduced = useReducedMotion();
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

// ─── 普通滚动淡入（单个元素）────────────────────────────────────────
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  scale?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  className,
  scale = false,
}: FadeInProps) {
  const reduced = useReducedMotion();
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 24, scale: scale ? 0.97 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: DURATION, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

// ─── 交错淡入容器（管理子项 stagger）──────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

interface FadeInStaggerProps {
  children: React.ReactNode;
  className?: string;
}

export function FadeInStagger({ children, className }: FadeInStaggerProps) {
  return (
    <m.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </m.div>
  );
}

// ─── 交错淡入子项（放在 FadeInStagger 内）──────────────────────────
interface FadeInItemProps {
  children: React.ReactNode;
  className?: string;
}

export function FadeInItem({ children, className }: FadeInItemProps) {
  const reduced = useReducedMotion();
  const itemVariants = {
    hidden: { opacity: 0, y: reduced ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION, ease: EASE },
    },
  };
  return (
    <m.div className={className} variants={itemVariants}>
      {children}
    </m.div>
  );
}
