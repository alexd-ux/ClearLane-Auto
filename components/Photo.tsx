import fs from "node:fs";
import path from "node:path";

/**
 * Responsive photo for a static export.
 *
 * Photos are pre-optimised by `npm run images` (scripts/optimize-images.mjs) into
 * public/images/<name>-<width>.webp/.jpg plus a manifest. This component reads that
 * manifest at build time and renders a <picture> with:
 *   - WebP and JPEG sources at several widths (srcset), so the browser picks the smallest good file
 *   - `sizes` describing how wide the slot is on screen
 *   - width/height so the page doesn't jump while images load
 *   - eager loading + high priority for the above-the-fold hero, lazy loading for the rest
 * If a slot has no photo yet, a branded placeholder keeps the layout and names the shot.
 */

interface ManifestEntry {
  ratio: string;
  widths: number[];
  width: number;
  height: number;
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

function readManifest(): Record<string, ManifestEntry> {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "images", "manifest.json"), "utf8"));
  } catch {
    return {};
  }
}

interface Props {
  name: string;
  alt: string;
  /** Short description of the photo that belongs here, shown only on the placeholder. */
  brief: string;
  /** How wide the image is on screen, e.g. "(min-width: 900px) 50vw, 100vw". */
  sizes?: string;
  className?: string;
  priority?: boolean;
  /** Decorative photos (e.g. behind a form) get empty alt text so screen readers skip them. */
  decorative?: boolean;
}

export function Photo({ name, alt, brief, sizes = "100vw", className = "", priority = false, decorative = false }: Props) {
  const entry = readManifest()[name];

  if (!entry) {
    return (
      <div
        className={`photo photo--placeholder ${className}`}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : alt}
        aria-hidden={decorative || undefined}
      >
        <span className="photo__label">
          Photo: {brief} <code>{name}</code>
        </span>
      </div>
    );
  }

  const src = (w: number, ext: string) => `${basePath}/images/${name}-${w}.${ext}`;
  const srcSet = (ext: string) => entry.widths.map((w) => `${src(w, ext)} ${w}w`).join(", ");
  const fallback = entry.widths[Math.min(1, entry.widths.length - 1)];

  return (
    <picture className={`photo-frame ${className}`}>
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="photo"
        src={src(fallback, "jpg")}
        srcSet={srcSet("jpg")}
        sizes={sizes}
        width={entry.width}
        height={entry.height}
        alt={decorative ? "" : alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}
