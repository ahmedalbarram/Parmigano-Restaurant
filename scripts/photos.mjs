import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/images", { recursive: true });
const clear = "#00000000";
const hero = sharp("artwork/hero.png");
await hero
  .clone()
  .resize(1800, 1600, { fit: "contain", background: clear })
  .png()
  .toFile("artwork/hero-pizza.png");
for (const size of [640, 960, 1254]) {
  await hero
    .clone()
    .resize(size)
    .webp({ quality: size === 1254 ? 82 : 65, alphaQuality: 80, effort: 6 })
    .toFile(`public/images/hero-pizza-${size}.webp`);
}
for (const id of ["margherita", "pepperoni", "bbq"]) {
  const dish = sharp(`artwork/${id}.png`)
    .resize(800, 800, { fit: "cover" })
    .extend({ left: 100, right: 100, background: clear });
  await dish.png().toFile(`artwork/menu-${id}.png`);
  for (const width of [320, 640]) {
    await sharp(`artwork/menu-${id}.png`)
      .resize(width)
      .webp({ quality: 72, alphaQuality: 80, effort: 6 })
      .toFile(`public/images/menu-${id}-${width}.webp`);
  }
}
