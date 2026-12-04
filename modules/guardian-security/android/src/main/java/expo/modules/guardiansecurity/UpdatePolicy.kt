package expo.modules.guardiansecurity

import java.net.URI

object UpdatePolicy {
  const val MAX_BYTES = 200L * 1024 * 1024
  private val hosts = setOf("github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com", "github-releases.githubusercontent.com")
  fun redirectAllowed(value: String): Boolean = try {
    val u = URI(value)
    u.scheme == "https" && u.host in hosts && u.userInfo == null && (u.port == -1 || u.port == 443) && u.fragment == null
  } catch (_: Exception) { false }
  fun initialAllowed(value: String, version: String): Boolean {
    if (!version.matches(Regex("[0-9]+\\.[0-9]+\\.[0-9]+"))) return false
    return value == "https://github.com/RaphaelTW/cyclop-guardian/releases/download/v$version/ciclope-guardian-$version.apk"
  }
  fun digestAllowed(value: String) = value.matches(Regex("[0-9a-f]{64}"))
}
