"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ROUTES } from "@/lib/content";
import { CompareLink } from "./CompareLink";
import { Wordmark } from "./Wordmark";

// Page links plus jump links to homepage sections (they work from any page).
const NAV = [
  { href: ROUTES.home, label: "Home" },
  { href: `${ROUTES.home}#how-it-works`, label: "How it works" },
  { href: `${ROUTES.home}#coverage`, label: "Coverage" },
  { href: ROUTES.article, label: "Learn" },
  { href: ROUTES.compare, label: "Compare by age" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes the menu and returns focus to the toggle; focus moves into the menu when it opens.
  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname === href.replace(/\/$/, "");

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="container site-header__inner">
        <Wordmark />
        <nav aria-label="Main" className="site-nav site-nav--desktop">
          {NAV.map((item) =>
            item.href === ROUTES.compare ? null : (
              <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} className="site-nav__link">
                {item.label}
              </Link>
            ),
          )}
          <CompareLink className="btn btn--primary btn--sm">Compare my options</CompareLink>
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-toggle__bars" aria-hidden="true" />
          <span>{open ? "Close" : "Menu"}</span>
        </button>
      </div>
      <div id="mobile-menu" ref={menuRef} className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile" className="container">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                {item.href === ROUTES.compare ? (
                  <CompareLink className="mobile-menu__link">{item.label}</CompareLink>
                ) : (
                  <Link href={item.href} className="mobile-menu__link" aria-current={isCurrent(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <CompareLink className="btn btn--primary btn--block">Compare my options</CompareLink>
        </nav>
      </div>
    </header>
  );
}
