package com.ciclope.security

import org.bouncycastle.crypto.generators.Argon2BytesGenerator
import org.bouncycastle.crypto.params.Argon2Parameters
import org.json.JSONObject
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/** No platform keys here: portable format shared with CryptoKit/libsodium. */
object BackupCrypto {
  const val MAX_BYTES = 8 * 1024 * 1024
  fun boundedJson(text: String): JSONObject {
    require(text.toByteArray(Charsets.UTF_8).size <= MAX_BYTES * 2)
    var depth = 0; var quoted = false; var escaped = false
    for (ch in text) {
      if (quoted) { if (escaped) escaped = false else if (ch == '\\') escaped = true else if (ch == '"') quoted = false }
      else when (ch) {
        '"' -> quoted = true
        '{', '[' -> { depth++; require(depth <= 16) }
        '}', ']' -> { depth--; require(depth >= 0) }
      }
    }
    require(depth == 0 && !quoted)
    return JSONObject(text)
  }
  fun b64(b: ByteArray): String = java.util.Base64.getEncoder().encodeToString(b)
  fun bytes(s: String): ByteArray {
    require(s.length <= MAX_BYTES * 2 && s.matches(Regex("[A-Za-z0-9+/]*={0,2}")))
    val b = java.util.Base64.getDecoder().decode(s)
    require(b64(b) == s)
    return b
  }
  fun random(size: Int) = ByteArray(size).also { SecureRandom().nextBytes(it) }
  fun seal(key: ByteArray, plain: ByteArray, aad: ByteArray, nonce: ByteArray = random(12)): JSONObject {
    val c = Cipher.getInstance("AES/GCM/NoPadding")
    c.init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, nonce))
    c.updateAAD(aad)
    val out = c.doFinal(plain)
    return JSONObject().put("nonce", b64(nonce)).put("tag", b64(out.copyOfRange(out.size - 16, out.size)))
      .put("ciphertext", b64(out.copyOfRange(0, out.size - 16)))
  }
  fun open(key: ByteArray, e: JSONObject, aad: ByteArray): ByteArray {
    val nonce = bytes(e.getString("nonce")); val tag = bytes(e.getString("tag"))
    require(nonce.size == 12 && tag.size == 16)
    val c = Cipher.getInstance("AES/GCM/NoPadding")
    c.init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, nonce))
    c.updateAAD(aad)
    val cipher = bytes(e.getString("ciphertext")); require(cipher.size <= MAX_BYTES)
    return c.doFinal(cipher + tag)
  }
  fun derive(password: String, salt: ByteArray): ByteArray {
    val p = password.toByteArray(Charsets.UTF_8)
    require(p.isNotEmpty() && p.size <= 1024 && salt.size == 16)
    try {
      val params = Argon2Parameters.Builder(Argon2Parameters.ARGON2_id).withVersion(Argon2Parameters.ARGON2_VERSION_13)
        .withMemoryAsKB(65536).withIterations(3).withParallelism(1).withSalt(salt).build()
      val gen = Argon2BytesGenerator(); gen.init(params)
      return ByteArray(32).also { gen.generateBytes(p, it); params.clear() }
    } finally { p.fill(0) }
  }
  fun aad(created: String, salt: String, nonce: String) =
    "CICLOPE_GUARDIAN_BACKUP\n1\n$created\nAES-256-GCM\nArgon2id\n19\n65536\n3\n1\n$salt\n$nonce".toByteArray(Charsets.UTF_8)
  fun encrypt(plain: String, password: String, created: String): String {
    require(created.matches(Regex("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z")))
    val salt = random(16); val nonce = random(12); val key = derive(password, salt)
    val data = plain.toByteArray(Charsets.UTF_8)
    try {
      require(data.size <= MAX_BYTES)
      val enc = seal(key, data, aad(created, b64(salt), b64(nonce)), nonce)
      val kdf = JSONObject().put("algorithm", "Argon2id").put("version", 19).put("memoryKiB", 65536)
        .put("iterations", 3).put("parallelism", 1).put("salt", b64(salt))
      return JSONObject().put("format", "CICLOPE_GUARDIAN_BACKUP").put("version", 1).put("createdAt", created)
        .put("encryption", JSONObject().put("algorithm", "AES-256-GCM").put("kdf", kdf)
          .put("nonce", enc.getString("nonce")).put("tag", enc.getString("tag")))
        .put("ciphertext", enc.getString("ciphertext")).toString()
    } finally { key.fill(0); data.fill(0) }
  }
  fun decrypt(text: String, password: String): String {
    require(text.toByteArray(Charsets.UTF_8).size <= MAX_BYTES * 2)
    val o = boundedJson(text); val e = o.getJSONObject("encryption"); val k = e.getJSONObject("kdf")
    require(o.keys().asSequence().toSet() == setOf("format", "version", "createdAt", "encryption", "ciphertext"))
    require(e.keys().asSequence().toSet() == setOf("algorithm", "kdf", "nonce", "tag"))
    require(k.keys().asSequence().toSet() == setOf("algorithm", "version", "memoryKiB", "iterations", "parallelism", "salt"))
    require(o.getString("format") == "CICLOPE_GUARDIAN_BACKUP" && o.get("version") == 1)
    require(e.getString("algorithm") == "AES-256-GCM" && k.getString("algorithm") == "Argon2id")
    // Exact v1 parameters are checked before allocating KDF memory (DoS protection).
    require(k.get("version") == 19 && k.get("memoryKiB") == 65536 && k.get("iterations") == 3 && k.get("parallelism") == 1)
    val created = o.getString("createdAt")
    require(created.matches(Regex("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z")))
    val salt = bytes(k.getString("salt")); require(salt.size == 16)
    require(bytes(e.getString("nonce")).size == 12 && bytes(e.getString("tag")).size == 16)
    require(bytes(o.getString("ciphertext")).size <= MAX_BYTES)
    val key = derive(password, salt)
    try {
      val plain = open(key, JSONObject().put("nonce", e.getString("nonce")).put("tag", e.getString("tag"))
        .put("ciphertext", o.getString("ciphertext")), aad(created, k.getString("salt"), e.getString("nonce")))
      try { val decoded = Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(plain)).toString(); boundedJson(decoded); return decoded }
      finally { plain.fill(0) }
    } finally { key.fill(0) }
  }
}
