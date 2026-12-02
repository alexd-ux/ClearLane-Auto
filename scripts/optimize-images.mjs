// Turns the full-size source photos in assets/photos-original/ into web-ready files in public/images/.
//
// Why: this site is a static export, so Next.js can't resize or convert images on request
// (next/image optimisation needs a server). Instead we do it once, at author time:
//   - crop each photo to the shape its slot needs, around a focal point (so faces stay in frame
//     and text lands on the flat, quiet part of the picture)
//   - optionally make a separate mobile crop (art direction) for slots whose layout changes on phones
//   - make several widths so phones download small files and big screens get sharp ones
//   - save WebP (small) plus JPEG (fallback for older browsers)
//
// Run: npm run images
// Output: public/images/<slot>-<width>.webp/.jpg (+ <slot>-mobile-<width>.*) and manifest.json,
// which components/Photo.tsx reads at build time.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = "assets/photos-original";
const OUT = "public/images";

/**
 * slot → { src, ratio [w,h], widths, focus [x,y] (0–1, the point to keep in frame), mobile? }
 * `mobile` uses the same keys and is served below 900px wide.
 */
const PHOTOS = {
  // Landing: aerial mountain road. Desktop text sits on the left over forest under a navy scrim;
  // the form card sits right. Mobile shows a short band of the road above a navy panel.
  "landing-hero": {
    src: "lush-green-mountain-landscape-with-road-and-car-2026-09-25-01-40-11-utc.jpg",
    ratio: [2, 1],
    widths: [1280, 1920, 2560],
    focus: [0.5, 0.55],
    mobile: { ratio: [4, 3], widths: [640, 960], focus: [0.35, 0.65] },
  },
  // Homepage: mid-life couple loading an SUV. Desktop text sits on the left over the flat white
  // tailgate; the couple stays clear on the right. Mobile crops in on the couple.
  "home-hero": {
    src: "couple-packing-for-mountain-road-trip-together-2026-09-24-20-49-16-utc.jpg",
    ratio: [2, 1],
    widths: [1280, 1920, 2560],
    focus: [0.5, 0.35],
    mobile: { ratio: [4, 3], widths: [640, 960], focus: [0.68, 0.32] },
  },
  // Article: couple driving. Desktop text sits bottom-left over the flat car door;
  // faces stay in the upper middle. Mobile crops in on the faces.
  "article-hero": {
    src: "couple-enjoying-a-road-trip-on-a-sunny-day-2026-09-21-03-42-18-utc.jpg",
    ratio: [2, 1],
    widths: [1280, 1920, 2560],
    focus: [0.5, 0.6],
    mobile: { ratio: [4, 3], widths: [640, 960], focus: [0.58, 0.4] },
  },
  // Final call-to-action bands: photo under a strong navy scrim, text centred.
  "cta-home": {
    src: "aerial-view-of-a-modern-car-driving-through-a-lush-2026-09-25-05-54-50-utc.jpg",
    ratio: [3, 1],
    widths: [1280, 1920],
    focus: [0.45, 0.4],
    mobile: { ratio: [1, 1], widths: [640, 960], focus: [0.42, 0.42] },
  },
  "cta-landing": {
    src: "scenic-coastal-drive-along-the-norwegian-countrysi-2026-09-24-19-55-39-utc.jpg",
    ratio: [3, 1],
    widths: [1280, 1920],
    focus: [0.45, 0.45],
    mobile: { ratio: [1, 1], widths: [640, 960], focus: [0.35, 0.5] },
  },
  "card-rate-factors": {
    src: "car-driving-through-a-dense-forest-road-2026-09-24-14-56-16-utc.jpg",
    ratio: [16, 9],
    widths: [480, 800],
    focus: [0.5, 0.5],
  },
  "card-deductibles": {
    src: "cityscape-at-sunset-with-car-on-road-2026-09-23-21-13-52-utc.jpg",
    ratio: [16, 9],
    widths: [480, 800],
    focus: [0.5, 0.5],
  },
  "card-shopping-around": {
    src: "couple-outdoors-by-car-in-nature-2026-09-24-06-52-42-utc.JPG",
    ratio: [16, 9],
    widths: [480, 800],
    focus: [0.5, 0.4],
  },
};

/** Largest crop of the given ratio that fits the image, centred on the focal point. */
function cropBox(imgW, imgH, [rw, rh], [fx, fy]) {
  let w = imgW;
  let h = Math.round((imgW * rh) / rw);
  if (h > imgH) {
    h = imgH;
    w = Math.round((imgH * rw) / rh);
  }
  const left = Math.min(Math.max(Math.round(fx * imgW - w / 2), 0), imgW - w);
  const top = Math.min(Math.max(Math.round(fy * imgH - h / 2), 0), imgH - h);
  return { left, top, width: w, height: h };
}

async function render(input, outName, { ratio, widths, focus }) {
  // Bake EXIF rotation in first so crop maths uses the upright size.
  const upright = await sharp(input).rotate().toBuffer();
  const meta = await sharp(upright).metadata();
  const box = cropBox(meta.width, meta.height, ratio, focus);
  const entry = { widths: [] };
  for (const w of widths) {
    const h = Math.round((w * ratio[1]) / ratio[0]);
    const base = sharp(upright).extract(box).resize(w, h);
    await base.clone().webp({ quality: 72, effort: 5 }).toFile(path.join(OUT, `${outName}-${w}.webp`));
    await base.clone().jpeg({ quality: 76, mozjpeg: true, progressive: true }).toFile(path.join(OUT, `${outName}-${w}.jpg`));
    entry.widths.push(w);
    entry.width = w;
    entry.height = h;
  }
  return entry;
}

fs.mkdirSync(OUT, { recursive: true });

// Remove this script's own earlier outputs (<slot>[-mobile]-<width>.webp/.jpg) so retired sizes don't linger.
const generated = new RegExp(`^(${Object.keys(PHOTOS).join("|")})(-mobile)?-\\d+\\.(webp|jpg)$`);
for (const file of fs.readdirSync(OUT)) {
  if (generated.test(file)) fs.unlinkSync(path.join(OUT, file));
}

const manifest = {};
for (const [slot, cfg] of Object.entries(PHOTOS)) {
  const input = path.join(SRC, cfg.src);
  if (!fs.existsSync(input)) {
    console.warn(`skip ${slot}: ${input} not found`);
    continue;
  }
  const entry = await render(input, slot, cfg);
  if (cfg.mobile) entry.mobile = await render(input, `${slot}-mobile`, cfg.mobile);
  manifest[slot] = entry;
  console.log(`${slot}: ${cfg.widths.join(", ")}px${cfg.mobile ? ` + mobile ${cfg.mobile.widths.join(", ")}px` : ""}`);
}

fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
