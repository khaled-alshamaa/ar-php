# Transliteration and ALA-LC romanization

Use logical UTF-8 source text. Do not strip harakat, fold Hamza/Alef/Taa or apply `utf8Glyphs` before romanization. Transliteration is not translation and generally cannot be reversed uniquely.

## Public interfaces

- `ar2en($string, $standard = 'UNGEGN')`: Arabic to Latin. Supported reviewed values: `UNGEGN`, `UNGEGN+`, `RJGC`, `SES`, `ISO233`, `ALA-LC`. Validate the requested standard instead of assuming an unsupported label raises an error.
- `en2ar($string, $locale = 'en_US')`: Latin-script name/word to Arabic approximation; locale affects mappings (e.g. `en_US`, `en_GB`, `de_DE`). Not an English-Arabic translation API.
- `romanizeAlaLc($text, array $words = [])`: dedicated 2012 ALA-LC Arabic-table implementation with per-Arabic-word context. Recent development API; check installed version.

The wrapper `ar2en(..., 'ALA-LC')` applies capitalization by default in the reviewed source. Direct `romanizeAlaLc` provides full control of contextual word options. For mixed scripts or precise bibliographic rules, prefer the direct method.

```php
$arabic = new \ArPHP\I18N\Arabic();
$arabic->romanizeAlaLc('كِتَاب صُورَة جِيل'); // kitāb ṣūrah jīl
$arabic->ar2en('كِتَاب صُورَة جِيل', 'ALA-LC'); // Kitāb Ṣūrah Jīl
$arabic->romanizeAlaLc('علم'); // ‘lm (unwritten short vowels unspecified)
$arabic->romanizeAlaLc('عِلْم عَلَم'); // ‘ilm ‘alam
```

## Per-word options

`$words` is keyed by zero-based Arabic word index, not whitespace token index. Latin text, numbers and punctuation do not consume Arabic word indexes. A string value is an explicit Latin reading override; an array supplies options. Use valid source spelling and contextual information. Unknown or invalid options may throw `InvalidArgumentException`; consult installed romanizer.

| Option | Use |
|---|---|
| `vocalized` | Supply vocalized Arabic reading; source base letters and explicit internal joining breaks must match. |
| `construct` | First noun in iḍāfah; final ة becomes t instead of ordinary h. |
| `capitalize` | Capitalize first Latin letter of name/title word while respecting article. |
| `personalName` | Name-specific rule 24 behavior plus capitalization, e.g. Bahjat vs Bahjah. |
| `keepEnding` | Retain written final vowel/tanwīn for connected forms where appropriate; explicit false can request pause. |
| `prefixes` | Ordered inseparable prefixes: `wa`, `fa`, `bi`, `ka`, `li`, `la`, `sa`, `lā`, `bin`. Supply when ambiguous. |
| `cheh` | `'zh'` for regional reading of چ; default ch. |

Test-backed examples:

```php
$arabic->romanizeAlaLc('علم / علم', [
    ['vocalized' => 'عِلْم'], ['vocalized' => 'عَلَم']
]); // ‘ilm / ‘alam
$arabic->romanizeAlaLc('وِزَارَةُ التَّرْبِيَةِ', [
    ['construct' => true, 'capitalize' => true],
    ['capitalize' => true]
]); // Wizārat al-Tarbiyah
$arabic->romanizeAlaLc('بَهْجَة', [['personalName' => true]]); // Bahjat
$arabic->romanizeAlaLc('بَهْجَة', [['capitalize' => true]]); // Bahjah
$arabic->romanizeAlaLc('وَمَعَهُ', [['prefixes' => ['wa'], 'keepEnding' => true]]); // wa-ma‘ahu
$arabic->romanizeAlaLc("ID ٢: علم\nعلم", ['‘ilm', '‘alam']); // ID ٢: ‘ilm\n‘alam
```

The reviewed tests also cover presentation forms in logical order, combining Hamza, mixed-script punctuation, tabs and newlines. Do not claim strict conformance for every unvocalized word: ambiguous readings, names and grammatical endings may require human cataloguing knowledge. Preserve original Arabic and record the chosen standard and version in metadata.

Primary source: `src/Arabic.php`, `src/AlaLcRomanizer.php`, `src/data/ala_lc.json`, `tests/AlaLcRomanizationTest.php` in the matching repository revision.
