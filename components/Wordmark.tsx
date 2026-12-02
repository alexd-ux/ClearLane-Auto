import Link from "next/link";
import { ROUTES } from "@/lib/content";

/** Simple text wordmark with a two-lane mark. */
export function Wordmark({ href = ROUTES.home }: { href?: string }) {
  return (
    <Link href={href} className="wordmark" aria-label="ClearLane Auto home">
      {/* Negative-space mark: the road is cut out of the tile (even-odd fill), so the page shows
          through it; only the lane dashes are drawn. Works on light and dark backgrounds. */}
      <svg className="wordmark__mark" viewBox="0 0 32 32" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M8 0H24A8 8 0 0 1 32 8V24A8 8 0 0 1 24 32H8A8 8 0 0 1 0 24V8A8 8 0 0 1 8 0Z M5.5 32C9.5 22.5 13.6 14.5 15 7H17C18.4 14.5 22.5 22.5 26.5 32Z"
        />
        <path className="wordmark__lane" d="M16 30V25.5M16 21.2V17.6M16 14.2V11.8" strokeLinecap="round" />
      </svg>
      <span className="wordmark__text">
        ClearLane<span className="wordmark__accent"> Auto</span>
      </span>
    </Link>
  );
}
