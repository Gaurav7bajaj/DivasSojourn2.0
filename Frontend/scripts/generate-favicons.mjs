/**
 * Build square favicons from the circular Divas Sojourn mark only
 * (no wordmark text — Google SERP icons need a clear square mark).
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const SOURCE =
  process.argv[2] ||
  path.join(
    process.env.USERPROFILE || "",
    ".cursor/projects/c-Users-gaura-OneDrive-Desktop-DivasSojourn2-0/assets/image-9eb06253-59e0-4543-8bf6-53381f2a999f.png",
  );

const BG = { r: 0, g: 0, b: 0, alpha: 1 };

async function squareMarkBuffer(sourcePath) {
  const img = sharp(sourcePath).ensureAlpha();
  const { width, height } = await img.metadata();
  const side = Math.max(width, height);

  // Center the mark on a pure black square (keeps the circular brand readable).
  return sharp({
    create: {
      width: side,
      height: side,
      channels: 4,
      background: BG,
    },
  })
    .composite([
      {
        input: await sharp(sourcePath).ensureAlpha().png().toBuffer(),
        gravity: "centre",
      },
    ])
    .png()
    .toBuffer();
}

async function writePng(markBuf, size, outRel) {
  const outPath = path.join(root, outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  // Slight inset so the circle doesn’t clip when Google shrinks it.
  const inner = Math.max(8, Math.round(size * 0.9));
  const resized = await sharp(markBuf)
    .resize(inner, inner, { fit: "contain", background: BG, kernel: "lanczos3" })
    .png()
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: resized, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  const stat = fs.statSync(outPath);
  console.log(`✓ ${outRel} (${size}x${size}, ${stat.size}B)`);
  return outPath;
}

/** Minimal multi-size ICO that embeds PNG frames (supported by modern browsers + Google). */
function pngsToIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;
  const entries = [];

  for (const png of pngBuffers) {
    const meta = readPngSize(png);
    entries.push({
      width: meta.width >= 256 ? 0 : meta.width,
      height: meta.height >= 256 ? 0 : meta.height,
      size: png.length,
      offset,
      png,
    });
    offset += png.length;
  }

  const buf = Buffer.alloc(offset);
  buf.writeUInt16LE(0, 0); // reserved
  buf.writeUInt16LE(1, 2); // icon type
  buf.writeUInt16LE(count, 4);

  let entryOffset = 6;
  for (const entry of entries) {
    buf.writeUInt8(entry.width, entryOffset);
    buf.writeUInt8(entry.height, entryOffset + 1);
    buf.writeUInt8(0, entryOffset + 2); // color palette
    buf.writeUInt8(0, entryOffset + 3); // reserved
    buf.writeUInt16LE(1, entryOffset + 4); // color planes
    buf.writeUInt16LE(32, entryOffset + 6); // bits per pixel
    buf.writeUInt32LE(entry.size, entryOffset + 8);
    buf.writeUInt32LE(entry.offset, entryOffset + 12);
    entry.png.copy(buf, entry.offset);
    entryOffset += 16;
  }
  return buf;
}

function readPngSize(png) {
  return {
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
  };
}

async function main() {
  if (!fs.existsSync(SOURCE)) {
    console.error("Source mark not found:", SOURCE);
    process.exit(1);
  }

  console.log("Source:", SOURCE);
  const markBuf = await squareMarkBuffer(SOURCE);
  fs.writeFileSync(path.join(root, "public/brand-mark.png"), markBuf);
  console.log("✓ public/brand-mark.png (master square mark)");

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
    [16, 32, 48].map(async (size) => {
      const inner = Math.max(8, Math.round(size * 0.9));
      const resized = await sharp(markBuf)
        .resize(inner, inner, { fit: "contain", background: BG })
        .png()
        .toBuffer();
      return sharp({
        create: { width: size, height: size, channels: 4, background: BG },
      })
        .composite([{ input: resized, gravity: "centre" }])
        .png()
        .toBuffer();
    }),
  );

  const ico = pngsToIco(icoPngs);
  fs.writeFileSync(path.join(root, "public/favicon.ico"), ico);
  console.log(`✓ public/favicon.ico (${ico.length}B)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
