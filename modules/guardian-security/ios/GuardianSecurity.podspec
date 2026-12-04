Pod::Spec.new do |s|
  s.name = 'GuardianSecurity'
  s.version = '1.0.0'
  s.summary = 'Device bound encrypted vault for Ciclope Guardian'
  s.description = s.summary
  s.license = { :type => 'MIT' }
  s.author = 'Ciclope Guardian'
  s.homepage = 'https://example.invalid/ciclope-guardian'
  s.platforms = { :ios => '16.4' }
  s.source = { :git => 'https://example.invalid/ciclope-guardian.git', :tag => s.version.to_s }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,mm,swift}'
  s.swift_version = '5.9'
end
