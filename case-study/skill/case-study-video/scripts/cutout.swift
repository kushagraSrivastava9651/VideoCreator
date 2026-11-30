// cs-cutout <in.png> <out.png> — lift the subject(s) out of a photo with Apple Vision (the same model as "Lift subject"
// in Photos) and write them on a transparent background. Exit 3 when no subject is found.
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else { FileHandle.standardError.write("usage: cs-cutout in.png out.png\n".data(using: .utf8)!); exit(2) }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1])) else { FileHandle.standardError.write("cannot read \(args[1])\n".data(using: .utf8)!); exit(2) }
let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: image)
do {
  try handler.perform([request])
  guard let result = request.results?.first, !result.allInstances.isEmpty else { print("no subject found"); exit(3) }
  let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: false)
  let out = CIImage(cvPixelBuffer: buffer)
  try CIContext().writePNGRepresentation(of: out, to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  print("cut out \(result.allInstances.count) subject(s)")
} catch {
  FileHandle.standardError.write("vision failed: \(error)\n".data(using: .utf8)!)
  exit(4)
}
