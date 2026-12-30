// LGPL-3.0-or-later OR Waqf Public License 2.0. See ../licenses.html.
// Restore the demo or open an uploaded page.
function clearPage(w, h) {
  resetVoice();
  $('boxes').innerHTML = '';
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, w, h);
  $('out').value = '';
  say('');
}
// Use the same unvowelled sample pixels on every device, regardless of system fonts.
const sampleImage = new Image();
function sample() {
  releaseImage();
  $('run').disabled = false;
  canvas.closest('.sheet').classList.add('example');
  clearPage(sampleImage.naturalWidth, sampleImage.naturalHeight);
  ctx.drawImage(sampleImage, 0, 0);
}
$('demo').disabled = $('run').disabled = true;
sampleImage.onload = () => {
  $('demo').disabled = false;
  if (!requestId) sample();
};
sampleImage.onerror = () => {
  $('run').disabled = false;
  say('تعذّر تحميل المثال. يمكنك اختيار صورة من جهازك.');
};
$('demo').onclick = sample;
$('snap').onclick = () => $('camera').click();

sampleImage.src = 'ocr/sample.png';

// Detect all lines, then read them in page order.
$('run').onclick = async () => {
  resetVoice();
  const controls = document.querySelectorAll('button,input,select,textarea');
  controls.forEach((b) => (b.disabled = true));
  $('out').value = '';
  $('boxes').innerHTML = '';
  try {
    const start = performance.now();
    const rects = await pageLines();
    if (!rects.length) {
      say('لم تُكتشف أسطر. جرّب صورة أوضح.');
      return;
    }
    for (const [x, y, w, h] of rects) {
      const mark = document.createElement('i');
      mark.style.cssText =
        'left:' +
        (100 * x) / canvas.width +
        '%;top:' +
        (100 * y) / canvas.height +
        '%;width:' +
        (100 * w) / canvas.width +
        '%;height:' +
        (100 * h) / canvas.height +
        '%';
      $('boxes').append(mark);
    }
    const lines = [];
    for (let i = 0; i < rects.length; i++) {
      say('قراءة السطر ' + (i + 1) + ' من ' + rects.length);
      await new Promise((r) => setTimeout(r, 12));
      lines.push(decode(...(await inferLine(rects[i]))));
      $('boxes').children[i].style.borderColor = '#008472';
      $('out').value = lines.join('\n');
    }
    say(
      'عدد الأسطر المكتشفة ' +
        rects.length +
        ' • زمن المعالجة ' +
        ((performance.now() - start) / 1000).toFixed(2) +
        ' ثانية'
    );
  } catch (e) {
    say('تعذّرت القراءة. ' + e);
    console.error(e);
  } finally {
    controls.forEach((b) => (b.disabled = false));
  }
};
$('copy').onclick = async () => {
  $('out').select();
  try {
    await navigator.clipboard.writeText($('out').value);
    say('نُسخ النص.');
  } catch {
    say('انسخ النص المحدّد يدوياً.');
  }
};
