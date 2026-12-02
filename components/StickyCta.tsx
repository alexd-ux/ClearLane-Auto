"use client";

import { useEffect, useState } from "react";

/** Mobile-only bar that appears once the comparison form has scrolled out of view. */
export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("start");
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`sticky-cta${visible ? " is-visible" : ""}`} aria-hidden={!visible}>
      <a href="#start" className="btn btn--primary btn--block" tabIndex={visible ? 0 : -1}>
        Compare my options
      </a>
    </div>
  );
}
