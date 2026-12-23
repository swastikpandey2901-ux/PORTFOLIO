import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/Swast/.gemini/antigravity/brain/7b5ee546-2cc4-4311-afd4-25563cd64b69';
const OUT_DIR = path.resolve('public/assets/window');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SOURCES = {
  day: path.join(ARTIFACT_DIR, 'window_day_sample_1797913981944.jpg'),
  sunset: path.join(ARTIFACT_DIR, 'window_sunset_sample_1797914088741.jpg'),
  night: path.join(ARTIFACT_DIR, 'window_night_sample_1797914139264.jpg'),
};

const TARGET_SIZE = 900; // crisp & fast compressed WebP

async function buildSky(srcPath, mode) {
  // Smooth sky gradient sampled from the top 30% of the image (above ridges)
  const { data, info } = await sharp(srcPath)
    .resize(TARGET_SIZE, TARGET_SIZE)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const out = Buffer.alloc(w * h * 3);

  // Sample average sky color per row from center-clear strips (x: 35%..65%)
  const rowColors = [];
  for (let y = 0; y < Math.floor(h * 0.42); y++) {
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (let x = Math.floor(w * 0.35); x < Math.floor(w * 0.65); x++) {
      const p = (y * w + x) * 3;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      // Prefer sky pixels over bright white clouds in daytime
      if (mode === 'day' && r > 215 && g > 215 && b > 215) continue;
      sr += r; sg += g; sb += b; cnt++;
    }
    if (cnt > 0) {
      rowColors[y] = [Math.round(sr / cnt), Math.round(sg / cnt), Math.round(sb / cnt)];
    } else {
      rowColors[y] = rowColors[y - 1] || [120, 165, 215];
    }
  }

  for (let y = 0; y < h; y++) {
    const sy = Math.min(y, rowColors.length - 1);
    const [r, g, b] = rowColors[sy];
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 3;
      out[p] = r;
      out[p + 1] = g;
      out[p + 2] = b;
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, `${mode}-sky.webp`));
}

async function buildTransparentClouds() {
  // Extract soft white clouds from daytime sky (upper 36% of image)
  const { data, info } = await sharp(SOURCES.day)
    .resize(TARGET_SIZE, TARGET_SIZE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const out = Buffer.alloc(w * h * 4);

  for (let y = 0; y < Math.floor(h * 0.36); y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      // Cloud whiteness = high luminance & low blue excess over red
      const blueExcess = b - r;
      const lum = (r + g + b) / 3;
      // Exclude left/right pine branches
      const isBranch = lum < 130 || g > r + 15;
      if (isBranch || lum < 175 || blueExcess > 28) {
        out[p + 3] = 0;
      } else {
        const alphaNorm = Math.min(1, Math.max(0, (28 - blueExcess) / 22) * ((lum - 175) / 55));
        // Fade smoothly near y = 36%
        const yFade = y > h * 0.28 ? Math.max(0, 1 - (y - h * 0.28) / (h * 0.08)) : 1;
        const a = Math.round(alphaNorm * yFade * 230);
        out[p] = 250;
        out[p + 1] = 252;
        out[p + 2] = 255;
        out[p + 3] = a;
      }
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85 })
    .toFile(path.join(OUT_DIR, 'clouds.webp'));
}

async function computeSkyMask() {
  // Compute a clean sky-above-ridge mask from daytime image using top-down flood + ridge luminance
  const { data, info } = await sharp(SOURCES.day)
    .resize(TARGET_SIZE, TARGET_SIZE)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const isSky = new Uint8Array(w * h);

  // Flood-fill down from top row while pixels are bright sky/clouds (not dark pine/mountain ridge)
  const queue = [];
  for (let x = 0; x < w; x++) {
    const p = x * 3;
    const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
    if (lum > 145) {
      isSky[x] = 1;
      queue.push(x);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (y > h * 0.48) continue;

    const neighbors = [
      x > 0 ? idx - 1 : -1,
      x < w - 1 ? idx + 1 : -1,
      y > 0 ? idx - w : -1,
      y < h - 1 ? idx + w : -1,
    ];
    for (const nIdx of neighbors) {
      if (nIdx < 0 || isSky[nIdx]) continue;
      const p = nIdx * 3;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      const lum = (r + g + b) / 3;
      // Sky or bright cloud: high luminance and blue >= red - 8
      if (lum > 148 && b >= r - 10) {
        isSky[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }

  return isSky;
}

async function buildTerrainLayers(srcPath, mode, skyMask) {
  const { data, info } = await sharp(srcPath)
    .resize(TARGET_SIZE, TARGET_SIZE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;

  // Apply gentle nocturnal grading to lower foreground in night mode so it blends seamlessly
  const graded = Buffer.from(data);
  if (mode === 'night') {
    for (let y = 0; y < h; y++) {
      const lowerWeight = Math.max(0, (y / h - 0.42) / 0.58); // 0 above 42%, 1 at bottom
      const darken = 1 - lowerWeight * 0.38;
      for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4;
        const r = graded[p], g = graded[p + 1], b = graded[p + 2];
        // Preserve warm glowing cabin windows (bright amber/orange)
        const isWarmWindow = r > 170 && r > b * 2.1 && y > h * 0.65 && y < h * 0.86;
        if (!isWarmWindow) {
          graded[p] = Math.round(r * darken * 0.86);
          graded[p + 1] = Math.round(g * darken * 0.92);
          graded[p + 2] = Math.round(Math.min(255, b * darken * 1.08));
        }
      }
    }
  }

  // 1. Far hills (y: 18%..56%, sky masked out)
  const hillsBuf = Buffer.from(graded);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (skyMask[idx] || y > h * 0.56) {
        hillsBuf[p + 3] = 0;
      } else if (y > h * 0.48) {
        const fade = 1 - (y - h * 0.48) / (h * 0.08);
        hillsBuf[p + 3] = Math.round(fade * 255);
      }
    }
  }
  await sharp(hillsBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85 })
    .toFile(path.join(OUT_DIR, `${mode}-far-hills.webp`));

  // 2. Midground forest & cabin (y: 34%..100%, soft top feather)
  const midBuf = Buffer.from(graded);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (skyMask[idx] || y < h * 0.34) {
        midBuf[p + 3] = 0;
      } else if (y < h * 0.42) {
        const fade = (y - h * 0.34) / (h * 0.08);
        midBuf[p + 3] = Math.round(fade * 255);
      }
    }
  }
  await sharp(midBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 85 })
    .toFile(path.join(OUT_DIR, `${mode}-midground.webp`));

  // 3. Near branches (left edge x < 23% and right edge x > 76%, feathered inward)
  const leftBuf = Buffer.from(graded);
  const rightBuf = Buffer.from(graded);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (skyMask[idx]) {
        leftBuf[p + 3] = 0;
        rightBuf[p + 3] = 0;
        continue;
      }
      // Left branch zone
      if (x > w * 0.22) {
        leftBuf[p + 3] = 0;
      } else if (x > w * 0.14) {
        leftBuf[p + 3] = Math.round((1 - (x - w * 0.14) / (w * 0.08)) * 255);
      }
      // Right branch zone
      if (x < w * 0.77) {
        rightBuf[p + 3] = 0;
      } else if (x < w * 0.85) {
        rightBuf[p + 3] = Math.round(((x - w * 0.77) / (w * 0.08)) * 255);
      }
    }
  }
  await sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85 })
    .toFile(path.join(OUT_DIR, `${mode}-near-left.webp`));
  await sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85 })
    .toFile(path.join(OUT_DIR, `${mode}-near-right.webp`));
}

async function cleanMugHandleToWebp() {
  const srcPath = path.resolve('public/assets/room/mug.png');
  const outPath = path.resolve('public/assets/room/mug.webp');
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const buf = Buffer.from(data);

  // Global bright chroma green removal (cleans green patch inside mug handle!)
  for (let i = 0; i < info.width * info.height; i++) {
    const p = i * 4;
    if (buf[p + 3] === 0) continue;
    const r = buf[p], g = buf[p + 1], b = buf[p + 2];
    if (g > 110 && g - r > 42 && g - b > 42) {
      buf[p + 3] = 0;
    } else if (g > r && g > b && g - Math.max(r, b) > 15) {
      buf[p + 1] = Math.max(r, b);
    }
  }

  await sharp(buf, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim()
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(outPath);
}

async function main() {
  console.log('Building DSLR window WebP layers and cleaning mug...');
  const skyMask = await computeSkyMask();
  await buildTransparentClouds();

  for (const [mode, srcPath] of Object.entries(SOURCES)) {
    await buildSky(srcPath, mode);
    await buildTerrainLayers(srcPath, mode, skyMask);
  }

  await cleanMugHandleToWebp();

  const files = fs.readdirSync(OUT_DIR).sort();
  console.log('\nGenerated Window WebP Layers:');
  for (const f of files) {
    const stat = fs.statSync(path.join(OUT_DIR, f));
    console.log(`- ${f.padEnd(24)} ${(stat.size / 1024).toFixed(1)} KB`);
  }
  const mugStat = fs.statSync(path.resolve('public/assets/room/mug.webp'));
  console.log(`- mug.webp                 ${(mugStat.size / 1024).toFixed(1)} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
