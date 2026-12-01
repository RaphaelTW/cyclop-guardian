const {
  withAndroidManifest,
  withDangerousMod,
  withAppBuildGradle,
} = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
module.exports = function withGuardian(config) {
  config = withAppBuildGradle(config, (c) => {
    const marker = '// guardian-release-signing';
    if (!c.modResults.contents.includes(marker))
      c.modResults.contents += `
${marker}
react { extraPackagerArgs = ["--max-workers", "2"] }
def guardianSigning = ['GUARDIAN_KEYSTORE_FILE', 'GUARDIAN_STORE_PASSWORD', 'GUARDIAN_KEY_ALIAS', 'GUARDIAN_KEY_PASSWORD'].collectEntries { [(it): System.getenv(it)] }
if (guardianSigning.values().every { it }) {
    android.signingConfigs.create('guardianRelease') {
        storeFile file(guardianSigning.GUARDIAN_KEYSTORE_FILE)
        storePassword guardianSigning.GUARDIAN_STORE_PASSWORD
        keyAlias guardianSigning.GUARDIAN_KEY_ALIAS
        keyPassword guardianSigning.GUARDIAN_KEY_PASSWORD
    }
    android.buildTypes.release.signingConfig = android.signingConfigs.guardianRelease
} else if (System.getenv('EAS_BUILD') != 'true') {
    gradle.taskGraph.whenReady { graph ->
        if (graph.allTasks.any { it.project == project && it.name in ['assembleRelease', 'bundleRelease', 'packageRelease', 'validateSigningRelease'] }) {
            throw new GradleException('Configure release signing through scripts/build-apk.ps1. Never distribute the default debug signing key.')
        }
    }
}
`;
    return c;
  });
  config = withAndroidManifest(config, (c) => {
    const m = c.modResults.manifest;
    const app = m.application[0].$;
    app['android:allowBackup'] = 'false';
    app['android:fullBackupContent'] = 'false';
    app['android:dataExtractionRules'] = '@xml/guardian_extraction_rules';
    app['android:usesCleartextTraffic'] = 'false';
    return c;
  });
  return withDangerousMod(config, [
    'android',
    async (c) => {
      const root = c.modRequest.platformProjectRoot;
      const localCmake = path.join(c.modRequest.projectRoot, '.vendor', 'cmake-3.31.6');
      if (
        process.platform === 'win32' &&
        fs.existsSync(path.join(localCmake, 'bin', 'cmake.exe'))
      ) {
        const propertiesFile = path.join(root, 'local.properties');
        const properties = fs.existsSync(propertiesFile)
          ? fs.readFileSync(propertiesFile, 'utf8')
          : '';
        fs.writeFileSync(
          propertiesFile,
          properties.replace(/^cmake\.dir=.*\r?\n?/gm, '') +
            '\ncmake.dir=' +
            localCmake.replace(/\\/g, '/') +
            '\n',
        );
      }
      const dir = path.join(root, 'app/src/main/res/xml');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'guardian_extraction_rules.xml'),
        '<data-extraction-rules><cloud-backup disableIfNoEncryptionCapabilities="true"><exclude domain="root" path="."/></cloud-backup><device-transfer><exclude domain="root" path="."/></device-transfer></data-extraction-rules>',
      );
      const release = path.join(root, 'app/src/release');
      fs.mkdirSync(release, { recursive: true });
      fs.writeFileSync(
        path.join(release, 'AndroidManifest.xml'),
        '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"><application android:debuggable="false" tools:replace="android:debuggable"/></manifest>',
      );
      return c;
    },
  ]);
};
