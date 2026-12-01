# Histórico

## 1.0.0 — 2026-11-30

- Implementação inicial local de Android/iOS com Expo Development Build, Expo Router e módulo de segurança Kotlin/Swift.
- Cofre AES-256-GCM, autenticação vinculada à chave de dispositivo, sessão nativa limitada, transações, recuperação explícita e privacidade de ciclo de vida.
- CRUD, favoritos/pesquisa/ordenação, gerador CSPRNG, TXT legado e backup portátil Argon2id/AES-GCM.
- Puppertino 2.0.0 local com licença, nove temas, ajustes, acessibilidade e política de privacidade.
- Testes de domínio/integração/ponte/renderer, vetores independentes e testes nativos de criptografia; perfis de build e documentação.
- Distribuição condicionada à validação iOS e em aparelhos físicos descrita no relatório de testes.

### Preparação da primeira publicação — 2026-12-01

- Licença MIT e publicação autorizada no repositório RaphaelTW/cyclop-guardian.
- Atualizador Android por GitHub com consentimento, SHA-256 e verificação de assinatura/package/versionCode; cofre continua offline e não participa da rede.
- Build Windows com assinatura estável privada, limite de workers e recusa de release local com chave debug por omissão.
- Correção do bloqueio HardcodedDebugMode no primeiro APK: modo release definido no Gradle, sem android:debuggable fixo no manifesto e sem desativar o Android Lint.
