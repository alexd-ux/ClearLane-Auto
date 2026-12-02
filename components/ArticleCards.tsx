import Link from "next/link";
import type { ArticleCard } from "@/lib/content";
import { Icons } from "./Illustrations";

/** Editorial cards. Cards without an href render as clearly labelled previews. */
export function ArticleCards({ items, headingLevel = 3 }: { items: ArticleCard[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="cards">
      {items.map((a) => (
        <li key={a.title} className={`card${a.href ? " card--link" : " card--preview"}`}>
          <div className={`card__art card__art--${a.tag.toLowerCase()}`} aria-hidden="true" />
          <div className="card__body">
            <p className="card__meta">
              <span className="tag">{a.tag}</span>
              {a.href ? <span>{a.readTime}</span> : <span className="tag tag--muted">Preview · Coming soon</span>}
            </p>
            <H className="card__title">
              {a.href ? (
                <Link href={a.href} className="card__link">
                  {a.title}
                </Link>
              ) : (
                a.title
              )}
            </H>
            <p>{a.summary}</p>
            {a.href && (
              <span className="card__cta" aria-hidden="true">
                Read article <Icons.arrow />
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
