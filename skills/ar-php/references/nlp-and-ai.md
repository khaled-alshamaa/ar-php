# Arabic NLP and AI integration

Ar-PHP provides local PHP text operations, not an LLM, tokenizer for a particular LLM, embeddings, translation, vector search, speech synthesis or a training framework. Combine it with appropriate external tools; no external model is needed for the Ar-PHP operations themselves.

## RAG and search indexing

1. Extract text using a suitable document parser. Validate UTF-8 and store the raw text, source ID, language and provenance.
2. Create a separately stored lexical search key with a versioned `setNorm` policy. Apply identical settings at query time. Test recall and precision before enabling aggressive letter folding.
3. Optionally use `arQueryAllForms` for lexical query expansion; limit expansions and rank original matches above variants if appropriate. Use `arSummaryKeywords` to add sparse search features rather than replacing the document.
4. Split documents using a separate sentence/chunking strategy suited to the corpus and target model. `arIdentify` supplies Arabic script byte spans, not sentence or token boundaries.
5. Generate embeddings using an external model and its own tokenizer. Benchmark raw versus normalized input; some models perform better with original spelling. Keep original chunk text and stable IDs for citations and display.
6. Optionally rerank short candidates using `similar_text` for spelling-level similarity, not meaning. Combine lexical and semantic retrieval scores only after validation.

```php
use ArPHP\I18N\Arabic;
$n = new Arabic();
$n->setNorm('all', false)->setNorm('normaliseLamAlef', true)
  ->setNorm('stripTatweel', true)->setNorm('stripTanween', true)
  ->setNorm('stripShadda', true)->setNorm('stripWordHarakat', true)
  ->setNorm('stripLastHarakat', true);
$record = [
    'id' => $id,
    'original_text' => $text,
    'search_key' => $n->arNormalizeText($text, 'Arabic'),
    'normalization_policy' => 'search-v1'
];
// Index search_key and send original_text (or a validated alternative) to your external embedding model.
```

For training data: keep raw data, document licensing and consent, record transformation settings and library revision, split before augmentation to avoid train/test leakage, and evaluate by dialect, domain and orthography. Do not strip diacritics when the task depends on them (e.g. TTS, morphological disambiguation or scholarly texts). Never use display glyphs as training text. Do not assume a normalized duplicate is the same document; use provenance and additional evidence.

## Sentiment and dialect

`arSentiment($text)` returns `['isPositive' => bool, 'probability' => float]`. Binary classification only; score zero returns false and probability 0.5. The probability is based on the magnitude of a model score, not a calibrated probability for the positive class. Handle uncertainty at application level.

`arDialect($text)` returns `['dialect' => string, 'probability' => float]`. The reviewed implementation picks among Egyptian, Levantine, Maghrebi and Peninsular; it does not reliably abstain on MSA/non-Arabic/empty input (ties select Egyptian). Its probability is not a four-class softmax or calibrated confidence. Do not infer a person's nationality from it. Both classifiers change instance normalization flags and remove mentions and hashtags. Use separate instances and test representative texts.

```php
$sentiment = (new Arabic())->arSentiment('الخدمة كانت بطيئة');
// Test expectation: $sentiment['isPositive'] === false
$dialect = (new Arabic())->arDialect('ليش عم تحكي هيك يا بعدي');
// Test expectation: $dialect['dialect'] === 'Levantine'
```

For noisy or out-of-domain data, use a labeled validation set, report class-specific performance and define an abstention policy. Weak labels are not ground truth. Evaluate bias before any downstream use; do not use these outputs for consequential individual profiling.

## Extractive summarization and keyword extraction

`arSummary($str, $keywords, $int, $mode, $output)` returns selected sentences or marked-up source text. **In the reviewed implementation** mode `1` means percentage of source sentences/characters, mode `2` means number of sentences (PHPDoc has these reversed). Output `1` is text summary, `2` is HTML-highlighted text with `<mark>`. Keywords are optional in meaning but required as an argument; use `''` for general summary. Punctuation and line breaks affect segmentation; in percentage mode, ranking ties and limits can affect output length. It is not generative summarization. Retain the full original for retrieval and verify important information against it.

```php
$arabic = new Arabic();
$summary = $arabic->arSummary($document, '', 3, 2, 1);
$highlight = $arabic->arSummary($document, 'الزراعة', 25, 1, 2);
$arabic->arSummaryLoadExtra();
$keywords = $arabic->arSummaryKeywords($document, 10);
// keywords is a string separated by Arabic comma + space, not an array.
```

Output 2 escapes sentence text in reviewed code, but do not treat the result as a general HTML sanitizer or inject into arbitrary attribute/script contexts. `arSummaryLoadExtra()` loads an enhanced stop-word list. Keywords are heuristic and may be stem-like, not semantic topics or named entities. Test short or punctuation-free documents; do not assume exactly N sentences or keywords.
