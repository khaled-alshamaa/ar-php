<?php

namespace ArPHP\I18N\Test;

use ArPHP\I18N\Arabic;
use PHPUnit\Framework\TestCase;

/**
 * Regression tests for Ar-PHP's public API. Run alongside ArabicTest.php with
 * vendor/bin/phpunit --bootstrap vendor/autoload.php tests
 * The spell checker extracts its bundled SQLite dictionary into PHP's temp directory on first use.
 */
final class ArabicExtendedTest extends TestCase
{
    private $arabic;
    private $originalTimezone;
    private $originalEncoding;

    protected function setUp(): void
    {
        $this->originalTimezone = date_default_timezone_get();
        $this->originalEncoding = mb_internal_encoding();
        date_default_timezone_set('UTC');
        $this->arabic = new Arabic();
    }

    protected function tearDown(): void
    {
        date_default_timezone_set($this->originalTimezone);
        mb_internal_encoding($this->originalEncoding);
    }

    public function testSimilarityFillsAnInitiallyNullPercentage(): void
    {
        $percent = null;
        $score = $this->arabic->similar_text('كتب', 'كتب', $percent);

        $this->assertEqualsWithDelta(3, $score, 0.000001);
        $this->assertEqualsWithDelta(100, $percent, 0.000001);
        $this->assertSame($score, $this->arabic->similar_text('كتب', 'كتب'));
    }

    public function testSimilarityOfTwoEmptyStringsClearsThePreviousPercentage(): void
    {
        $percent = 75.0;
        $score = $this->arabic->similar_text('', '', $percent);

        $this->assertEquals(0, $score);
        $this->assertSame(0.0, $percent);
    }

    public function testAnExtraLetterHasTheSameGapPenaltyInEitherDirection(): void
    {
        $forward = $reverse = null;
        $first = $this->arabic->similar_text('كلتب', 'كتب', $forward);
        $second = $this->arabic->similar_text('كتب', 'كلتب', $reverse);

        // Three matching letters and one ordinary insertion or deletion.
        $this->assertEqualsWithDelta(2, $first, 0.000001);
        $this->assertEqualsWithDelta(50, $forward, 0.000001);
        $this->assertEqualsWithDelta($first, $second, 0.000001);
        $this->assertEqualsWithDelta($forward, $reverse, 0.000001);
    }

    /** @dataProvider weightedLetterPairs */
    public function testSingleSourceSimilarity($source, $left, $right, $expected): void
    {
        foreach (['keyboardWeight', 'graphicWeight', 'phoneticWeight'] as $name) {
            $weight = $name === $source ? 1 : 0;
            $this->arabic->setSimilarityWeight($name, $weight);
            $this->assertEquals($weight, $this->arabic->getSimilarityWeight($name));
        }

        $score = $this->arabic->similar_text($left, $right);
        $this->assertEqualsWithDelta($expected, $score, 0.000001);
    }

    public static function weightedLetterPairs(): array
    {
        return [
            'neighboring keys in the same row' => ['keyboardWeight', 'ش', 'س', 0.5],
            'neighboring keys in different rows' => ['keyboardWeight', 'ش', 'ض', 0.25],
            'space beside a central key' => ['keyboardWeight', ' ', 'ب', 0.5],
            'same graphical family' => ['graphicWeight', 'ب', 'ت', 0.5],
            'different graphical families' => ['graphicWeight', 'ب', 'س', 0],
            'same phonetic family' => ['phoneticWeight', 'ت', 'ط', 0.5],
            'different phonetic families' => ['phoneticWeight', 'ص', 'ض', 0],
        ];
    }

/*
    public function testSpellCheckerDeduplicatesMisspellingsAndResetsBetweenTexts(): void
    {
        // Exercise the bundled SQLite dictionary through the same entry point as callers.
        $misspelled = $this->arabic->spellGetMisspelled('كتاب تعاتمد في تعاتمد 123');

        $this->assertSame(['تعاتمد'], $misspelled);
        $this->assertSame([], $this->arabic->spellGetMisspelled('تعتمد على كتاب'));
    }

    // @dataProvider misspellingsWithCorrections
    public function testSpellingSuggestionsIncludeTheCorrectionOncePerWord($typo, $correction): void
    {
        $rows = $this->arabic->spellSuggestCorrections($typo . ' ' . $typo);

        $this->assertCount(1, $rows);
        $this->assertSame($typo, $rows[0]['word']);
        $this->assertContains($correction, $rows[0]['suggestion']);
        $this->assertLessThanOrEqual(8, count($rows[0]['suggestion']));
    }

    public static function misspellingsWithCorrections(): array
    {
        return [
            'transposed letters' => ['تعاتمد', 'تعتمد'],
            'more than eight dictionary candidates' => ['كتلب', 'كتاب'],
        ];
    }

    public function testSpellerAcceptsKnownWordsWithVowelMarksAndPunctuation(): void
    {
        $text = 'فِي أَبْوَابِ البيتِ.';
        $this->assertSame([], $this->arabic->spellGetMisspelled($text));
        $this->assertSame([], $this->arabic->spellSuggestCorrections($text));
    }
*/

    public function testTwoInstancesReuseCachedLookupsAndForwardTheTtl(): void
    {
        // The library accepts any backend providing these two PSR-16 operations.
        $cache = new class {
            private $values = [];
            public $hits = 0;
            public $writeTtls = [];

            public function get($key, $default = null)
            {
                if (!array_key_exists($key, $this->values)) {
                    return $default;
                }
                ++$this->hits;
                return $this->values[$key];
            }

            public function set($key, $value, $ttl = null)
            {
                $this->values[$key] = $value;
                $this->writeTtls[] = $ttl;
                return true;
            }
        };

        $cold = $this->arabic->withPsr16Cache($cache, 90);
        $this->assertSame('M530', $cold->soundex('محمد')); // JSON lookup
        $this->assertTrue($cold->isFemale('زينب'));        // line-based lookup
        $this->assertSame([90], array_values(array_unique($cache->writeTtls)));
        $writes = count($cache->writeTtls);
        $hits = $cache->hits;

        $warm = (new Arabic())->withPsr16Cache($cache, 90);
        $this->assertSame('M530', $warm->soundex('محمد'));
        $this->assertTrue($warm->isFemale('زينب'));
        $this->assertGreaterThan($hits, $cache->hits);
        $this->assertCount($writes, $cache->writeTtls);
    }

    /** @dataProvider hijriDateSpellings */
    public function testParsesTheSameTwoDigitHijriDayInThreeNumeralSystems($text): void
    {
        // The bundled Umm al-Qura calendar places 15 Ramadan 1445 on 25 March 2024.
        $this->assertSame(gmmktime(0, 0, 0, 3, 25, 2024), $this->arabic->strtotime($text, 1609459200));
    }

    public static function hijriDateSpellings(): array
    {
        return [
            'Western digits, day first' => ['15 رمضان 1445'],
            'Arabic-Indic digits, month first' => ['رمضان ١٥ ١٤٤٥'],
            'Persian digits, day first' => ['۱۵ رمضان ۱۴۴۵'],
        ];
    }

    /** @dataProvider invalidHijriDates */
    public function testRejectsOutOfRangeOrMissingHijriDays($text): void
    {
        $this->assertFalse($this->arabic->strtotime($text, 1609459200));
    }

    public static function invalidHijriDates(): array
    {
        return [
            'day zero' => ['٠ رمضان ١٤٤٥'],
            'day thirty-one' => ['٣١ رمضان ١٤٤٥'],
            'missing day' => ['رمضان ١٤٤٥'],
        ];
    }

    /** @dataProvider gregorianMonthNames */
    public function testParsesEveryGregorianMonthName($name, $month): void
    {
        $this->assertSame(gmmktime(0, 0, 0, $month, 15, 2026), $this->arabic->strtotime("15 $name 2026", 1783506600));
    }

    public static function gregorianMonthNames(): array
    {
        $names = [
            1 => ['يناير', 'كانون ثاني', 'كانون الثاني'],
            2 => ['فبراير', 'شباط'],
            3 => ['مارس', 'آذار', 'اذار'],
            4 => ['أبريل', 'إبريل', 'ابريل', 'نيسان'],
            5 => ['مايو', 'أيار', 'ايار'],
            6 => ['يونيو', 'حزيران'],
            7 => ['يوليو', 'تموز'],
            8 => ['أغسطس', 'اغسطس', 'آب', 'اب'],
            9 => ['سبتمبر', 'أيلول', 'ايلول'],
            10 => ['أكتوبر', 'اكتوبر', 'تشرين أول', 'تشرين الأول', 'تشرين الاول'],
            11 => ['نوفمبر', 'تشرين ثاني', 'تشرين الثاني'],
            12 => ['ديسمبر', 'كانون أول', 'كانون الأول', 'كانون الاول'],
        ];

        $cases = [];

        foreach ($names as $month => $list) {
            foreach ($list as $name) {
                $cases[$name] = [$name, $month];
            }
        }

        return $cases;
    }

    /** @dataProvider wordsThatContainAShorterWord */
    public function testShortWordsAreNotFoundInsideLongerOnes($text, $expected): void
    {
        // Wednesday 8 July 2026, 10:30
        $this->assertSame($expected, gmdate('Y-m-d H:i', $this->arabic->strtotime($text, 1783506600)));
    }

    public static function wordsThatContainAShorterWord(): array
    {
        return [
            'one day' => ['بعد يوم', '2026-07-09 10:30'],
            'after two days' => ['بعد يومين', '2026-07-10 10:30'],
            'two days ago' => ['منذ يومين', '2026-07-06 10:30'],
            'two days, nominative' => ['يومان', '2026-07-10 10:30'],
            'a week and two days' => ['بعد أسبوع ويومين', '2026-07-17 10:30'],
            'weekday, day and month' => ['الأحد 20 سبتمبر 2026', '2026-09-20 00:00'],
            'Saturday' => ['السبت القادم', '2026-07-11 00:00'],
            'coming Thursday' => ['الخميس المقبل', '2026-07-09 00:00'],
            'yesterday' => ['أمس', '2026-07-07 00:00'],
            'yesterday, other word' => ['البارحة', '2026-07-07 00:00'],
        ];
    }

    /** @dataProvider unitWordsUsedAsLabels */
    public function testUnitWordsBeforeADateOrATimeAddNothing($text, $expected): void
    {
        // Wednesday 8 July 2026, 10:30
        $this->assertSame($expected, gmdate('Y-m-d H:i', $this->arabic->strtotime($text, 1783506600)));
    }

    public static function unitWordsUsedAsLabels(): array
    {
        return [
            'month and year' => ['شهر مايو 2026', '2026-05-01 00:00'],
            'day, month and year' => ['15 من شهر تشرين الأول 2026', '2026-10-15 00:00'],
            'weekday' => ['يوم الخميس', '2026-07-09 00:00'],
            'next weekday' => ['يوم الأربعاء القادم', '2026-07-15 00:00'],
            'weekday and date' => ['يوم الأحد 20 سبتمبر 2026', '2026-09-20 00:00'],
            'date' => ['يوم 15 مارس 2026', '2026-03-15 00:00'],
            'date with both words' => ['يوم 15 من شهر مارس 2026', '2026-03-15 00:00'],
            'time' => ['الساعة 3 مساء', '2026-07-08 15:00'],
            'date and time' => ['يوم الخميس الساعة 14:30', '2026-07-09 14:30'],
            'still one month' => ['بعد شهر', '2026-08-08 10:30'],
            'still one day' => ['قبل يوم', '2026-07-07 10:30'],
            'still one hour' => ['بعد ساعة 5 دقائق', '2026-07-08 11:35'],
            'the day before a weekday' => ['قبل يوم الخميس', '2026-07-08 00:00'],
        ];
    }

    public function testHundredMinutesKeepTheSpellingOfMinute(): void
    {
        $this->assertSame('%d دقيقة', $this->arabic->arPlural('دقيقة', 100));
    }

    /** @dataProvider currencyAmounts */
    public function testMoneyPreservesSignAndCurrencyPrecision($amount, $currency, $language, $expected): void
    {
        $this->assertSame($expected, $this->arabic->money2str($amount, $currency, $language));
    }

    public static function currencyAmounts(): array
    {
        return [
            'Arabic negative whole amount' => [-2, 'KWD', 'ar', 'سالب ديناران'],
            'English fractional dinar, case-insensitive codes' => [-0.125, 'kwd', 'EN', '-125 Fils'],
            'Arabic fractional dinar' => [-0.125, 'KWD', 'ar', 'سالب مئة وخمسة وعشرون فلسا'],
            'Egyptian pounds, three to ten' => [5, 'EGP', 'ar', 'خمسة جنيهات'],
            'Egyptian pounds, eleven' => [11, 'EGP', 'ar', 'أحد عشر جنيها'],
            'Egyptian pounds and piastres' => [1234.56, 'EGP', 'ar', 'ألف ومئتان وأربعة وثلاثون جنيها وستة وخمسون قرشا'],
            'Sudanese pounds' => [3, 'SDG', 'ar', 'ثلاثة جنيهات'],
            'two dollars' => [2, 'USD', 'ar', 'دولاران'],
            'two dollars and two cents' => [2.02, 'USD', 'ar', 'دولاران وسنتان'],
        ];
    }

    public function testCountedNounsUseTheDualPluralAndSingularForms(): void
    {
        $this->assertSame('يومين', $this->arabic->int2strItem(2, 'يوم'));
        $this->assertSame('ثلاثة أيام', $this->arabic->int2strItem(3, 'يوم'));
        $this->assertSame('أحد عشر يوما', $this->arabic->int2strItem(11, 'يوم'));
    }

    /** @dataProvider customPluralForms */
    public function testCallerSuppliedFormsForAnUnlistedNoun($count, $nameOnly, $expected): void
    {
        $form = $this->arabic->arPlural(
            'عينة اختبار', $count, 'عينتا اختبار', 'عينات اختبار', 'عينة اختبار', $nameOnly, true
        );
        $this->assertSame($expected, $form);
    }

    public static function customPluralForms(): array
    {
        return [
            'zero' => [0, false, 'لا عينات اختبار'],
            'one, feminine' => [1, false, 'عينة اختبار واحدة'],
            'two' => [2, false, 'عينتا اختبار'],
            'three with count placeholder' => [3, false, '%d عينات اختبار'],
            'three, noun only' => [3, true, 'عينات اختبار'],
            'eleven' => [11, false, '%d عينة اختبار'],
            'one hundred' => [100, false, '%d عينة اختبار'],
        ];
    }

    /** @dataProvider durationsForRounding */
    public function testLastDurationUnitCanBeRoundedDownOrUp($seconds, $down, $up): void
    {
        $start = 1609459200;
        $this->assertSame($down, $this->arabic->diffForHumans($start + $seconds, $start, 1, true));
        $this->assertSame($up, $this->arabic->diffForHumans($start + $seconds, $start, 1, false));
    }

    public static function durationsForRounding(): array
    {
        return [
            'minutes' => [61, 'بعد دقيقة واحدة', 'بعد دقيقتين'],
            'hours' => [3601, 'بعد ساعة واحدة', 'بعد ساعتين'],
            'days' => [86401, 'بعد يوم واحد', 'بعد يومين'],
            'months' => [45 * 86400, 'بعد شهر واحد', 'بعد شهرين'],
            'years' => [400 * 86400, 'بعد سنة واحدة', 'بعد سنتين'],
        ];
    }

    public function testLamAlefLigaturesCanBeExpandedIndependentlyOfAlefFolding(): void
    {
        // U+FEF5 through U+FEFC are the isolated/final pairs with madda, hamza, and plain alef.
        $ligatures = "\u{FEF5}\u{FEF6} \u{FEF7}\u{FEF8} \u{FEF9}\u{FEFA} \u{FEFB}\u{FEFC}";

        $this->arabic->setNorm('normaliseAlef', false);
        $this->assertSame('لآلآ لألأ لإلإ لالا', $this->arabic->arNormalizeText($ligatures));
        $this->arabic->setNorm('normaliseLamAlef', false);
        $this->assertSame($ligatures, $this->arabic->arNormalizeText($ligatures));
    }

    public function testArabicSegmentsReturnByteOffsetsAndHonorHtmlMode(): void
    {
        $text = '<i lang=ع>نص</i>';
        $this->assertSame([11, 15], $this->arabic->arIdentify($text, true));
        $this->assertSame([8, 10, 11, 15], $this->arabic->arIdentify($text, false));
        $this->assertSame([5, 7], $this->arabic->arIdentify('🙂 س <'));
        $this->assertSame([], $this->arabic->arIdentify(''));
    }

    public function testSearchExpansionIncludesOriginalAndPlainAlefSpellings(): void
    {
        $forms = explode(' ', $this->arabic->arQueryAllForms('أمل أبحاث'));
        foreach (['أمل', 'امل', 'أبحاث', 'ابحاث'] as $spelling) {
            $this->assertContains($spelling, $forms);
        }
    }

    public function testSummaryEscapesComparisonsAndAmpersandsInHtmlOutput(): void
    {
        $text = 'قيمتان 2 < 3 & 4 > 1.';
        $this->assertSame($text, $this->arabic->arSummary($text, '', 1, 2, 1));
        $this->assertSame(
            '<mark>قيمتان 2 &lt; 3 &amp; 4 &gt; 1.</mark>',
            $this->arabic->arSummary($text, '', 1, 2, 2)
        );
    }

    /** @dataProvider summaryKeywordProvider */
    public function testSummaryFindsTheKeyword(string $keyword, string $sentence): void
    {
        $text = $this->summaryText();
        $this->assertStringNotContainsString($sentence, $this->arabic->arSummary($text, '', 1, 2, 1));
        $this->assertStringContainsString($sentence, $this->arabic->arSummary($text, $keyword, 1, 2, 1));
        $this->assertStringContainsString($sentence, $this->arabic->arSummary($text, $keyword, 20, 1, 1));
        $this->assertStringContainsString("<mark> $sentence", $this->arabic->arSummary($text, $keyword, 1, 2, 2));
    }

    public static function summaryKeywordProvider(): array
    {
        $yemen    = 'زار الوفد موانئ اليمن';
        $islam    = 'درس الباحث تاريخ الفنون';
        $nato     = 'انضمت فنلندا رسميا';
        $teaching = 'خصصت الوزارة ميزانية';
        $farming  = 'عرض المزارعون محاصيل';

        return [
            'no letter left'        => ['اليمن', $yemen],
            'without ال'            => ['يمن', $yemen],
            'joined و and ال'       => ['الإسلام', $islam],
            'without hamza'         => ['الاسلام', $islam],
            'with diacritics'       => ['الإِسْلَام', $islam],
            'English'               => ['NATO', $nato],
            'joined لل'             => ['التعليم', $teaching],
            'with a stop word'      => ['السلع في اليمن', $yemen],
            'comma after the word'  => ['اليمن، الجزائر', $yemen],
            'space after the word'  => ['اليمن ', $yemen],
            'found by its stem'     => ['الزراعة', $farming],
        ];
    }

    public function testSummaryFindsEachOfSeveralKeywords(): void
    {
        foreach (['اليمن الإسلام', 'اليمن، الإسلام', 'الإسلام و اليمن'] as $keywords) {
            $summary = $this->arabic->arSummary($this->summaryText(), $keywords, 2, 2, 1);
            $this->assertStringContainsString('موانئ اليمن', $summary);
            $this->assertStringContainsString('والإسلام', $summary);
        }
    }

    /** @dataProvider summaryUnknownKeywordProvider */
    public function testSummaryIsNotChangedByAKeywordThatIsNotInTheText(string $keyword): void
    {
        $text = $this->summaryText();
        $this->assertSame(
            $this->arabic->arSummary($text, '', 20, 1, 1),
            $this->arabic->arSummary($text, $keyword, 20, 1, 1)
        );
    }

    public static function summaryUnknownKeywordProvider(): array
    {
        return [
            'not in the text'      => ['السينما'],
            'part of another word' => ['اليم'],
            'only a stop word'     => ['في'],
            'only spaces'          => ['  '],
        ];
    }

    public function testSummaryHasTheRequestedNumberOfSentences(): void
    {
        $text = $this->summaryText();

        // The text has nine sentences, and all of them are long enough to be ranked.
        foreach ([0, 1, 2, 3, 5, 8, 9, 20] as $number) {
            $expected = min($number, 9);
            foreach (['', 'اليمن', 'الزراعة'] as $keyword) {
                $summary     = $this->arabic->arSummary($text, $keyword, $number, 2, 1);
                $highlighted = $this->arabic->arSummary($text, $keyword, $number, 2, 2);
                $this->assertSame($expected, substr_count($summary, '.'));
                $this->assertSame($expected, substr_count($highlighted, '<mark>'));
            }
        }
    }

    public function testSummaryTakesTheEarlierOfTwoEqualSentences(): void
    {
        $sentence = 'فتح متحف قديم بحي شعبي فقير.';
        $text     = "$sentence $sentence $sentence";
        $this->assertSame("$sentence $sentence", $this->arabic->arSummary($text, '', 2, 2, 1));
        $this->assertSame(
            "<mark>$sentence</mark><mark> $sentence</mark> $sentence",
            $this->arabic->arSummary($text, '', 2, 2, 2)
        );
    }

    private function summaryText(): string
    {
        return 'ربح فريق القدس مباراة كرة القدم ضد فريق بغداد بعد مباراة قوية جدا. '
            . 'زار الوفد موانئ اليمن قبل رحلته الطويلة نحو بحر العرب برفقة خبراء. '
            . 'درس الباحث تاريخ الفنون والإسلام ضمن رسالة قدمها بجامعة دمشق قبل عقد. '
            . 'انضمت فنلندا رسميا نحو حلف NATO بعد مفاوضات قصيرة جرت بمدينة بروكسل. '
            . 'خصصت الوزارة ميزانية كبيرة للتعليم وبناء مدارس جديدة بالقرى البعيدة. '
            . 'عرض المزارعون محاصيل القمح والشعير بمعرض زراعي كبير قرب حدود المدينة. '
            . 'فتح متحف قديم بحي عمالي فقير. غرق عامل صيد قرب جزر بعيدة. '
            . 'يحتفل جمهور فريق القدس بفوز فريق كرة القدم بعد مباراة فريق بغداد.';
    }

    public function testGlyphJoiningRaisesNoDeprecationsOnMixedScriptText(): void
    {
        // PHP 8.5 deprecates ord() on a string that is not exactly one byte long.
        set_error_handler(function ($level, $message) {
            throw new \ErrorException($message, 0, $level);
        }, E_DEPRECATED);

        try {
            $glyphs = $this->arabic->utf8Glyphs('Hello مرحبا 2025');
        } finally {
            restore_error_handler();
        }

        $this->assertSame("Hello \u{0662}\u{0660}\u{0662}\u{0665} \u{FE8E}\u{FE92}\u{FEA3}\u{FEAE}\u{FEE3}", $glyphs);
    }

    public function testGlyphJoiningRespectsExplicitLinesAndTheDigitOption(): void
    {
        // In display order, two joined behs are final beh followed by initial beh.
        $joined = "\u{FE90}\u{FE91}";
        $this->assertSame($joined . "\n\n12", $this->arabic->utf8Glyphs("بب\n\n12", 50, false));
        $this->assertSame($joined . "\n\n١٢", $this->arabic->utf8Glyphs("بب\n\n12", 50, true));
        $this->assertSame("ab\ncd", $this->arabic->utf8Glyphs('ab cd', 4, false));
    }

    public function testGlyphNumbersReadFromLeftToRightInsideArabicText(): void
    {
        // In display order, two joined behs are final beh followed by initial beh.
        $joined = "\u{FE90}\u{FE91}";

        // number as typed => [printed with $hindo = false, printed with $hindo = true]
        $numbers = [
            '15'           => ['15', '١٥'],
            '١٥'           => ['١٥', '١٥'],
            '1,150.50'     => ['1,150.50', '١,١٥٠.٥٠'],
            '١٬١٥٠٫٥٠'     => ['١٬١٥٠٫٥٠', '١٬١٥٠٫٥٠'],
            '0.75'         => ['0.75', '٠.٧٥'],
            '٠٫٧٥'         => ['٠٫٧٥', '٠٫٧٥'],
            '2026/12/31'   => ['2026/12/31', '٢٠٢٦/١٢/٣١'],
            '٢٠٢٦/١٢/٣١'   => ['٢٠٢٦/١٢/٣١', '٢٠٢٦/١٢/٣١'],
            '10:30'        => ['10:30', '١٠:٣٠'],
            '١٠:٣٠:٤٥'     => ['١٠:٣٠:٤٥', '١٠:٣٠:٤٥'],
            '3/4'          => ['3/4', '٣/٤'],
            '٣/٤'          => ['٣/٤', '٣/٤'],
            // The percent sign follows the number, so it is printed on its left.
            '15%'          => ['%15', '%١٥'],
            '١٥٪'          => ['٪١٥', '٪١٥'],
            '12.5%'        => ['%12.5', '%١٢.٥'],
            '١٢٫٥٪'        => ['٪١٢٫٥', '٪١٢٫٥'],
        ];

        foreach ($numbers as $number => $printed) {
            foreach ([false, true] as $hindo) {
                $expected = $printed[(int)$hindo];

                $this->assertSame(
                    "$joined $expected $joined",
                    $this->arabic->utf8Glyphs("بب $number بب", 50, $hindo)
                );
                $this->assertSame("$expected $joined", $this->arabic->utf8Glyphs("بب $number", 50, $hindo));
            }
        }
    }

    public function testGlyphPersianNumbersReadFromLeftToRightInsideArabicText(): void
    {
        $joined = "\u{FE90}\u{FE91}";

        $numbers = [
            '۱۵'         => '۱۵',
            '۱٬۱۵۰٫۵۰'   => '۱٬۱۵۰٫۵۰',
            '۲۰۲۶/۱۲/۳۱' => '۲۰۲۶/۱۲/۳۱',
            '۱۰:۳۰'      => '۱۰:۳۰',
            '۱۲٫۵٪'      => '٪۱۲٫۵',
        ];

        foreach ($numbers as $number => $printed) {
            foreach ([false, true] as $hindo) {
                $this->assertSame(
                    "$joined $printed $joined",
                    $this->arabic->utf8Glyphs("بب $number بب", 50, $hindo)
                );
                $this->assertSame("$printed $joined", $this->arabic->utf8Glyphs("بب $number", 50, $hindo));
            }
        }
    }

    public function testPersianDigitsNeitherStartNorEndAnArabicSegment(): void
    {
        $text = 'بب ۱۲٫۵ بب';

        $this->assertSame([0, strlen($text)], $this->arabic->arIdentify($text));
        $this->assertSame([0, 4], $this->arabic->arIdentify('بب abc ۱۲٫۵٪ def'));
        $this->assertSame([], $this->arabic->arIdentify('۱۲٫۵٪'));

        // A number beside Latin words stays with them.
        foreach (['abc ۱۲ def', 'abc ۱۲٫۵٪ def', '۱۲. PHP'] as $latin) {
            $this->assertSame($latin, $this->arabic->utf8Glyphs($latin, 50, false));
        }
    }

    public function testGlyphNumbersStopAtPunctuationThatIsNotPartOfThem(): void
    {
        $joined = "\u{FE90}\u{FE91}";

        // The end of a sentence or a clause.
        $this->assertSame("$joined .1.5 $joined", $this->arabic->utf8Glyphs('بب 1.5. بب', 50, false));
        $this->assertSame("$joined :١٥ $joined", $this->arabic->utf8Glyphs('بب ١٥: بب', 50, false));
        // Two numbers, not one.
        $this->assertSame("$joined 20 ,10 $joined", $this->arabic->utf8Glyphs('بب 10, 20 بب', 50, false));
        $this->assertSame("$joined 20-10 $joined", $this->arabic->utf8Glyphs('بب 10-20 بب', 50, false));
        $this->assertSame("$joined 20..10 $joined", $this->arabic->utf8Glyphs('بب 10..20 بب', 50, false));
    }

    public function testGlyphLettersDoNotJoinAcrossANumber(): void
    {
        // Two isolated behs, one on each side of the number.
        $this->assertSame('ب1ب', $this->arabic->utf8Glyphs('ب1ب', 50, false));
        $this->assertSame('ب١ب', $this->arabic->utf8Glyphs('ب١ب', 50, false));
    }

    public function testGlyphJoiningCanWrapLinesByTheirPrintedWidth(): void
    {
        // Stands in for dompdf's font metrics: every character is one unit wide, a 'W' three.
        $metrics = $this->fakeFontMetrics();
        $options = ['metrics' => $metrics, 'font' => 'any', 'size' => 1];

        $this->assertSame("ab cd\nef", $this->arabic->utf8GlyphsByWidth('ab cd ef', 5, 'dompdf', $options, false));

        // A word wider than the box is split between characters.
        $this->assertSame("abc\ndef\ng", $this->arabic->utf8GlyphsByWidth('abcdefg', 3, 'dompdf', $options, false));

        // Explicit line breaks are kept.
        $this->assertSame("ab\n\ncd", $this->arabic->utf8GlyphsByWidth("ab\n\ncd", 5, 'dompdf', $options, false));

        // Wide letters take more room, so fewer of them fit on a line.
        $this->assertSame("WW\nab cd", $this->arabic->utf8GlyphsByWidth('WW ab cd', 6, 'dompdf', $options, false));
        $this->assertSame("WW ab\ncd", $this->arabic->utf8Glyphs('WW ab cd', 5, false));
    }

    public function testGlyphWidthIsMeasuredOnTheLinesAsPrinted(): void
    {
        $metrics = $this->fakeFontMetrics();
        $options = ['metrics' => $metrics, 'font' => 'any', 'size' => 1];

        $expected = $this->arabic->utf8Glyphs("بب بب\nبب 12", 50, true);
        $this->assertSame($expected, $this->arabic->utf8GlyphsByWidth('بب بب بب 12', 5, 'dompdf', $options, true));

        // Ar-PHP measures joined glyphs in display order, with the requested digits.
        $this->assertContains($this->arabic->utf8Glyphs('بب بب', 50, true), $metrics->seen);
        $this->assertContains($this->arabic->utf8Glyphs('بب 12', 50, true), $metrics->seen);
        foreach ($metrics->seen as $line) {
            $this->assertStringNotContainsString('ب', $line);
            $this->assertStringNotContainsString('1', $line);
        }
    }

    public function testGlyphWidthCanBeMeasuredWithGd(): void
    {
        if (!function_exists('imagettfbbox')) {
            $this->markTestSkipped('GD with FreeType support is not available.');
        }

        // One of the sentences from issue #69
        $text    = 'يوجد ملفات ناقصه من ملف قم بأكمال الملفات ثم قم بإعاده الفحص مره أخري ولا تنسي ان تتصل بي لتخبرني';
        $options = ['font' => __DIR__ . '/../examples/fonts/Amiri-Regular.ttf', 'size' => 20];

        $lines = explode("\n", $this->arabic->utf8GlyphsByWidth($text, 300, 'gd', $options));

        $this->assertGreaterThan(1, count($lines));
        foreach ($lines as $line) {
            $box = imagettfbbox(20, 0, $options['font'], $line);
            $x   = [$box[0], $box[2], $box[4], $box[6]];
            $this->assertLessThanOrEqual(300, max($x) - min($x));
        }

        $this->expectException(\RuntimeException::class);
        $this->arabic->utf8GlyphsByWidth($text, 300, 'gd', ['font' => __DIR__ . '/no-such-font.ttf', 'size' => 20]);
    }

    public function testGlyphWidthRejectsUnsupportedRenderers(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->arabic->utf8GlyphsByWidth('ab', 10, 'tcpdf', ['font' => 'any', 'size' => 10]);
    }

    public function testGlyphWidthRejectsMissingOptionsAndBadWidths(): void
    {
        $options = ['metrics' => $this->fakeFontMetrics(), 'font' => 'any', 'size' => 1];

        $cases = [
            [0, $options],
            [-5, $options],
            [10, ['font' => 'any', 'size' => 1]],
            [10, ['metrics' => 'not metrics', 'font' => 'any', 'size' => 1]],
            [10, ['metrics' => $options['metrics'], 'font' => 'any', 'size' => 0]],
        ];

        foreach ($cases as $case) {
            try {
                $this->arabic->utf8GlyphsByWidth('ab', $case[0], 'dompdf', $case[1]);
                $this->fail('An InvalidArgumentException was expected.');
            } catch (\InvalidArgumentException $e) {
                $this->assertNotSame('', $e->getMessage());
            }
        }
    }

    private function fakeFontMetrics()
    {
        return new class {
            public $seen = [];

            public function getTextWidth($text, $font, $size)
            {
                $this->seen[] = $text;

                return (mb_strlen($text) + 2 * substr_count($text, 'W')) * $size;
            }
        };
    }

    public function testKeyboardLayoutSwapsPreserveUnmappedCharacters(): void
    {
        $this->assertSame('gH🙂', $this->arabic->swapAf('لأ🙂'));
        $this->assertSame('🙂', $this->arabic->swapFa('🙂'));
        $this->assertSame('gH🙂', $this->arabic->swapAf('لأ🙂'));
    }

    /** @dataProvider greatCircleBearings */
    public function testQiblaUsesTheCorrectCompassQuadrant($lat, $lon, $expected): void
    {
        $this->arabic->setSalatLocation($lat, $lon);
        $this->assertEqualsWithDelta($expected, $this->arabic->getQibla(), 0.05);
    }

    public static function greatCircleBearings(): array
    {
        // Initial great-circle bearings to the Kaaba, in degrees clockwise from north.
        return [
            'New York, northeast' => [40.7128, -74.0060, 58.48],
            'Sydney, west-northwest' => [-33.8688, 151.2093, 277.50],
        ];
    }

    /** @dataProvider asrTimes */
    public function testAsrWhereTheSunIsNorthOfTheCity($lat, $lon, $zone, $date, $school, $expected): void
    {
        list($year, $month, $day) = explode('-', $date);

        $this->arabic->setSalatLocation($lat, $lon, $zone);
        $this->arabic->setSalatDate($month, $day, $year);
        $this->arabic->setSalatConf($school);

        $times = $this->arabic->getPrayTime();

        $this->assertEqualsWithDelta($this->toMinutes($expected), $this->toMinutes($times[3]), 5, "Asr is $times[3]");
    }

    public static function asrTimes(): array
    {
        // Moments when the shadow equals its length at noon plus one (Shafi) or two (Hanafi) lengths of the object.
        return [
            'Sanaa, sun just north of it' => [15.37, 44.19, 3, '2027-06-21', 'Shafi', '15:30'],
            'Kuala Lumpur, Shafi' => [3.14, 101.69, 8, '2027-06-21', 'Shafi', '16:42'],
            'Kuala Lumpur, Hanafi' => [3.14, 101.69, 8, '2027-06-21', 'Hanafi', '17:41'],
            'Jakarta, Shafi' => [-6.21, 106.85, 7, '2027-07-21', 'Shafi', '15:21'],
            'Jakarta, Hanafi' => [-6.21, 106.85, 7, '2027-07-21', 'Hanafi', '16:15'],
            'Sydney, summer' => [-33.87, 151.21, 10, '2027-01-15', 'Shafi', '15:49'],
            'Sydney, winter, Shafi' => [-33.87, 151.21, 10, '2027-07-21', 'Shafi', '14:49'],
            'Sydney, winter, Hanafi' => [-33.87, 151.21, 10, '2027-07-21', 'Hanafi', '15:30'],
            'Makkah, sun overhead' => [21.42, 39.83, 3, '2027-05-28', 'Shafi', '15:32'],
            'Damascus, sun to the south' => [33.52, 36.31, 3, '2027-06-21', 'Shafi', '16:21'],
        ];
    }

    public function testPrayerTimesNeverShowSixtyMinutes(): void
    {
        $this->arabic->setSalatLocation(33.52, 36.31, 3);

        for ($day = gmmktime(0, 0, 0, 1, 1, 2027); gmdate('Y', $day) == 2027; $day += 86400) {
            $this->arabic->setSalatDate(gmdate('n', $day), gmdate('j', $day), 2027);
            $times = $this->arabic->getPrayTime();

            foreach (array_slice($times, 0, 9) as $time) {
                $this->assertMatchesRegularExpression('/^(1?\d|2[0-3]):[0-5]\d$/', $time, gmdate('Y-m-d', $day));
            }
        }
    }

    private function toMinutes($time)
    {
        $this->assertMatchesRegularExpression('/^\d+:\d\d$/', $time);
        list($hours, $minutes) = explode(':', $time);

        return 60 * $hours + $minutes;
    }
}
