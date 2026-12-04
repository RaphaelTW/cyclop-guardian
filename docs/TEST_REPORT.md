# Relatório de testes

## Publicação do APK 2.2.2 — 04/12/2026

O APK fornecido pelo mantenedor foi verificado com aapt e apksigner: com.ciclope.guardian, versionName 2.2.2, versionCode 3 e mesmo certificado SHA-256 da 1.1.0. Assinatura válida e ausência da flag application-debuggable. O SHA-256 local é `7ba83af60c5131ed9df6743f291aeb2393aa460b9b9b540fbd2b7864056fe366`, e o tamanho é 110.076.946 bytes.

APK e checksum foram anexados à release v2.2.2 sob o nome canônico; digest e tamanho do ativo retornado pelo GitHub conferem. O parser real de githubUpdates aceitou a release para instalação 1.1.0 e rejeitou a mesma versão 2.2.2. A API releases/latest confirmou v2.2.2 com os dois ativos. Validação funcional em aparelho permanece pendente; as verificações realizadas são de artefato, assinatura e metadados de atualização.

## Numeração da próxima versão — 2.2.2

Em 04/12/2026, o mantenedor escolheu 2.2.2 para a próxima publicação, substituindo a numeração planejada 1.2.0 antes de sua distribuição. O versionCode permanece 3, superior ao 2 do APK 1.1.0 publicado. As referências atuais foram sincronizadas sem mudar o formato do cofre/backup ou a versão de dependências. Os resultados abaixo preservam a numeração usada nas execuções anteriores.

Após a renumeração, `npm run typecheck` passou, os testes de atualização (`updates.test.ts` e `manualUpdates.test.tsx`) passaram com 2 suítes/16 testes, e `npx expo prebuild --platform android --no-install` passou. A versão nativa gerada foi conferida como 2.2.2 / versionCode 3, com o pacote preservado. Esta etapa não gerou nem publicou um novo APK.

Antes do commit de publicação da tag v2.2.2, `npm run typecheck`, `npm run lint` e a suíte completa `npm test -- --silent` passaram novamente: 10 suítes e 41 testes. A release de código aguarda a build e a validação do APK de produção, que será anexado posteriormente.

## Interface 1.2.0 e publicação do APK 1.1.0 — 04/12/2026

O APK fornecido pelo mantenedor foi anexado à release v1.1.0 com o nome `ciclope-guardian-1.1.0.apk`, acompanhado do checksum. `aapt` confirmou pacote com.ciclope.guardian, versão 1.1.0 e versionCode 2; `apksigner verify` passou. O SHA-256 do arquivo local coincide com o digest retornado pelo GitHub. O parser real do aplicativo aceitou a release para uma versão instalada anterior e rejeitou a mesma versão 1.1.0. Isso valida metadados e publicação; não comprova instalação em dispositivo.

| Verificação da interface preparada como 1.2.0 / versionCode 3 | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou |
| `npm test -- --silent` | 10 suítes e 41 testes passaram |
| Testes relevantes após os ajustes finais de acessibilidade | 3 suítes e 13 testes passaram |
| `npx expo export --platform android --output-dir dist-check` | Passou, incluindo a fonte Ionicons empacotada localmente |
| `npx expo prebuild --platform android --no-install` | Passou; pacote preservado e versão nativa 1.2.0 / versionCode 3 conferida |
| `gradlew :guardian-security:compileDebugKotlin :app:compileDebugKotlin -PreactNativeArchitectures=x86_64 --max-workers=2 --no-daemon` | Passou para a configuração 1.2.0 |
| Prévia isolada dos componentes reais | 16 telas (8 em claro/escuro); busca, favoritos, navegação, seleção de tema e preferência de captura passaram; sem overflow horizontal em 320/390 px |

`tests/iosControls.test.tsx` cobre ligar/desligar a preferência de captura, controle desabilitado, navegação de abas, valores e seleção dos segmentos, entrada de senha nativa sem normalização e respeito ao callback de voltar do formulário. A autenticação nativa e os formatos de cofre/backup não foram substituídos ou alterados.

As prévias visuais usam os componentes reais por React Native Web, com fixtures fictícias e módulos nativos isolados, sem acesso ao cofre. Foram inspecionados cofre, ajustes, segurança, aparência, cadastro, detalhes, backup e bloqueio em claro/escuro. Fonte e diálogos do Android/iOS podem diferir da prévia; a validação em dispositivo continua pendente. O APK 1.1.0 publicado não contém essas alterações posteriores; a 1.2.0 ainda precisa de build assinada e distribuição próprias.

## Revisão de privacidade — 04/12/2026

| Verificação | Resultado |
| --- | --- |
| `npm ci --no-audit --no-fund` | Dependências instaladas; lockfile preservado |
| `npm run typecheck` | Passou |
| `npm test -- --silent` | 9 suítes e 35 testes passaram, incluindo criptografia/integridade, TXT, senhas, releases e novas regressões de privacidade |
| `npm run lint` | Passou |
| `npx expo prebuild --platform android --no-install` | Passou; MainActivity gerada com FLAG_SECURE antes de super.onCreate e cobertura nativa de foco |
| `gradlew :guardian-security:compileDebugKotlin :app:compileDebugKotlin -PreactNativeArchitectures=x86_64 --max-workers=2 --no-daemon` | Passou: módulo de segurança e código Kotlin do aplicativo compilados |
| `npx expo export --platform android --output-dir dist-check` | Passou: bundle Hermes Android e recursos locais gerados |
| `git diff --check` | Passou |

Novos testes: `privacy.test.ts`, `privacyGuard.test.tsx`, `privacyPlugin.test.ts`, `manualUpdates.test.tsx` e `webviewPrivacy.test.tsx`. O teste da WebView exercita o dispatcher real da biblioteca para garantir que URLs externas não caiam no fallback de `Linking.openURL`. A configuração da proteção serializa mudanças concorrentes e propaga erros; a interface só é liberada após confirmação nativa.

JDK 17 e Android SDK foram encontrados nesta revisão. O build completo de debug e a inicialização de um emulador isolado exigiram muitos recursos; foram interrompidos para priorizar testes e a compilação Kotlin direcionada, que passou. Nenhum teste funcional de screenshot, gravação ou biometria em dispositivo foi concluído. O emulador não continha cofre pessoal e foi desligado e removido após a tentativa. A implementação Swift requer validação em macOS/iOS. Consulte `PRIVACY_VALIDATION.md` para a matriz de requisitos e o roteiro físico.

## Histórico — 03/12/2026

Os resultados abaixo são históricos. O aplicativo atual já permite INTERNET para consulta/download manual de atualização, e a suíte ganhou testes adicionais.

Verificações executadas em 03/12/2026 (Windows):

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` | passou |
| `npm test -- --silent` | 3 suites e 6 testes passaram: TXT, gerador e backup com integridade |
| `npm run lint` | passou |
| `npx expo install --check` | dependências Expo compatíveis |
| `npx expo prebuild --clean --platform android --no-install` | passou |
| `npx expo export --platform android --output-dir dist-check` | bundle Hermes gerado |
| `npx expo-modules-autolinking resolve --platform android` | `guardian-security` encontrado |
| Configuração EAS production | `INTERNET` bloqueada, `allowBackup=false`, atualizações desativadas |
| `android/gradlew.bat :app:assembleDebug --offline` | bloqueado: JAVA_HOME e Java ausentes |

`npm audit --omit=dev` reportou 20 avisos moderados no grafo Expo/Jest e nenhum alto ou crítico. O reparo automático sugerido envolveria mudança maior incompatível; exige revisão antes de release.

Pendente: compilar módulos Kotlin/Swift, verificar autenticação e invalidação de chaves em aparelhos físicos, medir Argon2id, inspecionar cache/logs/backup do sistema em build real, testar acessibilidade TalkBack/VoiceOver, testar Maestro em dispositivos e gerar APK/AAB/IPA. Mocks não comprovam a segurança nativa.
