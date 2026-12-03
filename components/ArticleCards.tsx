import Link from "next/link";
import type { ArticleCard } from "@/lib/content";
import { Icons } from "./Illustrations";
import { Photo } from "./Photo";

/**
 * Editorial cards. Cards with an href link to a real article. Preview cards (no page yet)
 * still show a "Read more" link, which points at the card itself so it goes nowhere and
 * never jumps the page; they carry a small "Coming soon" tag (the brief allows labelled previews).
 */
export function ArticleCards({ items, headingLevel = 3 }: { items: ArticleCard[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="cards">
      {items.map((a) => {
        const isPreview = !a.href;
        return (
          <li key={a.id} id={`article-${a.id}`} className={`card card--link${isPreview ? " card--preview" : ""}`}>
            <Photo name={a.photo.name} alt={a.photo.alt} brief={a.photo.brief} className="card__photo" sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 100vw" />
            <div className="card__body">
              <p className="card__meta">
                <span className="tag">{a.tag}</span>
                <span>{a.readTime}</span>
                {isPreview && <span className="tag tag--muted">Coming soon</span>}
              </p>
              <H className="card__title">
                {isPreview ? (
                  <a href={`#article-${a.id}`} className="card__link">
                    {a.title}
                  </a>
                ) : (
                  <Link href={a.href!} className="card__link">
                    {a.title}
                  </Link>
                )}
              </H>
              <p>{a.summary}</p>
              <span className="card__cta" aria-hidden="true">
                Read more <Icons.arrow />
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
