// vision_ocr.swift: read images with Apple's Vision framework (VNRecognizeTextRequest).
//
// Part of the docsapi.co free OCR test (free_ocr_test.py builds and calls this).
// Build:  swiftc -O vision_ocr.swift -o vision_ocr
// Usage:  ./vision_ocr LIST.txt OUT.jsonl [lang1,lang2]
//   LIST.txt has one image path per line. Each output line is JSON:
//   {"file":..., "seconds":..., "obs":[{"text":..., "x":..., "y":..., "w":..., "h":...}]}
//   Boxes are Vision's normalized coordinates (origin at the bottom left).
// Settings: recognitionLevel = .accurate, language correction left at its default,
// recognitionLanguages left at its default unless a comma list is passed.
// Lines are written in the order Vision returns them.

import Foundation
import Vision

let args = CommandLine.arguments
if args.count < 3 {
    FileHandle.standardError.write("usage: vision_ocr LIST.txt OUT.jsonl [langs]\n".data(using: .utf8)!)
    exit(2)
}
let listText = try String(contentsOfFile: args[1], encoding: .utf8)
let files = listText.split(separator: "\n").map { String($0) }.filter { !$0.isEmpty }
let langs: [String]? = args.count > 3 ? args[3].split(separator: ",").map { String($0) } : nil

// Report the defaults on this machine so the settings are on record.
let probe = VNRecognizeTextRequest()
probe.recognitionLevel = .accurate
let supported = (try? probe.supportedRecognitionLanguages()) ?? []
var info: [String: Any] = [
    "default_languages": probe.recognitionLanguages,
    "uses_language_correction_default": probe.usesLanguageCorrection,
    "revision": probe.revision,
    "supported_languages_accurate": supported,
]
if let l = langs { info["languages_used"] = l }
let infoData = try JSONSerialization.data(withJSONObject: info, options: [.sortedKeys])
FileHandle.standardError.write(infoData)
FileHandle.standardError.write("\n".data(using: .utf8)!)

FileManager.default.createFile(atPath: args[2], contents: nil)
let out = try FileHandle(forWritingTo: URL(fileURLWithPath: args[2]))

for f in files {
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    if let l = langs { req.recognitionLanguages = l }
    let handler = VNImageRequestHandler(url: URL(fileURLWithPath: f), options: [:])
    let t0 = Date()
    var obs: [[String: Any]] = []
    do {
        try handler.perform([req])
        for o in req.results ?? [] {
            guard let c = o.topCandidates(1).first else { continue }
            let b = o.boundingBox
            obs.append(["text": c.string, "x": b.origin.x, "y": b.origin.y, "w": b.size.width, "h": b.size.height])
        }
    } catch {
        FileHandle.standardError.write("error on \(f): \(error)\n".data(using: .utf8)!)
    }
    let secs = Date().timeIntervalSince(t0)
    let rec: [String: Any] = ["file": f, "seconds": secs, "obs": obs]
    var line = try JSONSerialization.data(withJSONObject: rec, options: [.sortedKeys])
    line.append("\n".data(using: .utf8)!)
    out.write(line)
}
try out.close()
