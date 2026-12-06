---
name: ar-php
description: >-
  Implement Arabic language processing in PHP using Ar-PHP (khaled.alshamaa/ar-php).
  Use for Arabic text normalization, diacritics (harakat/tashkeel), Unicode and
  Lam-Alef, Arabic search and lexical expansion, spelling and fuzzy matching,
  transliteration/romanization (ALA-LC, UNGEGN, ISO233), Arabic glyph shaping,
  mixed-script detection, sentiment, dialect identification, extractive summaries,
  keyword extraction, numbers and plurals, keyboard layout correction, Hijri dates,
  prayer times, Qibla and location codes. Use for PHP-based Arabic NLP, corpus
  preparation, search indexing, RAG and LLM preprocessing where these operations
  apply. معالجة اللغة العربية، التطبيع، التشكيل، البحث، النقل الحرفي، التصحيح الإملائي،
  اللهجات، التفقيط، التاريخ الهجري.
compatibility: PHP >=5.6 according to reviewed composer.json; requires calendar, mbstring, zlib, PDO and pdo_sqlite. Use the installed release's requirements. Composer or a complete manual distribution is needed.
metadata:
  source: "https://github.com/khaled-alshamaa/ar-php"
  reviewed-commit: "147c015d29d632cf6a484c971c2b3773467153a9"
---

# Ar-PHP

Use the library's established implementations instead of writing custom Arabic processing algorithms when its behavior fits the task. Prefer small, deterministic transformations and explain any linguistic trade-offs. Do not treat Ar-PHP as a translation engine, general morphological analyzer, LLM, embedding model or vector database.

## Start here

1. Identify the target operation, PHP version, installed Ar-PHP version and input/output requirements. Distinguish original text, search keys, transliterated text and display-only text.
2. Inspect `composer.lock` or run `composer show khaled.alshamaa/ar-php` in the target project. If the library is absent, propose installation; install only within the user's authorized task. Never silently switch an existing project to a development branch.
3. Select an API from the capability map below. Read the linked reference only for the relevant task. Verify methods and options against the installed source or matching tag, especially newer features.
4. Implement the smallest suitable workflow. Validate UTF-8, use explicit configuration, retain original text for lossy transformations, and add representative tests.
5. Run tests if possible; report actual results and distinguish expected behavior from executed verification. If the requested capability is not available, state that and use an appropriate complementary tool rather than inventing a method.

## Installation

```sh
composer require khaled.alshamaa/ar-php
```

```php
<?php
require_once __DIR__ . '/vendor/autoload.php';
use ArPHP\I18N\Arabic;
$arabic = new Arabic();
```

Frameworks with Composer autoloading already initialized do not need the explicit require. For manual installation, extract a complete distribution and use `require_once __DIR__ . '/ar-php/src/Arabic.php';`. Keep the adjacent source files and `src/data/` resources; do not copy just `Arabic.php`. The reviewed package declares PHP >=5.6 and extensions `calendar`, `mbstring`, `zlib`, `pdo`, `pdo_sqlite`. Do not bypass platform requirements. Use a supported PHP runtime in production. Examples use positional parameters to retain PHP 5.6 syntax compatibility.

This skill describes the reviewed development snapshot, not a promise that every method is in the current stable Composer release. Check `method_exists` and installed implementation when uncertain. ALA-LC and recent fixes are particularly version-sensitive.

## Choose the right capability

| Need | Public API | Guidance |
|---|---|---|
| Remove tashkeel, preserve letter distinctions | `stripHarakat` | Also expands Lam-Alef forms; changes instance normalization flags. |
| Configurable normalization and digit conversion | `setNorm`, `arNormalizeText`, `getNorm` | Defaults are aggressive; configure explicitly. |
| Arabic punctuation and formatting | `standard` | Not a generic Unicode normalizer or HTML sanitizer. |
| Dotless Arabic text | `noDots` | Highly lossy; not suitable as a canonical representation. |
| Arabic/Latin transliteration | `ar2en`, `en2ar`, `romanizeAlaLc` | Choose standard or locale; preserve vowels for romanization. |
| Locate Arabic spans | `arIdentify`, `isArabic` | Byte offsets, heuristic Arabic-script coverage, not language ID. |
| Arabic search expansion | `arQueryAllForms` | Space-delimited variants, not a full morphological analysis. |
| Legacy MySQL search expressions | `setQueryArrFields`, `setQueryMode`, `arQueryWhereCondition`, `arQueryOrderBy` | SQL fragments, not parameterized queries; prefer safe query construction. |
| Fuzzy text and phonetic matching | `similar_text`, `setSimilarityWeight`, `soundex` | Character/phonetic matching, not semantic similarity. |
| Spell check and suggestions | `spellGetMisspelled`, `spellSuggestCorrections` | Deduplicated words, not positional edits. Requires bundled dictionary. |
| Wrong keyboard layout | `swapEa`, `swapAe`, `swapFa`, `swapAf`, `fixKeyboardLang` | Keyboard mapping, not translation. |
| Sentiment and dialect | `arSentiment`, `arDialect` | Heuristic/model scores; evaluate on target corpus. |
| Extractive summary and keywords | `arSummary`, `arSummaryKeywords`, `arSummaryLoadExtra` | Mode 1 = percentage, 2 = sentence count in reviewed code. |
| Legacy visual shaping | `utf8Glyphs`, `addGlyphs` | For renderers without native shaping/bidi; not stored/indexed text. |
| Arabic number words and counted nouns | `int2str`, `str2int`, `int2strItem`, `money2str`, `arPlural`, `int2indic` | Configure grammatical gender, case, cardinal/ordinal. |
| Grammatical femininity/name heuristic | `isFemale` | Not reliable identity or demographic inference. |
| Calendar, time, duration | `date`, `mktime`, `strtotime`, `hijriMonthDays`, `diffForHumans` | Explicit timestamp, timezone, calendar conventions. |
| Prayer times and Qibla | `setSalatDate`, `setSalatLocation`, `setSalatConf`, `getPrayTime`, `getQibla` | Configure location, UTC offset and local conventions. |
| Coordinates and Plus Codes | `dms2dd`, `dd2dms`, `dd2olc`, `olc2dd`, `volc` | Coordinate utilities, not a geocoding service. |
| Optional resource caching | `withPsr16Cache` | Use a compatible PSR-16 implementation, if supported by installed version. |

## Common workflows

### Normalize for search without changing original spelling

```php
$normalizer = new Arabic();
$normalizer->setNorm('all', false)
    ->setNorm('normaliseLamAlef', true)
    ->setNorm('stripTatweel', true)
    ->setNorm('stripTanween', true)
    ->setNorm('stripShadda', true)
    ->setNorm('stripLastHarakat', true)
    ->setNorm('stripWordHarakat', true);
$original = 'آسِفـــةٌ لا تَنَبُّؤْ 456';
$key = $normalizer->arNormalizeText($original, 'Arabic');
// Expected from source: آسفة لا تنبؤ 456
```

If the search policy explicitly requires Alef folding, enable `normaliseAlef`; this also maps `ى` to `ا` in the reviewed implementation, not to `ي`. Only enable Hamza/Taa folding if desired. Apply the same policy to documents and queries. Store the original separately. For details and safe search expansion, read [text-and-search.md](references/text-and-search.md).

### Romanize a bibliographic title or name

```php
// ALA-LC with capitalization and construct-state context.
$title = $arabic->romanizeAlaLc('وزارة التربية', [
    ['vocalized' => 'وِزَارَة', 'construct' => true, 'capitalize' => true],
    ['vocalized' => 'التَّرْبِيَة', 'capitalize' => true]
]);
// Expected: Wizārat al-Tarbiyah
```

For ordinary transliteration use `ar2en($text, 'UNGEGN')` or a specified standard. `ar2en(..., 'ALA-LC')` capitalizes words in the reviewed version; use `romanizeAlaLc` for detailed control. Read [romanization.md](references/romanization.md). Never infer missing short vowels with certainty.

### Spell check and fuzzy matching

```php
$misspelled = $arabic->spellGetMisspelled('كتاب تعاتمد في تعاتمد 123');
// Expected: ['تعاتمد']
$suggestions = $arabic->spellSuggestCorrections('تعاتمد');
// Each row: ['word' => ..., 'suggestion' => [...]]
$percent = null;
$score = $arabic->similar_text('كتب', 'كتب', $percent);
// Expected with default weights: score 3, percent 100.
```

Never automatically replace all occurrences from suggestions without considering context. For options and output contracts see [text-and-search.md](references/text-and-search.md).

### Arabic NLP and RAG

Use the library as a PHP preprocessing and feature-extraction layer, not an LLM runtime. Retain raw documents and metadata; normalize a separate search field; optionally add lexical variants, keywords and fuzzy matching. Apply an external embedding model/tokenizer to text chosen for that model. Evaluate retrieval and downstream quality on real data. Do not remove vowel marks blindly for TTS, romanization, linguistic annotation, poetry or Quranic text. See [nlp-and-ai.md](references/nlp-and-ai.md).

### Presentation and localization

Prefer native Unicode, RTL direction and a shaping-capable renderer. Only use `utf8Glyphs` if native shaping is unavailable. Do not feed visually reordered text to search, tokenization or speech. For number words, currency, plurals, calendar, prayer and geographic utilities, read [localization.md](references/localization.md).

### Arabic web environment (optional bonus)

For UTF-8 encoding, HTML/RTL, PHP string handling, MySQL, regular expressions, files, email, XML, CSS, JavaScript, localization and JSON/API troubleshooting, read [arabic-web-faq.md](references/arabic-web-faq.md). These are general web development techniques; do not install Ar-PHP solely to solve a native platform issue.

## Reliability rules

- Validate UTF-8 (e.g. `mb_check_encoding($text, 'UTF-8')`) at boundaries; use Unicode-aware operations. Ar-PHP's language-specific normalization is not Unicode NFC/NFKC. If canonical Unicode normalization is required, use PHP intl `Normalizer` separately and assess its effect.
- Set `mb_internal_encoding('UTF-8')` at application initialization if appropriate; the code uses mbstring calls without explicit encodings in places. Avoid changing global encoding inside a reusable library.
- The `Arabic` object is stateful: normalization, number, date, query and similarity settings persist. `stripHarakat`, `arSentiment` and `arDialect` modify normalization flags. Use dedicated instances per configuration or explicitly reset state. Reuse an instance for batches under a fixed policy.
- Escape output for the target context. Neither normalization, spell checking, glyph shaping nor `standard` sanitizes HTML, SQL, shell commands or prompts. Use prepared statements and allowlisted SQL identifiers; avoid interpolating raw generated SQL fragments from untrusted text (especially `arQueryOrderBy`).
- Limit untrusted input size and batch costs; fuzzy matching, spell suggestions and classifiers can be expensive. Benchmark actual workloads. Keep resources intact and do not allow arbitrary resource paths or untrusted shared cache contents.
- Classifier outputs are not calibrated probabilities of truth. Evaluate short, mixed, dialectal and out-of-domain text; implement an application-level unknown/abstain policy.
- Use byte offsets from `arIdentify` with `substr`, not `mb_substr`. Offsets apply to the exact original byte string.
- Test empty input, invalid encoding, mixed scripts, punctuation, combining marks, Arabic-Indic/Persian digits, spelling variants and relevant version-dependent behavior.

## References and validation

- [Text, normalization, search, spelling, similarity](references/text-and-search.md)
- [Transliteration and ALA-LC](references/romanization.md)
- [NLP and AI workflows](references/nlp-and-ai.md)
- [Localization and presentation](references/localization.md)
- [Arabic, Web, and UTF-8 FAQ (supplementary, independent of Ar-PHP)](references/arabic-web-faq.md)
- [Complete public API inventory](references/api-reference.md)

Authoritative upstream: https://github.com/khaled-alshamaa/ar-php ; generated API docs: https://khaled-alshamaa.github.io/ar-php/classes/ArPHP-I18N-Arabic.html . Prefer the installed implementation and tests when documentation disagrees.
