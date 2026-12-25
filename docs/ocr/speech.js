// Adapted from oddadmix/tiny-voca-arabic-code-switching and Dizione (Apache-2.0). See licenses.html.
const speechData={"symbols": ["<pad>", "<bos>", "<eos>", "<sp>", "<unk>", ",", ".", "?", "!", ";", ":", "…", "b", "d", "dʒ", "dˤ", "f", "h", "j", "k", "l", "lˤ", "m", "n", "q", "r", "s", "sˤ", "t", "tˤ", "w", "x", "z", "ð", "ðˤ", "ħ", "ɣ", "ʃ", "ʔ", "ʕ", "θ", "p", "ɡ", "v", "ʒ", "ŋ", "ɹ", "tʃ", "ɾ", "a", "i", "u", "aː", "iː", "uː", "ɑ", "ɑː", "ə", "ɐ", "ɚ", "ᵻ", "ɪ", "ɛ", "æ", "ʌ", "ɔ", "ɔː", "ʊ", "ɜː", "eɪ", "aɪ", "ɔɪ", "oʊ", "aʊ", "iə", "oː", "ɑːɹ", "ɔːɹ", "oːɹ", "ɪɹ", "ɛɹ", "ʊɹ", "aɪɚ", "aɪə", "əl", "n̩"], "CONS": {"ء": "ʔ", "أ": "ʔ", "إ": "ʔ", "ؤ": "ʔ", "ئ": "ʔ", "ب": "b", "ت": "t", "ث": "θ", "ج": "dʒ", "ح": "ħ", "خ": "x", "د": "d", "ذ": "ð", "ر": "r", "ز": "z", "س": "s", "ش": "ʃ", "ص": "sˤ", "ض": "dˤ", "ط": "tˤ", "ظ": "ðˤ", "ع": "ʕ", "غ": "ɣ", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "j", "ة": "t"}, "LEXICON": {"هذا": "haːðaː", "هذه": "haːðihi", "هذان": "haːðaːni", "هذين": "haːðajni", "هؤلاء": "haːʔulaːʔi", "ذلك": "ðaːlika", "ذلكم": "ðaːlikum", "تلك": "tilka", "لكن": "laːkin", "لكنه": "laːkinnahu", "لكنها": "laːkinnahaː", "لكنني": "laːkinnaniː", "لكني": "laːkinniː", "أولئك": "ʔulaːʔika", "هكذا": "haːkaðaː", "الله": "ʔallˤaːh", "والله": "wallˤaːhi", "بالله": "billaːhi", "لله": "lillaːhi", "الرحمن": "ʔarraħmaːn", "إله": "ʔilaːh", "طه": "tˤaːhaː", "داود": "daːwuːd", "عمرو": "ʕamr", "مئة": "miʔa", "مائة": "miʔa"}, "ONES": ["صفر", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"], "TEENS": ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"], "TENS": ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], "HUNDREDS": ["", "مائة", "مئتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"]};
const special={"PHP":[[["p",0],["iː",2],["eɪ",0],["tʃ",0],["p",0],["iː",1]]],"JavaScript":[[["dʒ",0],["ɑː",1],["v",0],["ə",0],["s",0],["k",0],["ɹ",0],["ɪ",2],["p",0],["t",0]]],"Python":[[["p",0],["aɪ",1],["θ",0],["ɑː",0],["n",0]]],"HTML":[[["eɪ",2],["tʃ",0],["t",0],["iː",2],["ɛ",0],["m",0],["ɛ",1],["l",0]]],"Google":[[["ɡ",0],["uː",1],["ɡ",0],["əl",0]]],"GPT":[[["dʒ",0],["iː",2],["p",0],["iː",2],["t",0],["iː",1]]],"ChatGPT":[[["tʃ",0],["æ",1],["t",0],["dʒ",0],["iː",2],["p",0],["iː",2],["t",0],["iː",1]]],"Microsoft":[[["m",0],["aɪ",2],["k",0],["ɹ",0],["oʊ",0],["s",0],["ɔ",1],["f",0],["t",0]]],"Excel":[[["ɛ",0],["k",0],["s",0],["ɛ",1],["l",0]]],"WhatsApp":[[["w",0],["ʌ",1],["t",0],["s",0],["æ",0],["p",0]]],"OpenAI":[[["oʊ",1],["p",0],["ə",0],["n",0],["aɪ",1]]],"GitHub":[[["ɡ",0],["ɪ",1],["t",0],["h",0],["ʌ",0],["b",0]]],"Zoom":[[["z",0],["uː",1],["m",0]]],"email":[[["iː",1],["m",0],["eɪ",0],["l",0]]],"meeting":[[["m",0],["iː",1],["ɾ",0],["ɪ",0],["ŋ",0]]],"link":[[["l",0],["ɪ",1],["ŋ",0],["k",0]]],"AI":[[["eɪ",2],["aɪ",1]]],"API":[[["eɪ",2],["p",0],["iː",0],["aɪ",1]]],"USB":[[["j",0],["uː",2],["ɛ",0],["s",0],["b",0],["iː",1]]],"CPU":[[["s",0],["iː",2],["p",0],["iː",0],["j",0],["uː",1]]],"GPU":[[["dʒ",0],["iː",2],["p",0],["iː",2],["j",0],["uː",1]]],"SQL":[[["ɛ",2],["s",0],["k",0],["j",0],["uː",0],["ɛ",1],["l",0]]],"PDF":[[["p",0],["iː",2],["d",0],["iː",0],["ɛ",1],["f",0]]],"ONNX":[[["oʊ",2],["ɛ",2],["n",0],["ɛ",2],["n",0],["ɛ",1],["k",0],["s",0]]],"WASM":[[["d",0],["ʌ",2],["b",0],["əl",0],["j",0],["uː",0],["eɪ",2],["ɛ",2],["s",0],["ɛ",1],["m",0]]],"iPhone":[[["aɪ",1],["f",0],["oʊ",0],["n",0]]],"Windows":[[["w",0],["ɪ",1],["n",0],["d",0],["oʊ",0],["z",0]]],"WiFi":[[["w",0],["aɪ",1],["f",0],["aɪ",0]]],"Bluetooth":[[["b",0],["l",0],["uː",1],["t",0],["uː",0],["θ",0]]],"SMS":[[["ɛ",2],["s",0],["ɛ",0],["m",0],["ɛ",1],["s",0]]],"URL":[[["j",0],["uː",2],["ɑː",0],["ɹ",0],["ɛ",1],["l",0]]],"HTTP":[[["eɪ",2],["tʃ",0],["t",0],["iː",2],["t",0],["iː",0],["p",0],["iː",1]]],"HTTPS":[[["eɪ",2],["tʃ",0],["t",0],["iː",2],["t",0],["iː",2],["p",0],["iː",2],["ɛ",1],["s",0]]],"CSS":[[["s",0],["iː",2],["ɛ",2],["s",0],["ɛ",1],["s",0]]],"Android":[[["æ",1],["n",0],["d",0],["ɹ",0],["ɔɪ",0],["d",0]]],"YouTube":[[["j",0],["uː",1],["t",0],["uː",0],["b",0]]],"Teams":[[["t",0],["iː",1],["m",0],["z",0]]],"PowerPoint":[[["p",0],["aʊ",1],["ɚ",0],["p",0],["ɔɪ",2],["n",0],["t",0]]],"JSON":[[["dʒ",0],["eɪ",1],["s",0],["ə",0],["n",0]]],"Chat":[[["tʃ",0],["æ",1],["t",0]]],"Java":[[["dʒ",0],["ɑː",1],["v",0],["ə",0]]],"team":[[["t",0],["iː",1],["m",0]]],"ICARDA":[[["ɪ",0],["k",0],["ɑːɹ",1],["d",0],["ə",0]]],"Web":[[["w",0],["ɛ",1],["b",0]]],"Safari":[[["s",0],["ə",0],["f",0],["ɑː",1],["ɹ",0],["i",0]]],"MacBook":[[["m",0],["æ",1],["k",0],["b",0],["ʊ",0],["k",0]]],"Word":[[["w",0],["ɜː",1],["d",0]]],"Outlook":[[["aʊ",1],["t",0],["l",0],["ʊ",0],["k",0]]],"@a":[[["eɪ",1]]],"@b":[[["b",0],["iː",1]]],"@c":[[["s",0],["iː",1]]],"@d":[[["d",0],["iː",1]]],"@e":[[["iː",1]]],"@f":[[["ɛ",1],["f",0]]],"@g":[[["dʒ",0],["iː",1]]],"@h":[[["eɪ",1],["tʃ",0]]],"@i":[[["aɪ",1]]],"@j":[[["dʒ",0],["eɪ",1]]],"@k":[[["k",0],["eɪ",1]]],"@l":[[["ɛ",1],["l",0]]],"@m":[[["ɛ",1],["m",0]]],"@n":[[["ɛ",1],["n",0]]],"@o":[[["oʊ",1]]],"@p":[[["p",0],["iː",1]]],"@q":[[["k",0],["j",0],["uː",1]]],"@r":[[["ɑːɹ",1]]],"@s":[[["ɛ",1],["s",0]]],"@t":[[["t",0],["iː",1]]],"@u":[[["j",0],["uː",1]]],"@v":[[["v",0],["iː",1]]],"@w":[[["d",0],["ʌ",1],["b",0],["əl",0],["j",0],["uː",0]]],"@x":[[["ɛ",1],["k",0],["s",0]]],"@y":[[["w",0],["aɪ",1]]],"@z":[[["z",0],["iː",1]]],"@0":[[["z",0],["iə",1],["ɹ",0],["oʊ",0]]],"@1":[[["w",0],["ʌ",2],["n",0]]],"@2":[[["t",0],["uː",1]]],"@3":[[["θ",0],["ɹ",0],["iː",1]]],"@4":[[["f",0],["oːɹ",1]]],"@5":[[["f",0],["aɪ",1],["v",0]]],"@6":[[["s",0],["ɪ",1],["k",0],["s",0]]],"@7":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"@8":[[["eɪ",1],["t",0]]],"@9":[[["n",0],["aɪ",1],["n",0]]],"0":[[["z",0],["iə",1],["ɹ",0],["oʊ",0]]],"1":[[["w",0],["ʌ",2],["n",0]]],"2":[[["t",0],["uː",1]]],"3":[[["θ",0],["ɹ",0],["iː",1]]],"4":[[["f",0],["oːɹ",1]]],"5":[[["f",0],["aɪ",1],["v",0]]],"6":[[["s",0],["ɪ",1],["k",0],["s",0]]],"7":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"8":[[["eɪ",1],["t",0]]],"9":[[["n",0],["aɪ",1],["n",0]]],"10":[[["t",0],["ɛ",1],["n",0]]],"11":[[["ɪ",0],["l",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"12":[[["t",0],["w",0],["ɛ",1],["l",0],["v",0]]],"13":[[["θ",0],["ɜː",0],["t",0],["iː",1],["n",0]]],"14":[[["f",0],["oːɹ",0],["t",0],["iː",1],["n",0]]],"15":[[["f",0],["ɪ",0],["f",0],["t",0],["iː",1],["n",0]]],"16":[[["s",0],["ɪ",0],["k",0],["s",0],["t",0],["iː",1],["n",0]]],"17":[[["s",0],["ɛ",0],["v",0],["ə",0],["n",0],["t",0],["iː",1],["n",0]]],"18":[[["eɪ",0],["t",0],["iː",1],["n",0]]],"19":[[["n",0],["aɪ",0],["n",0],["t",0],["iː",1],["n",0]]],"20":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]]],"21":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"22":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["t",0],["uː",1]]],"23":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"24":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["f",0],["oːɹ",1]]],"25":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"26":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"27":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"28":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["eɪ",1],["t",0]]],"29":[[["t",0],["w",0],["ɛ",1],["n",0],["t",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"30":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]]],"31":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"32":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["t",0],["uː",1]]],"33":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"34":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["f",0],["oːɹ",1]]],"35":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"36":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"37":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"38":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["eɪ",1],["t",0]]],"39":[[["θ",0],["ɜː",1],["ɾ",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"40":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]]],"41":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"42":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["t",0],["uː",1]]],"43":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"44":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["f",0],["oːɹ",1]]],"45":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"46":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"47":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"48":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["eɪ",1],["t",0]]],"49":[[["f",0],["ɔːɹ",1],["ɾ",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"50":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]]],"51":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"52":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["t",0],["uː",1]]],"53":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"54":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["f",0],["oːɹ",1]]],"55":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"56":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"57":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"58":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["eɪ",1],["t",0]]],"59":[[["f",0],["ɪ",1],["f",0],["t",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"60":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]]],"61":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"62":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["t",0],["uː",1]]],"63":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"64":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["f",0],["oːɹ",1]]],"65":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"66":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"67":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"68":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["eɪ",1],["t",0]]],"69":[[["s",0],["ɪ",1],["k",0],["s",0],["t",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"70":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]]],"71":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"72":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["t",0],["uː",1]]],"73":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"74":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["f",0],["oːɹ",1]]],"75":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"76":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"77":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"78":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["eɪ",1],["t",0]]],"79":[[["s",0],["ɛ",1],["v",0],["ə",0],["n",0],["t",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"80":[[["eɪ",1],["ɾ",0],["i",0]]],"81":[[["eɪ",1],["ɾ",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"82":[[["eɪ",1],["ɾ",0],["i",0]],[["t",0],["uː",1]]],"83":[[["eɪ",1],["ɾ",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"84":[[["eɪ",1],["ɾ",0],["i",0]],[["f",0],["oːɹ",1]]],"85":[[["eɪ",1],["ɾ",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"86":[[["eɪ",1],["ɾ",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"87":[[["eɪ",1],["ɾ",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"88":[[["eɪ",1],["ɾ",0],["i",0]],[["eɪ",1],["t",0]]],"89":[[["eɪ",1],["ɾ",0],["i",0]],[["n",0],["aɪ",1],["n",0]]],"90":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]]],"91":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["w",0],["ʌ",2],["n",0]]],"92":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["t",0],["uː",1]]],"93":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["θ",0],["ɹ",0],["iː",1]]],"94":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["f",0],["oːɹ",1]]],"95":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["f",0],["aɪ",1],["v",0]]],"96":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["s",0],["ɪ",1],["k",0],["s",0]]],"97":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["s",0],["ɛ",1],["v",0],["ə",0],["n",0]]],"98":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["eɪ",1],["t",0]]],"99":[[["n",0],["aɪ",1],["n",0],["t",0],["i",0]],[["n",0],["aɪ",1],["n",0]]]};
const {symbols,CONS,LEXICON,ONES,TEENS,TENS,HUNDREDS}=speechData;
const int=(a,d=[1,a.length])=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),d);
const scalar=x=>new ort.Tensor('float32',Float32Array.of(x),[1]);
const session=async name=>ort.InferenceSession.create(await unpack(name+'.onnx.gz'),{executionProviders:['wasm']});
let tts;
function cardinal(n){
 if(n<10)return ONES[n];
 if(n<20)return TEENS[n-10];
 if(n<100)return (n%10?ONES[n%10]+' و':'')+TENS[Math.floor(n/10)];
 if(n<1000)return HUNDREDS[Math.floor(n/100)]+(n%100?' و'+cardinal(n%100):'');
 for(const [v,s,d,p] of [[1e9,'مليار','ملياران','مليارات'],[1e6,'مليون','مليونان','ملايين'],[1000,'ألف','ألفان','آلاف']]){
   if(n<v)continue;
   const k=Math.floor(n/v);
   return (k===1?s:k===2?d:cardinal(k)+' '+(k<=10?p:s))+(n%v?' و'+cardinal(n%v):'');
 }
}
function normalizeText(s){
 const digits=a=>[...a].map(x=>ONES[+x]).join(' ');
 return s.normalize('NFKC').replace(/ـ(?!\s*[A-Za-z0-9])/g,'').replace(/ـ(?=[A-Za-z])/g,'ـ ').replace(/’/g,"'").replace(/(?<=[A-Za-z])\.(?=[A-Za-z])/g,' dot ').replace(/\+\+/g,' plus plus ').replace(/(?<=[a-zA-Z0-9])-(?=[A-Za-z0-9])/g,' ').replace(/([ء-ي])([A-Za-z])/g,'$1 $2').replace(/([A-Za-z])([ء-ي])/g,'$1 $2').replace(/ی/g,'ي').replace(/ک/g,'ك').replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)%16)
 .replace(/(\d)[٬,](?=\d{3}(?!\d))/g,'$1').replace(/(-?)(\d+)(?:[.٫](\d+))?([٪%]?)/g,(v,m,n,f,p,offset,all)=>/[A-Za-z]\s?$/.test(all.slice(0,offset))||/^[A-Za-z]/.test(all.slice(offset+v.length))?v.replace('.',' point '):' '+(m?'سالب ':'')+(n.length>12||/^0./.test(n)?digits(n):cardinal(+n))+(f?' فاصلة '+digits(f):'')+(p?' في المائة':'')+' ')
 .replace(/[^a-zA-Z0-9'ء-غـف-ْٰٱ،؛؟,.;:!…?\n ]/gu,' ').replace(/ +/g,' ').trim();
}
function segments(text,max){
 const result=[];
 for(const line of text.split(/\n+|(?<=[.؟!?؛…])/u)){
  let s='';
  for(const word of line.trim().split(/\s+/)){
   if(word.length>max)throw Error('كلمة طويلة جداً. راجع المسافات في النص.');
   if(s.length+word.length+1>max&&s){result.push(s);s=''}
   s+=(s?' ':'')+word;
  }
  if(s)result.push(s);
 }
 return result.filter(s=>/[a-zA-Zء-غف-ي]/.test(s));
}
// Arabic pronunciation rules and syllable stress adapted from tiny-voca-arabic.
const shortV={'َ':'a','ُ':'u','ِ':'i'},tan={'ً':'a','ٌ':'u','ٍ':'i'};
const vowel=p=>['a','i','u','ɑ','aː','iː','uː','ɑː'].includes(p);
function wordPhones(word,first,atBoundary,caseEnding){
 // Keep the written ending even at a pause when full vocalization is requested.
 const marks=word.match(/[ً-ْٰ]+$/u)?.[0]||'';
 const ending=marks.match(/[ً-ِْ]/u)?.[0];
 const final=atBoundary && !caseEnding;
 // Fathatan may be written on either side of the supporting alif.
 if(caseEnding)word=word.replace(/اً$/u,'ًا');
 const bare=word.replace(/[ً-ْٰ]/g,'');
 if(LEXICON[bare]){
   const ps=LEXICON[bare].match(/dʒ|[dstðl]ˤ|[a-zʔʕħθðʃɣχ]ː?/gu);
   // Dictionary pronunciations supply the stem, but the user's final mark wins.
   if(caseEnding && ending && !/[اى]$/.test(bare)){
     if(bare.endsWith('ة'))ps.push('t');
     else if(vowel(ps.at(-1)) && !ps.at(-1).endsWith('ː'))ps.pop();
     if(tan[ending])ps.push(tan[ending],'n');
     else if(shortV[ending])ps.push(shortV[ending]);
   }
   return {bare,wasl:bare.startsWith('ال'),ps:bare.startsWith('ال')&&!first?ps.slice(2):ps};
 }
 const ls=word.match(/[ء-غف-يٱ][ً-ْٰ]*/gu)||[],ps=[];
 const sv=m=>shortV[m.match(/[َُِ]/)?.[0]];
 let i=0,wasl=false;
 if(/^[وفبك]ال/.test(bare)){ps.push(CONS[bare[0]],sv(ls[0])||(bare[0]==='ب'?'i':'a'));i++}
 const ll=!i&&bare.startsWith('لل')&&ls.length>2&&!ls[0].includes('ْ');
 if(ll||/^[اٱ]ل/.test(bare.slice(i))){
   if(ll)ps.push('l','i');
   else if(!i){wasl=true;if(first)ps.push('ʔ','a')}
   i+=2;
   if(ls[i]&&'تثدذرزسشصضطظلن'.includes(ls[i][0])&&!(ll&&ls[i][0]==='ل')){
     if(ls[i][0]!=='ل'&&!ls[i].includes('ّ'))ls[i]+='ّ';
   }else ps.push('l');
 }else if(!i&&/^[اٱ]/.test(bare)){wasl=true;if(first)ps.push('ʔ',sv(ls[0])||'i');i++}
 for(;i<ls.length;i++){
   const m=ls[i],c=m[0],last=i===ls.length-1,pr=ps.at(-1);
   if(c==='ا'||c==='ى'){
     if(caseEnding&&last&&ls[i-1]?.includes('ً'))continue;
     if(pr==='a'||c==='ى'&&pr==='i')ps[ps.length-1]=pr+'ː';
     else if(!(c==='ا'&&(last&&bare[i-1]==='و'||ls[i-1]?.includes('ً'))))ps.push('aː');
     continue;
   }
   if(c==='آ'){ps.push('ʔ','aː');continue}
   if('وي'.includes(c)&&!/[ً-ّ]/.test(m)){
     const v=c==='و'?'u':'i';
     if(pr===v){ps[ps.length-1]=v+'ː';continue}
     if(!pr&&m.length===1){ps.push(v+'ː');continue}
   }
   const cn=c==='ة'?(final?null:'t'):CONS[c];if(!cn)continue;
   ps.push(cn);if(m.includes('ّ'))ps.push(cn);if(m.includes('ٰ')){ps.push('aː');continue}
   const t=tan[m.match(/[ًٌٍ]/)?.[0]];
   let v=sv(m);
   if('أإ'.includes(c)&&!v&&!t&&!m.includes('ْ')&&!last&&!'اوي'.includes(bare[i+1]))v=c==='إ'?'i':'a';
   if(t){if(!final)ps.push(t,'n');else if(t==='a')ps.push('aː')}
   else if(v&&!(last&&final))ps.push(v);
 }
 return {bare,ps,wasl};
}
let lex;
async function loadEnglish(){
 if(lex)return;
 const text=new TextDecoder().decode(await unpack('english.tsv.gz'));
 lex=new Map(text.trimEnd().split('\n').map(x=>x.split('\t')));
}
function englishWords(token){
 const parse=s=>s.trim().split(/\s+/).map(p=>[p.replace(/^[ˈˌ]/,''),p.startsWith('ˈ')?1:p.startsWith('ˌ')?2:0]);
 if(Object.hasOwn(special,token))return special[token];
 const x=token.toLowerCase();
 if(lex.has(x)&&!(/^[A-Z]{2,4}$/.test(token)&&!['NASA','WIFI','JSON'].includes(token)))return [parse(lex.get(x))];
 if(/^[0-9]+$/.test(token)&&special[+token])return special[+token];
 return [...x].flatMap(c=>special['@'+c]||[]);
}
function phonemes(text,caseEnding=false){
 if(!/[A-Za-z]/.test(text))return arabicPhones(text,caseEnding);
 const ids=[1],stress=[0];
 function add(k,v=0){ids.push(k);stress.push(v)}
 function space(){if(ids.at(-1)>=12)add(3)}
 for(const m of text.matchAll(/([^،,.؟?!:;؛…]+)([،,.؟?!:;؛…]*)/gu)){
  const words=m[1].trim().split(/\s+/).filter(Boolean);
  let ar=[];
  function flush(){
   if(!ar.length)return;
   const a=arabicPhones(ar.join(' '),caseEnding);ar=[];
   if(a.ids.length<3)return;
   space();for(let j=1;j<a.ids.length-1;j++)add(a.ids[j],a.stress[j]);
  }
  for(let i=0;i<words.length;i++){
   let w=words[i];
   const art=w.replace(/[ً-ْٰ]/gu,'').match(/^([وف]?[بك]?)(ال|لل)ـ$/);
   if(art&&/[A-Za-z]/.test(words[i+1]||''))w=words[++i];
   if(!/[A-Za-z0-9]/.test(w)){ar.push(w);continue}
   flush();
   let prefix=art;
   for(const tok of w.match(/[a-zA-Z']+|\d+/g)||[]){
    for(const seq of englishWords(tok)){
     if(!seq.length)continue;
     const first=ids.length===1||ids.at(-1)<12;space();
     if(prefix){
      const phones=[];
      for(const c of prefix[1])phones.push(CONS[c],c==='ب'?'i':'a');
      if(prefix[2]==='لل')phones.push('l','i');
      else if(!prefix[1])phones.push(...(first?['ʔ','a']:['a']));
      const onset=seq[0][0];phones.push(['t','d','s','z','n','l','ɹ','ʃ','θ','ð'].includes(onset)?onset:'l');
      phones.forEach(p=>add(symbols.indexOf(p)));prefix=null;
     }
     for(const [p,st] of seq){const k=symbols.indexOf(p);add(k<0?4:k,st)}
    }
   }
  }
  flush();
  const p=m[2][0];if(p&&words.length)add(symbols.indexOf(({'،':',','؟':'?','؛':';'})[p]||p));
 }
 add(2);return {ids,stress};
}

function arabicPhones(text,caseEnding){
 const ids=[1],stress=[0];
 function add(p,s=0){const id=symbols.indexOf(p);if(id<0)throw Error('رمز صوتي غير مدعوم '+p);ids.push(id);stress.push(s)}
 for(const match of text.matchAll(/([^،,.؟?!:;؛…]+)([،,.؟?!:;؛…]*)/gu)){
   const words=match[1].trim().split(/\s+/).filter(Boolean);
   const parts=words.map((x,j)=>wordPhones(x,j===0,j===words.length-1,caseEnding));
   for(let j=1;j<parts.length;j++){
     const {ps,bare}=parts[j-1],last=ps.at(-1);
     if(parts[j].wasl&&last){
       if(last.endsWith('ː'))ps[ps.length-1]=last[0];
       else if(!vowel(last))ps.push(['هم','أنتم','لكم','عليهم','بكم','منهم'].includes(bare)?'u':bare==='من'?'a':'i');
     }
     if(parts[j].bare==='الله'&&ps.at(-1)==='i')parts[j].ps=parts[j].ps.map(p=>p==='lˤ'?'l':p);
   }
   parts.forEach(({ps},j)=>{
     if(!ps.length)return;
     if(j)add('<sp>');
     const emph=['sˤ','dˤ','tˤ','ðˤ','q','lˤ'];
     const vi=ps.map((x,i)=>vowel(x)?i:-1).filter(x=>x>=0);
     const weights=vi.map((k,a)=>Math.min(3,1+Number(ps[k].endsWith('ː'))+Math.max(0,(vi[a+1]??(ps.length+1))-k-2)));
     const peak=vi.length<2||weights.at(-1)===3?vi.at(-1):weights.at(-2)>=2||vi.length===2?vi.at(-2):vi.at(-3);
     ps.forEach((p,k)=>{
       if(p.startsWith('a')&&(emph.includes(ps[k+1])||[...emph,'x','ɣ','r'].includes(ps[k-1])))p='ɑ'+p.slice(1);
       add(p,Number(k===peak));
     });
   });
   const p=match[2][0];if(p&&words.length)add(({'،':',','؟':'?','؛':';'})[p]||p);
 }
 add('<eos>');return {ids,stress};
}
function wav(a){
 const buf=new ArrayBuffer(44+2*a.length),v=new DataView(buf);
 const str=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 const u=(i,x)=>v.setUint32(i,x,true),h=(i,x)=>v.setUint16(i,x,true);
 str(0,'RIFF');u(4,buf.byteLength-8);str(8,'WAVEfmt ');u(16,16);h(20,1);h(22,1);
 u(24,24000);u(28,48000);h(32,2);h(34,16);str(36,'data');u(40,a.length*2);
 a.forEach((x,i)=>v.setInt16(44+2*i,32767*Math.min(1,Math.max(-1,x)),true));
 return new Blob([buf],{type:'audio/wav'});
}
const player=$('player'),info=$('info'),dia=$('dia');
let cancelled=false, manuallyEdited=false;
function resetVoice(all=true){
 player.pause();if(player.src)URL.revokeObjectURL(player.src);
 $('recording').hidden=true;$('save').removeAttribute('href');$('duration').textContent='';
 player.removeAttribute('src');player.load();$('talk').textContent='استمع إلى النص';$('formInfo').textContent='';info.textContent='';
 if(all){dia.value='';manuallyEdited=false}
}
$('out').oninput=()=>resetVoice();
dia.oninput=()=>{
 manuallyEdited=!!dia.value.trim();
 resetVoice(false);
};
$('caseEnding').onchange=()=>{
 resetVoice(false);
 if(!$('out').value.trim()){
  $('formInfo').textContent='استخرج النص أو الصقه في الحقل الأول، ثم اضغط «تشكيل النص».';
  return;
 }
 if(manuallyEdited){
  $('formInfo').textContent='احتفظنا بتعديلاتك للنطق. اضغط «تشكيل النص» لاستبدالها بتشكيل جديد وفق الخيار المحدد.';
  return;
 }
 speak(false);
};
dia.addEventListener('input', () => {
 if(dia.value) loadKitab().catch(error => console.warn('Using the default display font',error));
}, {once:true});

const tick=async()=>{await new Promise(r=>setTimeout(r,15));if(cancelled)throw Error('توقّف التوليد.')};
let kitabReady;
function loadKitab(){
  return kitabReady ??= initKitab().catch(error=>{
    kitabReady=undefined;
    throw error;
  });
}
async function initKitab(){
  const bytes=await unpack('tashkeel-kitab.js.gz');
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
  const script=document.createElement('script');
  try{
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>reject(Error('تعذّر تحميل مكتبة التشكيل.'));
      script.src=url;
      document.head.appendChild(script);
    });
    return await window.TashkeelKitab.load();
  }finally{
    script.remove();
    URL.revokeObjectURL(url);
  }
}
async function speak(play){
 const controls=document.querySelectorAll('button,input,textarea,select');
 controls.forEach(el=>el.disabled=true);
 cancelled=false;resetVoice(!play);
 const info=$(play?'info':'formInfo');
 const caseEnding=$('caseEnding').checked;
 if(play){$('talk').disabled=false;$('talk').textContent='إيقاف التوليد';}
 try{
  if(!dia.value.trim()){
   const text=$('out').value;
   if(!text.trim())throw Error('استخرج نصاً أو الصق نصاً عربياً في الحقل الأول.');
   info.textContent='جارٍ تشكيل النص…';
   await tick();
   const ar=await loadKitab();
   dia.value=ar.tashkeel(text,{caseEnding});
  }
  if(!play){
   info.textContent=$('caseEnding').checked
     ? 'اكتمل التشكيل مع حركات أواخر الكلمات.'
     : 'اكتمل التشكيل دون حركات أواخر الكلمات.';
   return;
  }
  const sentences=segments(normalizeText(dia.value),125);
  if(!sentences.length)throw Error('لا يوجد نص عربي للنطق.');
  info.textContent='تحميل نموذج الصوت…';await tick();await wasmReady();tts??=await session('voice');if(sentences.some(s=>/[a-zA-Z]/.test(s)))await loadEnglish();
  const blocks=[];let total=0;
  for(let i=0;i<sentences.length;i++){const s=sentences[i];
   info.textContent='توليد الصوت للمقطع '+(i+1)+' من '+sentences.length;await tick();
   const {ids,stress}=phonemes(s,caseEnding);
   if(ids.length>480&&s.includes(' ')){
     const at=s.lastIndexOf(' ',Math.ceil(s.length/2))>0?s.lastIndexOf(' ',Math.ceil(s.length/2)):s.indexOf(' ');
     sentences.splice(i,1,s.slice(0,at),s.slice(at+1));i--;continue;
   }
   if(ids.length>510)throw Error('قسّم النص إلى جمل أقصر');
   if(ids.length<3)continue;
   const res=await tts.run({tokens:int(ids),stress:int(stress),voice:int([Number($('speaker').value)],[1]),speed:scalar(1),pitch_shift:scalar(0),pitch_range:scalar(1)});
   const a=res.audio.data;
   if(!a.length||!a.every(Number.isFinite)||!a.some(x=>Math.abs(x)>.001))throw Error('تعذّر توليد الصوت للمقطع '+(i+1));
   blocks.push(a);total+=a.length;
  }
  await tick();if(!total)throw Error('تعذّر نطق النص');
  const gap=4800;
  const pcm=new Float32Array(total+(blocks.length-1)*gap);let pos=0;
  for(const a of blocks){pcm.set(a,pos);pos+=a.length+gap}
  player.src=$('save').href=URL.createObjectURL(wav(pcm));
  $('save').download=Number($('speaker').value)?'waraqa-female.wav':'waraqa-male.wav';
  $('duration').textContent='مدة التسجيل '+(pcm.length/24000).toFixed(1)+' ثانية';
  $('recording').hidden=false;
  info.textContent='';
  await player.play().catch(()=>{info.textContent='اضغط زر التشغيل في المشغّل للاستماع.'});
 }catch(e){info.textContent=e.message||String(e)}
 finally{controls.forEach(el=>el.disabled=false);syncPlayback()}
}
function syncPlayback(){
 $('talk').textContent=!player.paused?'إيقاف مؤقت':player.currentTime>0&&!player.ended?'متابعة الاستماع':'استمع إلى النص';
}
player.onplay=()=>{info.textContent='';syncPlayback()};
player.onpause=player.onended=syncPlayback;
$('talk').onclick=async()=>{
 if($('speaker').disabled){cancelled=true;return}
 if(!player.getAttribute('src'))return speak(true);
 if(!player.paused){player.pause();return}
 try{await player.play()}catch{info.textContent='تعذّر تشغيل الصوت.'}
};
$('form').onclick=()=>speak(false);
$('speaker').onchange=()=>resetVoice(false);
