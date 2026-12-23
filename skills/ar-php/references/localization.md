# Presentation, localization, time and geographic utilities

Use the initialized `ArPHP\I18N\Arabic` object. The setters below modify instance state; use explicit configuration and dedicated instances where needed.

## Arabic glyphs

`utf8Glyphs($text, $max_chars=50, $hindo=true, $forcertl=false)` shapes/reorders Arabic text for renderers that do not support Arabic joining and bidirectional layout. `max_chars` controls wrapping; it is not a pixel width. To wrap by the real width, use `utf8GlyphsByWidth($text, $width, $renderer, $options=[], $hindo=true, $forcertl=false)`: Ar-PHP measures each line with the named engine, `'gd'` (`font` file and `size`, width in pixels) or `'dompdf'` (`metrics`, `font` and `size`, width in points), so no line is wider than the box. `hindo` converts digits to Arabic-Indic digits when enabled; `forcertl` forces RTL handling. Test mixed-script, numerals, punctuation, line breaks, fonts and diacritics with the actual renderer. Prefer native shaping for HTML (`lang="ar" dir="rtl"`), modern browsers and capable PDF renderers. Do not double shape or persist presentation forms as canonical text.

`addGlyphs($char, $hex, $prevLink=true, $nextLink=true)` extends the mapping; 16 hex digits specify isolated, final, initial and medial forms (e.g. `FEE9FEEAFEEBFEEC`). Use known characters and valid mapping data. Returns void.

## Numbers and nouns

- `setNumberFeminine(1|2)` masculine/feminine counted noun; `setNumberFormat(1|2)` nominative (marfūʿ) / accusative or genitive (manṣūb/majrūr); `setNumberOrder(1|2)` cardinal/ordinal. Defaults are 1. Getters mirror the setters.
- `int2str($number)` returns Arabic number words; `str2int($str)` parses Arabic number words to a number. Validate range, sign, formatting and ambiguity in application tests.
- `int2indic($number)` converts digits to Arabic-Indic symbols, returning a string.
- `money2str($number, $iso='SYP', $lang='ar')` spells a monetary amount with supported currency code and `ar` or `en` language. Use the correct currency and precision, verify rounding and sign. Do not use binary floating-point as an authoritative monetary ledger.
- `int2strItem($count, $word)` spells a counted noun using available noun forms.
- `arPlural($singular, $count, $plural2=null, $plural3=null, $plural4=null, $nameOnly=false, $isFemale=null)` selects Arabic noun/count form, optionally with caller-specified dual, 3–10 plural and 11–99 form. Defaults consult bundled noun data; supply forms for unknown/irregular nouns. The returned string may contain `%d`; replace it with the intended count. `nameOnly=true` omits count; `isFemale` can override the gender heuristic.
- `isFemale($str)` guesses feminine form/name. Treat as a linguistic heuristic only, never a reliable indicator of personal gender.

```php
$a = new \ArPHP\I18N\Arabic();
$a->setNumberFeminine(1)->setNumberFormat(1)->setNumberOrder(1);
$a->int2str(42);
$a->int2indic(123); // ١٢٣
$a->int2strItem(3, 'يوم'); // ثلاثة أيام (test-backed)
str_replace('%d', 9, $a->arPlural('تعليق', 9)); // 9 تعليقات (test-backed)
$a->arPlural('يوم', 7, null, null, null, true); // أيام
```

## Calendar and time

Use an explicit PHP timezone at the application boundary; timestamps are Unix seconds. Avoid changing global timezone inside reusable functions. Calendar conversions and religious dates are convention-dependent; confirm with relevant local authorities if necessary.

- `setDateMode($mode=1)` / `getDateMode()`: 1 Hijri Arabic; 2 Middle Eastern Arabic Gregorian month names; 3 transliterated Gregorian month names; 4 both 2/3; 5 Libya; 6 Algeria/Tunisia; 7 Morocco; 8 Hijri English.
- `date($format, $timestamp, $correction=0)` formats date/time (PHP date-style format). `dateCorrection($time)` provides Um-Al-Qura correction for a timestamp.
- `mktime($hour,$minute,$second,$hj_month,$hj_day,$hj_year,$correction=0)` converts Hijri date to Unix timestamp; `mktimeCorrection($m,$y)` calculates correction; `hijriMonthDays($m,$y,$umAlqoura=true)` returns day count. Documented Um-Al-Qura year range 1420–1500 AH for month-day data; check installed behavior outside range.
- `strtotime($text,$now)` parses Arabic date/time expressions relative to an explicit reference; check `=== false`. The second argument is required in the reviewed signature despite doc wording.
- `diffForHumans($time,$others=null,$parts=2,$floor=true)` returns Arabic human-readable duration, with maximum part count and rounding direction. Set explicit reference for deterministic results.

```php
$a->setDateMode(2);
$formatted = $a->date('j F Y', 1711324800);
$timestamp = $a->strtotime('15 رمضان 1445', 1609459200);
if ($timestamp === false) { /* handle invalid input */ }
```

## Prayer times and Qibla

Configure all inputs, including the Gregorian date, latitude and longitude in decimal degrees, UTC offset (including DST as applicable), elevation in metres, jurisprudential school and angles. Default coordinates/date are not the user's location/date.

```php
$a->setSalatDate(3, 25, 2024)
  ->setSalatLocation(30.0444, 31.2357, 2, 0)
  ->setSalatConf('Shafi', -0.833333, -17.5, -19.5, 'Sunni');
$times = $a->getPrayTime();
$qibla = $a->getQibla();
```

`setSalatDate($m=8,$d=2,$y=1975)`; `setSalatLocation($l1=36.20278,$l2=37.15861,$z=2,$e=0)`; `setSalatConf($sch='Shafi',$sunriseArc=-0.833333,$ishaArc=-17.5,$fajrArc=-19.5,$view='Sunni')`. School options Shafi/Hanafi; view Sunni/Shia. The order is Isha angle before Fajr angle. Do not assume fixed default angles fit all authorities or high-latitude conditions. `getPrayTime()` returns Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha, Sunset, Midnight, Imsak, then an array of corresponding timestamps (index 9). Validate formatting, timezone and extreme-latitude behavior against requirements. `getQibla()` returns degrees from north, not a device compass reading.

## Coordinates and Open Location Code

`dms2dd($value)` converts DMS text to decimal degrees; `dd2dms($value)` reverses. Use explicit hemisphere and range checks. `dd2olc($latitude,$longitude,$codeLength=10)` encodes WGS84 coordinates; `olc2dd($olc,$codeLength=10)` decodes into a latitude/longitude pair; `volc($olc,$codeLength=10)` tests validity for supported code length. A decoded code represents an area at finite resolution; do not expect exact coordinate round-trip equality or support for shortened contextual codes without verifying source. No geocoding or address lookup.

## Caching

`withPsr16Cache($cache,$ttl=86400)` returns the object with an optional PSR-16 resource cache configured (null TTL follows backend semantics). Supply a trusted compatible cache instance; the package does not require a PSR-16 implementation in Composer. Use an appropriate backend, namespace and access controls. This caches library resources, not arbitrary NLP outputs. Resource data and source must remain accessible. Benchmark before adding a shared cache.
