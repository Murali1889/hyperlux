Free OCR language accuracy test, docsapi.co
Run on 2026-12-17

What was tested
The free OCR tool on docsapi.co runs tesseract.js in your browser. This test used the same
script URL as the tool (https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js,
which resolved to tesseract.js 5.1.1) and the same call,
Tesseract.createWorker(lang, 1), with the default language data from jsDelivr.

Languages: Hindi (hin), Telugu (tel), Tamil (tam), Bengali (ben), Marathi (mar), Kannada (kan), Malayalam (mal), Gujarati (guj), Punjabi (Gurmukhi) (pan), Urdu (urd), Arabic (ara), Sanskrit (san).

Text
Articles 1 to 3 of the Universal Declaration of Human Rights in each language, with the
article headings, taken from the UDHR in Unicode plain text files. Malayalam also includes Article 4,
because Articles 1 to 3 came to fewer than 60 words.

Images
Each passage was rendered by headless Chromium as black text on white, 900 CSS px wide,
line height 1.6, right to left for Urdu and Arabic, in two macOS system fonts per script.
Three versions of every image:
  clean: 22 px text at 2x scale, close to a good 300 DPI scan
  small: 13 px text at 1x scale, like a low resolution screenshot
  photo: the clean image rotated 1.5 degrees, blurred by 1 px and covered in grain noise
         (fixed random seed, so the image is the same on every run)
The clean image in the first font of each language was also read with English selected,
to show what happens when the language menu is left on English.

Scoring
Both texts are NFC normalized and all whitespace is collapsed to single spaces.
CER (character error rate) is the edit distance in Unicode code points divided by the length
of the correct text. Lower is better. It can go above 100% when the output is much longer
than the correct text.
Word accuracy is 1 minus the word error rate (word level edit distance divided by the number
of correct words), floored at 0. Higher is better.
Mean confidence is the number tesseract.js reports for the page.
Seconds is the time for worker.recognize() only, on Apple M5, macOS 27.2.1 (build 26B131),
Chromium 153.0.8010.12. Your device will differ.
Every image was read twice with a fresh worker. 84 of 84 images gave identical output both times.

Columns in results.csv
row_type: correct_language, or wrong_language_eng for the English menu runs
cer_percent, word_accuracy_percent: as above, one decimal place
recognize_seconds: mean of the two runs
cer_percent_lenient, word_accuracy_percent_lenient: a second, looser score. Before comparing,
  zero width characters are removed and a few letters that have two Unicode spellings
  (Malayalam chillu letters, Bengali khanda ta) are written one way. These differences are
  invisible on screen. The Tamil model, for example, puts an invisible zero width non-joiner
  after every word that ends in a pulli, and each of those counts as a wrong word in the
  main score.

Limits
This is rendered digital text, not real paper. Real scans and phone photos vary more.
One passage per language, 697 to 929 characters each.
