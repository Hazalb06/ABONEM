// Bekçi kedi ikonlarını SVG kaynaklarından üretir: node scripts/generate-pwa-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const icons = join(root, "public", "icons");
const sources = {
  logo: join(icons, "abonem-logo.svg"),
  face: join(icons, "abonem-yuz.svg"),
  full: join(root, "scripts", "ikon", "tam.svg"),
  maskable: join(root, "scripts", "ikon", "maskable.svg"),
};

async function render(source, size) {
  const svg = await readFile(source);
  return sharp(svg, { density: Math.ceil((72 * size) / 100) })
    .resize(size, size)
    .png()
    .toBuffer();
}

/** ICO kabı: küçük boylarda yalnızca kedinin yüzü okunur kalır. */
function toIco(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const at = 6 + index * 16;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const jobs = [
  [sources.logo, 192, "icon-192.png"],
  [sources.logo, 512, "icon-512.png"],
  [sources.maskable, 192, "icon-maskable-192.png"],
  [sources.maskable, 512, "icon-maskable-512.png"],
  [sources.full, 180, "apple-touch-icon.png"],
];

for (const [source, size, name] of jobs) {
  await writeFile(join(icons, name), await render(source, size));
}

const favicon = [];
for (const size of [16, 32, 48]) {
  favicon.push({ size, data: await render(sources.face, size) });
}
await writeFile(join(root, "src", "app", "favicon.ico"), toIco(favicon));
