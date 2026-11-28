"use client";

import Link from "next/link";
import { useRef, useState } from "react";

interface MagneticButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "gold" | "outline";
  className?: string;
}

export function MagneticButton({
  href,
  children,
  variant = "gold",
  className = "",
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMove(e: React.MouseEvent<HTMLAnchorElement>) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    setOffset({ x, y });
  }

  function handleLeave() {
    setOffset({ x: 0, y: 0 });
  }

  const base =
    variant === "gold"
      ? "bg-gold text-espresso shadow-[0_10px_30px_-8px_rgba(198,161,91,0.55)] hover:bg-soft-gold hover:shadow-[0_14px_36px_-6px_rgba(229,201,138,0.65)]"
      : "border border-gold/45 bg-espresso/55 text-soft-gold backdrop-blur-md hover:border-soft-gold hover:bg-gold/15";

  return (
    <Link
      ref={ref}
      href={href}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-200 active:scale-95 ${base} ${className}`}
    >
      {children}
    </Link>
  );
}
