import { CompareLink } from "./CompareLink";
import { Wordmark } from "./Wordmark";

/**
 * Focused header for the comparison form: logo (links home) and a clear "Exit" link back to the compare
 * landing page (keeping campaign parameters), no navigation.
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
        <CompareLink className="form-exit">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
          Exit<span className="visually-hidden"> to the compare page. Your answers are saved for this visit.</span>
        </CompareLink>
      </div>
    </header>
  );
}
