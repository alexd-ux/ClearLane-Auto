import Link from "next/link";
import { ROUTES } from "@/lib/content";

/** Simple text wordmark with a two-lane mark. */
export function Wordmark({ href = ROUTES.home }: { href?: string }) {
  return (
    <Link href={href} className="wordmark" aria-label="ClearLane Auto home">
      <svg className="wordmark__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="currentColor" />
        <path d="M11 25 L14 7" stroke="#FBF8F3" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M21 25 L18 7" stroke="#FBF8F3" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M16 23v-3M16 15v-3" stroke="#5FD4C8" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="wordmark__text">
        ClearLane<span className="wordmark__accent"> Auto</span>
      </span>
    </Link>
  );
}
