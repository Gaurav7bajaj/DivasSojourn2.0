/**
 * Build square favicons from the circular Divas Sojourn mark only.
 * Crops to the gold artwork, then centers it with equal padding.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const SOURCE =
  process.argv[2] ||
  path.join(root, "public/brand-mark.png");

const FALLBACK_SOURCE = path.join(
  process.env.USERPROFILE || "",
  ".cursor/projects/c-Users-gaura-OneDrive-Desktop-DivasSojourn2-0/assets/image-9eb06253-59e0-4543-8bf6-53381f2a999f.png",
);

const BG = { r: 0, g: 0, b: 0, alpha: 1 };

async function findContentBox(sourcePath) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      // Ignore near-black background pixels
      if (a > 20 && r + g + b > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error("Could not detect logo content in source image.");
  }

  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

/** Crop to artwork, then center on a black square with equal margins. */
async function squareCenteredMark(sourcePath) {
  const box = await findContentBox(sourcePath);
  console.log("Content box:", box);

  const cropped = await sharp(sourcePath)
    .extract(box)
    .ensureAlpha()
    .png()
    .toBuffer();

  // Square side = longest content edge + equal padding (~8% each side)
  const contentSide = Math.max(box.width, box.height);
  const pad = Math.max(4, Math.round(contentSide * 0.1));
  const side = contentSide + pad * 2;

  return sharp({
    create: {
      width: side,
      height: side,
      channels: 4,
      background: BG,
    },
  })
    .composite([{ input: cropped, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function writePng(markBuf, size, outRel) {
  const outPath = path.join(root, outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  await sharp(markBuf)
    .resize(size, size, { fit: "contain", background: BG, kernel: "lanczos3" })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  const stat = fs.statSync(outPath);
  console.log(`✓ ${outRel} (${size}x${size}, ${stat.size}B)`);
  return outPath;
}

/** Minimal multi-size ICO that embeds PNG frames. */
function pngsToIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;
  const entries = [];

  for (const png of pngBuffers) {
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    entries.push({
      width: width >= 256 ? 0 : width,
      height: height >= 256 ? 0 : height,
      size: png.length,
      offset,
      png,
    });
    offset += png.length;
  }

  const buf = Buffer.alloc(offset);
  buf.writeUInt16LE(0, 0);
  buf.writeUInt16LE(1, 2);
  buf.writeUInt16LE(count, 4);

  let entryOffset = 6;
  for (const entry of entries) {
    buf.writeUInt8(entry.width, entryOffset);
    buf.writeUInt8(entry.height, entryOffset + 1);
    buf.writeUInt8(0, entryOffset + 2);
    buf.writeUInt8(0, entryOffset + 3);
    buf.writeUInt16LE(1, entryOffset + 4);
    buf.writeUInt16LE(32, entryOffset + 6);
    buf.writeUInt32LE(entry.size, entryOffset + 8);
    buf.writeUInt32LE(entry.offset, entryOffset + 12);
    entry.png.copy(buf, entry.offset);
    entryOffset += 16;
  }
  return buf;
}

async function main() {
  const sourcePath = fs.existsSync(FALLBACK_SOURCE)
    ? FALLBACK_SOURCE
    : SOURCE;

  if (!fs.existsSync(sourcePath)) {
    console.error("Source mark not found:", sourcePath);
    process.exit(1);
  }

  console.log("Source:", sourcePath);
  const markBuf = await squareCenteredMark(sourcePath);
  fs.writeFileSync(path.join(root, "public/brand-mark.png"), markBuf);
  console.log("✓ public/brand-mark.png (centered master)");

  // Verify equal padding
  const checkPath = path.join(root, "public/brand-mark.png");
  const box = await findContentBox(checkPath);
  const meta = await sharp(checkPath).metadata();
  const left = box.left;
  const right = meta.width - (box.left + box.width);
  const top = box.top;
  const bottom = meta.height - (box.top + box.height);
  console.log("Padding check:", { left, right, top, bottom });

  const targets = [
    [32, "public/favicon-32x32.png"],
    [48, "public/favicon-48x48.png"],
    [96, "public/favicon-96x96.png"],
    [180, "public/apple-icon.png"],
    [180, "app/apple-icon.png"],
    [192, "public/icon-192.png"],
    [512, "public/icon-512.png"],
    [512, "public/icon.png"],
    [512, "app/icon.png"],
  ];

  for (const [size, rel] of targets) {
    await writePng(markBuf, size, rel);
  }

  const icoPngs = await Promise.all(
    [16, 32, 48].map((size) =>
      sharp(markBuf)
        .resize(size, size, { fit: "contain", background: BG })
        .png()
        .toBuffer(),
    ),
  );

  const ico = pngsToIco(icoPngs);
  fs.writeFileSync(path.join(root, "public/favicon.ico"), ico);
  console.log(`✓ public/favicon.ico (${ico.length}B)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
