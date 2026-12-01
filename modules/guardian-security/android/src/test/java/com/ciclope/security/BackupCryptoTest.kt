package com.ciclope.security
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import java.io.File

class BackupCryptoTest {
  private fun vector(): JSONObject {
    val path = System.getProperty("guardian.vector") ?: "../../../tests/fixtures/interop.json"
    return JSONObject(File(path).readText(Charsets.UTF_8))
  }
  @Test fun independentArgon2Vector() {
    val v = vector(); val kdf = v.getJSONObject("envelope").getJSONObject("encryption").getJSONObject("kdf")
    val key = BackupCrypto.derive(v.getString("password"), BackupCrypto.bytes(kdf.getString("salt")))
    assertEquals(v.getString("keyHex"), key.joinToString("") { "%02x".format(it) }); key.fill(0)
  }
  @Test fun decryptIndependentVector() {
    val v = vector()
    assertEquals(v.getString("plaintext"), BackupCrypto.decrypt(v.getJSONObject("envelope").toString(), v.getString("password")))
  }
  @Test fun roundtripUnicode() {
    val v = vector(); val password = v.getString("password"); val plain = v.getString("plaintext")
    val a = BackupCrypto.encrypt(plain,password,"2026-11-30T12:00:00.000Z")
    val b = BackupCrypto.encrypt(plain,password,"2026-11-30T12:00:00.000Z")
    assertNotEquals(a,b); assertEquals(plain,BackupCrypto.decrypt(a,password))
    assertFalse(a.contains("demo@example.invalid")); assertFalse(a.contains("Portal fictício"))
  }
  @Test fun wrongPasswordFails() {
    val v=vector(); assertThrows(Exception::class.java) { BackupCrypto.decrypt(v.getJSONObject("envelope").toString(),"incorreta") }
  }
  @Test fun tamperedTagFails() {
    val v=vector(); val o=v.getJSONObject("envelope")
    o.getJSONObject("encryption").put("tag",BackupCrypto.b64(ByteArray(16)))
    assertThrows(Exception::class.java) { BackupCrypto.decrypt(o.toString(),v.getString("password")) }
  }
  @Test fun metadataAuthenticated() {
    val v=vector(); val o=v.getJSONObject("envelope"); o.put("createdAt","2026-11-29T12:00:00.000Z")
    assertThrows(Exception::class.java) { BackupCrypto.decrypt(o.toString(),v.getString("password")) }
  }
  @Test fun maliciousKdfRejectedBeforeAllocation() {
    val v=vector(); val o=v.getJSONObject("envelope"); o.getJSONObject("encryption").getJSONObject("kdf").put("memoryKiB",2147483647)
    assertThrows(IllegalArgumentException::class.java) { BackupCrypto.decrypt(o.toString(),v.getString("password")) }
  }
  @Test fun emptyPasswordFails() { assertThrows(IllegalArgumentException::class.java) { BackupCrypto.derive("",ByteArray(16)) } }
  @Test fun nonceAndTagLengthValidated() {
    assertThrows(IllegalArgumentException::class.java) { BackupCrypto.open(ByteArray(32),JSONObject().put("nonce","").put("tag",""),ByteArray(0)) }
  }
  @Test fun deeplyNestedJsonRejected() {
    assertThrows(IllegalArgumentException::class.java) { BackupCrypto.boundedJson("[".repeat(1000) + "]".repeat(1000)) }
  }
}
