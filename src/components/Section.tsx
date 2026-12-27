"use client";

import { motion } from "framer-motion";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      // `transform` as one string (not `y`) runs off the main thread, so scrolling stays smooth
      initial={{ opacity: 0, transform: "translateY(24px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Heading({ eyebrow, title, light = false }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <Reveal className="text-center">
      <p className={`eyebrow ${light ? "!text-on-deep/70" : ""}`}>{eyebrow}</p>
      <h2 className={`mt-2 font-display text-[28px] leading-tight md:text-4xl ${light ? "text-on-deep" : "text-ink"}`}>{title}</h2>
    </Reveal>
  );
}

export function Section({
  id,
  children,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative px-8 py-16 sm:px-5 md:py-24 ${className}`}>
      <div className="mx-auto max-w-lg">{children}</div>
    </section>
  );
}
