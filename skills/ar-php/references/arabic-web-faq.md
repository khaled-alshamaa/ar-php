# Arabic, Web, and UTF-8 — supplementary FAQ

Optional reference for agents building or troubleshooting Arabic web applications, even when no Ar-PHP API is needed. Adapted from Khaled Al-Shamaa's [PHP & Arabic Language FAQ](https://khaled-alshamaa.github.io/ar-php/faq_php_arabic.html) ([reviewed source](https://github.com/khaled-alshamaa/ar-php/blob/147c015d29d632cf6a484c971c2b3773467153a9/docs/faq_php_arabic.html)). The original FAQ's 14 topics are retained, with modernized examples and additional guidance on JSON, RTL and security.

These are general web-platform techniques, not Ar-PHP methods or package dependencies. Prefer native PHP, browser and database features for encoding, layout and localization. Use Ar-PHP only for Arabic-specific processing when appropriate. Examples use PHP 5.6-compatible syntax unless stated otherwise; deploy on a supported PHP version and verify installed extensions. Configuration snippets are illustrative; do not change global settings or production schemas without authorization.

## 1. HTML: why does Arabic appear garbled or in the wrong direction?

Save source files and templates as UTF-8 without BOM. Send a matching HTTP response header before any output:

```php
header('Content-Type: text/html; charset=UTF-8');
```

Declare UTF-8 within the first 1024 bytes of HTML. Language and direction are separate from encoding:

```html
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>اللغة العربية</title>
</head>
<body>
  <p>مرحباً بالعالم</p>
  <p>رقم الطلب: <bdi>AB-123</bdi></p>
  <textarea dir="auto" name="message"></textarea>
</body>
</html>
```

- Use `dir="auto"` or `<bdi>` for unknown-direction text embedded in other text; set `lang` appropriately for accessibility.
- Keep Arabic in logical reading order. Modern browsers shape Arabic and resolve bidirectional text; do not reverse strings or use presentation forms for normal HTML. If a renderer truly lacks shaping, see [localization.md](localization.md).
- Escape dynamic values in HTML text and quoted attributes using `htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')`. Other contexts (URLs, JavaScript, CSS) require their own safeguards. Encoding and escaping are different operations.

## 2. Apache and .htaccess: where should response encoding be declared?

If the applicable text resources really are UTF-8, Apache can set a default charset in server, virtual-host or permitted per-directory configuration:

```apache
AddDefaultCharset UTF-8
AddCharset UTF-8 .js
```

`AddDefaultCharset` applies to `text/plain` and `text/html` responses. `AddCharset` (mod_mime) associates a charset with file extensions; the `.js` example is relevant to legacy configuration, not required for modern UTF-8 scripts. Check actual response headers and server rules; do not use these directives to relabel non-UTF-8 files. Other servers have their own configuration mechanisms.

## 3. PHP configuration: does default_charset convert my strings?

No. It establishes a default encoding used by relevant PHP operations and default response content type; it does not transcode bytes already in a string.

```ini
default_charset = "UTF-8"
```

At application initialization, if appropriate:

```php
ini_set('default_charset', 'UTF-8');
mb_internal_encoding('UTF-8'); // requires ext-mbstring
```

Prefer explicit encodings in shared code. Check the effective web-SAPI configuration, not just CLI `php.ini`. Do not change global encoding settings inside reusable functions.

## 4. MySQL: how do I store and retrieve Arabic correctly?

Use `utf8mb4` for MySQL/MariaDB schemas, tables, relevant text columns and client connections. The old MySQL `utf8` alias historically denotes three-byte UTF-8 (`utf8mb3`), which cannot store all Unicode characters (e.g. emoji). The old `mysql_*` extension was removed in PHP 7.0. Use PDO MySQL or MySQLi.

```sql
CREATE TABLE messages (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    body TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```php
// $username and $password come from application configuration.
$pdo = new PDO('mysql:host=localhost;dbname=app;charset=utf8mb4',
    $username, $password, array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false
    ));
$stmt = $pdo->prepare('INSERT INTO messages (body) VALUES (?)');
$stmt->execute(array('أهلاً بالعالم 🙂'));
```

Alternatively, on an established MySQLi connection:

```php
if (!$mysqli->set_charset('utf8mb4')) {
    throw new RuntimeException('Unable to set database charset');
}
```

- Choose an available collation that matches required Arabic sorting, accent sensitivity and equality semantics. `utf8mb4_unicode_ci` is an example, not a universal optimum; MySQL and MariaDB versions differ. Test Alef, Hamza, Ya, Alef Maqsura, Taa Marbuta and diacritics under the selected collation.
- Charset is not collation. Database comparison is not the same as Arabic lexical expansion or language-specific normalization. Use a separate search key if needed; see [text-and-search.md](text-and-search.md).
- Diagnose with `SHOW CREATE TABLE messages;`, `SHOW VARIABLES LIKE 'character_set%';`, and `SHOW VARIABLES LIKE 'collation%';`. Test insert/read round trips with mixed Arabic, Latin and supplementary characters.
- For migration, back up and inspect the actual stored bytes (e.g. `HEX(body)`) and declared charset. Changing table defaults alone does not convert existing columns. `ALTER TABLE ... CONVERT TO CHARACTER SET utf8mb4` may be appropriate for correctly labeled data, but can damage mislabeled data and alter indexes/types. Never apply legacy binary-column recipes blindly; test on a copy and preserve the original data.

## 5. Legacy encodings: how do I convert Windows-1256 to UTF-8?

When the source encoding is known, convert once at the input boundary. `iconv` (ext-iconv) and `mb_convert_encoding` (ext-mbstring) are alternatives:

```php
$utf8 = iconv('Windows-1256', 'UTF-8', $legacyBytes);
if ($utf8 === false || !mb_check_encoding($utf8, 'UTF-8')) {
    throw new RuntimeException('Encoding conversion failed');
}
```

`CP1256` is another common name for Windows-1256. Other encodings (e.g. ISO-8859-6) are not interchangeable. Do not guess based only on appearance, double-convert valid UTF-8, or silently discard bytes with `//IGNORE`. Encoding detection is heuristic; retain raw bytes when provenance is uncertain. `utf8_encode()` and `utf8_decode()` only convert ISO-8859-1 and UTF-8, are deprecated since PHP 8.2, and are not Arabic conversion tools.

## 6. PHP strings: why are Arabic lengths and offsets different?

PHP strings are byte sequences. Distinguish bytes, Unicode code points and user-perceived grapheme clusters:

```php
$text = 'سَلَام';
strlen($text);                  // 12 UTF-8 bytes
mb_strlen($text, 'UTF-8');      // 6 code points (includes vowel marks)
grapheme_strlen($text);         // 4 grapheme clusters (ext-intl)
mb_substr($text, 0, 2, 'UTF-8'); // سَ (first two code points)
```

Use `mb_*` for code-point operations, `grapheme_*` for user-facing character boundaries, and byte functions when offsets are defined in bytes (e.g. Ar-PHP `arIdentify`, PCRE `PREG_OFFSET_CAPTURE`). Never divide byte length by two. Do not split a string in the middle of a UTF-8 sequence. JavaScript string offsets use UTF-16 code units, not PHP byte offsets. LLM token counts require the target tokenizer, not any of these length functions.

If canonical Unicode equivalence is needed, use `Normalizer::normalize($text, Normalizer::FORM_C)` with ext-intl and check failure. Unicode NFC is not Arabic spelling normalization or diacritic removal.

## 7. Email: how do I send an Arabic subject and body?

Use a MIME-aware mail library such as PHPMailer or Symfony Mailer configured for UTF-8. Properly encode non-ASCII headers and MIME body transfer encoding; the two are distinct. Native `mb_send_mail` or `mail` can be used with carefully constructed MIME headers, but avoid concatenating untrusted headers. Validate addresses, reject CR/LF in user-supplied header fields, and use an authenticated transport. For HTML email, escape dynamic content and use a UTF-8 HTML body with appropriate `lang` and `dir`.

For example, with PHPMailer already installed and configured:

```php
$mail->CharSet = 'UTF-8';
$mail->Subject = 'رسالة تأكيد';
$mail->Body = 'تم استلام طلبك بنجاح.';
// Send only after recipient and transport configuration are validated.
```

## 8. Regular expressions: how do I match Arabic text and digits?

In PHP PCRE, the `u` modifier enables UTF-8 processing. It does not make every character class match exactly the intended language. Validate input and check `preg_match`/`preg_replace` errors rather than confusing invalid UTF-8 with no match.

```php
preg_match('/\p{Arabic}/u', $text); // Arabic-script character, not language ID
preg_match('/\A[0-9\x{0660}-\x{0669}\x{06F0}-\x{06F9}]+\z/u', '١٢۳'); // 1
preg_match('/\A\p{Nd}+\z/u', '١٢۳'); // 1, decimal digits across scripts
preg_match_all('/\X/u', $text, $clusters); // grapheme clusters
```

The original FAQ's Arabic block ranges are useful for a specified restricted alphabet, but do not cover all Arabic-script extensions, presentation forms or other relevant characters. Arabic script is also used by Persian, Urdu and other languages. Choose script/category properties or explicit allowlists according to the real task; do not reject legitimate punctuation, join controls or marks unintentionally. Test mixed scripts. Limit expensive patterns on untrusted input and use `preg_quote` for literal user search strings.

## 9. Files and BOM: should UTF-8 files start with EF BB BF?

UTF-8 has no byte-order ambiguity. Its optional BOM is the three-byte signature `EF BB BF`, not a requirement for UTF-8. Save PHP source without BOM to avoid unintended response bytes before headers. Some spreadsheet imports benefit from a UTF-8 BOM in CSV; choose according to the consumer. JSON generators should not add a BOM.

```php
$bytes = file_get_contents($path); // trusted/validated path
if ($bytes === false) {
    throw new RuntimeException('Cannot read input file');
}
if (strncmp($bytes, "\xEF\xBB\xBF", 3) === 0) {
    $bytes = substr($bytes, 3);
}
if (!mb_check_encoding($bytes, 'UTF-8')) {
    throw new RuntimeException('Input is not valid UTF-8');
}
```

Only strip a BOM at the start of a stream when its format permits it. Its absence does not imply a different encoding. Stream large files, use real CSV parsers, and account for CSV formula injection when exporting untrusted data to spreadsheets.

## 10. XML: how do I represent Arabic?

Declare an encoding matching the actual bytes and use `xml:lang` where appropriate:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<book xml:lang="ar">
  <title>اللغة العربية</title>
</book>
```

Use an XML serializer (e.g. DOM or XMLWriter) to escape data. For untrusted XML, disable unsafe external-entity/DTD processing, avoid entity substitution and network access, and set size limits. Consult the deployed PHP/libxml version. XML encoding does not determine visual text direction.

## 11. CSS: how do I make an Arabic layout RTL-friendly?

Serve UTF-8 CSS. If an explicit encoding declaration is necessary, put `@charset "UTF-8";` at the very beginning (apart from any permitted BOM); do not rely on it to override conflicting server encoding. Prefer HTML `dir` for semantic direction and CSS logical properties for layouts:

```css
@charset "UTF-8";
.article {
  text-align: start;
  margin-inline-start: 1rem;
  padding-inline-end: 1rem;
  border-inline-start: 2px solid;
}
[rel="external"]::after { content: " رابط خارجي"; }
```

Choose a font that supports Arabic joining and mark placement. Test mixed Arabic/Latin text, numerals, punctuation, form controls and mobile views. Avoid letter spacing that disrupts cursive connections, and mirror directional icons only where meaning requires it.

## 12. JavaScript: how do I handle Arabic in frontend code?

Use UTF-8 source and correctly served resources. HTML5 does not need the obsolete `charset` attribute on `<script>`:

```html
<script src="app.js" defer></script>
```

Use DOM `textContent` (not `innerHTML`) for untrusted plain text. Use `Intl` for locale-aware formatting, collation and segmentation when supported. For example:

```javascript
const label = new Intl.NumberFormat('ar-EG').format(1234);
const s = 'سَلَام';
const count = Array.from(s).length; // 6 Unicode code points
// Intl.Segmenter, if available, can count grapheme clusters.
```

`string.length` counts UTF-16 code units, not grapheme clusters. Preserve logical ordering; avoid rewriting RTL text into visual order.

## 13. gettext / Poedit: how do I localize a PHP interface?

Translate message IDs through UTF-8 catalogs; edit `.po` files in Poedit or equivalent and compile `.mo` files. With ext-gettext and an installed Arabic locale, the layout is `locale/ar/LC_MESSAGES/messages.mo` (actual locale directory may depend on system fallback):

```php
$locale = setlocale(LC_MESSAGES, 'ar_EG.UTF-8', 'ar.UTF-8');
if ($locale === false) {
    throw new RuntimeException('Arabic locale is not available');
}
bindtextdomain('messages', __DIR__ . '/locale');
bind_textdomain_codeset('messages', 'UTF-8');
textdomain('messages');
echo htmlspecialchars(gettext('Log in'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
```

Use `ngettext` with the catalog's correct Arabic plural rules (zero, one, two, few, many, other). Do not assemble translated sentences out of separately translated fragments. OS locale availability and process-wide locale state matter, especially in long-running or threaded workers. Prefer the framework's request-scoped localization when available. Poedit and gettext are independent of Ar-PHP's counted-noun utilities.

## 14. PHP intl: how do I negotiate locale and format values?

The PHP intl extension wraps ICU. Use `Locale`, `NumberFormatter`, `IntlDateFormatter`, `Collator`, `Normalizer` and grapheme functions for standard internationalization. Examples:

```php
$name = Locale::getDisplayLanguage('en', 'ar');
$region = Locale::getDisplayName('ar_SY', 'ar');
$formatter = new NumberFormatter('ar_EG', NumberFormatter::DECIMAL);
$display = $formatter->format(1234.5);
```

Do not pass HTML markup as an extra argument to `Locale::getDisplayLanguage`. The exact localized output varies with ICU/CLDR versions. Distinguish language (`ar`) from a regional locale (`ar_EG`/`ar-EG`); specify calendar, numbering system and timezone when they matter.

Use an explicit user-selected language first. Otherwise parse `Accept-Language` preferences with a standards-aware framework negotiation function against an allowlist of supported locales, honoring quality weights (including q=0), regional variants and fallback. `Locale::acceptFromHttp` can identify a preferred ICU locale but does not negotiate an application's supported list. Do not simply take the first two bytes of the header. Never use a raw locale header to construct file paths.

## Bonus: JSON, APIs and AI pipelines

Transmit logical-order Unicode text as UTF-8 JSON (not HTML entities, glyph-shaped text or legacy bytes). Escaped Unicode is valid JSON; `JSON_UNESCAPED_UNICODE` is a readability preference, not a change in meaning.

```php
header('Content-Type: application/json');
$json = json_encode(array('text' => 'مرحباً بالعالم 🙂'), JSON_UNESCAPED_UNICODE);
if ($json === false) {
    throw new RuntimeException(json_last_error_msg());
}
echo $json;
```

On PHP 7.3+ consider `JSON_THROW_ON_ERROR`. Decode with error checking. Do not use `JSON_NUMERIC_CHECK` indiscriminately on identifiers or phone numbers. Do not embed JSON directly into executable HTML/JavaScript without appropriate context-specific escaping. Preserve originals for RAG, corpora and audits; normalize only derived fields according to an explicit policy. See [nlp-and-ai.md](nlp-and-ai.md) for Ar-PHP-specific workflows.

## Troubleshooting checklist

| Symptom | Inspect first |
|---|---|
| `Ø§Ù...` or replacement characters | Actual source bytes, encoding conversion history, HTTP charset, connection charset; do not normalize to repair mojibake. |
| Literal question marks after saving | Column charset and conversion errors; data may already be lost, recover from original/backups. |
| Emoji fails to save | Client and column `utf8mb4`, server error and schema constraints. |
| Letters appear disconnected/reversed | Renderer, font, bidi direction and logical order; do not change encoding to fix shaping. |
| Incorrect truncation or cursor position | Byte vs code-point vs grapheme vs UTF-16 offsets. |
| Unexpected search matches | Collation and application normalization rules; test real Arabic examples. |
| Incorrect language or plural form | User preference, supported locale negotiation, ICU/gettext configuration and catalog. |

Test an end-to-end round trip (form → PHP → database → JSON/HTML) using `العَرَبِيَّة، أ إ آ ى ي ة ه ١٢٣ ۱۲۳ 123 ABC-42 🙂`. Compare original bytes after retrieval when no transformation was intended. Confirm rendering, not just byte equality. Fix the earliest incorrect boundary before adding workarounds downstream.

## References

- Original FAQ: https://khaled-alshamaa.github.io/ar-php/faq_php_arabic.html
- PHP character sets and PDO/MySQLi: https://www.php.net/manual/en/mysqlinfo.concepts.charset.php
- MySQL Unicode character sets: https://dev.mysql.com/doc/refman/8.4/en/charset-unicode-sets.html
- PHP mbstring: https://www.php.net/manual/en/book.mbstring.php
- PHP intl: https://www.php.net/manual/en/book.intl.php
- PHP gettext: https://www.php.net/manual/en/book.gettext.php
- GNU gettext: https://www.gnu.org/software/gettext/manual/
- MDN HTML encoding and direction: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta and https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir
- MDN script element: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script
- W3C internationalization: https://www.w3.org/International/
- Unicode Arabic charts: https://www.unicode.org/charts/
