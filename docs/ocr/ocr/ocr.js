// LGPL-3.0-or-later OR Waqf Public License 2.0. See ../licenses.html.
// Waraqa reader and line detector (Apache-2.0).
let model;
async function loadReader() {
  const [, packed] = await Promise.all([wasmReady(), unpack('ocr/v1-int8.onnx.shuffle2.gz')]);
  // Restore original byte order: even offsets followed by odd offsets on disk.
  const src = new Uint8Array(packed),
    weights = new Uint8Array(src.length);
  const mid = Math.ceil(src.length / 2);
  for (let i = 0; i < src.length; i++) weights[i] = src[(i >>> 1) + (i % 2) * mid];
  try {
    return await ort.InferenceSession.create(weights, { executionProviders: ['wasm'] });
  } finally {
    ort.env.wasm.wasmBinary = undefined;
  }
}
// Alphabet from the bundled v1-int8.onnx metadata. Class 0 is CTC blank.
const alphabet=[" ", "ا", "ی", "ر", "د", "ن", "ه", "م", "و", "ب", "ت", "ک", "س", "ش", "ل", "ز", "‌", ".", "گ", "ف", "خ", "ق", "ع", "،", "ج", "آ", "ح", "پ", "چ", "ط", "ص", ":", "غ", "«", "»", "ذ", "ض", "ظ", "؟", "ث", "ئ", "ِ", "e", "ً", "*", "-", "!", ")", "(", "a", "؛", "i", "n", "o", "ژ", "۱", "ٔ", "r", "t", "1", "َ", "\"", "s", "ـ", "أ", "l", "2", "ّ", "۲", ",", "0", "ُ", "c", "۰", "۳", "d", "3", "h", "۹", "u", "ؤ", "9", "۵", "m", "۴", "5", "4", "۸", "ْ", "g", "6", "۶", "p", "۷", "8", "7", "y", "f", "S", "A", "ء", "P", "C", "b", "/", "M", "v", "w", "T", "k", "B", "D", "R", "I", "ة", "–", "E", "_", "[", "]", "L", "N", "H", "F", "G", "W", "J", "•", "O", "”", "“", "إ", ";", "K", "x", "z", "…", "V", "U", "—", "'", "=", "Y", "&", "+", "ٌ", "%", "j", "’", "←", "q", "Q", "Z", "·", "X", "#", "é", "{", "}", "ٍ", "‘", "|", "?", "$", "`", ">", "×", "@", "٬", "٪", "›", "٫", "ü", "‹", "\\", "^", "о", "è", "<", "ö", "ä", "ك", "ي", "ى", "ٱ", "٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "ٰ", "ٓ", "ٕ", "ٖ", "ٗ", "ۡ", "۟", "ۥ", "ۦ", "﴾", "﴿", "ﷺ", "ﷻ", "۝", "۞", "۩", "ؐ", "ؑ", "ؒ", "ؓ", "٭", "؍", "؞", "~", "§", "÷", "±", "°"];
// Convert one detected line to the reader's 64-pixel-high input.
function prepare(x0, y0, cw, ch, flip = false, source = canvas) {
  const w = Math.max(8, Math.min(2048, Math.round((cw * 64) / ch)));
  const stride = Math.ceil((w + 16) / 4) * 4;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = 64;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  if (flip) g.setTransform(-1, 0, 0, -1, w, 64);
  g.drawImage(source, x0, y0, cw, ch, 0, 0, w, 64);
  const p = g.getImageData(0, 0, w, 64).data,
    a = new Float32Array(64 * stride);
  for (let y = 0, i = 0; y < 64; y++)
    for (let x = 0; x < w; x++, i += 4)
      a[y * stride + x] = 1 - (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255;
  return {
    image: new ort.Tensor('float32', a, [1, 1, 64, stride]),
    widths: new ort.Tensor('int64', BigInt64Array.of(BigInt(w)), [1])
  };
}
function decode(scores, length) {
  const n = scores.dims[2],
    d = scores.data;
  if (n !== alphabet.length + 1) throw Error('Unexpected alphabet size ' + n);
  let s = '',
    prev = 0;
  for (let t = 0; t < Number(length.data[0]); t++) {
    let k = 0;
    for (let j = 1; j < n; j++) if (d[t * n + j] > d[t * n + k]) k = j;
    if (k && k !== prev) s += alphabet[k - 1];
    prev = k;
  }
  // Approximate visual-to-logical order for Arabic with numbers or Latin words.
  s = s.trim();
  if (!/\p{Script=Arabic}/u.test(s)) return s;
  const parts = s.match(/[A-Za-z0-9٠-٩۰-۹]+(?:[ .,:/+\-٫٬]+[A-Za-z0-9٠-٩۰-۹]+)*|./gu) || [];
  const mirror = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{' };
  return parts
    .reverse()
    .map((c) => mirror[c] || c)
    .join('')
    .normalize('NFC');
}

// Detect text regions and merge them into lines.
let detector;
async function detect() {
  if (!detector)
    detector = await ort.InferenceSession.create(await unpack('ocr/lines-int8.onnx.gz'), {
      executionProviders: ['wasm']
    });
  const W = canvas.width,
    H = canvas.height,
    scale = Math.min(1, 960 / Math.max(W, H));
  const size = (n) => 32 * Math.max(1, Math.round((n * scale) / 32));
  const c = document.createElement('canvas'),
    w = (c.width = size(W)),
    h = (c.height = size(H));
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, w, h);
  const pix = g.getImageData(0, 0, w, h).data,
    N = w * h,
    input = new Float32Array(3 * N);
  for (let i = 0; i < N; i++) {
    const j = 4 * i,
      v = (0.299 * pix[j] + 0.587 * pix[j + 1] + 0.114 * pix[j + 2]) / 255;
    input[i] = (v - 0.485) / 0.229;
    input[N + i] = (v - 0.456) / 0.224;
    input[2 * N + i] = (v - 0.406) / 0.225;
  }
  const res = await detector.run({
    [detector.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, h, w])
  });
  const map = res[detector.outputNames[0]],
    d = map.data;
  if (d.length !== N) throw Error('Unexpected detector output ' + map.dims);
  // Connected regions in the DBNet probability map, grouped by vertical overlap.
  const q = new Int32Array(N),
    parts = [], rows = [];
  const improve = original && $('preprocess').checked;
  for (let i = 0; i < N; i++) {
    if (d[i] < 0.3) continue;
    let l = w,
      r = 0,
      t = h,
      b = 0,
      sum = d[i],
      end = 1;
    q[0] = i;
    d[i] = 0;
    for (let k = 0; k < end; k++) {
      const j = q[k],
        x = j % w,
        y = Math.floor(j / w);
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
      for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++)
        for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
          const z = yy * w + xx;
          if (d[z] >= 0.3) {
            sum += d[z];
            q[end++] = z;
            d[z] = 0;
          }
        }
    }
    if (end < 10 || sum / end < 0.55 || b - t < 2 || r - l < 3) continue;
    const box = { l, r, t, b };
    if (improve) LineGeometry.trace(box, q, end, w);
    parts.push(box);
  }
  for (const box of improve ? LineGeometry.body(parts, w, h) : parts) {
    const { l, r, t, b } = box;
    let row = rows.find((a) => Math.min(a.b, b) - Math.max(a.t, t) > 0.48 * Math.min(b - t, a.b - a.t));
    if (!row && improve && rows.length && LineGeometry.continues(rows.at(-1), box)) row = rows.at(-1);
    if (row) {
      row.l = Math.min(row.l, l);
      row.r = Math.max(row.r, r);
      row.t = Math.min(row.t, t);
      row.b = Math.max(row.b, b);
      if (improve) row.points.push(...box.points);
    } else rows.push(box);
  }
  rows.sort((a, b) => a.t - b.t);
  return rows
    .map(({ l, r, t, b }, i) => {
      const pad = 0.68 * (b - t + 1),
        x = Math.max(0, l - pad),
        y = Math.max(0, t - pad, i ? (rows[i - 1].b + t) / 2 : 0);
      const bottom = Math.min(h, b + 1 + pad, i + 1 < rows.length ? (b + rows[i + 1].t) / 2 : h);
      const rect = [(x * W) / w, (y * H) / h, ((Math.min(w, r + 1 + pad) - x) * W) / w, ((bottom - y) * H) / h];
      if (improve) {
        const curve = LineGeometry.fit(rows[i]);
        if (curve) rect.arc = { curve, sx: W/w, sy: H/h };
      }
      return rect;
    })
    .filter((a) => a[3] > 2);
}

async function inferLine(rect, flip = false) {
  let input;
  if (rect.arc) {
    const { curve, sx, sy } = rect.arc;
    const strip = LineGeometry.strip(canvas, rect, curve, sx, sy);
    input = prepare(0, 0, strip.width, strip.height, flip, strip);
    strip.width = 0;
  } else input = prepare(...rect, flip);
  const result = await model.run(input);
  return model.outputNames.map((k) => result[k]);
}
// Horizontal rows still allow two reading directions. Compare OCR confidence
// on the same line crops in each direction before recognizing the whole page.
async function upsideDown(rects) {
  const probes = rects
    .slice()
    .sort((a, b) => b[2] - a[2])
    .slice(0, 2);
  async function confidence(rect, flip) {
    const [scores, length] = await inferLine(rect, flip);
    const d = scores.data,
      n = scores.dims[2];
    let sum = 0,
      count = 0;
    for (let t = 0; t < Number(length.data[0]); t++) {
      const offset = t * n;
      let k = 0;
      for (let j = 1; j < n; j++) if (d[offset + j] > d[offset + k]) k = j;
      if (!k) continue;
      let den = 0;
      for (let j = 0; j < n; j++) den += Math.exp(d[offset + j] - d[offset + k]);
      sum += 1 / den;
      count++;
    }
    return sum / Math.max(4, count);
  }
  let delta = 0;
  for (const rect of probes) delta += (await confidence(rect, true)) - (await confidence(rect, false));
  return delta > 0.025 * probes.length;
}

async function pageLines() {
  if (!model) {
    say('تحميل قارئ النص…');
    model = await loadReader();
  }
  say('اكتشاف الأسطر…');
  let rects = await detect();
  if (!original || !$('preprocess').checked || oriented) return rects;
  say('التحقق من اتجاه القراءة…');
  rects = await LineGeometry.checkAngle(rects, detect);
  if (!rects.length || (await upsideDown(rects))) {
    reversePage();
    const other = await detect();
    if (other.length) {
      oriented = true;
      return other;
    }
    reversePage();
  }
  oriented = rects.length > 0;
  return rects;
}
