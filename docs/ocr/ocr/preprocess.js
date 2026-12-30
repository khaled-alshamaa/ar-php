// LGPL-3.0-or-later OR Waqf Public License 2.0. See ../licenses.html.
// Estimate skew on a small copy, then resample only once from the original.
let original = null,
  requestId = 0,
  tilt = 0;
function releaseImage() {
  requestId++;
  original?.close();
  original = null;
  $('corrections').hidden = true;
}
let negative = false,
  analyzed = false,
  oriented = false;
function inspectImage(im) {
  const scale = Math.min(1, 1100 / Math.max(im.width, im.height));
  const thumb = document.createElement('canvas');
  const w = (thumb.width = Math.max(1, Math.round(im.width * scale)));
  const h = (thumb.height = Math.max(1, Math.round(im.height * scale)));
  const g = thumb.getContext('2d');
  g.fillStyle = 'white';
  g.fillRect(0, 0, w, h);
  g.drawImage(im, 0, 0, w, h);
  const rgba = g.getImageData(0, 0, w, h).data,
    lum = new Uint8Array(w * h);
  let dark = 0,
    light = 0;
  for (let i = 0; i < lum.length; i++) {
    const j = i * 4;
    const v = (lum[i] = (54 * rgba[j] + 183 * rgba[j + 1] + 19 * rgba[j + 2]) >> 8);
    if (v < 112) dark++;
    if (v > 150) light++;
  }
  // Narrow strokes contrast with their surroundings on BOTH sides.
  // Ignore broad bands, page borders and shadows. Cap votes per tile.
  const votes = new Int32Array(64);
  for (const r of [2, 4, 7]) {
    for (let y = r; y < h - r; y += 2)
      for (let x = r; x < w - r; x += 2) {
        const i = y * w + x,
          v = lum[i],
          j = (((y * 8) / h) | 0) * 8 + (((x * 8) / w) | 0);
        const high = Math.max(
          v - Math.max(lum[i - r], lum[i + r]),
          v - Math.max(lum[i - r * w], lum[i + r * w])
        );
        const low = Math.max(
          Math.min(lum[i - r], lum[i + r]) - v,
          Math.min(lum[i - r * w], lum[i + r * w]) - v
        );
        if (high > 24 && high > low + 8) votes[j] += high;
        if (low > 24 && low > high + 8) votes[j] -= low;
      }
  }
  let whiteInk = 0,
    blackInk = 0;
  for (const v of votes) {
    if (v > 120) whiteInk += Math.min(v, 3000);
    if (v < -120) blackInk += Math.min(-v, 3000);
  }
  const invert =
    whiteInk + blackInk > 600
      ? whiteInk > 1.3 * blackInk
      : dark > lum.length * 0.55 && light > lum.length * 0.001;
  return { w, h, lum, invert };
}
// Use local brightness as the paper level. Sliding sums avoid a full integral image.
function enhanceContrast(im, lightInk) {
  const { width: w, height: h } = im;
  const layer = document.createElement('canvas');
  layer.width = w;
  layer.height = h;
  const g = layer.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  const img = g.getImageData(0, 0, w, h),
    d = img.data;
  const gray = new Uint8Array(w * h),
    cols = new Float64Array(w);
  const r = Math.min(64, Math.max(10, Math.round(Math.max(w, h) / 75)));
  for (let i = 0; i < gray.length; i++) {
    const k = 4 * i;
    const luminance = (54 * d[k] + 183 * d[k + 1] + 19 * d[k + 2]) >> 8;
    // Both polarities now use the same local contrast calculation.
    gray[i] = lightInk ? luminance : 255 - luminance;
  }
  for (let y = -r; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y + r < h) cols[x] += gray[(y + r) * w + x];
      if (y > r) cols[x] -= gray[(y - r - 1) * w + x];
    }
    if (y < 0) continue;
    const rows = Math.min(h - 1, y + r) - Math.max(0, y - r) + 1;
    let sum = 0;
    for (let x = -r; x < w; x++) {
      if (x + r < w) sum += cols[x + r];
      if (x > r) sum -= cols[x - r - 1];
      if (x < 0) continue;
      const avg = sum / (rows * (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1));
      const i = y * w + x;
      const ink = (gray[i] - avg - 7) * Math.min(4, 300 / Math.max(60, 235 - avg));
      d[4 * i] = d[4 * i + 1] = d[4 * i + 2] = 255 - ink;
    }
  }
  g.putImageData(img, 0, 0);
  return layer;
}
function estimateTilt({ w, h, lum, invert }) {
  // Project contrasting stroke pixels onto every candidate line normal.
  const xs = [],
    ys = [],
    mx = Math.max(2, Math.ceil(0.025 * w)),
    my = Math.max(2, Math.ceil(0.025 * h));
  const sign = invert ? -1 : 1;
  for (let y = my; y < h - my; y++)
    for (let x = mx; x < w - mx; x++) {
      const i = y * w + x,
        v = lum[i];
      if ([i - 2 * w, i + 2 * w, i - 2, i + 2].some((j) => (lum[j] - v) * sign > 42)) {
        xs.push(x - w / 2);
        ys.push(y - h / 2);
      }
    }
  if (xs.length < 60 || xs.length > w * h * 0.35) return 0;
  const radius = Math.ceil(Math.hypot(w, h) / 2) + 2,
    bins = new Float32Array(2 * radius);
  const step = Math.ceil(xs.length / 18000);
  function score(deg) {
    const a = (deg * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    bins.fill(0);
    for (let i = 0; i < xs.length; i += step) {
      const p = radius + ys[i] * c - xs[i] * s,
        k = Math.floor(p);
      bins[k] += 1 - (p - k);
      bins[k + 1] += p - k;
    }
    let sum = 0;
    for (const n of bins) sum += n * n;
    return sum;
  }
  const base = score(0);
  let best = base,
    angle = 0;
  function test(a) {
    const v = score(a);
    if (v > best) {
      best = v;
      angle = a;
    }
  }
  for (let a = -90; a < 90; a++) test(a);
  const coarse = angle;
  for (let i = -10; i <= 10; i++) test(coarse + i / 10);
  if (best < base * 1.04 || Math.abs(angle) < 0.3) angle = 0;
  // A typical Arabic baseline has more ink above it than below.
  score(angle);
  let up = 0,
    down = 0;
  for (let i = 14; i < bins.length - 14; i++) {
    if (bins[i] < bins[i - 1] || bins[i] <= bins[i + 1]) continue;
    for (let j = 3; j <= 13; j++) {
      up += bins[i] ** 3 * bins[i - j];
      down += bins[i] ** 3 * bins[i + j];
    }
  }
  if (down > up * 1.08) angle += angle > 0 ? -180 : 180;
  return angle;
}
function renderImage() {
  if (!original) return;
  const enabled = $('preprocess').checked;
  if (enabled && !analyzed) {
    const data = inspectImage(original);
    negative = data.invert;
    tilt = estimateTilt(data);
    analyzed = true;
  }
  const deg = enabled ? tilt : 0;
  const a = (-deg * Math.PI) / 180,
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  const { width: w, height: h } = original;
  clearPage(Math.ceil(w * c + h * s - 1e-7), Math.ceil(w * s + h * c - 1e-7));
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(a);
  const source = enabled ? enhanceContrast(original, negative) : original;
  ctx.drawImage(source, -w / 2, -h / 2);
  ctx.restore();
  if (enabled) source.width = source.height = 0;
  $('polarity').textContent = !enabled ? '' : negative
    ? 'حُوّل النص الفاتح إلى نص داكن على خلفية فاتحة.'
    : 'تم تحسين تباين النص مع الخلفية.';
}
$('preprocess').onchange = renderImage;
$('camera').onchange = $('file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = '';
  const id = ++requestId;
  say('جارٍ فتح الصورة…');
  $('run').disabled = true;
  try {
    const im = await createImageBitmap(f);
    if (id !== requestId) {
      im.close();
      return;
    }
    original?.close();
    original = im;
    analyzed = oriented = negative = false;
    tilt = 0;
    $('corrections').hidden = false;
    canvas.closest('.sheet').classList.remove('example');

    renderImage();
  } catch {
    if (id === requestId) say('تعذّر فتح الصورة.');
  } finally {
    if (id === requestId) $('run').disabled = false;
  }
};

// Redraw from the original bitmap so repeated rotations never accumulate blur.
function reversePage() {
  tilt += tilt > 0 ? -180 : 180;
  renderImage();
}
