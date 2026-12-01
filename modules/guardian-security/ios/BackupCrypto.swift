import Foundation
import Security
import CoreFoundation
import CryptoKit
import Clibsodium

enum GuardianFailure: String, Error { case locked, invalidFormat, keyInvalidated, noDeviceLock, conflict, storage, cancelled }

enum BackupCrypto {
  static let maxBytes = 8 * 1024 * 1024
  static func random(_ count: Int) throws -> Data {
    var data = Data(count: count)
    let status = data.withUnsafeMutableBytes { SecRandomCopyBytes(kSecRandomDefault, count, $0.baseAddress!) }
    guard status == errSecSuccess else { throw GuardianFailure.storage }
    return data
  }
  static func decode(_ value: Any?, count: Int? = nil) throws -> Data {
    guard let s = value as? String, s.utf8.count <= maxBytes * 2,
      let d = Data(base64Encoded: s), d.base64EncodedString() == s,
      count == nil || d.count == count else { throw GuardianFailure.invalidFormat }
    return d
  }
  static func json(_ text: String) throws -> [String: Any] {
    guard text.utf8.count <= maxBytes * 2 else { throw GuardianFailure.invalidFormat }
    var depth = 0, quoted = false, escaped = false
    for ch in text.utf8 {
      if quoted { if escaped { escaped = false } else if ch == 92 { escaped = true } else if ch == 34 { quoted = false } }
      else if ch == 34 { quoted = true }
      else if ch == 123 || ch == 91 { depth += 1; guard depth <= 16 else { throw GuardianFailure.invalidFormat } }
      else if ch == 125 || ch == 93 { depth -= 1; guard depth >= 0 else { throw GuardianFailure.invalidFormat } }
    }
    guard depth == 0, !quoted,
      let o = try JSONSerialization.jsonObject(with: Data(text.utf8)) as? [String: Any] else { throw GuardianFailure.invalidFormat }
    return o
  }
  static func stringify(_ o: [String: Any]) throws -> String {
    String(decoding: try JSONSerialization.data(withJSONObject: o, options: [.sortedKeys, .withoutEscapingSlashes]), as: UTF8.self)
  }
  static func seal(_ key: Data, _ plain: Data, _ aad: Data, nonce: Data? = nil) throws -> [String: Any] {
    let n = try AES.GCM.Nonce(data: nonce ?? random(12))
    let b = try AES.GCM.seal(plain, using: SymmetricKey(data: key), nonce: n, authenticating: aad)
    return ["nonce": Data(n).base64EncodedString(), "tag": b.tag.base64EncodedString(), "ciphertext": b.ciphertext.base64EncodedString()]
  }
  static func open(_ key: Data, _ o: [String: Any], _ aad: Data) throws -> Data {
    let n = try decode(o["nonce"], count: 12), tag = try decode(o["tag"], count: 16), c = try decode(o["ciphertext"])
    guard c.count <= maxBytes else { throw GuardianFailure.invalidFormat }
    let box = try AES.GCM.SealedBox(nonce: AES.GCM.Nonce(data: n), ciphertext: c, tag: tag)
    return try AES.GCM.open(box, using: SymmetricKey(data: key), authenticating: aad)
  }
  static func derive(_ password: String, _ salt: Data) throws -> Data {
    var p = Array(password.utf8), out = [UInt8](repeating: 0, count: 32)
    defer { p.withUnsafeMutableBytes { sodium_memzero($0.baseAddress, $0.count) }; out.withUnsafeMutableBytes { sodium_memzero($0.baseAddress, $0.count) } }
    guard !p.isEmpty, p.count <= 1024, salt.count == 16, sodium_init() >= 0 else { throw GuardianFailure.invalidFormat }
    let result = salt.withUnsafeBytes { saltBytes in
      p.withUnsafeBytes { passwordBytes in
        crypto_pwhash(&out, 32, passwordBytes.baseAddress!.assumingMemoryBound(to: CChar.self), UInt64(p.count),
          saltBytes.baseAddress!.assumingMemoryBound(to: UInt8.self), 3, 65536 * 1024, crypto_pwhash_ALG_ARGON2ID13)
      }
    }
    guard result == 0 else { throw GuardianFailure.storage }
    return Data(out)
  }
  static func aad(_ created: String, _ salt: String, _ nonce: String) -> Data {
    Data("CICLOPE_GUARDIAN_BACKUP\n1\n\(created)\nAES-256-GCM\nArgon2id\n19\n65536\n3\n1\n\(salt)\n\(nonce)".utf8)
  }
  static func validDate(_ value: String) -> Bool {
    value.range(of: #"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$"#, options: .regularExpression) != nil
  }
  static func encrypt(_ plain: String, _ password: String, _ created: String) throws -> String {
    guard plain.utf8.count <= maxBytes, validDate(created) else { throw GuardianFailure.invalidFormat }
    let salt = try random(16), nonce = try random(12)
    var key = try derive(password, salt); defer { key.resetBytes(in: 0..<key.count) }
    let s = salt.base64EncodedString(), n = nonce.base64EncodedString()
    let cipher = try seal(key, Data(plain.utf8), aad(created, s, n), nonce: nonce)
    return try stringify(["format": "CICLOPE_GUARDIAN_BACKUP", "version": 1, "createdAt": created,
      "encryption": ["algorithm": "AES-256-GCM", "kdf": ["algorithm": "Argon2id", "version": 19,
        "memoryKiB": 65536, "iterations": 3, "parallelism": 1, "salt": s], "nonce": n, "tag": cipher["tag"]!],
      "ciphertext": cipher["ciphertext"]!])
  }
  static func decrypt(_ text: String, _ password: String) throws -> String {
    let o = try json(text)
    guard o["format"] as? String == "CICLOPE_GUARDIAN_BACKUP", exactInt(o["version"], 1),
      let created = o["createdAt"] as? String, validDate(created),
      let e = o["encryption"] as? [String: Any], e["algorithm"] as? String == "AES-256-GCM",
      let k = e["kdf"] as? [String: Any], k["algorithm"] as? String == "Argon2id",
      exactInt(k["version"], 19), exactInt(k["memoryKiB"], 65536), exactInt(k["iterations"], 3), exactInt(k["parallelism"], 1),
      let s = k["salt"] as? String, let n = e["nonce"] as? String else { throw GuardianFailure.invalidFormat }
    guard Set(o.keys) == Set(["format","version","createdAt","encryption","ciphertext"]),
      Set(e.keys) == Set(["algorithm","kdf","nonce","tag"]),
      Set(k.keys) == Set(["algorithm","version","memoryKiB","iterations","parallelism","salt"]) else { throw GuardianFailure.invalidFormat }
    let salt = try decode(s, count: 16)
    _ = try decode(n, count: 12); _ = try decode(e["tag"], count: 16)
    guard try decode(o["ciphertext"]).count <= maxBytes else { throw GuardianFailure.invalidFormat }
    var key = try derive(password, salt); defer { key.resetBytes(in: 0..<key.count) }
    var plain = try open(key, ["nonce": n, "tag": e["tag"]!, "ciphertext": o["ciphertext"]!], aad(created, s, n))
    defer { plain.resetBytes(in: 0..<plain.count) }
    guard let decoded = String(data: plain, encoding: .utf8) else { throw GuardianFailure.invalidFormat }
    _ = try json(decoded)
    return decoded
  }
  static func exactInt(_ value: Any?, _ expected: Int) -> Bool {
    guard let n = value as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID() else { return false }
    return n.doubleValue == Double(expected)
  }
}
