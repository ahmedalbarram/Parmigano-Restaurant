import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const artifactDir =
  "C:/Users/Ahmed/.gemini/antigravity/brain/285336d6-4a00-4d28-ae15-791fa1026611";

const jobs = [
  {
    id: "menu-diavola",
    src: `${artifactDir}/neapolitan_spicy_salami_honey_pizza_1797873853694.jpg`,
    threshold: 204,
    chroma: 16,
    seedCenter: false,
  },
  {
    id: "menu-pesto",
    src: `${artifactDir}/neapolitan_pesto_pizza_1797873854077.jpg`,
    threshold: 204,
    chroma: 16,
    seedCenter: false,
  },
  {
    id: "menu-caprese",
    src: `${artifactDir}/caprese_salad_isolated_1797873858311.jpg`,
    threshold: 222,
    chroma: 16,
    seedCenter: true,
  },
];

await mkdir("artwork/originals", { recursive: true });
await mkdir("public/images", { recursive: true });

function isNearWhite(r, g, b, threshold, maxChroma) {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  return minC >= threshold && maxC - minC <= maxChroma;
}

async function cutOutBackground(inputPath, bgThreshold, maxChroma, seedCenter) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const bg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const push = (x, y) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    const o = idx * channels;
    if (isNearWhite(data[o], data[o + 1], data[o + 2], bgThreshold, maxChroma)) {
      visited[idx] = 1;
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }
  if (seedCenter) {
    push(Math.floor(width / 2), Math.floor(height / 2));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (bg[idx]) {
        data[o + 3] = 0;
        continue;
      }
      let touchesBg = false;
      if (x > 0 && bg[idx - 1]) touchesBg = true;
      else if (x < width - 1 && bg[idx + 1]) touchesBg = true;
      else if (y > 0 && bg[idx - width]) touchesBg = true;
      else if (y < height - 1 && bg[idx + width]) touchesBg = true;

      if (touchesBg) {
        const minC = Math.min(data[o], data[o + 1], data[o + 2]);
        const maxC = Math.max(data[o], data[o + 1], data[o + 2]);
        if (minC >= 200 && maxC - minC <= 22) {
          const factor = Math.max(0, Math.min(1, (236 - minC) / 36));
          data[o + 3] = Math.round(data[o + 3] * factor);
        }
      }
    }
  }

  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

for (const job of jobs) {
  const cutout = await cutOutBackground(
    job.src,
    job.threshold,
    job.chroma,
    job.seedCenter,
  );
  await sharp(cutout).png().toFile(`artwork/originals/${job.id}.png`);

  const trimmed = await sharp(cutout)
    .trim({ threshold: 10 })
    .resize(740, 740, { fit: "contain", background: "#0000" })
    .png()
    .toBuffer();

  const masterOut = `artwork/${job.id}.png`;
  await sharp(trimmed)
    .extend({
      top: 30,
      bottom: 30,
      left: 130,
      right: 130,
      background: "#0000",
    })
    .png()
    .toFile(masterOut);

  for (const n of [320, 640]) {
    const meta = await sharp(masterOut)
      .resize(n)
      .webp({ quality: 74, alphaQuality: 82, effort: 6 })
      .toFile(`public/images/${job.id}-${n}.webp`);
    console.log(job.id, n, `${meta.size} bytes`);
  }
}
