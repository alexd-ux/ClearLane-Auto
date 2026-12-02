// Turns the full-size source photos in assets/photos-original/ into web-ready files in public/images/.
//
// Why: this site is a static export, so Next.js can't resize or convert images on request
// (next/image optimisation needs a server). Instead we do it once, at author time:
//   - crop each photo to the shape its slot needs
//   - make several widths so phones download small files and big screens get sharp ones
//   - save WebP (small) plus JPEG (fallback for older browsers)
//
// Run: npm run images
// Output names: public/images/<slot>-<width>.webp / .jpg, plus manifest.json that the Photo component reads.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = "assets/photos-original";
const OUT = "public/images";

/** slot name → source file, aspect ratio [w, h], widths to generate, crop focus */
const PHOTOS = {
  "landing-hero": {
    src: "lush-green-mountain-landscape-with-road-and-car-2026-09-25-01-40-11-utc.jpg",
    ratio: [16, 9],
    widths: [768, 1280, 1920], // sits under a dark scrim, so 1920 is plenty even on large screens
    position: "centre",
  },
  "home-hero": {
    src: "open-top-car-driving-on-road-through-forest-2026-09-24-10-38-50-utc.jpg",
    ratio: [4, 3],
    widths: [640, 960, 1280],
    position: "centre",
  },
  "article-hero": {
    src: "scenic-coastal-drive-along-the-norwegian-countrysi-2026-09-24-19-55-39-utc.jpg",
    ratio: [16, 7],
    widths: [768, 1280, 1920],
    position: "centre",
  },
  "card-rate-factors": {
    src: "car-driving-through-a-dense-forest-road-2026-09-24-14-56-16-utc.jpg",
    ratio: [16, 9],
    widths: [480, 800],
    position: "centre",
  },
  "card-deductibles": {
    src: "cityscape-at-sunset-with-car-on-road-2026-09-23-21-13-52-utc.jpg",
    ratio: [16, 9],
    widths: [480, 800],
    position: "centre",
  },
  "card-shopping-around": {
    src: "scenic-green-mountain-road-with-lush-trees-2026-09-23-20-56-52-utc.jpg",
    ratio: [16, 9],
    widths: [480, 800],
    position: "centre",
  },
};

fs.mkdirSync(OUT, { recursive: true });
const manifest = {};

for (const [slot, cfg] of Object.entries(PHOTOS)) {
  const input = path.join(SRC, cfg.src);
  if (!fs.existsSync(input)) {
    console.warn(`skip ${slot}: ${input} not found`);
    continue;
  }
  const [rw, rh] = cfg.ratio;
  const entry = { ratio: `${rw} / ${rh}`, widths: [] };
  for (const w of cfg.widths) {
    const h = Math.round((w * rh) / rw);
    const base = sharp(input).rotate().resize(w, h, { fit: "cover", position: cfg.position });
    await base.clone().webp({ quality: 74, effort: 5 }).toFile(path.join(OUT, `${slot}-${w}.webp`));
    await base.clone().jpeg({ quality: 76, mozjpeg: true, progressive: true }).toFile(path.join(OUT, `${slot}-${w}.jpg`));
    entry.widths.push(w);
    entry.height = h; // height of the largest size, for the intrinsic size hint
    entry.width = w;
  }
  manifest[slot] = entry;
  console.log(`${slot}: ${cfg.widths.join(", ")}px`);
}

fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
