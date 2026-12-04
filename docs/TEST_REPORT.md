# Relatório de testes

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
