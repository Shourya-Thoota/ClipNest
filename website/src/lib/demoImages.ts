export type DemoImage = {
  dataUrl: string;
  blob: Blob | null;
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
  const dataUrl = canvas.toDataURL("image/png");
  let blob: Blob | null = null;
  try {
    const base64 = dataUrl.split(",")[1] ?? "";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    blob = new Blob([bytes], { type: "image/png" });
  } catch {
    blob = null;
  }
  return { dataUrl, blob, alt };
}

function drawShelf(): DemoImage {
  const alt = "Illustration of clipboard cards resting on two shelves";
  const made = makeContext();
  if (!made) {
    return { dataUrl: "", blob: null, alt };
  }
  const { canvas, ctx } = made;

  const sand = token("--surface-2");
  const cream = token("--surface");
  const ink = token("--ink");
  const terracotta = token("--accent");

  ctx.fillStyle = sand;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Two shelves with a soft shadow line under each board.
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.16;
  fillRoundRect(ctx, 46, 132, 392, 8, 4, ink);
  fillRoundRect(ctx, 46, 244, 392, 8, 4, ink);
  ctx.globalAlpha = 1;

  // Top shelf items.
  fillRoundRect(ctx, 82, 56, 88, 70, 9, terracotta);
  fillRoundRect(ctx, 96, 72, 46, 6, 3, ink);
  fillRoundRect(ctx, 96, 86, 58, 6, 3, ink);
  fillRoundRect(ctx, 96, 100, 34, 6, 3, ink);

  fillRoundRect(ctx, 190, 40, 68, 86, 9, cream);
  strokeRoundRect(ctx, 190, 40, 68, 86, 9, ink, 4);
  fillRoundRect(ctx, 205, 58, 38, 6, 3, ink);
  fillRoundRect(ctx, 205, 74, 26, 6, 3, terracotta);
  fillRoundRect(ctx, 205, 90, 34, 6, 3, ink);

  fillRoundRect(ctx, 278, 68, 104, 58, 9, ink);
  fillRoundRect(ctx, 294, 84, 58, 6, 3, sand);
  fillRoundRect(ctx, 294, 98, 72, 6, 3, terracotta);

  // Lower shelf items.
  fillRoundRect(ctx, 70, 172, 132, 66, 9, terracotta);
  fillRoundRect(ctx, 86, 188, 74, 6, 3, ink);
  fillRoundRect(ctx, 86, 202, 98, 6, 3, ink);
  fillRoundRect(ctx, 86, 216, 52, 6, 3, ink);

  fillRoundRect(ctx, 222, 162, 80, 76, 9, cream);
  strokeRoundRect(ctx, 222, 162, 80, 76, 9, ink, 4);
  fillRoundRect(ctx, 238, 180, 48, 6, 3, ink);
  fillRoundRect(ctx, 238, 196, 34, 6, 3, ink);
  fillRoundRect(ctx, 238, 212, 42, 6, 3, terracotta);

  fillRoundRect(ctx, 322, 180, 78, 58, 9, ink);
  fillRoundRect(ctx, 338, 196, 40, 6, 3, sand);
  fillRoundRect(ctx, 338, 210, 46, 6, 3, terracotta);

  // Shelf boards sit in front of the items' bases.
  fillRoundRect(ctx, 46, 124, 392, 10, 5, ink);
  fillRoundRect(ctx, 46, 236, 392, 10, 5, ink);

  return finish(canvas, alt);
}

function drawPalette(): DemoImage {
  const alt = "Four-color palette card: terracotta, charcoal, cream, and sand";
  const made = makeContext();
  if (!made) {
    return { dataUrl: "", blob: null, alt };
  }
  const { canvas, ctx } = made;

  const cream = token("--surface");
  const bg = token("--bg");
  const ink = token("--ink");
  const muted = token("--ink-muted");
  const terracotta = token("--accent");
  const sand = token("--surface-2");
  const serif = token("--type-display");
  const mono = token("--type-mono");
  const sans = token("--type-body");

  ctx.fillStyle = cream;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  strokeRoundRect(ctx, 14, 14, 452, 292, 14, ink, 4);

  ctx.fillStyle = ink;
  ctx.font = `700 34px ${serif}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Palette", 44, 70);

  ctx.fillStyle = muted;
  ctx.font = `400 20px ${sans}`;
  ctx.fillText("ClipNest samples", 44, 98);

  const swatches = [
    { color: terracotta, hex: token("--terracotta"), outline: false },
    { color: ink, hex: token("--charcoal"), outline: false },
    { color: bg, hex: token("--bg"), outline: true },
    { color: sand, hex: token("--surface-2"), outline: true },
  ];

  swatches.forEach((swatch, index) => {
    const x = 44 + index * 105;
    fillRoundRect(ctx, x, 126, 78, 104, 9, swatch.color);
    if (swatch.outline) {
      strokeRoundRect(ctx, x, 126, 78, 104, 9, ink, 3);
    }
    ctx.fillStyle = ink;
    ctx.font = `600 15px ${mono}`;
    ctx.fillText(swatch.hex.toUpperCase(), x, 258);
  });

  ctx.fillStyle = muted;
  ctx.font = `400 16px ${sans}`;
  ctx.fillText("terracotta · charcoal · cream · sand", 44, 288);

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
