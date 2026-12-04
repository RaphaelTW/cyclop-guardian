package expo.modules.guardiansecurity

import android.content.Intent
import android.content.ClipData
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicBoolean

/** Isolated public release downloader. Never reads the vault, keys, credentials or backup. */
class GuardianUpdaterModule : Module() {
  private val busy = AtomicBoolean(false)
  private val context get() = requireNotNull(appContext.reactContext)
  private val directory get() = File(context.cacheDir, "guardian-updates").also { it.mkdirs() }
  override fun definition() = ModuleDefinition {
    Name("GuardianUpdater")
    AsyncFunction("download") { source: String, digest: String, version: String, expectedSize: Long ->
      require(UpdatePolicy.initialAllowed(source, version) && UpdatePolicy.digestAllowed(digest))
      require(expectedSize in 1..UpdatePolicy.MAX_BYTES)
      check(busy.compareAndSet(false, true)) { "UPDATE_BUSY" }
      val part = File(directory, "download.part")
      val target = File(directory, "verified.apk")
      try {
        if (target.exists()) require(target.delete())
        var url = source; var connection: HttpURLConnection? = null
        for (redirect in 0..5) {
          require(UpdatePolicy.redirectAllowed(url))
          val c = URL(url).openConnection() as HttpURLConnection
          c.instanceFollowRedirects = false; c.connectTimeout = 15000; c.readTimeout = 30000
          c.setRequestProperty("User-Agent", "Ciclope-Guardian-Updater")
          c.setRequestProperty("Accept-Encoding", "identity")
          val code = c.responseCode
          if (code in listOf(301,302,303,307,308)) {
            val location = c.getHeaderField("Location"); c.disconnect()
            require(location != null && redirect < 5)
            url = URL(URL(url), location).toString()
          } else {
            require(code == 200 && (c.contentLengthLong == -1L || c.contentLengthLong == expectedSize))
            connection = c; break
          }
        }
        val c = requireNotNull(connection)
        val sha = MessageDigest.getInstance("SHA-256"); var count = 0L
        val until = android.os.SystemClock.elapsedRealtime() + 10 * 60 * 1000L
        try {
          c.inputStream.use { input -> FileOutputStream(part).use { output ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
              val n = input.read(buffer); if (n < 0) break
              count += n
              require(count <= expectedSize && android.os.SystemClock.elapsedRealtime() < until)
              sha.update(buffer, 0, n); output.write(buffer, 0, n)
            }
            output.fd.sync()
          } }
        } finally { c.disconnect() }
        val actual = sha.digest().joinToString("") { "%02x".format(it) }
        require(count == expectedSize && actual == digest)
        verify(part, version)
        require(part.renameTo(target))
      } finally { part.delete(); busy.set(false) }
    }
    AsyncFunction("install") {
      check(!busy.get())
      val file = File(directory, "verified.apk")
      require(file.exists() && file.length() in 1..UpdatePolicy.MAX_BYTES)
      verify(file, null) // Verify again immediately before handing it to the OS.
      if (!context.packageManager.canRequestPackageInstalls()) {
        context.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        false
      } else {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.guardianupdates", file)
        val intent = Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)
        intent.clipData = ClipData.newRawUri("Atualização Ciclope Guardian", uri)
        context.startActivity(intent)
        true
      }
    }
    AsyncFunction("discard") { if (!busy.get()) File(directory, "verified.apk").delete(); Unit }
    OnCreate {
      // Leftover APKs are public artifacts, but should not consume cache forever.
      if (appContext.reactContext != null) directory.listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 3 * 24 * 3600000L }?.forEach { it.delete() }
    }
  }
  @Suppress("DEPRECATION")
  private fun verify(file: File, version: String?) {
    val pm = context.packageManager
    val current = pm.getPackageInfo(context.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
    val candidate = requireNotNull(pm.getPackageArchiveInfo(file.absolutePath, PackageManager.GET_SIGNING_CERTIFICATES))
    require(candidate.packageName == context.packageName && candidate.longVersionCode > current.longVersionCode)
    if (version != null) require(candidate.versionName == version)
    fun signers(info: android.content.pm.PackageInfo): Set<String> =
      requireNotNull(requireNotNull(info.signingInfo).apkContentsSigners).map {
        MessageDigest.getInstance("SHA-256").digest(it.toByteArray()).joinToString("") { b -> "%02x".format(b) }
      }.toSet()
    val installed = signers(current)
    require(installed.isNotEmpty() && signers(candidate) == installed) { "UPDATE_SIGNATURE_MISMATCH" }
  }
}
