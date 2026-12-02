import fs from "node:fs";
import path from "node:path";

/**
 * Photography slot. Looks for /public/images/<name>.jpg (or .webp/.png) at build time.
 * If the file is there it renders a responsive <img>; if not, a soft branded placeholder
 * that keeps the layout and tells you which photo belongs there.
 * See README "Photography" for the shot list.
 */
const EXTS = [".webp", ".jpg", ".jpeg", ".png"];
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface Props {
  name: string;
  alt: string;
  /** Short description of the photo that belongs here, shown only on the placeholder. */
  brief: string;
  className?: string;
  priority?: boolean;
  /** Decorative photos (e.g. behind a form) get empty alt text. */
  decorative?: boolean;
}

export function Photo({ name, alt, brief, className = "", priority = false, decorative = false }: Props) {
  const found = EXTS.find((ext) => fs.existsSync(path.join(process.cwd(), "public", "images", name + ext)));
  if (found) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={`photo ${className}`}
        src={`${basePath}/images/${name}${found}`}
        alt={decorative ? "" : alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    );
  }
  return (
    <div className={`photo photo--placeholder ${className}`} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : alt} aria-hidden={decorative || undefined}>
      <span className="photo__label">
        Photo: {brief} <code>/public/images/{name}.jpg</code>
      </span>
    </div>
  );
}
