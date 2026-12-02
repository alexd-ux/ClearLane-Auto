import Link from "next/link";
import { ROUTES } from "@/lib/content";
import { Wordmark } from "./Wordmark";

/**
 * Focused header for the comparison form: logo (links home) and a clear "Exit" link, no navigation.
 * Answers stay saved for the visit, so leaving and coming back doesn't lose progress.
 */
export function FormHeader() {
  return (
    <header className="site-header site-header--form">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="container site-header__inner">
        <Wordmark />
        <Link href={ROUTES.home} className="form-exit">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
          Exit<span className="visually-hidden"> the comparison and go to the homepage. Your answers are saved for this visit.</span>
        </Link>
      </div>
    </header>
  );
}
