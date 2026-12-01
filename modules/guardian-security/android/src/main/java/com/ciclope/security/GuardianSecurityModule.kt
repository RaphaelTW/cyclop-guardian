package com.ciclope.security

import android.app.KeyguardManager
import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.os.PersistableBundle
import android.os.SystemClock
import android.provider.Settings
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyInfo
import android.security.keystore.KeyProperties
import android.view.WindowManager
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.security.KeyStore
import java.util.UUID
import java.util.concurrent.Executors
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec

class GuardianSecurityModule : Module() {
  private val alias = "ciclope.guardian.wrap.v1"
  private val gate = Any()
  private val worker = Executors.newSingleThreadExecutor()
  private val handler = Handler(Looper.getMainLooper())
  private var dataKey: ByteArray? = null
  private var session: String? = null
  private var deadline = 0L
  private var timeout = 30
  private var authGeneration = 0L
  private var prompt: BiometricPrompt? = null
  private var clipboardLabel: String? = null
  private var pendingAuth = false
  private var recentlyVerified = 0L
  private val ctx: Context get() = requireNotNull(appContext.reactContext)
  private val dir: File get() = File(ctx.noBackupFilesDir, "guardian").also { it.mkdirs() }
  private val vault get() = File(dir, "guardian.vault")
  private val wrapped get() = File(dir, "wrapped.key")
  private val previous get() = File(dir, "guardian.previous")
  private val keyStore get() = KeyStore.getInstance("AndroidKeyStore").also { it.load(null) }

  override fun definition() = ModuleDefinition {
    Name("GuardianSecurity")
    Events("onLock")
    AsyncFunction("status") {
      synchronized(gate) {
        mapOf("exists" to (vault.exists() || wrapped.exists() || previous.exists()),
          "secure" to ctx.getSystemService(KeyguardManager::class.java).isDeviceSecure,
          "protection" to protection(), "interrupted" to File(dir, "guardian.vault.pending").exists())
      }
    }
    AsyncFunction("unlock") { create: Boolean, promise: Promise -> authenticate(create, null, promise) }
    AsyncFunction("reauthenticate") { token: String, promise: Promise -> authenticate(false, token, promise) }
    Function("lock") { synchronized(gate) { lockNow() } }
    Function("touch") { token: String, seconds: Int -> synchronized(gate) {
      checked(token); require(seconds in listOf(15, 30, 60, 120, 300)); timeout = seconds
      deadline = SystemClock.elapsedRealtime() + seconds * 1000L; scheduleExpiry()
    } }
    AsyncFunction("read") { token: String -> synchronized(gate) { readVault(token) } }
    AsyncFunction("write") { token: String, json: String, expected: Int -> synchronized(gate) {
      val key = checked(token); val old = JSONObject(readVault(token))
      require(old.getInt("revision") == expected) { "CONFLICT" }
      val incoming = JSONObject(json)
      require(incoming.getInt("version") == 1 && incoming.getInt("revision") == expected + 1)
      require(incoming.getJSONArray("credentials").length() <= 2000 && json.toByteArray().size <= BackupCrypto.MAX_BYTES)
      saveVault(key, json)
    } }
    AsyncFunction("readText") { token: String, uri: String, limit: Int ->
      synchronized(gate) { checked(token) }; require(limit in 1..(BackupCrypto.MAX_BYTES * 2))
      val u = android.net.Uri.parse(uri); require(u.scheme == "content" || u.scheme == "file")
      val stream = requireNotNull(ctx.contentResolver.openInputStream(u))
      val bytes = stream.use {
        val out = java.io.ByteArrayOutputStream(); val buffer = ByteArray(8192)
        try {
          while (out.size() <= limit) { val n = it.read(buffer, 0, minOf(buffer.size, limit + 1 - out.size())); if (n < 0) break; out.write(buffer, 0, n) }
          out.toByteArray()
        } finally { buffer.fill(0) }
      }; require(bytes.size <= limit)
      try { val decoded = Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes)).toString(); synchronized(gate) { checked(token) }; decoded }
      finally { bytes.fill(0) }
    }
    AsyncFunction("discardPickedFile") { _: String ->
      // Expo Android returns a granted source URI with copyToCacheDirectory=false.
      // Never delete that original document.
    }
    AsyncFunction("exportBackup") { token: String, password: String, created: String ->
      val plain = synchronized(gate) { requireStepUp(token); readVault(token) }
      val output = BackupCrypto.encrypt(plain, password, created)
      synchronized(gate) { checked(token)
      val target = File(ctx.cacheDir, "guardian-export-${UUID.randomUUID()}.cguardian")
      atomic(target, output.toByteArray()); android.net.Uri.fromFile(target).toString()
    } }
    AsyncFunction("decryptBackup") { token: String, text: String, password: String ->
      synchronized(gate) { checked(token) }; val plain = BackupCrypto.decrypt(text, password)
      synchronized(gate) { checked(token) }; plain
    }
    AsyncFunction("recover") { token: String -> synchronized(gate) {
      val key = checked(token); require(previous.exists())
      require(previous.length() <= BackupCrypto.MAX_BYTES * 2L)
      val text = decryptVault(key, previous.readText()) // authenticate before changing any file
      atomic(vault, encryptedVault(key, text).toByteArray())
    } }
    AsyncFunction("resetInaccessible") { confirmation: String, promise: Promise ->
      if (confirmation != "EXCLUIR COFRE INACESSÍVEL") promise.reject("CONFIRMATION", "Confirmação necessária", null)
      else authenticateReset(promise)
    }
    AsyncFunction("copySensitive") { token: String, text: String, seconds: Int -> synchronized(gate) {
      checked(token); require(seconds in listOf(10, 15, 30, 60)); require(text.length <= 8192)
      val label = "guardian-${UUID.randomUUID()}"
      val clip = ClipData.newPlainText(label, text)
      clip.description.extras = PersistableBundle().also { it.putBoolean("android.content.extra.IS_SENSITIVE", true) }
      ctx.getSystemService(ClipboardManager::class.java).setPrimaryClip(clip)
      clipboardLabel = label
      handler.postDelayed({ synchronized(gate) { if (clipboardLabel == label) clearClipboard() } }, seconds * 1000L)
    } }
    Function("clearOwnedClipboard") { synchronized(gate) { clearClipboard() } }
    Function("openSecuritySettings") {
      appContext.currentActivity?.startActivity(Intent(Settings.ACTION_SECURITY_SETTINGS))
    }
    Function("setCaptureProtection") { enabled: Boolean ->
      appContext.currentActivity?.runOnUiThread {
        if (enabled) appContext.currentActivity?.window?.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        else appContext.currentActivity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
      }
    }
    OnActivityEntersBackground { synchronized(gate) {
      // The system biometric sheet does not leave this activity; external pickers do.
      if (pendingAuth) {
        // The credential prompt may pause the host activity. No data key survives that pause.
        dataKey?.fill(0); dataKey = null; deadline = 0; recentlyVerified = 0
      } else lockNow()
    } }
    OnActivityEntersForeground { synchronized(gate) { clearClipboard() } }
    OnDestroy { synchronized(gate) { lockNow(); worker.shutdown() } }
  }
  private fun protection(): String = try {
    val key = keyStore.getKey(alias, null) as? SecretKey
    if (key == null) "Ainda não criada" else {
      val info = SecretKeyFactory.getInstance(key.algorithm, "AndroidKeyStore").getKeySpec(key, KeyInfo::class.java) as KeyInfo
      if (android.os.Build.VERSION.SDK_INT >= 31) when(info.securityLevel) {
        KeyProperties.SECURITY_LEVEL_STRONGBOX -> "StrongBox"
        KeyProperties.SECURITY_LEVEL_TRUSTED_ENVIRONMENT -> "TEE"
        else -> "Keystore por software"
      } else if (info.isInsideSecureHardware) "Hardware Keystore" else "Keystore por software"
    }
  } catch (_: Exception) { "Indisponível" }
  private fun createWrappingKey(): SecretKey {
    fun generate(strong: Boolean): SecretKey {
      val spec = KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setKeySize(256).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setUserAuthenticationRequired(true)
        .setUserAuthenticationParameters(15, KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL)
        .setIsStrongBoxBacked(strong).build()
      return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply { init(spec) }.generateKey()
    }
    return try { generate(true) } catch (_: java.security.GeneralSecurityException) { generate(false) }
      catch (_: android.security.keystore.StrongBoxUnavailableException) { generate(false) }
  }
  private fun authenticate(create: Boolean, prior: String?, promise: Promise) {
    val activity = appContext.currentActivity as? FragmentActivity
    if (activity == null) { promise.reject("NO_ACTIVITY", "Tela indisponível", null); return }
    synchronized(gate) {
      if (pendingAuth) { promise.reject("BUSY", "Autenticação em andamento", null); return }
      if (prior != null) try { checked(prior) } catch (_: Exception) { promise.reject("LOCKED", "Cofre bloqueado", null); return }
      if (!ctx.getSystemService(KeyguardManager::class.java).isDeviceSecure) {
        lockNow(); promise.reject("NO_DEVICE_LOCK", "Configure o bloqueio do celular", null); return
      }
      val exists = vault.exists() || wrapped.exists() || previous.exists()
      if (create && exists) { promise.reject("EXISTS", "O cofre já existe", null); return }
      if (!create && (!wrapped.exists() || !keyStore.containsAlias(alias))) {
        lockNow(); promise.reject("KEY_INVALIDATED", "Restaure um backup criptografado", null); return
      }
      if (create) try { createWrappingKey() } catch (_: Exception) { promise.reject("KEY_ERROR", "Chave indisponível", null); return }
      pendingAuth = true; authGeneration++
      val generation = authGeneration
      activity.runOnUiThread {
        prompt = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), object: BiometricPrompt.AuthenticationCallback() {
          override fun onAuthenticationError(code: Int, message: CharSequence) { synchronized(gate) {
            pendingAuth = false; lockNow(); promise.reject("AUTH_CANCELLED", "Autenticação cancelada ou indisponível", null)
          } }
          override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
            val finish = Runnable { worker.execute { synchronized(gate) {
              try {
                require(generation == authGeneration)
                val wrappingKey = keyStore.getKey(alias, null) as SecretKey
                val c = Cipher.getInstance("AES/GCM/NoPadding")
                val key = if (create) {
                  val fresh = BackupCrypto.random(32)
                  try {
                    c.init(Cipher.ENCRYPT_MODE, wrappingKey); require(c.iv.size == 12); c.updateAAD("guardian.wrap.v1".toByteArray())
                    val blob = c.doFinal(fresh)
                    atomic(wrapped, JSONObject().put("nonce", BackupCrypto.b64(c.iv)).put("data", BackupCrypto.b64(blob)).toString().toByteArray())
                    saveVault(fresh, "{\"version\":1,\"revision\":0,\"credentials\":[]}")
                    fresh
                  } catch (e: Exception) { fresh.fill(0); throw e }
                } else {
                  require(wrapped.length() in 1..4096)
                  val w = BackupCrypto.boundedJson(wrapped.readText())
                  val nonce = BackupCrypto.bytes(w.getString("nonce")); val encrypted = BackupCrypto.bytes(w.getString("data"))
                  require(nonce.size == 12 && encrypted.size == 48)
                  c.init(Cipher.DECRYPT_MODE, wrappingKey, GCMParameterSpec(128, nonce))
                  c.updateAAD("guardian.wrap.v1".toByteArray()); c.doFinal(encrypted)
                }
                dataKey?.fill(0); dataKey = key
                session = prior ?: UUID.randomUUID().toString()
                deadline = SystemClock.elapsedRealtime() + timeout * 1000L
                recentlyVerified = SystemClock.elapsedRealtime()
                pendingAuth = false; scheduleExpiry()
                if (prior != null) promise.resolve(null) else promise.resolve(session)
              } catch (_: Exception) {
                pendingAuth = false; lockNow(); promise.reject("KEY_INVALIDATED", "Não foi possível liberar a chave do cofre", null)
              }
            } } }
            if (activity.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) finish.run()
            else {
              val observer = object: DefaultLifecycleObserver {
                override fun onResume(owner: LifecycleOwner) { activity.lifecycle.removeObserver(this); finish.run() }
              }
              activity.lifecycle.addObserver(observer)
              handler.postDelayed({ activity.lifecycle.removeObserver(observer)
                synchronized(gate) { if (pendingAuth && generation == authGeneration) { pendingAuth = false; lockNow(); promise.reject("AUTH_CANCELLED", "Retorne ao aplicativo para autenticar novamente", null) } }
              }, 10000)
            }
          }
        })
        prompt!!.authenticate(BiometricPrompt.PromptInfo.Builder().setTitle("Ciclope Guardian")
          .setSubtitle("Libere a chave do seu cofre")
          .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL).build())
      }
    }
  }
  private fun authenticateReset(promise: Promise) {
    val activity = appContext.currentActivity as? FragmentActivity
    if (activity == null) { promise.reject("NO_ACTIVITY", "Tela indisponível", null); return }
    activity.runOnUiThread {
      val resetPrompt = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), object: BiometricPrompt.AuthenticationCallback() {
        override fun onAuthenticationError(code: Int, message: CharSequence) { promise.reject("AUTH_CANCELLED", "Cancelado", null) }
        override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) { synchronized(gate) {
          lockNow()
          // Explicitly authorized destructive recovery; never invoked during startup.
          dir.listFiles()?.forEach { require(it.delete()) }; keyStore.deleteEntry(alias)
          promise.resolve(null)
        } }
      })
      resetPrompt.authenticate(BiometricPrompt.PromptInfo.Builder().setTitle("Excluir cofre inacessível")
        .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL).build())
    }
  }
  private fun checked(token: String): ByteArray {
    if (token != session || SystemClock.elapsedRealtime() >= deadline || dataKey == null ||
      !ctx.getSystemService(KeyguardManager::class.java).isDeviceSecure) {
      lockNow(); error("LOCKED")
    }
    return dataKey!!
  }
  private fun requireStepUp(token: String) {
    checked(token); require(SystemClock.elapsedRealtime() - recentlyVerified < 15000) { "REAUTH_REQUIRED" }
    recentlyVerified = 0
  }
  private fun scheduleExpiry() {
    val at = deadline
    handler.postDelayed({ synchronized(gate) { if (deadline == at && SystemClock.elapsedRealtime() >= at) lockNow() } },
      (at - SystemClock.elapsedRealtime()).coerceAtLeast(1))
  }
  private fun lockNow() {
    val cancelPrompt = pendingAuth; pendingAuth = false
    if (cancelPrompt) handler.post { prompt?.cancelAuthentication() }
    authGeneration++; dataKey?.fill(0); dataKey = null; session = null; deadline = 0; recentlyVerified = 0
    clearClipboard(); sendEvent("onLock", emptyMap<String, Any>())
  }
  private fun clearClipboard() {
    val label = clipboardLabel ?: return
    val context = appContext.reactContext ?: return
    val clipboard = context.getSystemService(ClipboardManager::class.java)
    // Inspect only the public description label, never read another app's text.
    val description = clipboard.primaryClipDescription ?: return
    if (description.label?.toString() == label) clipboard.clearPrimaryClip()
    clipboardLabel = null
  }
  private fun readVault(token: String): String {
    val key = checked(token)
    require(vault.exists()) { "CORRUPT_VAULT" }
    require(vault.length() <= BackupCrypto.MAX_BYTES * 2L)
    return decryptVault(key, vault.readText())
  }
  private fun decryptVault(key: ByteArray, text: String): String {
    val o = BackupCrypto.boundedJson(text); require(o.getInt("version") == 1)
    val plain = BackupCrypto.open(key, o, "guardian.vault.v1".toByteArray())
    try { return Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(plain)).toString() }
    finally { plain.fill(0) }
  }
  private fun encryptedVault(key: ByteArray, json: String): String {
    val bytes = json.toByteArray(Charsets.UTF_8)
    try { return BackupCrypto.seal(key, bytes, "guardian.vault.v1".toByteArray()).put("version", 1).toString() }
    finally { bytes.fill(0) }
  }
  private fun saveVault(key: ByteArray, json: String) {
    val cipher = encryptedVault(key, json)
    // Authenticate the last committed version before retaining it for explicit recovery.
    if (vault.exists()) { decryptVault(key, vault.readText()); atomic(previous, vault.readBytes()) }
    atomic(vault, cipher.toByteArray())
    if (previous.exists()) previous.delete()
  }
  private fun atomic(target: File, bytes: ByteArray) {
    val temp = File(target.parentFile, "${target.name}.pending")
    FileOutputStream(temp).use { it.write(bytes); it.fd.sync() }
    java.nio.file.Files.move(temp.toPath(), target.toPath(), java.nio.file.StandardCopyOption.ATOMIC_MOVE, java.nio.file.StandardCopyOption.REPLACE_EXISTING)
    try { val fd = android.system.Os.open(target.parent, android.system.OsConstants.O_RDONLY, 0)
      try { android.system.Os.fsync(fd) } finally { android.system.Os.close(fd) } } catch (_: Exception) { /* File remains atomically committed. */ }
  }
}
