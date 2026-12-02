import Link from "next/link";
import { ROUTES } from "@/lib/content";
import { CompareLink } from "./CompareLink";
import { PlaceholderLink } from "./PlaceholderLink";
import { Wordmark } from "./Wordmark";

export function Footer({ minimal = false }: { minimal?: boolean }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Wordmark />
          <p className="footer__tagline">A clearer road to your next policy.</p>
        </div>
        {!minimal && (
          <nav aria-label="Footer" className="footer__nav">
            <Link href={ROUTES.home}>Home</Link>
            <CompareLink className="">Compare by age</CompareLink>
            <Link href={ROUTES.article}>What affects your rate?</Link>
          </nav>
        )}
        <p className="footer__disclosure">
          <strong>Important:</strong> ClearLane Auto is a comparison and referral service, not an insurance company. We
          don’t issue policies, set rates or handle claims. Coverage, pricing and eligibility are determined by the
          insurer you choose.
        </p>
        <div className="footer__legal">
          <span>© {new Date().getFullYear()} ClearLane Auto</span>
          <PlaceholderLink>Privacy policy</PlaceholderLink>
          <PlaceholderLink>Terms of use</PlaceholderLink>
        </div>
      </div>
    </footer>
  );
}
