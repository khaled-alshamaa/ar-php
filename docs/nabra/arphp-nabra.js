// Requires @font-face with family Ar-PHP Nabra. No weights or classifier in JS.
async function readNabra(text) {
    const words = text.replace(/[@#]\S+/gu, ' ')
        .replace(/[ـ\u064b-\u065f]/gu, '')
        .split(/[^ء-غف-ي]+/u).filter(w => w.length >= 2);
    if (!words.length) return null;
    const faces = await document.fonts.load('100px "Ar-PHP Nabra"', 'ممتاز');
    if (!faces.length) throw Error('Ar-PHP Nabra font unavailable');

    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.lang = 'ar';
    probe.style.cssText = `all:initial; position:fixed; left:0; top:0;
        visibility:hidden; pointer-events:none; white-space:pre;
        display:inline-block; width:max-content; direction:rtl; unicode-bidi:isolate;
        font:100px/1 "Ar-PHP Nabra"; font-feature-settings:"calt" 0,"ss01" 1;
        letter-spacing:normal; word-spacing:normal; text-size-adjust:none;`;
    document.body.append(probe);
    try {
        // U+066D keeps words together in the measurement copy.
        function width(value) {
            probe.textContent = value;
            return probe.getBoundingClientRect().width;
        }
        // Check a tie, a positive word and a negated phrase.
        const unit = width('الفندق') / 100;
        if (!(unit > 0) || Math.abs(width('ممتاز') / unit - 106) > 0.35 ||
            Math.abs(width('غير٭جيد') / unit - 93) > 0.35)
            throw Error('Ar-PHP Nabra calibration failed');
        const raw = width(words.join('٭')) / unit - 100;
        const score = Math.round(raw) || 0;
        if (Math.abs(raw - score) > 0.35 || Math.abs(score) > 30)
            throw Error('Invalid measurement or split shaping run');
        return score;
    } finally {
        probe.remove();
    }
}
