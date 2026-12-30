// Original Waraqa implementation. LGPL-3.0-or-later OR Waqf Public License 2.0.
// Inspired by Khatkhan's demonstration of curved text lines and facing pages.
// https://khatkhan.app/how — no upstream source or models included.
const LineGeometry = (() => {
  // Summarize each connected region before OCR reuses its flood-fill queue.
  // One centroid per detector column avoids weighting thick letters more.
  function trace(box, queue, count, width) {
    const n = box.r - box.l + 1;
    const sum = new Float64Array(n), hits = new Uint16Array(n);
    for (let i = 0; i < count; i++) {
      const p = queue[i], k = p % width - box.l;
      sum[k] += Math.floor(p / width);
      hits[k]++;
    }
    box.points = [];
    for (let k = 0; k < n; k++)
      if (hits[k]) box.points.push([box.l + k, sum[k] / hits[k], hits[k]]);
  }

  // Require repeated clipped fragments, an empty gutter and a dominant body
  // of wide lines. Keep isolated page numbers, insets and balanced columns.
  function body(parts, width, height) {
    for (const right of [false, true]) {
      const start = p => right ? width - 1 - p.r : p.l;
      const end = p => right ? width - 1 - p.l : p.r;
      const edge = parts.filter(p => end(p) < width * .13);
      if (edge.length < 3 || edge.filter(p => start(p) < width * .02).length < 3) continue;
      const limit = edge.reduce((x,p) => Math.max(x, end(p)), 0);
      const main = parts.filter(p => start(p) > limit + width * .055);
      if (main.length + edge.length !== parts.length) continue;
      const wide = main.filter(p => p.r - p.l > width * .27);
      if (wide.length < 3) continue;
      const clipped = edge.filter(p => start(p) < width * .02);
      const top = clipped.reduce((y,p) => Math.min(y,p.t),height);
      const bottom = clipped.reduce((y,p) => Math.max(y,p.b),0);
      if (bottom - top > height * .27 && wide.filter(p => p.b >= top && p.t <= bottom).length >= 3)
        return main;
    }
    return parts;
  }

  function median(values) {
    values.sort((a,b) => a-b);
    return values[values.length >> 1];
  }

  // Fit y = a + b*u + c*u² to the centre of the detector band.
  // Orthogonalize u² against the linear term to handle gaps between words.
  function fit(row) {
    const pts = row.points, span = row.r - row.l;
    if (pts.length < 32 || pts.length < span * .55) return;
    const thickness = median(pts.map(p => p[2]));
    if (thickness < 3 || span < 6 * thickness) return;
    const mid = (row.l + row.r) / 2;
    let u = 0, y = 0;
    for (const p of pts) { u += p[0]; y += p[1]; }
    u /= pts.length;
    y /= pts.length;
    let xx = 0, xy = 0, xxx = 0;
    for (const p of pts) {
      const x = (p[0] - u) / span;
      xx += x*x; xy += x*(p[1] - y); xxx += x*x*x;
    }
    if (!xx) return;
    const slope = xxx / xx, offset = xx / pts.length;
    let qq = 0, qy = 0;
    for (const p of pts) {
      const x = (p[0] - u) / span, q = x*x - slope*x - offset;
      qq += q*q; qy += q*(p[1] - y);
    }
    if (!qq) return;
    const c = qy / qq, b = xy / xx - c*slope;
    function center(column) {
      const x = (Math.max(row.l, Math.min(row.r,column)) - u) / span;
      return y - c*offset + x*(b + c*x);
    }
    const bend = Math.abs(c) / 4;
    const noise = median(pts.map(p => Math.abs(p[1] - center(p[0]))));
    if (bend < Math.max(3, thickness * .32, noise * 3) ||
        noise > thickness * .22 || (Math.abs(b) + Math.abs(c)) / span > .85) return;
    const ends = [center(row.l), center(mid), center(row.r)];
    if (ends.some(v => v < row.t || v > row.b)) return;
    return { center, thickness };
  }

  // A steep end can be detected as a separate word. Rejoin it only
  // if the two neighbouring regions follow a common smooth curve.
  function continues(a, b) {
    const gap = Math.max(a.l,b.l) - Math.min(a.r,b.r);
    if (gap < 0 || gap > Math.min(a.b-a.t,b.b-b.t)*2) return false;
    const short = a.r-a.l < b.r-b.l ? a : b;
    if (short.r-short.l > Math.max(a.r-a.l,b.r-b.l)*.55) return false;
    const points = a.points.concat(b.points);
    const arc = fit({l: Math.min(a.l,b.l), r: Math.max(a.r,b.r),
      t: Math.min(a.t,b.t), b: Math.max(a.b,b.b), points});
    if (!arc) return false;
    const error = median(short.points.map(([x,y]) => Math.abs(y-arc.center(x))));
    return error < arc.thickness * .36;
  }

  // Sample from the full image, even where a rectangular crop would clip
  // the ends. The preview stays unchanged. White fills out-of-page samples.
  function strip(source, rect, arc, sx, sy) {
    const left = Math.floor(rect[0]), width = Math.ceil(rect[2]);
    const height = Math.ceil(arc.thickness * sy * 2.4);
    const out = document.createElement('canvas');
    out.width = width; out.height = height;
    const g = out.getContext('2d');
    g.fillStyle = 'white';
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < width; i++) {
      const cy = (arc.center((left + i + .5) / sx - .5) + .5) * sy;
      g.drawImage(source, left + i, cy - height / 2, 1, height, i, 0, 1, height);
    }
    return out;
  }
  // Strong curves can confuse the page angle estimator. Retry only when
  // a near-quarter-turn produced one implausible page-sized text region.
  async function checkAngle(rects, detect) {
    if (Math.abs(Math.abs(tilt) - 90) > 12 || rects.length !== 1 ||
        rects[0][3] < canvas.height * .8 || rects[0][2] < canvas.width * .8) return rects;
    const previous = tilt;
    tilt = 0;
    renderImage();
    const retry = await detect();
    if (retry.filter(r => r[2] > 3*r[3]).length >= 3) return retry;
    tilt = previous;
    renderImage();
    return rects;
  }
  return { trace, body, fit, strip, continues, checkAngle };
})();
