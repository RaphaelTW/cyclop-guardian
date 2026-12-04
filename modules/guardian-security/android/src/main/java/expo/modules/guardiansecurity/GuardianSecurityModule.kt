package expo.modules.guardiansecurity

import android.app.KeyguardManager
import android.content.Context
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.os.CancellationSignal
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import android.util.Base64
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class GuardianSecurityModule : Module() {
  private val alias = "ciclope.guardian.v1"
  @Volatile private var unlocked = false
  @Volatile private var busy = false
  private val aad = "CICLOPE_GUARDIAN_VAULT|1".toByteArray(Charsets.UTF_8)
  private val authenticators = BiometricManager.Authenticators.BIOMETRIC_STRONG or
    BiometricManager.Authenticators.DEVICE_CREDENTIAL

  private val context get() = appContext.reactContext ?: error("Context unavailable")
  private val vaultFile get() = File(context.filesDir, "guardian.vault")
  private fun atomic() = AtomicFile(vaultFile)
  private fun vaultExists() = vaultFile.exists() || File(vaultFile.path + ".bak").exists()
  private fun interruptedFirstWrite() = !vaultExists() && File(vaultFile.path + ".new").exists()
  private fun keyStore(): KeyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
  private fun keyExists() = keyStore().containsAlias(alias)
  private fun secureLock() = (context.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager).isDeviceSecure

  private fun key(): SecretKey {
    val store = keyStore()
    if (!store.containsAlias(alias)) {
      val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
      val spec = KeyGenParameterSpec.Builder(alias,
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .setUserAuthenticationRequired(true)
        .setUserAuthenticationParameters(15,
          KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL)
        .setRandomizedEncryptionRequired(true)
        .build()
      generator.init(spec)
      generator.generateKey()
    }
    return keyStore().getKey(alias, null) as SecretKey
  }

  private fun encrypt(json: String) {
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(Cipher.ENCRYPT_MODE, key())
    cipher.updateAAD(aad)
    val plaintext = json.toByteArray(Charsets.UTF_8)
    if (plaintext.size > 4 * 1024 * 1024) error("Vault too large")
    val ciphertext = try { cipher.doFinal(plaintext) } finally { plaintext.fill(0) }
    val envelope = JSONObject().put("version", 1)
      .put("nonce", Base64.encodeToString(cipher.iv, Base64.NO_WRAP))
      .put("ciphertext", Base64.encodeToString(ciphertext, Base64.NO_WRAP))
    val file = atomic()
    val stream = file.startWrite()
    try {
      stream.write(envelope.toString().toByteArray(Charsets.UTF_8))
      file.finishWrite(stream)
    } catch (error: Exception) {
      file.failWrite(stream)
      throw error
    }
  }

  private fun decrypt(): String {
    val raw = atomic().readFully()
    if (raw.size > 8 * 1024 * 1024) error("Vault too large")
    val envelope = JSONObject(String(raw, Charsets.UTF_8))
    if (envelope.getInt("version") != 1) error("Unsupported vault version")
    val nonce = Base64.decode(envelope.getString("nonce"), Base64.DEFAULT)
    val ciphertext = Base64.decode(envelope.getString("ciphertext"), Base64.DEFAULT)
    if (nonce.size != 12 || ciphertext.size < 16) error("Invalid vault")
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, nonce))
    cipher.updateAAD(aad)
    val plaintext = cipher.doFinal(ciphertext)
    return try { String(plaintext, Charsets.UTF_8) } finally { plaintext.fill(0) }
  }

  private fun prompt(promise: Promise, onSuccess: () -> Unit) {
    synchronized(this) {
      if (busy) { promise.reject("BUSY", "Outra operação de segurança está em andamento.", null); return }
      busy = true
    }
    val activity = appContext.currentActivity
    if (activity == null || !secureLock()) {
      busy = false
      promise.reject("NO_DEVICE_LOCK", "Configure um bloqueio de tela.", null)
      return
    }
    activity.runOnUiThread {
      try {
        val info = BiometricPrompt.Builder(activity)
          .setTitle("Ciclope Guardian")
          .setSubtitle("Confirme sua identidade para acessar o cofre")
          .setAllowedAuthenticators(authenticators)
          .build()
        info.authenticate(CancellationSignal(), activity.mainExecutor,
          object : BiometricPrompt.AuthenticationCallback() {
          override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
            try { onSuccess() } catch (error: Exception) {
              unlocked = false
              promise.reject("SECURITY_ERROR", "Cofre inacessível ou corrompido. Restaure um backup.", error)
            } finally { busy = false }
          }
          override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
            unlocked = false
            busy = false
            promise.reject("AUTH_CANCELLED", "Autenticação cancelada ou indisponível.", null)
          }
          })
      } catch (error: Exception) {
        busy = false
        promise.reject("AUTH_ERROR", "Não foi possível iniciar a autenticação.", error)
      }
    }
  }

  override fun definition() = ModuleDefinition {
    Name("GuardianSecurity")
    AsyncFunction("status") {
      when {
        !secureLock() -> "no_device_lock"
        interruptedFirstWrite() -> "key_invalidated"
        vaultExists() && !keyExists() -> "key_invalidated"
        vaultExists() -> "ready"
        else -> "empty"
      }
    }
    AsyncFunction("unlock") { promise: Promise ->
      unlocked = false
      val existing = vaultExists()
      if (existing && !keyExists()) {
        promise.reject("KEY_INVALIDATED", "A chave do cofre não está disponível. Restaure um backup.", null)
      } else {
        if (!existing) key()
        prompt(promise) {
          val json = if (existing) decrypt() else "[]".also { encrypt(it) }
          unlocked = true
          promise.resolve(json)
        }
      }
    }
    AsyncFunction("saveVault") { json: String, promise: Promise ->
      if (!unlocked || !vaultExists() || json.toByteArray(Charsets.UTF_8).size > 4 * 1024 * 1024) {
        promise.reject("LOCKED", "Cofre bloqueado ou inválido.", null)
      } else {
        prompt(promise) { encrypt(json); promise.resolve(null) }
      }
    }
    AsyncFunction("authenticate") { promise: Promise ->
      if (!unlocked) promise.reject("LOCKED", "Cofre bloqueado.", null)
      else prompt(promise) { promise.resolve(null) }
    }
    AsyncFunction("restoreVault") { json: String, promise: Promise ->
      if (!secureLock() || json.toByteArray(Charsets.UTF_8).size > 4 * 1024 * 1024) {
        promise.reject("INVALID_RESTORE", "Restauração inválida.", null)
      } else {
        unlocked = false
        if (keyExists()) keyStore().deleteEntry(alias)
        key()
        prompt(promise) { encrypt(json); unlocked = true; promise.resolve(null) }
      }
    }
    Function("lock") { unlocked = false }
  }
}
