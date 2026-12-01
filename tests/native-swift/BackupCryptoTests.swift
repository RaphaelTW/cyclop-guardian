import XCTest
@testable import GuardianCrypto
final class BackupCryptoTests: XCTestCase {
  func vector() throws -> [String: Any] {
    try JSONSerialization.jsonObject(with: Data(contentsOf: Bundle.module.url(forResource: "interop", withExtension: "json")!)) as! [String: Any]
  }
  func testIndependentArgon2Vector() throws {
    let v = try vector(), envelope = v["envelope"] as! [String: Any], e = envelope["encryption"] as! [String: Any], k = e["kdf"] as! [String: Any]
    let key = try BackupCrypto.derive(v["password"] as! String, BackupCrypto.decode(k["salt"], count: 16))
    XCTAssertEqual(key.map { String(format: "%02x", $0) }.joined(), v["keyHex"] as? String)
  }
  func testIndependentEnvelope() throws {
    let v = try vector()
    XCTAssertEqual(try BackupCrypto.decrypt(BackupCrypto.stringify(v["envelope"] as! [String: Any]), v["password"] as! String), v["plaintext"] as? String)
  }
  func testRoundtripAndWrongPassword() throws {
    let v = try vector(), password = v["password"] as! String, plain = v["plaintext"] as! String
    let out = try BackupCrypto.encrypt(plain, password, "2026-11-30T12:00:00.000Z")
    XCTAssertEqual(try BackupCrypto.decrypt(out, password), plain)
    XCTAssertThrowsError(try BackupCrypto.decrypt(out, "incorreta"))
    XCTAssertFalse(out.contains("demo@example.invalid"))
  }
  func testMaliciousParameters() throws {
    let v = try vector(); var o = v["envelope"] as! [String: Any], e = o["encryption"] as! [String: Any], k = e["kdf"] as! [String: Any]
    k["memoryKiB"] = 2147483647; e["kdf"] = k; o["encryption"] = e
    XCTAssertThrowsError(try BackupCrypto.decrypt(BackupCrypto.stringify(o), v["password"] as! String))
  }
  func testTampering() throws {
    let v = try vector(); var o = v["envelope"] as! [String: Any]
    o["createdAt"] = "2026-11-29T12:00:00.000Z"
    XCTAssertThrowsError(try BackupCrypto.decrypt(BackupCrypto.stringify(o), v["password"] as! String))
  }
}
