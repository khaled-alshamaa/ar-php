# Public API inventory

Reviewed against `src/Arabic.php` at commit `147c015d29d632cf6a484c971c2b3773467153a9`. Public instance methods below are grouped by purpose. Signatures omit PHPDoc types when the method has no native type declaration. `Arabic::$version` is a public version string, but development snapshots may retain an older value; use Composer or commit metadata to identify the actual version. Private methods, commented-out methods (including `getSoundSimilarityGroups`) and implementation classes are not part of this recommended interface.

## Text and Unicode

```php
standard($text)
stripHarakat($text, $tatweel = true, $tanwen = true, $shadda = true, $last = true, $harakat = true)
noDots($text)
setNorm($form, $status)
getNorm($form)
arNormalizeText($text, $numeral = null)
arIdentify($str, $html = true)
isArabic($str)
```

Returns: transformed strings; fluent setter, boolean flag, byte-offset array and boolean script predicate respectively. See `text-and-search.md` for flags and side effects.

## Transliteration

```php
en2ar($string, $locale = 'en_US')
ar2en($string, $standard = 'UNGEGN')
romanizeAlaLc($text, array $words = [])
```

Return strings. See `romanization.md` for supported standards and word-level controls.

## Search, spelling and similarity

```php
setQueryArrFields($arrConfig)
setQueryStrFields($strConfig)
setQueryMode($mode)
getQueryMode()
getQueryArrFields()
getQueryStrFields()
arQueryWhereCondition($arg)
arQueryOrderBy($arg)
arQueryAllForms($arg)
spellGetMisspelled($text)
spellSuggestCorrections($text)
setSoundexLen($integer)
setSoundexLang($str)
setSoundexCode($str)
getSoundexLen()
getSoundexLang()
getSoundexCode()
soundex($word)
similar_text($string1, $string2, &$percent = null)
setSimilarityWeight($source, $value = 1)
getSimilarityWeight($source)
```

Setters are fluent; query getters return mode integer, array of field names, or field string; query methods return strings (SQL fragments or space-separated variants). Spell methods return arrays of strings or suggestion rows. Soundex getters return length/language/code; `soundex` returns string; `similar_text` returns float and optionally writes percent. Similarity getter returns numeric weight. Read security and configuration details in `text-and-search.md`.

## Keyboard correction

```php
swapAe($text)
swapEa($text)
swapAf($text)
swapFa($text)
fixKeyboardLang($str)
```

Return strings, with empty result possible from automatic correction. See `text-and-search.md`.

## NLP

```php
arSentiment($text)
arDialect($text)
arSummaryLoadExtra()
arSummary($str, $keywords, $int, $mode, $output)
arSummaryKeywords($str, $int)
```

Classifiers return associative arrays; stop-word loading returns void; summary and keywords return strings. Read `nlp-and-ai.md` for actual mode semantics.

## Rendering

```php
addGlyphs($char, $hex, $prevLink = true, $nextLink = true)
utf8Glyphs($text, $max_chars = 50, $hindo = true, $forcertl = false)
```

Returns void and shaped string, respectively.

## Numbers, currency and grammar

```php
isFemale($str)
setNumberFeminine($value)
setNumberFormat($value)
setNumberOrder($value)
getNumberFeminine()
getNumberFormat()
getNumberOrder()
int2str($number)
int2strItem($count, $word)
money2str($number, $iso = 'SYP', $lang = 'ar')
str2int($str)
int2indic($number)
arPlural($singular, $count, $plural2 = null, $plural3 = null, $plural4 = null, $nameOnly = false, $isFemale = null)
```

Boolean gender heuristic, fluent configuration setters, integer configuration getters, strings for spelling and plural formatting, numeric result for `str2int`. See `localization.md`.

## Calendar and time

```php
strtotime($text, $now)
mktime($hour, $minute, $second, $hj_month, $hj_day, $hj_year, $correction = 0)
mktimeCorrection($m, $y)
hijriMonthDays($m, $y, $umAlqoura = true)
setDateMode($mode = 1)
getDateMode()
date($format, $timestamp, $correction = 0)
dateCorrection($time)
diffForHumans($time, $others = null, $parts = 2, $floor = true)
```

Timestamp or false for `strtotime`; integer timestamp for `mktime`; numeric correction/day count; fluent date setter, integer getter; date and duration strings. See `localization.md`.

## Prayer and location

```php
setSalatDate($m = 8, $d = 2, $y = 1975)
setSalatLocation($l1 = 36.20278, $l2 = 37.15861, $z = 2, $e = 0)
setSalatConf($sch = 'Shafi', $sunriseArc = -0.833333, $ishaArc = -17.5, $fajrArc = -19.5, $view = 'Sunni')
getPrayTime()
getQibla()
dms2dd($value)
dd2dms($value)
dd2olc($latitude, $longitude, $codeLength = 10)
olc2dd($olc, $codeLength = 10)
volc($olc, $codeLength = 10)
```

Fluent setters; prayer time array; Qibla bearing; decimal-degree number, DMS string, Plus Code string, coordinate array, validity boolean. See `localization.md`.

## Resource cache

```php
withPsr16Cache($cache, $ttl = 86400)
```

Fluent optional PSR-16 configuration; see `localization.md`.
