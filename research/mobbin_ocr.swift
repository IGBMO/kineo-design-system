import Foundation
import Vision
import AppKit

let root = "/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/Mobbin Inspo"
let out = "/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-research/ocr.jsonl"
let fm = FileManager.default
let paths = (fm.enumerator(atPath: root)?.allObjects as? [String] ?? []).filter { $0.hasSuffix(".png") }.sorted()
fm.createFile(atPath: out, contents: nil)
let handle = FileHandle(forWritingAtPath: out)!
for (i,path) in paths.enumerated() {
  autoreleasepool {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .fast
    request.usesLanguageCorrection = false
    do {
      try VNImageRequestHandler(url: URL(fileURLWithPath: root + "/" + path)).perform([request])
      let lines = request.results?.compactMap { $0.topCandidates(1).first?.string } ?? []
      let record: [String: Any] = ["path": path, "text": lines.joined(separator: "\n")]
      let data = try JSONSerialization.data(withJSONObject: record, options: [.sortedKeys])
      handle.write(data); handle.write(Data([10]))
    } catch { print("OCR error: \(path): \(error)") }
  }
  if i % 100 == 0 { print("OCR \(i+1)/\(paths.count)"); fflush(stdout) }
}
try handle.close()
print("Complete: \(paths.count)")
