<?php

namespace ArPHP\I18N\Test;

use ArPHP\I18N\Arabic;
use PHPUnit\Framework\TestCase;

final class AlaLcRomanizationTest extends TestCase
{
    /** @dataProvider readings */
    public function testPublicRomanization($source, $expected, array $words = [])
    {
        $arabic = new Arabic();
        $this->assertSame($expected, $arabic->romanizeAlaLc($source, $words));
    }

    public static function readings()
    {
        $end = ['keepEnding' => true];
        $cap = ['capitalize' => true];
        $name = ['personalName' => true];
        return [
            'consonant table' => ['ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي',
                'b t th j ḥ kh d dh r z s sh ṣ ḍ ṭ ẓ ‘ gh f q k l m n h w y'],
            'Persian and Maghribi letters' => ['پ چ ژ گ ڴ ڤ ۋ ڥ ڢ ڧ', 'p ch zh g ñ v v v f q'],
            'regional cheh' => ['چَا چَا', 'chā zhā', [1 => ['cheh' => 'zh']]],
            'two readings of one spelling' => ['عِلْم عَلَم', '‘ilm ‘alam'],
            'unwritten short vowels stay unspecified' => ['علم', '‘lm'],
            'consonantal waw and ya' => ['وَضْع عِوَض دَلْو يَد حِيَل طَهْي', 'waḍ‘ ‘iwaḍ dalw yad ḥiyal ṭahy'],
            'long vowels' => ['كِتَاب صُورَة جِيل', 'kitāb ṣūrah jīl'],
            'diphthongs' => ['أَوْج نَوْم لَوْ أَيْسَر شَيْخ عَيْنَيْ', 'awj nawm law aysar shaykh ‘aynay'],
            'final dotless ya with explicit sukun' => ['عَيْنَىْ', '‘aynay'],
            'final dotless ya after kasrah' => ['فِى', 'fī'],
            'plural silent alif' => ['فَعَلُوا دَعَوْا', 'fa‘alū da‘aw'],
            'pronounced alif after vocalized waw' => ['هَوَا', 'hawā'],
            'orthographic waw' => ['أُولَٰئِكَ أُوقِيَّة', 'ulā’ika ūqīyah'],
            'letter alif and final maqsura' => ['رِضَا مُصْطَفَى حَتَّى كُبْرَى', 'riḍā muṣṭafá ḥattá kubrá'],
            'superscript alif on maqsura' => ['مُوسَىٰ', 'mūsá'],
            'medial superscript alif' => ['رَحْمَٰن', 'raḥmān'],
            'nisbah in both genders' => ['الْمِصْرِيُّ الْمِصْرِيَّةُ', 'al-miṣrī al-miṣrīyah'],
            'taa marbutah after long alif' => ['صَلَاة مِرْآة', 'ṣalāh mir’āh'],
            'construct and title capitalization' => ['وِزَارَةُ التَّرْبِيَةِ', 'Wizārat al-Tarbiyah',
                [0 => ['construct' => true, 'capitalize' => true], 1 => $cap]],
            'definite noun and agreeing adjective' => ['الرِّسَالَةُ الْبَهِيَّةُ', 'al-risālah al-bahīyah'],
            'initial hamzah' => ['أَسَد أُنْس إِذَا', 'asad uns idhā'],
            'medial and final hamzah' => ['مَسْأَلَة مُؤْتَمَر دَائِم جُزْء', 'mas’alah mu’tamar dā’im juz’'],
            'seated final hamzah with verb ending' => ['مَلَأَ خَطِئَ', 'mala’a khaṭi’a', [$end, $end]],
            'decomposed hamzah above and below' => ["أَسَد إِيمَان مُؤْتَمَر دَائِم", 'asad īmān mu’tamar dā’im'],
            'article and waslah' => ['ٱلْأَصْل وَٱلْأَصْل ٱقْتَنَتْهَا', 'al-aṣl wa-al-aṣl iqtanatʹhā'],
            'prefix followed by waslah' => ['بِٱهْتِمَام', 'bi-ihtimām', [['prefixes' => ['bi']]]],
            'maddah' => ['آلَة الْآدَاب تَآلِيف مَآثِر خُلَفَآء', 'ālah al-ādāb ta’ālīf ma’āthir khulafā’'],
            'decomposed maddah' => ['آلَة', 'ālah'],
            'shadda on waw' => ['عَدُوّ قُوَّة جَوّ صَوَّرَ', '‘adūw qūwah jaww ṣawwara', [3 => $end]],
            'shadda on ya' => ['أَيَّام سَيِّد قُصَيّ', 'ayyām sayyid quṣayy'],
            'shadda on a digraph' => ['الْكَشَّاف', 'al-kashshāf'],
            'taa marbutah with verse ending' => ['مَدْرَسَةٌ مِائَةٌ', 'madrasatun mi’atun', [$end, $end]],
            'ordinary tanwin and support alif' => ['كِتَابٌ كِتَابٍ كِتَابًا كِتَاباً', 'kitāb kitāb kitāb kitāb'],
            'defective noun with retained tanwin' => ['قَاضٍ مَعْنًى مَعْنىً', 'qāḍin ma‘nan ma‘nan', [$end, $end, $end]],
            'written defective ending and explicit pause' => ['مَعْنًى مَعْنًى', 'ma‘nan ma‘ná', [1 => ['keepEnding' => false]]],
            'adverbial tanwin' => ['طَبْعًا فَجْأَةً', 'ṭab‘an faj’atan', [$end, $end]],
            'verse case and ordinary pause' => ['بَيْتٌ بَيْتٌ', 'baytun bayt', [$end]],
            'verb ending' => ['مَنْ وَلِيَ مِصْرَ', 'man waliya Miṣr', [1 => $end, 2 => $cap]],
            'pronoun suffix in context and pause' => ['حَيَاتُهُ وَعَصْرُهُ', 'ḥayātuhu wa-‘aṣruh',
                [$end, ['prefixes' => ['wa']]]],
            'demonstratives' => ['هَذَا هَذِهِ ذَلِكَ', 'hādhā hādhihi dhālika'],
            'inseparable prefixes and lexical initials' => ['وَمَعَهُ وَضْع بَيْت فَاعِل', 'wa-ma‘ahu waḍ‘ bayt fā‘il',
                [['prefixes' => ['wa'], 'keepEnding' => true]]],
            'compound prefix and initial hamzah' => ['فَبِأَمْرِهِ', 'fa-bi-amrihi', [['prefixes' => ['fa', 'bi'], 'keepEnding' => true]]],
            'special conjunctions' => ['مِمَّا مِمَّنْ', 'mimmā mimman'],
            'common readings without supplied vowels' => ['أنا إلى على حتى ذو إذا', 'anā ilá ‘alá ḥattá dhū idhā'],
            'ordinary and contracted article' => ['بِالتَّمَام وَالْكَمَال لِلشِّرْبِينِيّ', 'bi-al-tamām wa-al-kamāl lil-Shirbīnī',
                [2 => $cap]],
            'stacked article prefixes' => ['وَبِالْبَيْتِ وَلِلْبَيْتِ', 'wa-bi-al-bayt wa-lil-bayt'],
            'contracted article before root lam' => ['لِلُّغَةِ', 'lil-lughah'],
            'explicit li with article' => ['لِلطِّبِّ', 'lil-ṭibb', [['prefixes' => ['li']]]],
            'lexical lam carries a vowel' => ['وَالِد فَالِق', 'wālid fāliq'],
            'article before both sun and moon letters' => ['الشَّمْس وَالْقَمَر', 'al-shams wa-al-qamar'],
            'retains final long vowel before article' => ['إِلَى الْآنِ', 'ilá al-ān'],
            'uppercase macron and lowercase article' => ['الْآلُوسِيّ', 'al-Ālūsī', [$cap]],
            'defectively written long vowels in names' => ['إبرهيم داؤد', 'Ibrāhīm Dā’ūd'],
            'digraph disambiguation' => ['أَدْهَم أَكْرَمَتْهَا ذَهَب', 'Adʹham akramatʹhā dhahab', [$cap]],
            'final-form mark in middle of a word' => ["قَلْعَﻪجِي", 'Qal‘ahʹjī', [$cap]],
            'natural break before standalone hamzah' => ['عِﺐْء', '‘ib’'],
            'explicit nonjoining boundary' => ["شَيْخ‌زَادَه", 'Shaykhʹzādah', [$cap]],
            'foreign word in Arabic script' => ['جَارْمَانُوس', 'Jārmānūs', [$cap]],
            'divine name and spellings' => ['ﷲ بِاللَّهِ لِلَّهِ بِسْمِ ٱللَّهِ', 'Allāh billāh lillāh bismillāh'],
            'preserves distinct word across tab' => ["بِسْمِ\tالله", "bism\tAllāh"],
            'does not contract a different vocalization' => ['بَسَمَ الله', 'basam Allāh'],
            'personal-name forms from rule 24' => ['طه يس يسن عمرو بهجة بهجت', 'Ṭāhā Yāsīn Yāsīn ‘Amr Bahjat Bahjat',
                [$name, $name, $name, $name, $name, $name]],
            'capitalized common noun stays a noun' => ['بَهْجَة', 'Bahjah', [$cap]],
            'ibn and distinct coffee reading' => ['ابن بن بُنّ', 'ibn ibn bunn'],
            'modern joined North African name' => ['بنعَبْد الله', 'Bin-‘Abd Allāh', [['prefixes' => ['bin'], 'personalName' => true]]],
            'one hundred in both spellings and in construct' => ['مائة مئة مِائَةُ', 'mi’ah mi’ah mi’at', [2 => ['construct' => true]]],
            'Arabic readings for unpointed homographs' => ['علم / علم', '‘ilm / ‘alam',
                [['vocalized' => 'عِلْم'], ['vocalized' => 'عَلَم']]],
            'Arabic readings and cataloguing context together' => ['وزارة التربية', 'Wizārat al-Tarbiyah',
                [['vocalized' => 'وِزَارَة', 'construct' => true, 'capitalize' => true],
                 ['vocalized' => 'التَّرْبِيَة', 'capitalize' => true]]],
            'equivalent spelling with decomposed seat' => ['مُؤتمر', 'mu’tamar', [['vocalized' => 'مُؤْتَمَر']]],
            'unpointed homographs with explicit readings' => ['علم / علم', '‘ilm / ‘alam', [0 => '‘ilm', 1 => '‘alam']],
            'numbers and Latin do not count as Arabic words' => ["ID ٢: علم\nعلم", "ID ٢: ‘ilm\n‘alam", ['‘ilm', '‘alam']],
            'preserves layout punctuation numerals and other scripts' => [" \tكَتَبَ،  نُور؟\nML ١٢3 東京", " \tkatab،  nūr؟\nML ١٢3 東京"],
            'logical-order presentation forms and tatweel' => ['ﺍﻟﺸَّﻤْﺲ كِـتَاب', 'al-shams kitāb'],
            'plain lam-alif ligature' => ['صَﻼة', 'ṣalāh'],
            'empty and non-Arabic' => ['', ''],
            'non-Arabic text' => ["R&D\t2026\n", "R&D\t2026\n"],
        ];
    }

    public function testAr2enAlaLcCapitalizesByDefault()
    {
        $arabic = new Arabic();
        $this->assertSame('Kitāb Ṣūrah Jīl', $arabic->ar2en('كِتَاب صُورَة جِيل', 'ALA-LC'));
        $this->assertSame('‘Ilm al-Ālūsī', $arabic->ar2en('عِلْم الْآلُوسِيّ', 'ALA-LC'));
        $this->assertSame('Bism Allāh', $arabic->ar2en('بِسْمِ ٱللَّهِ', 'ALA-LC'));
    }

    public function testOtherModesRetainTheirExistingResults()
    {
        $arabic = new Arabic();
        $this->assertSame('al-Shams', $arabic->ar2en('الشَّمْس', 'ALA-LC'));
        foreach (['UNGEGN', 'UNGEGN+', 'RJGC', 'SES'] as $mode) {
            $this->assertSame("Ash-Sha'ams", $arabic->ar2en('الشَّمْس', $mode));
        }
        $this->assertSame("Al-ša'ams", $arabic->ar2en('الشَّمْس', 'ISO233'));
        $this->assertSame($arabic->ar2en('الشَّمْس', 'UNGEGN'), $arabic->ar2en('الشَّمْس'));
    }

    /** @dataProvider invalidInputs */
    public function testInvalidInputIsRejected($source, array $words)
    {
        $this->expectException(\InvalidArgumentException::class);
        (new Arabic())->romanizeAlaLc($source, $words);
    }

    public static function invalidInputs()
    {
        return [
            'malformed input' => ["\xff", []],
            'malformed reading' => ['بيت', ["\xff"]],
            'different word in Arabic reading' => ['بيت', [['vocalized' => 'كِتَاب']]],
            'different seat is a different spelling' => ['سَأَلَ', [['vocalized' => 'سَالَ']]],
            'reading with punctuation' => ['بيت', [['vocalized' => 'بَيْت!']]],
            'malformed Arabic reading' => ['بيت', [['vocalized' => "\xff"]]],
            'wrong index' => ['بيت', [1 => 'bayt']],
            'negative index' => ['بيت', [-1 => 'bayt']],
            'unknown option' => ['بيت', [['constructState' => true]]],
            'wrong flag type' => ['بيت', [['construct' => 'yes']]],
            'unsupported cheh' => ['چ', [['cheh' => 'j']]],
            'unrecognized prefix' => ['بيت', [['prefixes' => ['foo']]]],
            'prefix does not match' => ['بيت', [['prefixes' => ['wa']]]],
            'prefix consumes entire word' => ['و', [['prefixes' => ['wa']]]],
        ];
    }
}

