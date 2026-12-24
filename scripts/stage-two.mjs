import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
const jobs = JSON.parse(await readFile("artwork/stage-two.json", "utf8"));
await mkdir("docs/review-stage2", { recursive: true });
const thumbs = [];
for (const [index, id] of Object.keys(jobs).entries()) {
  const story = id.startsWith("story-");
  const input = sharp("artwork/originals/" + id + ".png");
  const master = "artwork/" + id + ".png";
  if (story) await input.resize(1200, 1500).png().toFile(master);
  else {
    const square = await input
      .resize(800, 800, { fit: "contain", background: "#0000" })
      .png()
      .toBuffer();
    await sharp(square)
      .extend({ left: 100, right: 100, background: "#0000" })
      .toFile(master);
  }
  for (const n of story ? [480, 960] : [320, 640]) {
    const meta = await sharp(master)
      .resize(n)
      .webp({ quality: story ? 79 : 72, alphaQuality: 80, effort: 6 })
      .toFile("public/images/" + id + "-" + n + ".webp");
    console.log(id, n, meta.size);
  }
  thumbs.push({
    input: await sharp(master)
      .resize(215, 220, { fit: "contain", background: "#fff4df" })
      .png()
      .toBuffer(),
    left: (index % 5) * 220,
    top: Math.floor(index / 5) * 225,
  });
}
await sharp({
  create: { width: 1100, height: 675, channels: 3, background: "#fff4df" },
})
  .composite(thumbs)
  .png()
  .toFile("docs/review-stage2/photos.png");
