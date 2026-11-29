<?php

namespace ArPHP\I18N;

/**
 * Arabic Romanization Table, ALA-LC, 2012.
 * @link https://www.loc.gov/catdir/cpso/romanization/arabic.pdf
 * @license LGPL-3.0-only
 * @internal Use Arabic::romanizeAlaLc() or Arabic::ar2en().
 */
final class AlaLcRomanizer
{
    const LETTERS = 'ء-غف-يٱڢڧگڴپچژڤۋڥ';
    const MARKS = 'ً-ٰٕ';
    const BREAK_JOIN = "\xE2\x80\x8C";

    private $table;

    public function __construct(array $table)
    {
        $this->table = $table;
    }

    public function romanize($text, array $words)
    {
        if (!is_string($text) || !mb_check_encoding($text, 'UTF-8')) {
            throw new \InvalidArgumentException('ALA-LC input must be a UTF-8 string.');
        }

        $text = $this->normalizeWriting($text);
        $letter = '[' . self::LETTERS . ']';
        $run = $letter . '[' . self::LETTERS . self::MARKS . ']*+';
        $wordPattern = $run . '(?:[\x{200C}\x{200D}]' . $run . ')*+';
        $parts = preg_split('/(' . $wordPattern . ')/u', $text, -1, PREG_SPLIT_DELIM_CAPTURE);
        if ($parts === false) {
            throw new \RuntimeException('Unable to tokenize the ALA-LC input.');
        }

        $count = (int) ((count($parts) - 1) / 2);
        foreach ($words as $index => $option) {
            if (!is_int($index) || $index < 0 || $index >= $count) {
                throw new \InvalidArgumentException('ALA-LC word index is out of range: ' . $index);
            }
            $this->validateOption($option);
        }

        for ($index = 0; $index < $count; ++$index) {
            $pos = 2 * $index + 1;
            // Rule 23 contracts this particular two-word expression.
            if (!isset($words[$index]) && !isset($words[$index + 1]) && $index + 1 < $count
                && $parts[$pos + 1] === ' ' && preg_match('/^بِ?سْ?مِ?$/uD', $parts[$pos]) === 1
                && str_replace('ٱ', 'ا', $this->spelling($parts[$pos + 2])) === 'الله') {
                $parts[$pos] = 'bismillāh';
                $parts[$pos + 1] = $parts[$pos + 2] = '';
                ++$index;
                continue;
            }

            $option = isset($words[$index]) ? $words[$index] : [];
            if (is_string($option)) {
                $parts[$pos] = $option;
                continue;
            }
            $word = str_replace("\xE2\x80\x8D", '', $parts[$pos]);
            if (isset($option['vocalized'])) {
                $reading = str_replace("\xE2\x80\x8D", '', $this->normalizeWriting($option['vocalized']));
                if (preg_match('/^' . $wordPattern . '$/uD', $reading) !== 1
                    || $this->spelling($reading) !== $this->spelling($word)) {
                    throw new \InvalidArgumentException('The vocalized reading must spell the same Arabic word.');
                }
                $word = $reading;
            }
            $segments = explode(self::BREAK_JOIN, $word);
            $last = count($segments) - 1;
            foreach ($segments as $i => $segment) {
                $context = $option;
                if ($i > 0) {
                    unset($context['prefixes'], $context['capitalize'], $context['personalName']);
                }
                if ($i < $last) {
                    unset($context['construct'], $context['keepEnding']);
                }
                $segments[$i] = $this->word($this->clusters($segment), $context);
            }
            $parts[$pos] = implode('ʹ', $segments);
        }
        return implode('', $parts);
    }

    private function validateOption($option)
    {
        if (is_string($option) && mb_check_encoding($option, 'UTF-8')) {
            return;
        }
        if (!is_array($option)) {
            throw new \InvalidArgumentException('An ALA-LC word needs a UTF-8 reading or an options array.');
        }
        foreach ($option as $key => $value) {
            if ($key === 'vocalized' && is_string($value) && mb_check_encoding($value, 'UTF-8')) {
                continue;
            }
            if ($key === 'prefixes' && is_array($value)) {
                continue;
            }
            if ($key === 'cheh' && in_array($value, ['ch', 'zh'], true)) {
                continue;
            }
            if (!in_array($key, ['construct', 'capitalize', 'personalName', 'keepEnding'], true) || !is_bool($value)) {
                throw new \InvalidArgumentException('Invalid ALA-LC word option: ' . $key);
            }
        }
    }

    private function normalizeWriting($text)
    {
        // Rule 21(b). A final glyph of a dual-joining letter can carry information
        // that disappears when presentation forms are converted to base letters.
        if (preg_match('/[\x{FB50}-\x{FEFC}]/u', $text)) {
            $pattern = '/([' . $this->table['joiningFinalForms'] . '])([' . self::MARKS . ']*)'
                     . '(?=(?![ءﺀ])(?=\p{Arabic})\p{L})/u';
            $text = preg_replace($pattern, '$1$2' . self::BREAK_JOIN, $text);
            $text = strtr($text, $this->table['presentationForms']);
        }

        return str_replace('ـ', '', $text);
    }

    private function spelling($word)
    {
        $segments = explode(self::BREAK_JOIN, $word);
        foreach ($segments as $i => $segment) {
            $segments[$i] = implode('', array_column($this->clusters($segment), 'letter'));
        }
        return implode(self::BREAK_JOIN, $segments);
    }

    private function clusters($word)
    {
        preg_match_all('/([' . self::LETTERS . '])([' . self::MARKS . ']*)/u', $word, $matches, PREG_SET_ORDER);
        $letters = [];
        $vowels = ['ً' => 'an', 'ٌ' => 'un', 'ٍ' => 'in', 'ٰ' => 'ā', 'َ' => 'a', 'ُ' => 'u', 'ِ' => 'i'];
        foreach ($matches as $match) {
            $letter = $match[1];
            $marks = $match[2];
            if ($letter === 'ا' && strpos($marks, 'ٓ') !== false) {
                $letter = 'آ';
            } elseif ($letter === 'ا' && strpos($marks, 'ٕ') !== false) {
                $letter = 'إ';
            } elseif (strpos($marks, 'ٔ') !== false) {
                $letter = strtr($letter, ['ا' => 'أ', 'و' => 'ؤ', 'ي' => 'ئ', 'ى' => 'ئ']);
            }
            $vowel = '';
            foreach ($vowels as $sign => $sound) {
                if (strpos($marks, $sign) !== false) {
                    $vowel = $sound;
                    break;
                }
            }
            $letters[] = ['letter' => $letter, 'vowel' => $vowel,
                'double' => strpos($marks, 'ّ') !== false, 'sukun' => strpos($marks, 'ْ') !== false];
        }
        return $letters;
    }

    private function word(array $letters, array $option)
    {
        $prefix = '';
        $proper = !empty($option['capitalize']) || !empty($option['personalName']);
        if (!empty($option['prefixes'])) {
            // Only the caller can distinguish many simple prefixes from a root consonant.
            $forms = ['wa' => 'و', 'fa' => 'ف', 'bi' => 'ب', 'ka' => 'ك', 'li' => 'ل',
                'la' => 'ل', 'sa' => 'س', 'lā' => 'لا', 'bin' => 'بن'];
            $prefixes = array_values($option['prefixes']);
            foreach ($prefixes as $which => $part) {
                if (!is_string($part) || !isset($forms[$part])) {
                    throw new \InvalidArgumentException('Unrecognized ALA-LC prefix.');
                }
                $size = mb_strlen($forms[$part], 'UTF-8');
                $start = implode('', array_column(array_slice($letters, 0, $size), 'letter'));
                if ($start !== $forms[$part] || count($letters) <= $size) {
                    throw new \InvalidArgumentException('ALA-LC prefix does not match the Arabic word: ' . $part);
                }
                // Preserve the contracted article for the common li + al spelling.
                if ($part === 'li' && $this->contractedArticle($letters, 0)) {
                    if ($which + 1 !== count($prefixes)) {
                        throw new \InvalidArgumentException('The contracted article must follow the last prefix.');
                    }
                    break;
                }
                $letters = array_slice($letters, $size);
                $prefix .= ($part === 'bin' && $proper ? 'Bin' : $part) . '-';
            }
        }

        $reading = $this->special($letters, $option);
        if ($reading === null) {
            $pos = 0;
            $prefix .= $this->articlePrefix($letters, $pos);
            if ($pos > 0) {
                $letters = array_slice($letters, $pos);
                if (mb_strpos('تثدذرزسشصضطظلن', $letters[0]['letter'], 0, 'UTF-8') !== false) {
                    $letters[0]['double'] = false; // Rule 17(c), article assimilation only.
                }
                $reading = $this->special($letters, $option);
            }
            if ($reading === null) {
                $reading = $this->stem($letters, $option);
            }
        }
        if ($proper) {
            $reading = preg_replace_callback('/\p{L}/u', function ($match) {
                return mb_strtoupper($match[0], 'UTF-8');
            }, $reading, 1);
        }
        return $prefix . $reading;
    }

    private function special(array $letters, array $option)
    {
        $bare = str_replace('ٱ', 'ا', implode('', array_column($letters, 'letter')));
        $last = $letters[count($letters) - 1];
        $tail = !empty($option['keepEnding']) ? $last['vowel'] : '';
        if (!empty($option['personalName']) && isset($this->table['personalNames'][$bare])) {
            return $this->table['personalNames'][$bare] . $tail;
        }
        if ($bare === 'مائة' || $bare === 'مئة') {
            return 'mi’a' . $this->taaMarbutah($option, $tail) . $tail;
        }
        if (in_array($bare, ['ابن', 'بن'], true) && !$last['double']
            && ($bare !== 'بن' || $letters[0]['vowel'] === '')) {
            return 'ibn' . $tail;
        }
        if (($bare === 'في' || $bare === 'فى') && $letters[0]['vowel'] === '' && !$last['double']
            && $last['vowel'] === '') {
            return 'fī';
        }
        if (isset($this->table['unpointedReadings'][$bare])) {
            foreach ($letters as $letter) {
                if ($letter['vowel'] !== '' || $letter['sukun'] || $letter['double']) {
                    return null;
                }
            }
            return $this->table['unpointedReadings'][$bare];
        }
        if (isset($this->table['spellings'][$bare])) {
            $reading = $this->table['spellings'][$bare];
            // The fixed demonstratives already contain their lexical ending.
            return in_array($bare, ['هذه', 'ذلك', 'أولئك', 'أولائك'], true) ? $reading : $reading . $tail;
        }
        return null;
    }

    private function taaMarbutah(array $option, $ending)
    {
        $pronounced = in_array($ending, ['a', 'i', 'u', 'an', 'in', 'un'], true);
        return !empty($option['construct']) || $pronounced ? 't' : 'h';
    }

    private function canPrefix($letter, $base, $vowel)
    {
        return $letter['letter'] === $base && !$letter['double'] && !$letter['sukun']
            && ($letter['vowel'] === '' || $letter['vowel'] === $vowel);
    }

    private function contractedArticle(array $letters, $i)
    {
        return isset($letters[$i + 2]) && $this->canPrefix($letters[$i], 'ل', 'i')
            && $letters[$i + 1]['letter'] === 'ل'
            && ($letters[$i + 1]['vowel'] === '' || $letters[$i + 1]['double']);
    }

    private function articlePrefix(array $letters, &$start)
    {
        $i = 0;
        $prefix = '';
        $bound = [['و' => 'wa', 'ف' => 'fa'], ['ب' => 'bi', 'ك' => 'ka']];
        foreach ($bound as $choices) {
            if (!isset($letters[$i])) {
                break;
            }
            $base = $letters[$i]['letter'];
            if (isset($choices[$base]) && $this->canPrefix($letters[$i], $base, substr($choices[$base], -1))) {
                $prefix .= $choices[$base] . '-';
                ++$i;
            }
        }
        if ($this->contractedArticle($letters, $i)) {
            // In لِلُّغَة the second written lām also supplies the root consonant.
            $start = $i + ($letters[$i + 1]['double'] ? 1 : 2);
            return $prefix . 'lil-';
        }
        if (isset($letters[$i + 2]) && in_array($letters[$i]['letter'], ['ا', 'ٱ'], true)
            && in_array($letters[$i]['vowel'], ['', 'a'], true)
            && $letters[$i + 1]['letter'] === 'ل' && $letters[$i + 1]['vowel'] === ''
            && !$letters[$i + 1]['double']) {
            $start = $i + 2;
            return $prefix . 'al-';
        }
        return '';
    }

    private function stem(array $letters, array $option)
    {
        $keep = !empty($option['keepEnding']);
        $last = count($letters) - 1;
        // Rules 4 and 12. Final alif may support plural wāw or accusative tanwīn.
        if ($last > 0 && in_array($letters[$last]['letter'], ['ا', 'ى'], true)) {
            $end = $letters[$last];
            $before = $letters[$last - 1];
            if ($end['vowel'] === 'an' || $before['vowel'] === 'an') {
                // A written -an on final maqṣūrah identifies a defective ending (12a).
                if ($end['letter'] === 'ى' && !array_key_exists('keepEnding', $option)) {
                    $keep = true;
                }
                if ($end['letter'] === 'ى' && !$keep) {
                    $letters[$last - 1]['vowel'] = 'a';
                    $letters[$last]['vowel'] = '';
                } else {
                    $letters[$last - 1]['vowel'] = 'an';
                    array_pop($letters);
                }
            } elseif ($end['letter'] === 'ا' && $before['letter'] === 'و' && $before['vowel'] === ''
                && !$before['double'] && $end['vowel'] === '') {
                array_pop($letters);
            }
        }

        $out = '';
        $bareConsonant = '';
        $last = count($letters) - 1;
        for ($i = 0; $i <= $last; ++$i) {
            $unit = $letters[$i];
            $base = $unit['letter'];
            $vowel = $unit['vowel'];
            $sound = '';
            if ($base === 'ٱ') {
                $vowel = 'i'; // Non-article hamzat al-waṣl, rule 9.
            } elseif ($base === 'ا') {
                $vowel = $i === 0 ? ($vowel !== '' ? $vowel : 'i') : 'ā';
            } elseif ($base === 'آ') {
                $sound = $i === 0 ? '' : '’';
                $vowel = 'ā';
            } elseif (in_array($base, ['ء', 'أ', 'إ', 'ؤ', 'ئ'], true)) {
                $sound = $i === 0 ? '' : '’';
                if ($i === 0 && $vowel === '') {
                    $vowel = $base === 'إ' ? 'i' : ($base === 'أ' ? 'a' : '');
                }
            } elseif ($base === 'ى') {
                if ($i === $last && !$unit['sukun'] && !$unit['double'] && $vowel !== 'a') {
                    $vowel = 'á';
                } else {
                    $sound = 'y';
                }
            } elseif ($base === 'چ' && isset($option['cheh'])) {
                $sound = $option['cheh'];
            } elseif ($base === 'ة') {
                $sound = $this->taaMarbutah($option, $keep ? $vowel : '');
                if ($i > 0 && $bareConsonant !== '' && !$letters[$i - 1]['sukun']) {
                    $out .= 'a';
                    $bareConsonant = '';
                }
            } else {
                $sound = $this->table['consonants'][$base];
            }

            if ($sound === 'h' && in_array($bareConsonant, ['t', 'd', 'k', 's', 'g', 'z'], true)) {
                $out .= 'ʹ';
            }
            $out .= $unit['double'] ? $sound . $sound : $sound;
            $bareConsonant = $sound;
            if ($i < $last) {
                // A following carrier can lengthen the current vowel. A doubled
                // carrier can also contribute its own consonant (rules 1 and 11).
                $next = $letters[$i + 1];
                $carrier = $next['letter'];
                $isY = $carrier === 'ي' || $carrier === 'ى';
                if ($carrier === 'آ' && isset($letters[$i + 2]) && $letters[$i + 2]['letter'] === 'ء'
                    && ($vowel === '' || $vowel === 'a')) {
                    $vowel = 'ā';
                    ++$i;
                } elseif ($carrier === 'ا' && in_array($vowel, ['', 'a', 'ā'], true)) {
                    $vowel = 'ā';
                    ++$i;
                } elseif ($carrier === 'ى' && $i + 1 === $last && !$next['sukun'] && !$next['double']
                    && in_array($vowel, ['', 'a', 'ā'], true)) {
                    $vowel = 'á';
                    ++$i;
                } elseif (($vowel === 'u' && $carrier === 'و') || ($vowel === 'i' && $isY)) {
                    if ($next['double'] || $next['vowel'] === '') {
                        $vowel = $vowel === 'u' ? 'ū' : 'ī';
                        if ($next['double'] && (!$isY || $i + 1 < $last || ($keep && $next['vowel'] !== ''))) {
                            $letters[$i + 1]['double'] = false;
                            // Dotless yāʾ can also be a consonant after a long vowel.
                            if ($isY) {
                                $letters[$i + 1]['letter'] = 'ي';
                            }
                        } else {
                            ++$i;
                        }
                    }
                }
            }
            if ($i === $last && !$keep && in_array($vowel, ['a', 'i', 'u', 'an', 'in', 'un'], true)) {
                $vowel = '';
            }
            $out .= $vowel;
            if ($vowel !== '') {
                $bareConsonant = '';
            }
        }
        return $out;
    }
}
