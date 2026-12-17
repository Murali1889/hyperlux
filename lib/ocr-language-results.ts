// Generated from research/lang-ocr-test/results.json and outputs/tool-cleanup-rescore.json on 2026-12-17.
// Do not edit numbers by hand. Tamil and Kannada figures are after the free OCR tool's cleanOutput() fixes;
// rawCer and rawWordAccuracy keep the unfixed Tesseract scores.

export type LangCondition = "clean" | "small" | "photo"

export interface LangConditionResult {
  cer: number
  wordAccuracy: number
  confidence: number
  seconds: number
  rawCer?: number
  rawWordAccuracy?: number
}

export interface LangResult {
  code: string
  chars: number
  words: number
  articles: string
  udhrArchiveUrl: string
  fonts: { font: string; conditions: Record<LangCondition, LangConditionResult> }[]
  wrongLanguage: { cer: number; wordAccuracy: number }
  images: { clean: string; photo: string }
  findings: string[]
  cleanedByTool: boolean
}

export const LANG_OCR_TEST = {
  "engine": "tesseract.js 5.1.1 with the 4.0.0_best_int language data",
  "date": "2026-12-17",
  "repeatable": true
} as const

export const LANG_RESULTS: LangResult[] = [
  {
    "code": "hin",
    "chars": 814,
    "words": 150,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212057id_/http://unicode.org/udhr/d/udhr_hin.txt",
    "fonts": [
      {
        "font": "Kohinoor Devanagari",
        "conditions": {
          "clean": {
            "cer": 0.5,
            "wordAccuracy": 97.3,
            "confidence": 92,
            "seconds": 1.36
          },
          "small": {
            "cer": 0.4,
            "wordAccuracy": 98,
            "confidence": 86,
            "seconds": 0.71
          },
          "photo": {
            "cer": 0.5,
            "wordAccuracy": 97.3,
            "confidence": 92,
            "seconds": 1.55
          }
        }
      },
      {
        "font": "Devanagari Sangam MN",
        "conditions": {
          "clean": {
            "cer": 0.2,
            "wordAccuracy": 98.7,
            "confidence": 92,
            "seconds": 1.28
          },
          "small": {
            "cer": 2.7,
            "wordAccuracy": 86,
            "confidence": 84,
            "seconds": 0.69
          },
          "photo": {
            "cer": 0.4,
            "wordAccuracy": 98,
            "confidence": 90,
            "seconds": 1.52
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 80.7,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/hindi-clean.png",
      "photo": "/images/lang-ocr-test/hindi-photo.png"
    },
    "findings": [
      "Hindi had the highest single score of the twelve languages: 99.8% of characters right on clean print in Devanagari Sangam MN, and 99.5% in Kohinoor Devanagari. The phone-style photo barely changed either.",
      "Small, low-resolution type was the only weak spot, and only in one font. Devanagari Sangam MN fell to 97.3% of characters and 86.0% of words, while Kohinoor Devanagari held at 99.6%."
    ],
    "cleanedByTool": false
  },
  {
    "code": "tel",
    "chars": 807,
    "words": 80,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212125id_/http://unicode.org/udhr/d/udhr_tel.txt",
    "fonts": [
      {
        "font": "Kohinoor Telugu",
        "conditions": {
          "clean": {
            "cer": 1.5,
            "wordAccuracy": 87.5,
            "confidence": 88,
            "seconds": 1.15
          },
          "small": {
            "cer": 1.5,
            "wordAccuracy": 87.5,
            "confidence": 86,
            "seconds": 0.72
          },
          "photo": {
            "cer": 1.6,
            "wordAccuracy": 86.3,
            "confidence": 85,
            "seconds": 1.54
          }
        }
      },
      {
        "font": "Telugu Sangam MN",
        "conditions": {
          "clean": {
            "cer": 1.9,
            "wordAccuracy": 82.5,
            "confidence": 84,
            "seconds": 1.22
          },
          "small": {
            "cer": 1.7,
            "wordAccuracy": 86.3,
            "confidence": 87,
            "seconds": 0.77
          },
          "photo": {
            "cer": 2.4,
            "wordAccuracy": 80,
            "confidence": 84,
            "seconds": 1.62
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 86.6,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/telugu-clean.png",
      "photo": "/images/lang-ocr-test/telugu-photo.png"
    },
    "findings": [
      "Telugu was steady: every image scored between 97.6% and 98.5% of characters right, whether clean, small or photographed.",
      "Word accuracy was lower, 80.0% to 87.5%, because Telugu words are long. Our 80-word passage held 807 characters, so one wrong vowel sign or subscript consonant marks a whole word wrong."
    ],
    "cleanedByTool": false
  },
  {
    "code": "tam",
    "chars": 929,
    "words": 94,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212058id_/http://unicode.org/udhr/d/udhr_tam.txt",
    "fonts": [
      {
        "font": "Tamil Sangam MN",
        "conditions": {
          "clean": {
            "cer": 0.2,
            "wordAccuracy": 97.9,
            "confidence": 92,
            "seconds": 0.93,
            "rawCer": 5.4,
            "rawWordAccuracy": 46.8
          },
          "small": {
            "cer": 0.2,
            "wordAccuracy": 97.9,
            "confidence": 88,
            "seconds": 0.45,
            "rawCer": 5.4,
            "rawWordAccuracy": 47.9
          },
          "photo": {
            "cer": 0,
            "wordAccuracy": 100,
            "confidence": 93,
            "seconds": 1.28,
            "rawCer": 5.2,
            "rawWordAccuracy": 48.9
          }
        }
      },
      {
        "font": "Tamil MN",
        "conditions": {
          "clean": {
            "cer": 0,
            "wordAccuracy": 100,
            "confidence": 93,
            "seconds": 0.98,
            "rawCer": 5.2,
            "rawWordAccuracy": 48.9
          },
          "small": {
            "cer": 0.5,
            "wordAccuracy": 94.7,
            "confidence": 86,
            "seconds": 0.48,
            "rawCer": 5.7,
            "rawWordAccuracy": 46.8
          },
          "photo": {
            "cer": 0.2,
            "wordAccuracy": 97.9,
            "confidence": 93,
            "seconds": 1.38,
            "rawCer": 5.4,
            "rawWordAccuracy": 48.9
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 90,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/tamil-clean.png",
      "photo": "/images/lang-ocr-test/tamil-photo.png"
    },
    "findings": [
      "Tamil read almost perfectly once we fixed one quirk. Tesseract's Tamil model adds an invisible character, the zero width non-joiner (U+200C), after every word that ends in a pulli: 48 of the 94 words in our passage, in every run. You cannot see it, but it stops search, find-and-replace and spell checkers from matching those words, and it pulled the raw score down to under 50% of words right.",
      "This tool now strips that character from Tamil output. With the fix, 99.5% to 100% of characters and 94.7% to 100% of words came back right across all six images. If you use Tesseract somewhere else, remove U+200C after a pulli yourself."
    ],
    "cleanedByTool": true
  },
  {
    "code": "ben",
    "chars": 697,
    "words": 103,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212020id_/http://unicode.org/udhr/d/udhr_ben.txt",
    "fonts": [
      {
        "font": "Kohinoor Bangla",
        "conditions": {
          "clean": {
            "cer": 1.1,
            "wordAccuracy": 94.2,
            "confidence": 92,
            "seconds": 1.11
          },
          "small": {
            "cer": 2.2,
            "wordAccuracy": 92.2,
            "confidence": 87,
            "seconds": 0.73
          },
          "photo": {
            "cer": 1.6,
            "wordAccuracy": 91.3,
            "confidence": 92,
            "seconds": 1.35
          }
        }
      },
      {
        "font": "Bangla Sangam MN",
        "conditions": {
          "clean": {
            "cer": 1.3,
            "wordAccuracy": 93.2,
            "confidence": 92,
            "seconds": 1.09
          },
          "small": {
            "cer": 3,
            "wordAccuracy": 83.5,
            "confidence": 88,
            "seconds": 0.68
          },
          "photo": {
            "cer": 1.9,
            "wordAccuracy": 92.2,
            "confidence": 91,
            "seconds": 1.31
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 83.8,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/bengali-clean.png",
      "photo": "/images/lang-ocr-test/bengali-photo.png"
    },
    "findings": [
      "Bengali came out at 98.9% and 98.7% of characters right on clean print, and 98.1% or better on the phone-style photo.",
      "Small type cost one to two points of character accuracy, more in Bangla Sangam MN, where word accuracy fell from 93.2% on clean print to 83.5%."
    ],
    "cleanedByTool": false
  },
  {
    "code": "mar",
    "chars": 898,
    "words": 130,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212012id_/http://unicode.org/udhr/d/udhr_mar.txt",
    "fonts": [
      {
        "font": "Kohinoor Devanagari",
        "conditions": {
          "clean": {
            "cer": 0.6,
            "wordAccuracy": 93.8,
            "confidence": 91,
            "seconds": 1.51
          },
          "small": {
            "cer": 1.3,
            "wordAccuracy": 90.8,
            "confidence": 87,
            "seconds": 0.78
          },
          "photo": {
            "cer": 1,
            "wordAccuracy": 90.8,
            "confidence": 93,
            "seconds": 1.75
          }
        }
      },
      {
        "font": "Devanagari Sangam MN",
        "conditions": {
          "clean": {
            "cer": 0.7,
            "wordAccuracy": 93.8,
            "confidence": 92,
            "seconds": 1.4
          },
          "small": {
            "cer": 3,
            "wordAccuracy": 83.8,
            "confidence": 79,
            "seconds": 0.76
          },
          "photo": {
            "cer": 0.7,
            "wordAccuracy": 93.8,
            "confidence": 91,
            "seconds": 1.66
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 87.4,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/marathi-clean.png",
      "photo": "/images/lang-ocr-test/marathi-photo.png"
    },
    "findings": [
      "Marathi read almost as well as Hindi: 99.4% and 99.3% of characters right on clean print, and 99.0% or better on the phone-style photo.",
      "Word accuracy was lower, 93.8% in both fonts on clean print, so expect a wrong character in about one word in sixteen. Small type in Devanagari Sangam MN cost the most, falling to 97.0% of characters and 83.8% of words."
    ],
    "cleanedByTool": false
  },
  {
    "code": "kan",
    "chars": 763,
    "words": 87,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212244id_/http://unicode.org/udhr/d/udhr_kan.txt",
    "fonts": [
      {
        "font": "Kannada Sangam MN",
        "conditions": {
          "clean": {
            "cer": 0.1,
            "wordAccuracy": 98.9,
            "confidence": 91,
            "seconds": 1.01,
            "rawCer": 2,
            "rawWordAccuracy": 83.9
          },
          "small": {
            "cer": 0.9,
            "wordAccuracy": 93.1,
            "confidence": 85,
            "seconds": 0.53,
            "rawCer": 1.4,
            "rawWordAccuracy": 89.7
          },
          "photo": {
            "cer": 0.4,
            "wordAccuracy": 96.6,
            "confidence": 89,
            "seconds": 1.31,
            "rawCer": 1.6,
            "rawWordAccuracy": 87.4
          }
        }
      },
      {
        "font": "Kannada MN",
        "conditions": {
          "clean": {
            "cer": 0.9,
            "wordAccuracy": 93.1,
            "confidence": 87,
            "seconds": 0.98,
            "rawCer": 2.4,
            "rawWordAccuracy": 85.1
          },
          "small": {
            "cer": 0.7,
            "wordAccuracy": 96.6,
            "confidence": 88,
            "seconds": 0.5,
            "rawCer": 0.8,
            "rawWordAccuracy": 95.4
          },
          "photo": {
            "cer": 0.3,
            "wordAccuracy": 97.7,
            "confidence": 89,
            "seconds": 1.22,
            "rawCer": 1,
            "rawWordAccuracy": 92
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 87.2,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/kannada-clean.png",
      "photo": "/images/lang-ocr-test/kannada-photo.png"
    },
    "findings": [
      "Kannada had one systematic mistake. The anusvara sign ಂ, a small circle, often came back as the Kannada digit zero ೦, which looks almost the same but is a different character. In the clean Kannada Sangam MN image, 14 of the 18 anusvaras were read as zeros. The text looks right, but search and spell check fail on it.",
      "This tool now turns a ೦ that follows a Kannada letter back into ಂ. With that fix, the six images scored 99.1% to 99.9% of characters and 93.1% to 98.9% of words right, against 97.6% to 99.2% of characters for raw Tesseract output."
    ],
    "cleanedByTool": true
  },
  {
    "code": "mal",
    "chars": 838,
    "words": 70,
    "articles": "1-4",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212116id_/http://unicode.org/udhr/d/udhr_mal.txt",
    "fonts": [
      {
        "font": "Malayalam Sangam MN",
        "conditions": {
          "clean": {
            "cer": 2.3,
            "wordAccuracy": 87.1,
            "confidence": 86,
            "seconds": 1.15
          },
          "small": {
            "cer": 4.9,
            "wordAccuracy": 78.6,
            "confidence": 68,
            "seconds": 0.56
          },
          "photo": {
            "cer": 2.7,
            "wordAccuracy": 78.6,
            "confidence": 80,
            "seconds": 1.44
          }
        }
      },
      {
        "font": "Malayalam MN",
        "conditions": {
          "clean": {
            "cer": 1.4,
            "wordAccuracy": 92.9,
            "confidence": 88,
            "seconds": 1.2
          },
          "small": {
            "cer": 3.8,
            "wordAccuracy": 72.9,
            "confidence": 73,
            "seconds": 0.58
          },
          "photo": {
            "cer": 0.8,
            "wordAccuracy": 94.3,
            "confidence": 82,
            "seconds": 1.5
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 91.6,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/malayalam-clean.png",
      "photo": "/images/lang-ocr-test/malayalam-photo.png"
    },
    "findings": [
      "Malayalam varied more by font and image than most: 97.7% and 98.6% of characters right on clean print and up to 99.2% on the phone-style photo, but 95.1% and 96.2% on small type, where word accuracy fell to 78.6% and 72.9%.",
      "One letter pair caused repeated errors. In the clean Malayalam Sangam MN image, the source had 20 പ (pa) and 14 ല (la), and the output had 12 and 22: പ was being read as the similar-looking ല. Check words with either letter when you proofread."
    ],
    "cleanedByTool": false
  },
  {
    "code": "guj",
    "chars": 735,
    "words": 113,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212043id_/http://unicode.org/udhr/d/udhr_guj.txt",
    "fonts": [
      {
        "font": "Kohinoor Gujarati",
        "conditions": {
          "clean": {
            "cer": 0.8,
            "wordAccuracy": 95.6,
            "confidence": 91,
            "seconds": 0.81
          },
          "small": {
            "cer": 5.6,
            "wordAccuracy": 76.1,
            "confidence": 78,
            "seconds": 0.43
          },
          "photo": {
            "cer": 0.7,
            "wordAccuracy": 95.6,
            "confidence": 91,
            "seconds": 1.07
          }
        }
      },
      {
        "font": "Gujarati Sangam MN",
        "conditions": {
          "clean": {
            "cer": 1,
            "wordAccuracy": 91.2,
            "confidence": 91,
            "seconds": 0.82
          },
          "small": {
            "cer": 3.3,
            "wordAccuracy": 79.6,
            "confidence": 77,
            "seconds": 0.42
          },
          "photo": {
            "cer": 1.1,
            "wordAccuracy": 93.8,
            "confidence": 91,
            "seconds": 1.1
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 83.8,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/gujarati-clean.png",
      "photo": "/images/lang-ocr-test/gujarati-photo.png"
    },
    "findings": [
      "Gujarati was close to perfect on clean print and the phone-style photo, 98.9% to 99.3% of characters right.",
      "Small type hurt it more than most languages: 94.4% of characters in Kohinoor Gujarati and 96.7% in Gujarati Sangam MN, with word accuracy down to 76.1% and 79.6%. If your Gujarati text is small, zoom in or scan at a higher resolution first."
    ],
    "cleanedByTool": false
  },
  {
    "code": "pan",
    "chars": 922,
    "words": 195,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212221id_/http://unicode.org/udhr/d/udhr_pan.txt",
    "fonts": [
      {
        "font": "Gurmukhi Sangam MN",
        "conditions": {
          "clean": {
            "cer": 0.7,
            "wordAccuracy": 97.4,
            "confidence": 94,
            "seconds": 1.61
          },
          "small": {
            "cer": 2,
            "wordAccuracy": 88.2,
            "confidence": 91,
            "seconds": 0.84
          },
          "photo": {
            "cer": 1,
            "wordAccuracy": 94.4,
            "confidence": 93,
            "seconds": 1.68
          }
        }
      },
      {
        "font": "Gurmukhi MN",
        "conditions": {
          "clean": {
            "cer": 0.3,
            "wordAccuracy": 97.4,
            "confidence": 94,
            "seconds": 1.58
          },
          "small": {
            "cer": 1.2,
            "wordAccuracy": 92.3,
            "confidence": 92,
            "seconds": 0.84
          },
          "photo": {
            "cer": 1.3,
            "wordAccuracy": 91.3,
            "confidence": 92,
            "seconds": 1.67
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 78.4,
      "wordAccuracy": 1.5
    },
    "images": {
      "clean": "/images/lang-ocr-test/punjabi-clean.png",
      "photo": "/images/lang-ocr-test/punjabi-photo.png"
    },
    "findings": [
      "Punjabi in Gurmukhi was among the best results: 99.3% and 99.7% of characters right on clean print, 98.7% and 99.0% on the phone-style photo, and 98.0% or better even on small type."
    ],
    "cleanedByTool": false
  },
  {
    "code": "urd",
    "chars": 727,
    "words": 162,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212102id_/http://unicode.org/udhr/d/udhr_urd.txt",
    "fonts": [
      {
        "font": "Noto Nastaliq Urdu",
        "conditions": {
          "clean": {
            "cer": 27.1,
            "wordAccuracy": 33.3,
            "confidence": 52,
            "seconds": 0.73
          },
          "small": {
            "cer": 49.5,
            "wordAccuracy": 14.8,
            "confidence": 49,
            "seconds": 0.65
          },
          "photo": {
            "cer": 43.7,
            "wordAccuracy": 17.9,
            "confidence": 49,
            "seconds": 1.22
          }
        }
      },
      {
        "font": "Geeza Pro",
        "conditions": {
          "clean": {
            "cer": 2.9,
            "wordAccuracy": 89.5,
            "confidence": 87,
            "seconds": 1.07
          },
          "small": {
            "cer": 3.4,
            "wordAccuracy": 87.7,
            "confidence": 85,
            "seconds": 0.67
          },
          "photo": {
            "cer": 2.9,
            "wordAccuracy": 89.5,
            "confidence": 86,
            "seconds": 1.32
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 90.6,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/urdu-clean.png",
      "photo": "/images/lang-ocr-test/urdu-photo.png"
    },
    "findings": [
      "Urdu shows how much the typeface matters. Set in Nastaliq (Noto Nastaliq Urdu), the style most Urdu books and newspapers use, only 72.9% of characters and 33.3% of words came back right on a clean image, falling to 50.5% of characters on small type.",
      "The same text in a Naskh typeface (Geeza Pro) scored 97.1% of characters right and stayed above 96% on the small and photo images. If your Urdu text is in Nastaliq, expect to correct most lines by hand."
    ],
    "cleanedByTool": false
  },
  {
    "code": "ara",
    "chars": 697,
    "words": 130,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212133id_/http://unicode.org/udhr/d/udhr_arb.txt",
    "fonts": [
      {
        "font": "Geeza Pro",
        "conditions": {
          "clean": {
            "cer": 0.7,
            "wordAccuracy": 96.2,
            "confidence": 91,
            "seconds": 1.06
          },
          "small": {
            "cer": 1,
            "wordAccuracy": 93.1,
            "confidence": 85,
            "seconds": 0.67
          },
          "photo": {
            "cer": 0.7,
            "wordAccuracy": 96.2,
            "confidence": 89,
            "seconds": 1.29
          }
        }
      },
      {
        "font": "Baghdad",
        "conditions": {
          "clean": {
            "cer": 1.7,
            "wordAccuracy": 93.8,
            "confidence": 88,
            "seconds": 0.92
          },
          "small": {
            "cer": 4.9,
            "wordAccuracy": 80.8,
            "confidence": 77,
            "seconds": 0.59
          },
          "photo": {
            "cer": 2.2,
            "wordAccuracy": 91.5,
            "confidence": 88,
            "seconds": 1.13
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 85.1,
      "wordAccuracy": 1.5
    },
    "images": {
      "clean": "/images/lang-ocr-test/arabic-clean.png",
      "photo": "/images/lang-ocr-test/arabic-photo.png"
    },
    "findings": [
      "Arabic read well: 99.3% of characters right on clean print in Geeza Pro and 98.3% in Baghdad, with the phone-style photo close behind.",
      "Small type was fine in Geeza Pro (99.0%) but fell to 95.1% in Baghdad, so the typeface matters more as text gets smaller."
    ],
    "cleanedByTool": false
  },
  {
    "code": "san",
    "chars": 738,
    "words": 70,
    "articles": "1-3",
    "udhrArchiveUrl": "https://web.archive.org/web/20230803212023id_/http://unicode.org/udhr/d/udhr_san.txt",
    "fonts": [
      {
        "font": "Kohinoor Devanagari",
        "conditions": {
          "clean": {
            "cer": 3,
            "wordAccuracy": 75.7,
            "confidence": 80,
            "seconds": 0.57
          },
          "small": {
            "cer": 15,
            "wordAccuracy": 38.6,
            "confidence": 50,
            "seconds": 0.29
          },
          "photo": {
            "cer": 3.9,
            "wordAccuracy": 75.7,
            "confidence": 79,
            "seconds": 0.84
          }
        }
      },
      {
        "font": "Devanagari Sangam MN",
        "conditions": {
          "clean": {
            "cer": 1.6,
            "wordAccuracy": 82.9,
            "confidence": 84,
            "seconds": 0.57
          },
          "small": {
            "cer": 18.8,
            "wordAccuracy": 34.3,
            "confidence": 44,
            "seconds": 0.29
          },
          "photo": {
            "cer": 2.4,
            "wordAccuracy": 81.4,
            "confidence": 81,
            "seconds": 0.82
          }
        }
      }
    ],
    "wrongLanguage": {
      "cer": 87.4,
      "wordAccuracy": 0
    },
    "images": {
      "clean": "/images/lang-ocr-test/sanskrit-clean.png",
      "photo": "/images/lang-ocr-test/sanskrit-photo.png"
    },
    "findings": [
      "Sanskrit was fine on clean print: 97.0% of characters right in Kohinoor Devanagari and 98.4% in Devanagari Sangam MN, with the phone-style photo close behind.",
      "Small type is where it broke. Character accuracy fell to 85.0% and 81.2%, and only 38.6% and 34.3% of words came back fully right, a bigger drop than any other language we tested except Urdu in Nastaliq. Sanskrit words are long, so one misread conjunct spoils a lot of text. Zoom in or scan small Sanskrit print at a higher resolution before you run it."
    ],
    "cleanedByTool": false
  }
]

export function getLangResult(code: string) {
  return LANG_RESULTS.find((r) => r.code === code)
}

export function accuracy(c: LangConditionResult) {
  return Math.round((100 - c.cer) * 10) / 10
}
