import ExpoModulesCore
import Foundation
import Security
import LocalAuthentication
import UIKit
import Darwin

public class GuardianSecurityModule: Module {
  private let gate = NSRecursiveLock()
  private let queue = DispatchQueue(label: "com.ciclope.security")
  private var key: Data?
  private var token: String?
  private var deadline: TimeInterval = 0
  private var seconds: TimeInterval = 30
  private var generation = 0
  private var lastVerified: TimeInterval = 0
  private var authContext: LAContext?
  private var clipboardChange: Int?
  private var shade: UIView?
  private var captureProtection = true
  private var observers: [NSObjectProtocol] = []
  private let service = "com.ciclope.guardian.data.v1"
  private var now: TimeInterval { ProcessInfo.processInfo.systemUptime }
  private var directory: URL {
    get throws {
      var url = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true).appendingPathComponent("guardian", isDirectory: true)
      try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true, attributes: [.protectionKey: FileProtectionType.complete])
      var values = URLResourceValues(); values.isExcludedFromBackup = true; try url.setResourceValues(values)
      return url
    }
  }
  private func file(_ name: String) throws -> URL { try directory.appendingPathComponent(name) }
  private func exists(_ name: String) -> Bool { (try? file(name)).map { FileManager.default.fileExists(atPath: $0.path) } ?? false }
  private func sync<T>(_ block: () throws -> T) rethrows -> T { gate.lock(); defer { gate.unlock() }; return try block() }

  public func definition() -> ModuleDefinition {
    Name("GuardianSecurity")
    Events("onLock")
    OnCreate {
      self.queue.async { self.cleanupPickerCopies() }
      self.observers.append(NotificationCenter.default.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.showShade() })
      self.observers.append(NotificationCenter.default.addObserver(forName: UIScreen.capturedDidChangeNotification, object: nil, queue: .main) { [weak self] _ in
        if self?.captureProtection == true && UIScreen.main.isCaptured { self?.sync { self?.lockNow() }; self?.showShade() }
        else if UIApplication.shared.applicationState == .active { self?.shade?.removeFromSuperview(); self?.shade = nil }
      })
    }
    OnAppEntersBackground { self.sync { self.lockNow() } }
    OnAppBecomesActive {
      if !self.captureProtection || !UIScreen.main.isCaptured { self.shade?.removeFromSuperview(); self.shade = nil }
    }
    OnDestroy { self.sync { self.lockNow() }; self.observers.forEach { NotificationCenter.default.removeObserver($0) } }
    AsyncFunction("status") { () -> [String: Any] in
      let c = LAContext(); var error: NSError?
      return ["exists": self.exists("guardian.vault") || self.exists("guardian.previous") || UserDefaults.standard.bool(forKey: "guardian.created"),
        "secure": c.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error),
        "protection": "Keychain · userPresence · ThisDeviceOnly", "interrupted": self.exists("guardian.vault.pending")]
    }
    AsyncFunction("unlock") { (create: Bool, promise: Promise) in self.authenticate(create, prior: nil, promise: promise) }
    AsyncFunction("reauthenticate") { (token: String, promise: Promise) in self.authenticate(false, prior: token, promise: promise) }
    Function("lock") { self.sync { self.lockNow() } }
    Function("touch") { (token: String, seconds: Int) in try self.sync {
      _ = try self.checked(token); guard [15,30,60,120,300].contains(seconds) else { throw GuardianFailure.invalidFormat }
      self.seconds = Double(seconds); self.deadline = self.now + self.seconds; self.expire()
    } }
    AsyncFunction("read") { (token: String) -> String in try self.sync { try self.readVault(token) } }.runOnQueue(queue)
    AsyncFunction("write") { (token: String, json: String, expected: Int) in try self.sync {
      let key = try self.checked(token), old = try BackupCrypto.json(self.readVault(token)), next = try BackupCrypto.json(json)
      guard BackupCrypto.exactInt(old["revision"], expected), BackupCrypto.exactInt(next["revision"], expected + 1),
        BackupCrypto.exactInt(next["version"], 1), let rows = next["credentials"] as? [Any], rows.count <= 2000,
        json.utf8.count <= BackupCrypto.maxBytes else { throw GuardianFailure.conflict }
      try self.save(key, json)
    } }.runOnQueue(queue)
    AsyncFunction("readText") { (token: String, uri: String, limit: Int) -> String in
      _ = try self.sync { try self.checked(token) }
      guard limit > 0, limit <= BackupCrypto.maxBytes * 2, let url = URL(string: uri), url.isFileURL else { throw GuardianFailure.invalidFormat }
      defer { self.discardPickedCopy(url) }
      let access = url.startAccessingSecurityScopedResource(); defer { if access { url.stopAccessingSecurityScopedResource() } }
      let handle = try FileHandle(forReadingFrom: url); defer { try? handle.close() }
      var bytes = try handle.read(upToCount: limit + 1) ?? Data(); defer { bytes.resetBytes(in: 0..<bytes.count) }
      guard bytes.count <= limit, let value = String(data: bytes, encoding: .utf8) else { throw GuardianFailure.invalidFormat }
      _ = try self.sync { try self.checked(token) }
      return value
    }.runOnQueue(queue)
    AsyncFunction("discardPickedFile") { (uri: String) in
      if let url = URL(string: uri), url.isFileURL { self.discardPickedCopy(url) }
    }.runOnQueue(queue)
    AsyncFunction("exportBackup") { (token: String, password: String, created: String) -> String in
      let plain = try self.sync { () -> String in
        _ = try self.checked(token); guard self.now - self.lastVerified < 15 else { throw GuardianFailure.locked }; self.lastVerified = 0
        return try self.readVault(token)
      }
      let out = try BackupCrypto.encrypt(plain, password, created)
      return try self.sync {
      _ = try self.checked(token)
      let url = FileManager.default.temporaryDirectory.appendingPathComponent("guardian-export-\(UUID().uuidString).cguardian")
      try Data(out.utf8).write(to: url, options: [.atomic, .completeFileProtection]); return url.absoluteString
    } }.runOnQueue(queue)
    AsyncFunction("decryptBackup") { (token: String, text: String, password: String) -> String in
      _ = try self.sync { try self.checked(token) }; let out = try BackupCrypto.decrypt(text, password)
      _ = try self.sync { try self.checked(token) }; return out
    }.runOnQueue(queue)
    AsyncFunction("recover") { (token: String) in try self.sync {
      let key = try self.checked(token), old = try self.decryptVault(key, String(contentsOf: self.file("guardian.previous"), encoding: .utf8))
      try self.atomic(self.file("guardian.vault"), self.encrypted(key, old))
    } }.runOnQueue(queue)
    AsyncFunction("resetInaccessible") { (confirmation: String, promise: Promise) in
      guard confirmation == "EXCLUIR COFRE INACESSÍVEL" else { promise.reject("CONFIRMATION", "Confirmação necessária"); return }
      let context = LAContext()
      context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Excluir permanentemente o cofre inacessível") { success, _ in
        guard success else { promise.reject("AUTH_CANCELLED", "Cancelado"); return }
        do { try self.sync {
          self.lockNow()
          try FileManager.default.removeItem(at: self.directory)
          let status = SecItemDelete(self.keyQuery() as CFDictionary)
          guard status == errSecSuccess || status == errSecItemNotFound else { throw GuardianFailure.keyInvalidated }
          UserDefaults.standard.removeObject(forKey: "guardian.created")
        }; promise.resolve(nil) } catch { promise.reject("STORAGE", "Falha ao excluir") }
      }
    }
    AsyncFunction("copySensitive") { (token: String, text: String, seconds: Int) in try self.sync {
      _ = try self.checked(token); guard [10,15,30,60].contains(seconds), text.count <= 8192 else { throw GuardianFailure.invalidFormat }
      UIPasteboard.general.setItems([["public.utf8-plain-text": text]], options: [.localOnly: true, .expirationDate: Date().addingTimeInterval(Double(seconds))])
      self.clipboardChange = UIPasteboard.general.changeCount
    } }.runOnQueue(.main)
    Function("clearOwnedClipboard") { self.sync { self.clearClipboard() } }
    Function("openSecuritySettings") {
      DispatchQueue.main.async { if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) } }
    }
    Function("setCaptureProtection") { (enabled: Bool) in
      // Public APIs cannot prevent screenshots. The privacy shade is always enabled.
      self.sync { self.captureProtection = enabled }
      if enabled && UIScreen.main.isCaptured { self.sync { self.lockNow() }; DispatchQueue.main.async { self.showShade() } }
      else if !enabled { DispatchQueue.main.async { if UIApplication.shared.applicationState == .active { self.shade?.removeFromSuperview(); self.shade = nil } } }
    }
  }
  private func keyQuery() -> [String: Any] {
    [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: "vault-key"]
  }
  private func discardPickedCopy(_ source: URL) {
    let url = source.resolvingSymlinksInPath().standardizedFileURL
    let temp = FileManager.default.temporaryDirectory.resolvingSymlinksInPath().standardizedFileURL.path + "/"
    let inbox = URL(fileURLWithPath: NSHomeDirectory()).appendingPathComponent("Documents/Inbox").resolvingSymlinksInPath().standardizedFileURL.path + "/"
    // Never remove a provider's original, the vault, or a general document path.
    if url.path.hasPrefix(temp) || url.path.hasPrefix(inbox) { try? FileManager.default.removeItem(at: url) }
  }
  private func cleanupPickerCopies() {
    let root = FileManager.default.temporaryDirectory
    if let directories = try? FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: [.isDirectoryKey]) {
      for candidate in directories where candidate.lastPathComponent.hasSuffix("Inbox") {
        if let files = try? FileManager.default.contentsOfDirectory(at: candidate, includingPropertiesForKeys: nil) {
          files.forEach { self.discardPickedCopy($0) }
        }
      }
    }
    let inbox = URL(fileURLWithPath: NSHomeDirectory()).appendingPathComponent("Documents/Inbox")
    if let files = try? FileManager.default.contentsOfDirectory(at: inbox, includingPropertiesForKeys: nil) { files.forEach { self.discardPickedCopy($0) } }
  }
  private func authenticate(_ create: Bool, prior: String?, promise: Promise) {
    sync {
      if authContext != nil { promise.reject("BUSY", "Autenticação em andamento"); return }
      if let prior = prior { do { _ = try checked(prior) } catch { promise.reject("LOCKED", "Cofre bloqueado"); return } }
      let context = LAContext(); context.localizedReason = "Libere a chave do seu cofre"
      context.touchIDAuthenticationAllowableReuseDuration = 0
      var error: NSError?
      guard context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) else { promise.reject("NO_DEVICE_LOCK", "Configure o bloqueio do celular"); return }
      guard !create || (!exists("guardian.vault") && !UserDefaults.standard.bool(forKey: "guardian.created")) else { promise.reject("EXISTS", "O cofre já existe"); return }
      authContext = context; generation += 1; let op = generation
      queue.async {
        do {
          if create {
            // Creation is authorized by the OS, and the first read must pass the Keychain ACL as well.
            let semaphore = DispatchSemaphore(value: 0); var authenticated = false
            context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "Crie seu cofre protegido") { ok, _ in authenticated = ok; semaphore.signal() }
            semaphore.wait()
            guard authenticated else { throw GuardianFailure.cancelled }
            try self.sync {
              guard op == self.generation else { throw GuardianFailure.locked }
              var fresh = try BackupCrypto.random(32); defer { fresh.resetBytes(in: 0..<fresh.count) }
              var aclError: Unmanaged<CFError>?
              guard let acl = SecAccessControlCreateWithFlags(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .userPresence, &aclError) else { throw GuardianFailure.keyInvalidated }
              var q = self.keyQuery(); q[kSecAttrAccessControl as String] = acl; q[kSecValueData as String] = fresh
              q[kSecUseAuthenticationContext as String] = context
              // Do not silently replace a stale/orphaned key.
              guard SecItemAdd(q as CFDictionary, nil) == errSecSuccess else { throw GuardianFailure.keyInvalidated }
              UserDefaults.standard.set(true, forKey: "guardian.created")
              try self.save(fresh, "{\"version\":1,\"revision\":0,\"credentials\":[]}")
            }
          }
          var q = self.keyQuery(); q[kSecReturnData as String] = true
          q[kSecUseAuthenticationContext as String] = context
          q[kSecUseOperationPrompt as String] = "Libere a chave do seu cofre"
          var result: CFTypeRef?
          let status = SecItemCopyMatching(q as CFDictionary, &result)
          guard status == errSecSuccess, var data = result as? Data, data.count == 32 else {
            if status == errSecUserCanceled || status == errSecAuthFailed { throw GuardianFailure.cancelled }
            throw GuardianFailure.keyInvalidated
          }
          defer { data.resetBytes(in: 0..<data.count) }
          try self.sync {
            guard op == self.generation else { throw GuardianFailure.locked }
            self.key?.resetBytes(in: 0..<32); self.key = data
            self.token = prior ?? UUID().uuidString; self.deadline = self.now + self.seconds; self.lastVerified = self.now
            self.authContext = nil; context.invalidate(); self.expire()
            promise.resolve(prior == nil ? self.token : nil)
          }
        } catch {
          self.sync { self.authContext = nil; self.lockNow() }
          let code = (error as? GuardianFailure) == .cancelled ? "AUTH_CANCELLED" : "KEY_INVALIDATED"
          promise.reject(code, "Não foi possível liberar a chave do cofre")
        }
      }
    }
  }
  private func checked(_ t: String) throws -> Data {
    guard token == t, now < deadline, let key = key, (!captureProtection || !UIScreen.main.isCaptured) else { lockNow(); throw GuardianFailure.locked }
    return key
  }
  private func expire() {
    let at = deadline
    DispatchQueue.main.asyncAfter(deadline: .now() + max(0.01, at - now)) { self.sync { if self.deadline == at && self.now >= at { self.lockNow() } } }
  }
  private func lockNow() {
    generation += 1; authContext?.invalidate(); authContext = nil
    key?.resetBytes(in: 0..<32); key = nil; token = nil; deadline = 0; lastVerified = 0
    clearClipboard(); sendEvent("onLock")
  }
  private func clearClipboard() {
    guard let change = clipboardChange else { return }; clipboardChange = nil
    DispatchQueue.main.async { if UIPasteboard.general.changeCount == change { UIPasteboard.general.items = [] } }
  }
  private func showShade() {
    guard shade == nil, let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap({ $0.windows }).first(where: { $0.isKeyWindow }) else { return }
    let v = UIView(frame: window.bounds); v.autoresizingMask = [.flexibleWidth, .flexibleHeight]; v.backgroundColor = .systemBackground
    let label = UILabel(frame: v.bounds); label.text = "Ciclope Guardian\nSeu cofre está protegido."; label.numberOfLines = 2
    label.textAlignment = .center; label.autoresizingMask = [.flexibleWidth, .flexibleHeight]; v.addSubview(label); window.addSubview(v); shade = v
  }
  private func encrypted(_ key: Data, _ plain: String) throws -> Data {
    var o = try BackupCrypto.seal(key, Data(plain.utf8), Data("guardian.vault.v1".utf8)); o["version"] = 1
    return Data(try BackupCrypto.stringify(o).utf8)
  }
  private func decryptVault(_ key: Data, _ text: String) throws -> String {
    let o = try BackupCrypto.json(text); guard BackupCrypto.exactInt(o["version"], 1) else { throw GuardianFailure.invalidFormat }
    var d = try BackupCrypto.open(key, o, Data("guardian.vault.v1".utf8)); defer { d.resetBytes(in: 0..<d.count) }
    guard let s = String(data: d, encoding: .utf8) else { throw GuardianFailure.invalidFormat }; return s
  }
  private func readVault(_ t: String) throws -> String {
    let k = try checked(t), url = try file("guardian.vault")
    let size = (try url.resourceValues(forKeys: [.fileSizeKey])).fileSize ?? Int.max
    guard size <= BackupCrypto.maxBytes * 2 else { throw GuardianFailure.invalidFormat }
    return try decryptVault(k, String(contentsOf: url, encoding: .utf8))
  }
  private func atomic(_ target: URL, _ data: Data) throws {
    let pending = target.appendingPathExtension("pending")
    try data.write(to: pending, options: .completeFileProtection)
    let handle = try FileHandle(forWritingTo: pending); try handle.synchronize(); try handle.close()
    // POSIX rename replaces the file atomically on the same volume.
    guard rename(pending.path, target.path) == 0 else { throw GuardianFailure.storage }
    let fd = open(target.deletingLastPathComponent().path, O_RDONLY); if fd >= 0 { _ = fsync(fd); close(fd) }
  }
  private func save(_ key: Data, _ json: String) throws {
    if exists("guardian.vault") {
      let data = try Data(contentsOf: file("guardian.vault")); _ = try decryptVault(key, String(decoding: data, as: UTF8.self))
      try atomic(file("guardian.previous"), data)
    }
    try atomic(file("guardian.vault"), encrypted(key, json))
    if exists("guardian.previous") { try? FileManager.default.removeItem(at: file("guardian.previous")) }
  }
}
