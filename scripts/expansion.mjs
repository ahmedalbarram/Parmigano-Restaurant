import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const artifactDir =
  "C:/Users/Ahmed/.gemini/antigravity/brain/285336d6-4a00-4d28-ae15-791fa1026611";

const jobs = [
  {
    id: "menu-truffle",
    src: `${artifactDir}/menu_truffle_1797872865287.jpg`,
    threshold: 198,
    chroma: 16,
  },
  {
    id: "menu-knots",
    src: `${artifactDir}/menu_knots_1797872853237.jpg`,
    threshold: 182,
    chroma: 14,
  },
  {
    id: "menu-hibiscus",
    src: `${artifactDir}/menu_hibiscus_1797872852388.jpg`,
    threshold: 232,
    chroma: 20,
  },
  {
    id: "menu-cannoli",
    src: `${artifactDir}/menu_cannoli_1797872857879.jpg`,
    threshold: 196,
    chroma: 14,
  },
];

await mkdir("artwork/originals", { recursive: true });
await mkdir("public/images", { recursive: true });

function isNearWhite(r, g, b, threshold, maxChroma = 20) {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  return minC >= threshold && maxC - minC <= maxChroma;
}

/**
 * Flood-fill from image borders to remove connected light-neutral background
 * pixels (including faint soft gray contact shadows near edges) while keeping
 * interior whites (mozzarella, ricotta, glass reflections, powdered sugar).
 */
async function cutOutBackground(inputPath, bgThreshold = 232, maxChroma = 20) {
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
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    if (isNearWhite(r, g, b, bgThreshold, maxChroma)) {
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

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }

  // Zero alpha on background and soften 1-2px fringe pixels
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (bg[idx]) {
        data[o + 3] = 0;
        continue;
      }
      // Check if adjacent to background
      let touchesBg = false;
      if (x > 0 && bg[idx - 1]) touchesBg = true;
      else if (x < width - 1 && bg[idx + 1]) touchesBg = true;
      else if (y > 0 && bg[idx - width]) touchesBg = true;
      else if (y < height - 1 && bg[idx + width]) touchesBg = true;

      if (touchesBg) {
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC >= 205 && maxC - minC <= 26) {
          const factor = Math.max(0, Math.min(1, (238 - minC) / 33));
          data[o + 3] = Math.round(data[o + 3] * factor);
        }
      }
    }
  }

  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

for (const job of jobs) {
  const cutout = await cutOutBackground(job.src, job.threshold, job.chroma);
  const originalOut = `artwork/originals/${job.id}.png`;
  await sharp(cutout).png().toFile(originalOut);

  // Trim excess empty margin slightly, then fit inside 800x800 centered inside 1000x800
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
    const outPath = `public/images/${job.id}-${n}.webp`;
    const meta = await sharp(masterOut)
      .resize(n)
      .webp({ quality: 74, alphaQuality: 82, effort: 6 })
      .toFile(outPath);
    console.log(job.id, n, `${meta.size} bytes`);
  }
}
