// All distances are in a 700 × 820 scene, with the pizza centre as the origin.
type Pen = CanvasRenderingContext2D;
export const clampPull = (t: number) => Math.min(1, Math.max(0, t));
function ease(t: number) {
  const u = clampPull(t);
  return u * u * (3 - 2 * u);
}

// Anchor the strands on both cut edges. Wider ribbons break later.
const threads = Array.from({ length: 22 }, (_, i) => {
  const y = -6 - Math.floor(i / 2) * 17 - (i % 2) * 5;
  const strength = ((i * 17 + 3) % 23) / 23;
  return {
    x: -y * 0.52 * (i % 2 ? 1 : -1),
    y,
    width: 2 + strength * 5,
    snap: 0.49 + strength * 0.39 + (i === 0 ? 0.34 : 0),
    bend: Math.sin(i * 15) * 9,
  };
});

function ribbon(c: Pen, x: number, y: number, dx: number, dy: number,
  width: number, bend: number, loose = false) {
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(-dx, dy));
  const w = width * Math.min(1, len / 12);
  const tip = loose ? w * 0.36 : w;
  const neck = w * (0.13 + 28 / (100 + len));
  const mid = bend * Math.min(1, len / 65);
  const grad = c.createLinearGradient(-w, 0, w, 0);
  grad.addColorStop(0, "#d48929");
  grad.addColorStop(0.38, "#fff5bf");
  grad.addColorStop(0.68, "#ffda74");
  grad.addColorStop(1, "#b85c13");
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-w, 0);
  c.bezierCurveTo(0, len * .09, mid-neck, len * .32, mid-neck, len * .53);
  c.bezierCurveTo(mid-neck, len * .72, 0, len * .94, -tip, len);
  c.quadraticCurveTo(0, len + tip, tip, len);
  c.bezierCurveTo(0, len * .94, mid+neck, len * .72, mid+neck, len * .53);
  c.bezierCurveTo(mid+neck, len * .32, 0, len * .09, w, 0);
  c.fill();
  c.strokeStyle = "rgba(255,252,216,.82)";
  c.lineWidth = Math.min(1.4, w * .21);
  c.beginPath();
  c.moveTo(-w * .21, len * .025);
  c.bezierCurveTo(mid * 1.33 - neck, len * .32, mid * 1.33, len * .68, 0, len * .98);
  c.stroke();
  c.restore();
}

export function drawPull(c: Pen, image: HTMLImageElement, progress: number, lean = 1) {
  const lift = ease(progress / .97);
  const spring = Math.sin(Math.PI * clampPull((progress - .84) / .16));
  const x = lift * 40 * lean;
  const y = -lift * 238 - spring * 9;
  const angle = (lift * .166 + spring * .045) * lean;
  const scale = 1 + lift * .095;
  const cosine = Math.cos(angle) * scale, sine = Math.sin(angle) * scale;
  c.clearRect(0, 0, 700, 820);
  c.save();
  c.translate(350, 423 + 110 * ease(progress / .68));
  const slice = new Path2D("M0 0 L-156 -300 H156 Z");
  const pie = new Path2D();
  pie.rect(-335, -275, 670, 550);
  pie.addPath(slice);
  const texture = () => c.drawImage(image, -335, -268, 670, 536);
  c.save();
  c.clip(pie, "evenodd");
  texture();
  c.restore();

  for (const t of threads) {
    const tx = x + cosine * t.x * .97 - sine * t.y;
    const ty = y + sine * t.x * .97 + cosine * t.y;
    const bx = t.x * 1.045;
    const by = t.y + 3;
    const width = t.width * (1.8 - lift * .83);
    if (progress < t.snap) {
      ribbon(c, tx, ty, bx-tx, by-ty, width, t.bend);
    } else {
      // The two loose ends retract independently and settle under gravity.
      const u = clampPull((progress - t.snap) / .085);
      const recoil = (1-u) ** 3;
      const tail = t.width * 2.4 * ease(u);
      ribbon(c, tx, ty, (bx-tx)*.58*recoil, (by-ty)*.58*recoil + tail,
        width, t.bend * recoil, true);
      ribbon(c, bx, by, (tx-bx)*.42*recoil, (ty-by)*.42*recoil,
        width, -t.bend * recoil, true);
    }
  }

  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  // The golden lip under the cut becomes visible as it rises.
  c.fillStyle = "#dd8822";
  c.beginPath();
  c.moveTo(-101, -195);
  c.lineTo(0, 9 * lift);
  c.lineTo(101, -195);
  c.lineTo(0, -8);
  c.fill();
  c.clip(slice);
  texture();
  c.restore();

  // Hand-drawn emphasis marks spring out at the final release.
  c.strokeStyle = "#ffe399";
  c.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1;
    const a = (i % 3 - 1) * .55;
    const p = ease((progress - .83 - (i % 3) * .018) / .10);
    if (!p) continue;
    c.lineWidth = 7 * p;
    const sx = x + 31 * lean + side * 142, sy = y - 174 + side * 20 * lean;
    c.beginPath();
    c.moveTo(sx, sy + a * 61);
    c.lineTo(sx + side * Math.cos(a) * p * (a ? 33 : 48), sy + a * (61 + p * 48));
    c.stroke();
  }
  c.restore();
}
