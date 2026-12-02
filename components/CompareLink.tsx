"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { withAttribution } from "@/lib/attribution";
import { ROUTES } from "@/lib/content";
import { useAttribution } from "@/lib/useAttribution";

interface Props {
  children: ReactNode;
  className?: string;
  href?: string;
  /** Optional hash on the target page, e.g. "start". */
  hash?: string;
}

/** A link into the comparison flow that carries utm_source, utm_campaign and click_id. */
export function CompareLink({ children, className = "btn btn--primary", href = ROUTES.compare, hash }: Props) {
  const attribution = useAttribution();
  const target = withAttribution(hash ? `${href}#${hash}` : href, attribution);
  return (
    <Link href={target} className={className}>
      {children}
    </Link>
  );
}
