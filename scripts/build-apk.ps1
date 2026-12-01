param([string]$KeystorePath = (Join-Path $env:USERPROFILE '.ciclope-guardian-signing\release.keystore'))
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
function Run-Checked([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Falha em $Program. Verifique o erro acima." }
}
$secret = Read-Host 'Senha da sua chave de assinatura (guarde para as futuras versões)' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    if ($password.Length -lt 12) { throw 'Utilize pelo menos 12 caracteres para proteger a chave.' }
    $env:GUARDIAN_KEYSTORE_FILE = [IO.Path]::GetFullPath($KeystorePath)
    $env:GUARDIAN_STORE_PASSWORD = $password
    $env:GUARDIAN_KEY_PASSWORD = $password
    $env:GUARDIAN_KEY_ALIAS = 'ciclope-guardian'
    if (-not (Test-Path -LiteralPath $env:GUARDIAN_KEYSTORE_FILE)) {
        $confirmation = Read-Host 'Confirme a senha' -AsSecureString
        $confirmPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirmation)
        try {
            if ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($confirmPointer) -cne $password) { throw 'As senhas não coincidem.' }
        } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($confirmPointer); $confirmation.Dispose() }
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $env:GUARDIAN_KEYSTORE_FILE) | Out-Null
        Run-Checked 'keytool' @('-genkeypair','-storetype','PKCS12','-keystore',$env:GUARDIAN_KEYSTORE_FILE,'-storepass:env','GUARDIAN_STORE_PASSWORD','-keypass:env','GUARDIAN_KEY_PASSWORD','-alias',$env:GUARDIAN_KEY_ALIAS,'-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Ciclope Guardian, O=RaphaelTW, C=BR')
    }
    $password = $null
    if (-not (Test-Path -LiteralPath node_modules)) { Run-Checked 'npm' @('ci') }
    if (-not (Test-Path -LiteralPath '.vendor/cmake-3.31.6/bin/cmake.exe')) { Run-Checked 'python' @('scripts/setup-windows-cmake.py') }
    Run-Checked 'npm' @('run','assets')
    Run-Checked 'npm' @('run','verify')
    Run-Checked 'npx' @('expo-doctor')
    Run-Checked 'npx' @('expo','prebuild','--platform','android','--no-install')
    Push-Location android
    try { Run-Checked '.\gradlew.bat' @(':app:assembleRelease','--console=plain','--max-workers=2','-PreactNativeArchitectures=arm64-v8a,x86_64') }
    finally { Pop-Location }
    Run-Checked 'npm' @('run','security:check')
    $version = (Get-Content -LiteralPath package.json -Raw | ConvertFrom-Json).version
    $artifact = Join-Path $projectRoot "dist\ciclope-guardian-$version.apk"
    New-Item -ItemType Directory -Force -Path dist | Out-Null
    Copy-Item -LiteralPath 'android/app/build/outputs/apk/release/app-release.apk' -Destination $artifact
    $hash = (Get-FileHash -LiteralPath $artifact -Algorithm SHA256).Hash.ToLowerInvariant()
    Set-Content -LiteralPath "$artifact.sha256" -Value "$hash  ciclope-guardian-$version.apk" -Encoding ascii
    Write-Host "APK gerado: $artifact"
    Write-Host 'Guarde a chave de assinatura fora do repositório e sua senha em local seguro. Não desinstale para atualizar.'
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    $secret.Dispose(); $password = $null
    foreach ($name in @('GUARDIAN_KEYSTORE_FILE','GUARDIAN_STORE_PASSWORD','GUARDIAN_KEY_ALIAS','GUARDIAN_KEY_PASSWORD')) { Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue }
}
