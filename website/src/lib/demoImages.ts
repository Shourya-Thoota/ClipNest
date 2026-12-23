export type DemoImage = {
  dataUrl: string;
  alt: string;
};

type DemoImageSet = {
  shelf: DemoImage;
  palette: DemoImage;
};

let cache: DemoImageSet | null = null;

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function makeContext(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  return { canvas, ctx };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, width, height, radius);
  ctx.fill();
}

function strokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
  lineWidth: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  roundRect(ctx, x, y, width, height, radius);
  ctx.stroke();
}

function finish(canvas: HTMLCanvasElement, alt: string): DemoImage {
  return { dataUrl: canvas.toDataURL("image/png"), alt };
}

function drawShelf(): DemoImage {
  const alt = "Illustration of clipboard cards resting on two shelves";
  const made = makeContext();
  if (!made) {
    return { dataUrl: "", alt };
  }
  const { canvas, ctx } = made;

  const bg = token("--bg");
  const panel = token("--surface-3");
  const ink = token("--ink");
  const dark = token("--ink-inverse");
  const muted = token("--ink-muted");
  const accent = token("--accent");
  const accentStrong = token("--accent-strong");
  const butter = token("--butter");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft planet glow behind the shelves.
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(372, 92, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft shadow lines under each shelf.
  ctx.save();
  ctx.globalAlpha = 0.45;
  fillRoundRect(ctx, 46, 132, 392, 8, 4, bg);
  fillRoundRect(ctx, 46, 244, 392, 8, 4, bg);
  ctx.restore();

  // Top shelf items.
  fillRoundRect(ctx, 82, 56, 88, 70, 9, butter);
  fillRoundRect(ctx, 96, 72, 46, 6, 3, dark);
  fillRoundRect(ctx, 96, 86, 58, 6, 3, dark);
  fillRoundRect(ctx, 96, 100, 34, 6, 3, dark);

  fillRoundRect(ctx, 190, 40, 68, 86, 9, panel);
  strokeRoundRect(ctx, 190, 40, 68, 86, 9, accentStrong, 3);
  fillRoundRect(ctx, 205, 58, 38, 6, 3, ink);
  fillRoundRect(ctx, 205, 74, 26, 6, 3, accentStrong);
  fillRoundRect(ctx, 205, 90, 34, 6, 3, ink);

  fillRoundRect(ctx, 278, 68, 104, 58, 9, ink);
  fillRoundRect(ctx, 294, 84, 58, 6, 3, bg);
  fillRoundRect(ctx, 294, 98, 72, 6, 3, accent);

  // Lower shelf items.
  fillRoundRect(ctx, 70, 172, 132, 66, 9, accent);
  fillRoundRect(ctx, 86, 188, 74, 6, 3, dark);
  fillRoundRect(ctx, 86, 202, 98, 6, 3, dark);
  fillRoundRect(ctx, 86, 216, 52, 6, 3, dark);

  fillRoundRect(ctx, 222, 162, 80, 76, 9, ink);
  fillRoundRect(ctx, 238, 180, 48, 6, 3, bg);
  fillRoundRect(ctx, 238, 196, 34, 6, 3, bg);
  fillRoundRect(ctx, 238, 212, 42, 6, 3, butter);

  fillRoundRect(ctx, 322, 180, 78, 58, 9, panel);
  strokeRoundRect(ctx, 322, 180, 78, 58, 9, muted, 2);
  fillRoundRect(ctx, 338, 196, 40, 6, 3, ink);
  fillRoundRect(ctx, 338, 210, 46, 6, 3, butter);

  // Shelf boards sit in front of the items' bases.
  fillRoundRect(ctx, 46, 124, 392, 10, 5, muted);
  fillRoundRect(ctx, 46, 236, 392, 10, 5, muted);

  return finish(canvas, alt);
}

function drawPalette(): DemoImage {
  const alt = "Four-color palette card: butter, lilac, mint, and plum";
  const made = makeContext();
  if (!made) {
    return { dataUrl: "", alt };
  }
  const { canvas, ctx } = made;

  const bg = token("--bg");
  const ink = token("--ink");
  const muted = token("--ink-muted");
  const lilac = token("--accent");
  const butter = token("--butter");
  const mint = token("--success");
  const night = token("--surface-3");
  const serif = token("--type-display");
  const mono = token("--type-mono");
  const sans = token("--type-body");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  strokeRoundRect(ctx, 14, 14, 452, 292, 16, lilac, 3);

  ctx.fillStyle = ink;
  ctx.font = `italic 400 44px ${serif}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Palette", 44, 76);

  ctx.fillStyle = muted;
  ctx.font = `400 19px ${sans}`;
  ctx.fillText("ClipNest samples", 44, 102);

  const swatches = [
    { color: butter, hex: token("--butter"), outline: false },
    { color: lilac, hex: token("--accent"), outline: false },
    { color: mint, hex: token("--success"), outline: false },
    { color: night, hex: token("--surface-3"), outline: true },
  ];

  swatches.forEach((swatch, index) => {
    const x = 44 + index * 105;
    fillRoundRect(ctx, x, 128, 78, 100, 12, swatch.color);
    if (swatch.outline) {
      strokeRoundRect(ctx, x, 128, 78, 100, 12, muted, 2);
    }
    ctx.fillStyle = ink;
    ctx.font = `600 14px ${mono}`;
    ctx.fillText(swatch.hex.toUpperCase(), x, 256);
  });

  ctx.fillStyle = muted;
  ctx.font = `400 16px ${sans}`;
  ctx.fillText("butter · lilac · mint · plum", 44, 288);

  return finish(canvas, alt);
}

/**
 * Draws the sample image clips once per session from the live palette tokens.
 * The canvas is rasterized to a real PNG so the demo can copy it as image/png.
 */
export function getDemoImages(): DemoImageSet {
  if (!cache) {
    cache = { shelf: drawShelf(), palette: drawPalette() };
  }
  return cache;
}
