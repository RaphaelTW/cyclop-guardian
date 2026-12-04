import ExpoModulesCore
import CryptoKit
import LocalAuthentication
import Security

public class GuardianSecurityModule: Module {
  private let account = "ciclope.guardian.v1"
  private let service = "ciclope.guardian.vault"
  private let aad = Data("CICLOPE_GUARDIAN_VAULT|1".utf8)
  private var unlocked = false

  private var fileURL: URL {
    FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
      .appendingPathComponent("guardian.vault")
  }

  private func hasDeviceLock() -> Bool {
    var error: NSError?
    return LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: &error)
  }

  private func keyQuery() -> [String: Any] {
    [kSecClass as String: kSecClassGenericPassword,
     kSecAttrAccount as String: account,
     kSecAttrService as String: service,
     kSecAttrSynchronizable as String: kCFBooleanFalse as Any]
  }

  private func key() throws -> Data {
    var query = keyQuery()
    query[kSecReturnData as String] = true
    query[kSecMatchLimit as String] = kSecMatchLimitOne
    query[kSecUseOperationPrompt as String] = "Confirme sua identidade para acessar o cofre"
    var result: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    if status == errSecItemNotFound { throw NSError(domain: "GuardianSecurity", code: 2,
      userInfo: [NSLocalizedDescriptionKey: "A chave do cofre não está disponível. Restaure um backup."]) }
    guard status == errSecSuccess, let data = result as? Data, data.count == 32 else {
      throw NSError(domain: "GuardianSecurity", code: Int(status),
        userInfo: [NSLocalizedDescriptionKey: "Autenticação cancelada ou indisponível."])
    }
    return data
  }

  private func createKey() throws {
    guard hasDeviceLock() else { throw NSError(domain: "GuardianSecurity", code: 1,
      userInfo: [NSLocalizedDescriptionKey: "Configure um código de bloqueio no dispositivo."]) }
    var bytes = Data(count: 32)
    let result = bytes.withUnsafeMutableBytes { buffer in
      SecRandomCopyBytes(kSecRandomDefault, 32, buffer.baseAddress!)
    }
    guard result == errSecSuccess else { throw NSError(domain: "GuardianSecurity", code: 3) }
    var error: Unmanaged<CFError>?
    guard let access = SecAccessControlCreateWithFlags(nil,
      kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .userPresence, &error) else {
      throw NSError(domain: "GuardianSecurity", code: 4)
    }
    var query = keyQuery()
    query[kSecAttrAccessControl as String] = access
    query[kSecValueData as String] = bytes
    let status = SecItemAdd(query as CFDictionary, nil)
    bytes.resetBytes(in: 0..<bytes.count)
    guard status == errSecSuccess || status == errSecDuplicateItem else {
      throw NSError(domain: "GuardianSecurity", code: Int(status))
    }
  }

  private func seal(_ json: String, using rawKey: Data) throws {
    let nonce = AES.GCM.Nonce()
    var plaintext = Data(json.utf8)
    defer { plaintext.resetBytes(in: 0..<plaintext.count) }
    let sealed = try AES.GCM.seal(plaintext, using: SymmetricKey(data: rawKey),
      nonce: nonce, authenticating: aad)
    guard let combined = sealed.combined else { throw NSError(domain: "GuardianSecurity", code: 5) }
    let envelope: [String: Any] = ["version": 1, "sealed": combined.base64EncodedString()]
    let bytes = try JSONSerialization.data(withJSONObject: envelope)
    var url = fileURL
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(),
      withIntermediateDirectories: true)
    try bytes.write(to: url, options: [.atomic, .completeFileProtection])
    var values = URLResourceValues()
    values.isExcludedFromBackup = true
    try url.setResourceValues(values)
  }

  private func open(using rawKey: Data) throws -> String {
    let bytes = try Data(contentsOf: fileURL)
    guard bytes.count <= 8 * 1024 * 1024,
      let object = try JSONSerialization.jsonObject(with: bytes) as? [String: Any],
      object["version"] as? Int == 1,
      let encoded = object["sealed"] as? String,
      let combined = Data(base64Encoded: encoded), combined.count >= 28 else {
      throw NSError(domain: "GuardianSecurity", code: 6,
        userInfo: [NSLocalizedDescriptionKey: "Cofre inválido ou corrompido."])
    }
    let box = try AES.GCM.SealedBox(combined: combined)
    var plaintext = try AES.GCM.open(box, using: SymmetricKey(data: rawKey),
      authenticating: aad)
    defer { plaintext.resetBytes(in: 0..<plaintext.count) }
    guard let json = String(data: plaintext, encoding: .utf8) else {
      throw NSError(domain: "GuardianSecurity", code: 7)
    }
    return json
  }

  private func authenticatePresence() async throws {
    let context = LAContext()
    try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
      context.evaluatePolicy(.deviceOwnerAuthentication,
        localizedReason: "Confirme sua identidade no Ciclope Guardian") { success, error in
          if success { continuation.resume(returning: ()) }
          else { continuation.resume(throwing: error ?? NSError(domain: "GuardianSecurity", code: 8)) }
        }
    }
  }

  public func definition() -> ModuleDefinition {
    Name("GuardianSecurity")
    AsyncFunction("status") { () -> String in
      if !self.hasDeviceLock() { return "no_device_lock" }
      return FileManager.default.fileExists(atPath: self.fileURL.path) ? "ready" : "empty"
    }
    AsyncFunction("unlock") { () throws -> String in
      self.unlocked = false
      let exists = FileManager.default.fileExists(atPath: self.fileURL.path)
      if !exists { try self.createKey() }
      var rawKey = try self.key()
      defer { rawKey.resetBytes(in: 0..<rawKey.count) }
      let json: String
      if exists { json = try self.open(using: rawKey) }
      else { json = "[]"; try self.seal(json, using: rawKey) }
      self.unlocked = true
      return json
    }
    AsyncFunction("saveVault") { (json: String) throws in
      guard self.unlocked, FileManager.default.fileExists(atPath: self.fileURL.path),
        json.utf8.count <= 4 * 1024 * 1024 else {
        throw NSError(domain: "GuardianSecurity", code: 9,
          userInfo: [NSLocalizedDescriptionKey: "Cofre bloqueado ou inválido."])
      }
      var rawKey = try self.key()
      defer { rawKey.resetBytes(in: 0..<rawKey.count) }
      try self.seal(json, using: rawKey)
    }
    AsyncFunction("authenticate") { () async throws in
      guard self.unlocked else { throw NSError(domain: "GuardianSecurity", code: 9) }
      try await self.authenticatePresence()
    }
    AsyncFunction("restoreVault") { (json: String) async throws in
      guard self.hasDeviceLock(), json.utf8.count <= 4 * 1024 * 1024 else {
        throw NSError(domain: "GuardianSecurity", code: 10)
      }
      self.unlocked = false
      try await self.authenticatePresence()
      SecItemDelete(self.keyQuery() as CFDictionary)
      try self.createKey()
      var rawKey = try self.key()
      defer { rawKey.resetBytes(in: 0..<rawKey.count) }
      try self.seal(json, using: rawKey)
      self.unlocked = true
    }
    Function("lock") { self.unlocked = false }
  }
}
