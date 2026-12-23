import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/Swast/.gemini/antigravity/brain/7b5ee546-2cc4-4311-afd4-25563cd64b69';
const OUT_DIR = path.resolve('public/assets/room');
fs.mkdirSync(OUT_DIR, { recursive: true });

function isGreenKey(r, g, b) {
  // Bright chroma green (#00FF00) with JPEG compression tolerance
  return g > 135 && g - r > 55 && g - b > 55;
}

function floodFillChromaKey(data, width, height, options = {}) {
  const visited = new Uint8Array(width * height);
  const queue = [];

  const tryPush = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isGreenKey(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      queue.push(idx);
    }
  };

  // Seed all 4 outer edges
  for (let x = 0; x < width; x++) {
    tryPush(x, 0);
    tryPush(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryPush(0, y);
    tryPush(width - 1, y);
  }

  // For window-frame, also seed the 4 inner glass pane centers
  if (options.seedInternalPanes) {
    const paneCenters = [
      [Math.round(width * 0.36), Math.round(height * 0.32)],
      [Math.round(width * 0.64), Math.round(height * 0.32)],
      [Math.round(width * 0.36), Math.round(height * 0.64)],
      [Math.round(width * 0.64), Math.round(height * 0.64)],
    ];
    for (const [cx, cy] of paneCenters) {
      for (let dy = -12; dy <= 12; dy += 4) {
        for (let dx = -12; dx <= 12; dx += 4) {
          tryPush(cx + dx, cy + dy);
        }
      }
    }
  }

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    data[idx * 4 + 3] = 0; // transparent

    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  // Global bright chroma green removal (e.g. inside mesh pen cup)
  if (options.globalChroma) {
    for (let i = 0; i < width * height; i++) {
      const p = i * 4;
      if (isGreenKey(data[p], data[p + 1], data[p + 2])) {
        data[p + 3] = 0;
      }
    }
  }

  // Soften 2px border & despill green fringes
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        let transparentNeighbors = 0;
        if (data[((y - 1) * width + x) * 4 + 3] === 0) transparentNeighbors++;
        if (data[((y + 1) * width + x) * 4 + 3] === 0) transparentNeighbors++;
        if (data[(y * width + (x - 1)) * 4 + 3] === 0) transparentNeighbors++;
        if (data[(y * width + (x + 1)) * 4 + 3] === 0) transparentNeighbors++;

        if (transparentNeighbors > 0) {
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          if (g > r && g > b && g - Math.max(r, b) > 8) {
            data[p + 1] = Math.max(r, b);
            if (g - Math.max(r, b) > 35) {
              data[p + 3] = Math.round(data[p + 3] * (1 - transparentNeighbors * 0.22));
            }
          }
        }
      }
    }
  }
}

async function processChromaAsset(srcName, outName, options = {}) {
  const srcPath = path.join(ARTIFACT_DIR, srcName);
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const buf = Buffer.from(data);
  floodFillChromaKey(buf, info.width, info.height, options);

  let pipeline = sharp(buf, {
    raw: { width: info.width, height: info.height, channels: 4 },
  });
  if (options.trim !== false) {
    pipeline = pipeline.trim();
  }
  await pipeline.png().toFile(path.join(OUT_DIR, outName));
}

// Background-difference matte extraction from Step 1 room against wall/desk
async function extractFromStep1(outName, region, bgType = 'wall') {
  const roomPath = path.join(ARTIFACT_DIR, 'room_sample_step1_1797868731504.jpg');
  const wallPath = path.join(ARTIFACT_DIR, 'wall_1797869053119.jpg');

  const roomMeta = await sharp(roomPath).metadata();
  const rw = roomMeta.width;
  const rh = roomMeta.height;

  const roomCrop = await sharp(roomPath)
    .extract(region)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = roomCrop.info;
  const buf = Buffer.from(roomCrop.data);

  if (bgType === 'wall') {
    // Flood-fill from outer crop border using local wall-plank color range so object interiors stay 100% solid
    const visited = new Uint8Array(width * height);
    const queue = [];

    const tryPush = (x, y, refR, refG, refB) => {
      if (x < 0 || x >= width || y < 0 || y >= height) return;
      const idx = y * width + x;
      if (visited[idx]) return;
      const p = idx * 4;
      const r = buf[p], g = buf[p + 1], b = buf[p + 2];
      // Wall planks are warm mid-brown (r: 75-155, g: 45-105, b: 22-68, r > g > b)
      const isWallColor = r > 65 && r < 165 && g > 38 && g < 115 && b > 18 && b < 78 && r > g && g > b;
      const dist = Math.abs(r - refR) + Math.abs(g - refG) + Math.abs(b - refB);
      if (isWallColor && dist < 55) {
        visited[idx] = 1;
        queue.push(idx);
      }
    };

    for (let x = 0; x < width; x++) {
      const pTop = x * 4;
      tryPush(x, 0, buf[pTop], buf[pTop + 1], buf[pTop + 2]);
      const pBot = ((height - 1) * width + x) * 4;
      tryPush(x, height - 1, buf[pBot], buf[pBot + 1], buf[pBot + 2]);
    }
    for (let y = 0; y < height; y++) {
      const pL = (y * width) * 4;
      tryPush(0, y, buf[pL], buf[pL + 1], buf[pL + 2]);
      const pR = (y * width + width - 1) * 4;
      tryPush(width - 1, y, buf[pR], buf[pR + 1], buf[pR + 2]);
    }

    let head = 0;
    while (head < queue.length) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx - x) / width;
      const p = idx * 4;
      const r = buf[p], g = buf[p + 1], b = buf[p + 2];
      buf[p + 3] = 0;
      tryPush(x - 1, y, r, g, b);
      tryPush(x + 1, y, r, g, b);
      tryPush(x, y - 1, r, g, b);
      tryPush(x, y + 1, r, g, b);
    }
  } else {
    // Clean warm-wood removal for cool/dark desk-seated objects (cat, keyboard, phone-stand)
    for (let i = 0; i < width * height; i++) {
      const p = i * 4;
      const r = buf[p], g = buf[p + 1], b = buf[p + 2];
      const warmth = r - b;
      if (warmth > 16 && r > 48) {
        if (warmth > 28) {
          buf[p + 3] = 0;
        } else {
          buf[p + 3] = Math.round(((28 - warmth) / 12) * 255);
        }
      }
    }
  }

  await sharp(buf, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toFile(path.join(OUT_DIR, outName));
}

async function createClosedEyeHead() {
  const openPath = path.join(OUT_DIR, 'cat-head-open.png');
  const { data, info } = await sharp(openPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const buf = Buffer.from(data);
  const { width, height } = info;

  // Paint closed fur eyelids over both eye ellipses + subtle closed eyelid curve
  const leftEye = { cx: width * 0.355, cy: height * 0.455, rx: width * 0.088, ry: height * 0.072 };
  const rightEye = { cx: width * 0.675, cy: height * 0.455, rx: width * 0.088, ry: height * 0.072 };

  for (const eye of [leftEye, rightEye]) {
    for (let y = Math.floor(eye.cy - eye.ry); y <= Math.ceil(eye.cy + eye.ry); y++) {
      for (let x = Math.floor(eye.cx - eye.rx); x <= Math.ceil(eye.cx + eye.rx); x++) {
        const dx = (x - eye.cx) / eye.rx;
        const dy = (y - eye.cy) / eye.ry;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) {
          const p = (y * width + x) * 4;
          if (buf[p + 3] === 0) continue;
          const curveY = 0.25 - 0.18 * (1 - dx * dx);
          const distToLine = Math.abs(dy - curveY);
          if (distToLine < 0.09) {
            buf[p] = 10;
            buf[p + 1] = 10;
            buf[p + 2] = 12;
          } else {
            buf[p] = 28;
            buf[p + 1] = 27;
            buf[p + 2] = 30;
          }
        }
      }
    }
  }

  await sharp(buf, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'cat-head-closed.png'));
}

async function main() {
  console.log('Processing generated Step 2 assets...');

  // 1. Wall (opaque)
  await sharp(path.join(ARTIFACT_DIR, 'wall_1797869053119.jpg'))
    .png()
    .toFile(path.join(OUT_DIR, 'wall.png'));

  // 2. Chroma-keyed generated assets
  await processChromaAsset('window_frame_1797869056188.jpg', 'window-frame.png', { seedInternalPanes: true });
  await processChromaAsset('desk_1797869061249.jpg', 'desk.png');
  await processChromaAsset('monitor_1797869061036.jpg', 'monitor.png');
  await processChromaAsset('mug_1797868993780.jpg', 'mug.png');
  await processChromaAsset('camera_1797868997275.jpg', 'camera.png');
  await processChromaAsset('lamp_1797868997403.jpg', 'lamp.png');
  await processChromaAsset('mouse_1797869005187.jpg', 'mouse.png');
  await processChromaAsset('polaroids_1797869007490.jpg', 'polaroids.png');
  await processChromaAsset('books_1797869008395.jpg', 'books.png', { globalChroma: true });
  await processChromaAsset('cat_head_open_1797869001067.jpg', 'cat-head-open.png');

  // 3. Closed-eyes cat head aligned pixel-for-pixel with cat-head-open.png
  await createClosedEyeHead();

  // 4. Remaining assets extracted cleanly from approved Step 1 (1344x756)
  await extractFromStep1('radio.png', { left: 194, top: 264, width: 190, height: 140 }, 'wall');
  await extractFromStep1('shelf.png', { left: 64, top: 398, width: 348, height: 68 }, 'wall');
  await extractFromStep1('portrait-frame.png', { left: 1050, top: 85, width: 230, height: 270 }, 'wall');
  await extractFromStep1('keyboard.png', { left: 550, top: 645, width: 215, height: 55 }, 'desk');
  await extractFromStep1('phone-stand.png', { left: 830, top: 525, width: 95, height: 130 }, 'desk');
  await extractFromStep1('cat-body.png', { left: 920, top: 505, width: 165, height: 175 }, 'desk');
  await extractFromStep1('cat-tail.png', { left: 1050, top: 615, width: 110, height: 85 }, 'desk');

  // 5. Verify transparency on all PNGs
  const files = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.png')).sort();
  console.log('\nTransparency Verification Report:');
  for (const file of files) {
    const fp = path.join(OUT_DIR, file);
    const { data, info } = await sharp(fp).raw().toBuffer({ resolveWithObject: true });
    let transparent = 0;
    const total = info.width * info.height;
    if (info.channels === 4) {
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 10) transparent++;
      }
    }
    const pct = ((transparent / total) * 100).toFixed(1);
    console.log(`- ${file.padEnd(20)} ${info.width}x${info.height}  channels=${info.channels}  transparent=${pct}%`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
