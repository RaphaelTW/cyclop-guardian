Pod::Spec.new do |s|
  s.name = 'GuardianSecurity'
  s.version = '1.0.0'
  s.summary = 'Device-bound offline encrypted vault'
  s.description = 'Keychain user-presence gated AES-GCM and portable Argon2id backups.'
  s.author = 'Ciclope Guardian'
  s.homepage = 'https://github.com/jedisct1/swift-sodium'
  s.license = { :type => 'MIT', :file => '../../LICENSE' }
  s.source = { :git => 'https://github.com/RaphaelTW/cyclop-guardian.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Security', 'LocalAuthentication', 'CryptoKit'
  s.source_files = 'ios/**/*.{h,m,mm,swift}'
  s.vendored_frameworks = 'vendor/Clibsodium.xcframework'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
