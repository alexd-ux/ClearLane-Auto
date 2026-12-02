"use client";

import type { ReactNode } from "react";

/**
 * Placeholder for pages that don't exist yet (Privacy policy, Terms). Looks and behaves like a
 * link for review purposes but goes nowhere and doesn't jump the page. Swap for a real href later.
 */
export function PlaceholderLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <a href="#" className={className} onClick={(e) => e.preventDefault()} title="Placeholder link">
      {children}
    </a>
  );
}
