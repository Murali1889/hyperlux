// Per-language free OCR pages (/tools/<slug>). Script facts are general, well documented properties of each
// writing system. Accuracy numbers are NOT written here: they come from research/lang-ocr-test/results.json,
// produced by the harness in research/lang-ocr-test/ on December 17, 2026.

export interface OcrLanguagePage {
  slug: string
  code: string
  name: string
  nativeName: string
  script: string
  rtl?: boolean
  // Plain facts about the script that explain why OCR finds it easy or hard
  scriptNotes: string[]
  // What happens with PDFs made in older non-Unicode fonts
  legacyNote: string
  related: string[]
}

export const OCR_LANGUAGE_PAGES: OcrLanguagePage[] = [
  {
    slug: "hindi-ocr",
    code: "hin",
    name: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    scriptNotes: [
      "Hindi is written in Devanagari, left to right. Most letters hang from a horizontal line along the top, the shirorekha, which joins the letters of a word into one connected shape. An OCR engine has to split that shape back into letters.",
      "Vowel signs (matras) sit above, below, before or after the consonant they belong to, and two or more consonants can merge into one conjunct shape, such as क्ष or त्र. One visible syllable is often three or four Unicode characters, so a single misread mark costs more than one character.",
    ],
    legacyNote:
      "Many older Hindi PDFs, including government forms, were typed in non-Unicode fonts such as Kruti Dev. Those fonts draw Devanagari shapes on top of Latin letter codes, so copying text out of the PDF gives strings like \"fgUnh\" instead of Hindi. OCR reads the page image instead of the hidden codes, which is why it fixes this.",
    related: ["marathi-ocr", "sanskrit-ocr", "bengali-ocr", "punjabi-ocr", "urdu-ocr"],
  },
  {
    slug: "marathi-ocr",
    code: "mar",
    name: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    scriptNotes: [
      "Marathi uses Devanagari, the same script as Hindi, with a few differences that matter for OCR: it uses the letter ळ, and some words use the eyelash form of र. Tesseract ships a separate Marathi model, so choose Marathi rather than Hindi for Marathi text.",
      "Like Hindi, letters hang from a top line and consonants merge into conjuncts, so one syllable can be several Unicode characters and one misread stroke can change a whole syllable.",
    ],
    legacyNote:
      "Older Marathi documents were often typeset in non-Unicode fonts, so copying text from those PDFs can give Latin gibberish rather than Marathi. Running OCR on the page image avoids the font problem.",
    related: ["hindi-ocr", "sanskrit-ocr", "gujarati-ocr", "kannada-ocr"],
  },
  {
    slug: "sanskrit-ocr",
    code: "san",
    name: "Sanskrit",
    nativeName: "संस्कृतम्",
    script: "Devanagari",
    scriptNotes: [
      "Sanskrit is most often printed in Devanagari. Compared with Hindi it has far more consonant clusters, some of three or four consonants, and printed editions use many stacked conjunct shapes. Each one is a chance for the engine to misread a stroke.",
      "Long compound words and sandhi, where sounds merge across word boundaries, mean spaces are rarer than in Hindi. A word-level error rate therefore looks worse than the character-level rate, because one wrong character spoils a long word.",
    ],
    legacyNote:
      "Many scanned Sanskrit texts are old printed books, so the page image is the only source. Check verse numbers, danda marks (। and ॥) and any Vedic accent marks by hand, since they are small and easy to miss.",
    related: ["hindi-ocr", "marathi-ocr", "bengali-ocr", "telugu-ocr"],
  },
  {
    slug: "bengali-ocr",
    code: "ben",
    name: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    scriptNotes: [
      "Bengali (Bangla) has its own script. Like Devanagari, most letters hang from a top line (the matra), and consonant clusters combine into conjunct letters (juktakkhor), some of which look quite different from the letters they are made of.",
      "Vowel signs wrap around consonants, including signs written before the consonant they follow in speech, such as ি. The engine has to put these back in the order Unicode expects.",
    ],
    legacyNote:
      "A lot of Bengali text, especially from Bangladesh, was typed with the Bijoy keyboard in non-Unicode fonts such as SutonnyMJ. Copying from those PDFs gives Latin characters, not Bengali. OCR on the page image gives real Unicode Bengali you can search and edit.",
    related: ["hindi-ocr", "punjabi-ocr", "urdu-ocr", "sanskrit-ocr"],
  },
  {
    slug: "telugu-ocr",
    code: "tel",
    name: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    scriptNotes: [
      "Telugu script is rounded and has no top line. Vowel signs sit on top of or beside the consonant, and a second consonant in a cluster is written as a small subscript form (vattu or ottu) under the first.",
      "So one written syllable such as స్త్రీ is six Unicode characters, and the subscript forms are small. A low-resolution image loses those marks first, which is why sharp images matter more for Telugu than for English.",
    ],
    legacyNote:
      "Older Telugu publishing used non-Unicode fonts such as the Anu family. Text copied from PDFs made with them comes out as Latin characters. OCR on the page image avoids that, as long as the image is sharp enough to show the subscript forms.",
    related: ["kannada-ocr", "tamil-ocr", "malayalam-ocr", "hindi-ocr"],
  },
  {
    slug: "tamil-ocr",
    code: "tam",
    name: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    scriptNotes: [
      "Tamil has a smaller alphabet than most Indian scripts: 12 vowels and 18 consonants. Instead of stacking consonants into conjuncts, it marks a consonant with no vowel using a dot on top, the pulli (as in க்).",
      "That dot is tiny. On a blurred or low-resolution image it is often lost or read as noise, which changes the word. Some vowel signs are also written before the consonant, such as the ெ in கெ.",
    ],
    legacyNote:
      "Before Unicode, Tamil text was often typed in fonts such as Bamini, or in the TAB and TAM encodings. Copying from those PDFs gives the wrong characters. OCR reads the shapes, so it works on these files.",
    related: ["malayalam-ocr", "telugu-ocr", "kannada-ocr", "hindi-ocr"],
  },
  {
    slug: "kannada-ocr",
    code: "kan",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    scriptNotes: [
      "Kannada script is a close relative of Telugu script: rounded letters, no top line, and a second consonant in a cluster written as a small subscript form (ottakshara) below the first.",
      "Vowel signs attach to the right of or above the consonant. As with Telugu, the subscript forms are the first thing a blurred or small image loses, so the image quality decides most of the result.",
    ],
    legacyNote:
      "Older Kannada documents were often typed in non-Unicode fonts, and copying text from those PDFs gives Latin characters. OCR on the page image produces Unicode Kannada instead.",
    related: ["telugu-ocr", "tamil-ocr", "malayalam-ocr", "marathi-ocr"],
  },
  {
    slug: "malayalam-ocr",
    code: "mal",
    name: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    scriptNotes: [
      "Malayalam has two print traditions. The traditional orthography uses many stacked conjunct letters. The reformed script, introduced in 1971 to suit typewriters and print, splits many of those conjuncts into separate letters joined with a visible virama (chandrakkala). Books and newspapers use both, sometimes in the same text.",
      "Malayalam also has chillu letters, consonants with no inherent vowel written as their own shapes, such as ൽ and ൻ. The engine has to recognise all of these forms, which makes Malayalam one of the harder Indian scripts for OCR.",
    ],
    legacyNote:
      "Older Malayalam publishing used non-Unicode fonts such as the ML-TT family. Text copied from those PDFs is not real Malayalam Unicode. OCR on the page image gives text you can search and edit.",
    related: ["tamil-ocr", "kannada-ocr", "telugu-ocr", "hindi-ocr"],
  },
  {
    slug: "gujarati-ocr",
    code: "guj",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    scriptNotes: [
      "Gujarati script comes from the same family as Devanagari but drops the top line, so each letter stands on its own. That makes splitting a word into letters easier than in Hindi.",
      "It still has conjunct consonants and vowel signs placed above, below and around the consonant, and several letters look alike apart from a small stroke, so small or blurred text causes most of the errors.",
    ],
    legacyNote:
      "Older Gujarati documents were often typed in non-Unicode fonts, so copying text out of those PDFs gives the wrong characters. OCR on the page image gives Unicode Gujarati.",
    related: ["hindi-ocr", "marathi-ocr", "punjabi-ocr", "bengali-ocr"],
  },
  {
    slug: "punjabi-ocr",
    code: "pan",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    scriptNotes: [
      "This page covers Punjabi in Gurmukhi script, the script used in India. Like Devanagari, letters hang from a top line. Punjabi written in Pakistan uses Shahmukhi, a Perso-Arabic script; for that, try the Urdu option, which reads the same script family.",
      "Gurmukhi uses small marks that are easy to lose on a poor image: the nasal signs tippi (ੰ) and bindi (ਂ), and the addak (ੱ), which doubles the next consonant. Missing one changes the word.",
    ],
    legacyNote:
      "A lot of Punjabi text was typed in non-Unicode fonts such as AnmolLipi. Copying from those PDFs gives Latin characters. OCR on the page image produces Unicode Gurmukhi.",
    related: ["hindi-ocr", "urdu-ocr", "gujarati-ocr", "bengali-ocr"],
  },
  {
    slug: "urdu-ocr",
    code: "urd",
    name: "Urdu",
    nativeName: "اردو",
    script: "Perso-Arabic (Nastaliq)",
    rtl: true,
    scriptNotes: [
      "Urdu is written right to left in a Perso-Arabic script, and books and newspapers usually set it in Nastaliq, a style where each word slopes down from right to left and letters overlap. Most OCR engines, Tesseract included, find Nastaliq much harder than the upright Naskh style used for most Arabic print.",
      "Letters join and change shape depending on their position in a word, and many letters differ only by the number and position of dots. A blurred image can merge or drop dots, which turns one letter into another.",
    ],
    legacyNote:
      "Much printed Urdu was produced in InPage, and PDFs made from it often contain no usable Unicode text, only shapes. OCR on the page image is the way to get searchable Urdu out of them, but check the result carefully because of Nastaliq.",
    related: ["arabic-ocr", "punjabi-ocr", "hindi-ocr", "bengali-ocr"],
  },
  {
    slug: "arabic-ocr",
    code: "ara",
    name: "Arabic",
    nativeName: "العربية",
    script: "Arabic",
    rtl: true,
    scriptNotes: [
      "Arabic is written right to left and is cursive: most letters join to their neighbours and change shape depending on whether they come at the start, middle or end of a word, or stand alone. The engine has to find letter boundaries inside connected strokes.",
      "Many letters share a base shape and differ only by dots, such as ب ت ث. Short vowel marks (harakat) are usually left out in everyday print but appear in religious and children's texts. Small dots and marks are the first thing a blurred image loses.",
    ],
    legacyNote:
      "If you copy text out of an older Arabic PDF and get letters in the wrong order or unjoined, the PDF stored the glyphs in visual order rather than as logical Unicode text. OCR on the page image gives you text in the correct reading order.",
    related: ["urdu-ocr", "hindi-ocr", "bengali-ocr", "tamil-ocr"],
  },
]

export function getOcrLanguagePage(slug: string) {
  return OCR_LANGUAGE_PAGES.find((p) => p.slug === slug)
}
