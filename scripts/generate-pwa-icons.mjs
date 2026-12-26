import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "icons");

const BRAND = [0x6e, 0x1a, 0x2e, 255];
const CREAM = [0xff, 0xf6, 0xef, 255];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(rgba, size, x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) {
    return;
  }
  const i = (y * size + x) * 4;
  rgba[i] = color[0];
  rgba[i + 1] = color[1];
  rgba[i + 2] = color[2];
  rgba[i + 3] = color[3];
}

function fillCircle(rgba, size, cx, cy, radius, color) {
  const r2 = radius * radius;
  const minX = Math.max(0, Math.floor(cx - radius));
  const maxX = Math.min(size - 1, Math.ceil(cx + radius));
  const minY = Math.max(0, Math.floor(cy - radius));
  const maxY = Math.min(size - 1, Math.ceil(cy + radius));
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) {
        setPixel(rgba, size, x, y, color);
      }
    }
  }
}

function drawLine(rgba, size, x0, y0, x1, y1, thickness, color) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    fillCircle(
      rgba,
      size,
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t,
      thickness / 2,
      color,
    );
  }
}

function inRoundedRect(x, y, size, radius) {
  const px = x + 0.5;
  const py = y + 0.5;
  const min = radius;
  const max = size - radius;
  if (px >= min && px <= max) {
    return py >= 0 && py <= size;
  }
  if (py >= min && py <= max) {
    return px >= 0 && px <= size;
  }
  const cx = px < min ? min : max;
  const cy = py < min ? min : max;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function drawIcon(size, { maskable }) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = maskable ? 0 : Math.round(size * 0.22);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (maskable || inRoundedRect(x, y, size, radius)) {
        setPixel(rgba, size, x, y, BRAND);
      }
    }
  }

  const inset = maskable ? size * 0.22 : size * 0.2;
  const top = inset;
  const bottom = size - inset;
  const left = inset + size * 0.04;
  const right = size - inset - size * 0.04;
  const midX = size / 2;
  const thickness = size * (maskable ? 0.09 : 0.11);
  drawLine(rgba, size, left, bottom, midX, top, thickness, CREAM);
  drawLine(rgba, size, right, bottom, midX, top, thickness, CREAM);
  const barY = top + (bottom - top) * 0.62;
  const barInset = (right - left) * 0.22;
  drawLine(
    rgba,
    size,
    left + barInset,
    barY,
    right - barInset,
    barY,
    thickness * 0.72,
    CREAM,
  );
  return encodePng(size, size, rgba);
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "icon-192.png"), drawIcon(192, { maskable: false }));
writeFileSync(join(OUT, "icon-512.png"), drawIcon(512, { maskable: false }));
writeFileSync(
  join(OUT, "icon-maskable-192.png"),
  drawIcon(192, { maskable: true }),
);
writeFileSync(
  join(OUT, "icon-maskable-512.png"),
  drawIcon(512, { maskable: true }),
);
writeFileSync(join(OUT, "apple-touch-icon.png"), drawIcon(180, { maskable: false }));
console.log("PWA ikonları yazıldı:", OUT);
