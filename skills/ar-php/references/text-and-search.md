# Text processing, search and matching

All examples assume `$arabic = new \ArPHP\I18N\Arabic();`. Use dedicated instances where methods change settings.

## Normalization decisions

`arNormalizeText($text, $numeral = null)` returns a string; the nine switches are enabled by default in the reviewed snapshot. `setNorm($form, $status)` is fluent; `getNorm($form)` reads a single flag. `setNorm('all', false)` disables all switches; `all` is a setter shortcut, not a getter aggregate.

| Flag | Effect when enabled |
|---|---|
| `stripTatweel` | Remove ـ |
| `stripTanween` | Remove ً ٍ ٌ |
| `stripShadda` | Remove ّ |
| `stripLastHarakat` | Remove final fatha, damma, kasra, sukun as matched by implementation |
| `stripWordHarakat` | Remove those marks within words |
| `normaliseLamAlef` | Expand Lam-Alef presentation forms into logical letters |
| `normaliseAlef` | أ إ آ ى → ا |
| `normaliseHamza` | ؤ ئ → ء |
| `normaliseTaa` | ة → ه |

Numeral argument: `null` leaves digits alone; `'Arabic'` gives ASCII `0123456789`; `'Hindu'` gives `٠١٢٣٤٥٦٧٨٩`; `'Persian'` gives `۰۱۲۳۴۵۶۷۸۹`. These are the library's names. This does not parse decimal separators or guarantee numeric validity.

```php
$n = new \ArPHP\I18N\Arabic();
$n->setNorm('all', true);
$n->arNormalizeText('آسِفـــةٌ لا تَنَبُّؤْ 456', 'Hindu');
// Test expectation: اسفه لا تنبء ٤٥٦
$n->setNorm('all', false)->setNorm('normaliseLamAlef', true);
$n->arNormalizeText('ﻵ ﻷ ﻹ ﻻ'); // Source-derived: لآ لأ لإ لا
```

`stripHarakat($text, $tatweel=true, $tanwen=true, $shadda=true, $last=true, $harakat=true)` resets all nine flags: it enables Lam-Alef expansion and disables Alef, Hamza, Taa folding. For precise preservation of other forms, use explicit `setNorm` instead. Keep canonical Unicode normalization separate; not all combining marks are handled by these switches.

`standard($text)` is Arabic orthotypographic/punctuation cleanup; inspect output on markup, line breaks and punctuation before use. `noDots($text)` removes dots and hamzas; only use for intentionally dotless representation, never general NLP cleanup.

## Script segmentation

`arIdentify($str, $html=true)` returns a flat list of alternating start-inclusive/end-exclusive byte offsets. HTML mode ignores likely tag regions; it is not an HTML parser. Core Arabic ranges and contextual punctuation are handled heuristically, not complete Unicode Script_Extensions coverage. `isArabic($str)` tests whether the single detected span covers the entire byte string, not whether the language is Arabic.

```php
$text = '🙂 س <';
$offsets = $arabic->arIdentify($text); // [5, 7]
for ($i = 0; $i + 1 < count($offsets); $i += 2) {
    $span = substr($text, $offsets[$i], $offsets[$i+1] - $offsets[$i]);
    // س
}
```

For DOM-aware transformations use a real HTML parser and process text nodes. Compute offsets after choosing the exact text representation; normalization changes byte positions.

## Lexical search

`arQueryAllForms($arg)` returns a space-separated string of possible lexical variants. It is not a list of validated lemmas or exhaustive inflections. Split, filter empties, deduplicate and cap expansion before querying. Tests show the expansion of `أمل أبحاث` includes `أمل`, `امل`, `أبحاث`, `ابحاث`.

```php
$forms = array_values(array_unique(preg_split('/\s+/u',
    $arabic->arQueryAllForms('أمل أبحاث'), -1, PREG_SPLIT_NO_EMPTY)));
// Use these as bound query values or search-engine terms, not raw SQL syntax.
```

Use a normalized column for literal matching. Example for an existing PDO connection, with a fixed column name and equality lookup (not substring search):

```php
$n = new \ArPHP\I18N\Arabic();
$n->setNorm('all', false)->setNorm('stripTatweel', true)
    ->setNorm('stripWordHarakat', true)->setNorm('stripLastHarakat', true);
$stmt = $pdo->prepare('SELECT id, original_text FROM documents WHERE search_key = :key');
$stmt->execute(['key' => $n->arNormalizeText($query)]);
```

The database must use a compatible Unicode encoding/collation and the index must have been populated using the identical policy. For substring LIKE queries also escape wildcard `%`, `_` and the escape character according to the database dialect. Parameter binding is not wildcard escaping.

Legacy MySQL expression helpers: `setQueryArrFields(['title','body'])` or `setQueryStrFields('title,body')`; `setQueryMode(0)` OR or `1` AND; `arQueryWhereCondition($arg)` gives a predicate without `WHERE`; `arQueryOrderBy($arg)` gives an ordering expression without `ORDER BY`. Quoted phrases are handled via LIKE. These methods interpolate strings and identifiers and depend on MySQL regex/escaping semantics. The WHERE helper has manual escaping; the ORDER BY helper does not have equivalent upfront escaping in the reviewed source. Do not use either on raw untrusted input; a PDO `prepare` call around a pre-interpolated fragment does not fix it. Prefer parameterized application queries or a search engine. Use static allowlisted identifiers, never arbitrary user-controlled column names.

## Spelling

`spellGetMisspelled($text)` returns unique misspelled words as strings. `spellSuggestCorrections($text)` returns rows with `word` and `suggestion` (up to eight suggestions per row). Uses bundled SQLite data through SarahSpell; do not remove resource files. No character-offset contract. Inspect suggestions in context and preserve original text. Names, dialect, specialized vocabulary and code-switching can produce false positives. Do not present the dictionary as authoritative for all Arabic.

## Fuzzy matching and Soundex

`similar_text($a, $b, &$percent = null)` returns a weighted character-match score; the third argument, when supplied as a variable, receives percentage relative to the larger self-score. Two empty strings produce 0%. The score is not PHP's native `similar_text`, cosine similarity or a normalized distance. The defaults for `keyboardWeight`, `graphicWeight`, `phoneticWeight` are all 1. Use `setSimilarityWeight($source, $value)` and `getSimilarityWeight($source)` for these exact names. Use nonnegative finite weights and test thresholds on labeled pairs. Avoid requesting percentage if only the raw score is needed (additional self-comparisons).

`soundex($word)` returns a phonetic code for candidate retrieval, not proof of identity. Configure `setSoundexLen($integer)` (default 4), `setSoundexLang('ar'|'en')` (default en), `setSoundexCode('soundex'|'phonix')` (default soundex). Matching keys can collide; verify candidates using other evidence. The getters are `getSoundexLen`, `getSoundexLang`, `getSoundexCode`.

## Keyboard layout

`swapEa` English keys → Arabic, `swapAe` Arabic → English, `swapFa` French → Arabic, `swapAf` Arabic → French. These reproduce keystrokes, not language translation. `fixKeyboardLang($str)` guesses whether an English/Arabic layout or case correction is needed; an empty result can mean no suggested fix. Preserve the input and show a suggestion rather than silently rewriting it. Test punctuation and unmapped characters.
