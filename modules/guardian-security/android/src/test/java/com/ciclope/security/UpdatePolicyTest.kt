package com.ciclope.security
import org.junit.Assert.*
import org.junit.Test
class UpdatePolicyTest {
  @Test fun exactRepositoryAndAsset() {
    assertTrue(UpdatePolicy.initialAllowed("https://github.com/RaphaelTW/cyclop-guardian/releases/download/v1.1.0/ciclope-guardian-1.1.0.apk","1.1.0"))
    assertFalse(UpdatePolicy.initialAllowed("https://github.com/other/repo/releases/download/v1.1.0/file.apk","1.1.0"))
  }
  @Test fun redirectsCannotEscapeHttpsGithub() {
    assertTrue(UpdatePolicy.redirectAllowed("https://release-assets.githubusercontent.com/a?token=public-test"))
    for (url in listOf("http://github.com/a","https://evil.invalid/a","https://github.com.evil.invalid/a","https://user:pass@github.com/a","https://github.com:8443/a","file:///a")) assertFalse(UpdatePolicy.redirectAllowed(url))
  }
  @Test fun digestAndLimits() { assertTrue(UpdatePolicy.digestAllowed("a".repeat(64)));assertFalse(UpdatePolicy.digestAllowed("a"));assertEquals(209715200L,UpdatePolicy.MAX_BYTES) }
}
