// Generates simple car icons (PNG) for the Android app. No external deps.
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

// ---- PNG encoding ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---- drawing ----
function newCanvas(n) { return Buffer.alloc(n * n * 4); }
function setPx(b, n, x, y, r, g, bl, a) {
  if (x < 0 || y < 0 || x >= n || y >= n) return;
  const i = (y * n + x) * 4;
  b[i] = r; b[i + 1] = g; b[i + 2] = bl; b[i + 3] = a;
}
function fillRect(b, n, x0, y0, x1, y1, r, g, bl) {
  for (let y = Math.round(y0); y < Math.round(y1); y++)
    for (let x = Math.round(x0); x < Math.round(x1); x++) setPx(b, n, x, y, r, g, bl, 255);
}
function fillCircle(b, n, cx, cy, rad, r, g, bl) {
  const R = Math.ceil(rad);
  for (let y = cy - R; y <= cy + R; y++)
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= rad * rad) setPx(b, n, x, y, r, g, bl, 255);
    }
}
// scanline polygon fill, points [[x,y],...]
function fillPoly(b, n, pts, r, g, bl) {
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) {
        xs.push(a[0] + (y - a[1]) * (c[0] - a[0]) / (c[1] - a[1]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) setPx(b, n, x, y, r, g, bl, 255);
  }
}

// Draws a simple side-view car centered in an N x N canvas.
// transparent=true -> no background (for adaptive-icon foreground layer)
function drawCar(b, n, transparent) {
  const s = n / 108; // base design on a 108 grid
  if (!transparent) fillRect(b, n, 0, 0, n, n, 0x0f, 0x14, 0x19); // app background color
  const WHITE = [0xf2, 0xf5, 0xf7];
  const DARK = [0x0a, 0x0e, 0x13];
  // cabin (trapezoid)
  fillPoly(b, n, [
    [34 * s, 52 * s], [42 * s, 38 * s], [66 * s, 38 * s], [74 * s, 52 * s]
  ], WHITE[0], WHITE[1], WHITE[2]);
  // body
  fillRect(b, n, 24 * s, 50 * s, 84 * s, 66 * s, WHITE[0], WHITE[1], WHITE[2]);
  // window cutout (dark trapezoid inset in cabin)
  fillPoly(b, n, [
    [40 * s, 50 * s], [46 * s, 41 * s], [62 * s, 41 * s], [68 * s, 50 * s]
  ], DARK[0], DARK[1], DARK[2]);
  // wheels
  fillCircle(b, n, 36 * s, 68 * s, 8 * s, DARK[0], DARK[1], DARK[2]);
  fillCircle(b, n, 72 * s, 68 * s, 8 * s, DARK[0], DARK[1], DARK[2]);
  fillCircle(b, n, 36 * s, 68 * s, 3 * s, WHITE[0], WHITE[1], WHITE[2]);
  fillCircle(b, n, 72 * s, 68 * s, 3 * s, WHITE[0], WHITE[1], WHITE[2]);
}

const res = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');
// legacy + round launcher icons (full icon with background)
const legacySizes = { 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192 };
for (const [dpi, size] of Object.entries(legacySizes)) {
  const b = newCanvas(size); drawCar(b, size, false);
  const png = encodePNG(size, size, b);
  fs.writeFileSync(path.join(res, `mipmap-${dpi}`, 'ic_launcher.png'), png);
  fs.writeFileSync(path.join(res, `mipmap-${dpi}`, 'ic_launcher_round.png'), png);
}
// adaptive foreground layers (transparent background, car in safe zone)
const fgSizes = { 'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432 };
for (const [dpi, size] of Object.entries(fgSizes)) {
  const b = newCanvas(size); drawCar(b, size, true);
  fs.writeFileSync(path.join(res, `mipmap-${dpi}`, 'ic_launcher_foreground.png'), encodePNG(size, size, b));
}
console.log('Icons generated for', Object.keys(legacySizes).join(', '));