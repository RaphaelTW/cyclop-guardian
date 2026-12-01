// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "GuardianCryptoValidation", platforms: [.macOS(.v13), .iOS(.v16)],
  products: [.library(name: "GuardianCrypto", targets: ["GuardianCrypto"])],
  dependencies: [.package(path: "../swift-sodium")],
  targets: [
    .target(name: "GuardianCrypto", dependencies: [.product(name: "Clibsodium", package: "swift-sodium")]),
    .testTarget(name: "GuardianCryptoTests", dependencies: ["GuardianCrypto"], resources: [.copy("interop.json")])
  ])
