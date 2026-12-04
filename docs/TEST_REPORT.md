# Relatório de testes

## Preparação da release de código 2.2.4 — 04/12/2026

Na revisão final para commit/tag/release, `npm run typecheck`, `npm run lint`, `git diff --check` e a suíte completa `npm test -- --silent` passaram novamente: 16 suítes e 77 testes. A configuração Expo resolvida confirmou versão 2.2.4, Android versionCode 5, pacote com.ciclope.guardian e plataforma Android. A preparação da publicação atualizou a documentação, sem mudanças adicionais no código já validado abaixo.

O mantenedor gerará o APK pelo perfil production e fornecerá o arquivo para validação de pacote, versão, tamanho, hash e assinatura antes da anexação. A release de código v2.2.4 fica sem APK e sem marcação latest até essa etapa; a última versão instalável permanece 2.2.3. Nenhuma build EAS foi iniciada nesta publicação de código.

## Abas Glass, ícones e formulários 2.2.4 — 04/12/2026

Preparado localmente como 2.2.4 / Android versionCode 5. A versão publicada permanece 2.2.3. Typecheck e lint passaram. A suíte completa passou com 16 suítes e 77 testes; após os ajustes de foco ao limpar um campo e a preservação da barra entre trocas de aba, as 4 suítes afetadas foram reexecutadas, com 22 testes aprovados.

O bundle Hermes Android foi exportado com os 27 SVGs Phosphor locais e o QR Pix; a fonte Ionicons deixou de ser usada pelo componente Icon. O prebuild passou e a configuração nativa foi conferida: com.ciclope.guardian, versionName 2.2.4, versionCode 5 e FLAG_SECURE mantido antes da inicialização do React Native. O lockfile foi comparado ao commit anterior: somente a versão do aplicativo mudou, sem alterações nas versões ou hashes das dependências.

Foram geradas 16 prévias isoladas com dados fictícios em claro/escuro: Cofre, Ajustes, Segurança, formulário, Backup, aviso de cópia, confirmação e atualização. Além da inspeção visual, o navegador verificou busca, favoritos, navegação, tema, switch de captura, layout sem overflow em 320/390 px, última ação rolável acima da barra e limpeza de campo por clique e toque. A interação encontrou e corrigiu uma perda de foco que desmontava o botão de limpar antes da ação.

`glassMaterial.test.tsx` cobre Liquid Glass público quando disponível, fallback sem transparência, Android 11/12 e mudança da fonte de blur conforme a aba ativa. `iosControls.test.tsx` preserva os testes anteriores e cobre campos agrupados, espaços intactos, limpeza explícita, campo protegido/somente leitura, callbacks de foco e ocultação/restauração das abas com o teclado. `iconAssets.test.ts` valida a licença, ausência de scripts/recursos remotos e renderização de todos os SVGs no tamanho das abas.

As prévias usam React Native Web somente com fixtures e aproximação CSS do blur. O renderer nativo de vidro, animações de toque, leitor de tela e teclado precisam de conferência em aparelho. A ramificação iOS usa mocks nas verificações de disponibilidade e ainda não foi compilada ou executada em iPhone. Não foi gerado nem publicado outro APK nesta etapa; é necessária uma nova build assinada para distribuir a 2.2.4.

## Publicação do APK 2.2.3 — 04/12/2026

O mantenedor forneceu `Downloads/raphael/builds/ciclope-guardia_v2-2-3.apk`. O original foi preservado e uma cópia foi publicada como `ciclope-guardian-2.2.3.apk`, acompanhada de `ciclope-guardian-2.2.3.apk.sha256`. A release v2.2.3 foi marcada como latest; a API releases/latest confirmou a tag e os dois ativos.

aapt confirmou pacote com.ciclope.guardian, versionName 2.2.3, versionCode 4 e ausência da flag application-debuggable. apksigner verify passou e o certificado SHA-256 foi comparado diretamente com o APK 2.2.2: `d6d6989fb08035632eed48bed46de38460bfb71b25e69a2761fda940e2893f8c`, igual nas duas versões. O arquivo tem 110.161.143 bytes e SHA-256 `84472344c9f3c42d2b1b4abb1d1da5abe1d783bef149694750b8173ec430d8c7`. Tamanho e digest retornados pelo GitHub conferem com a cópia local; o digest do arquivo de checksum também foi conferido.

O parser real de githubUpdates, executado sobre os metadados públicos da release, aceitou a atualização para instalações 1.1.0 e 2.2.2 e ignorou a mesma versão 2.2.3. `npm run typecheck` e os testes de atualização passaram novamente: 2 suítes e 19 testes. A tag v2.2.3 permanece no commit de código fd46d6c; a publicação do artefato não altera essa referência.

Essas verificações comprovam artefato, assinatura e metadados de distribuição; não substituem testes de instalação, biometria, proteção de captura ou restauração em aparelho físico.

## Preparação da release de código 2.2.3 — 04/12/2026

Na revisão final para commit/tag/release, `npm run typecheck`, `npm run lint`, `git diff --check` e a suíte completa `npm test -- --silent` passaram: 14 suítes e 67 testes. A configuração Expo resolvida confirmou versão 2.2.3, Android versionCode 4, pacote com.ciclope.guardian e plataforma Android. As verificações de bundle, prebuild e compilação Kotlin da implementação estão registradas abaixo; a preparação da publicação alterou somente a documentação.

O APK será gerado pelo mantenedor com o perfil production e anexado somente após validação do arquivo. A release de código v2.2.3 permanece sem APK e sem marcação latest até essa etapa; a última versão instalável permanece 2.2.2. iOS possui código nativo no repositório, mas ainda requer habilitação da plataforma, compilação e testes próprios.

## Material Thin e alertas — 04/12/2026

Preparado localmente como 2.2.3 / versionCode 4, junto com a tela de apoio. A versão publicada continua 2.2.2. Os avisos do aplicativo usam componentes nativos com o mesmo tema das telas; autenticação e instalação permanecem no sistema operacional.

- `npm run typecheck` e `npm run lint`: passaram após os ajustes finais.
- `npm test -- --silent`: 14 suítes / 66 testes passaram. Depois do ajuste final do aviso público de falha do navegador e da proteção contra callback repetido, foram executadas novamente as 4 suítes afetadas: 21 testes passaram. O catálogo atual contém 67 testes.
- `npx expo prebuild --platform android --no-install`: passou; pacote com.ciclope.guardian, versão 2.2.3 e versionCode 4 conferidos.
- `npx expo export --platform android --output-dir dist-check`: passou após os ajustes finais; bundle Hermes e recursos locais gerados. A lista nativa de módulos inclui `expo.modules.blur.BlurModule`.
- `gradlew :guardian-security:compileDebugKotlin :app:compileDebugKotlin -PreactNativeArchitectures=x86_64 --max-workers=2 --no-daemon`: passou, com expo-blur integrado pelo mecanismo de módulos pré-compilados do SDK 58. Esta verificação compila o código Kotlin; não gera um APK assinado de produção nem executa testes em aparelho.
- Prévia isolada com fixtures: 10 telas em claro/escuro, abrangendo Ajustes, Apoio, aviso de cópia, confirmação destrutiva e atualização. Inspeção visual de translucidez, ações e legibilidade; sem overflow horizontal em 320/390 px. Busca, favoritos, navegação, tema e preferência de captura continuam funcionando na prévia.

`alerts.test.tsx` cobre fila, cancelamento/Voltar, confirmação explícita, interação com a tela abaixo, callback executado uma única vez inclusive após remoção do aviso, descarte ao bloquear/desmontar, recusa de resultados antigos após outro desbloqueio e avisos públicos sem dados privados. `materials.test.tsx` cobre Thin claro/escuro, Reduzir Transparência, contraste aumentado, fallback no Android 11, método de blur no Android 12, corridas nas preferências e retorno dos ajustes do sistema. `manualUpdates.test.tsx` cobre consulta somente manual, consentimento antes do download, bloqueio do cofre, passagem dos parâmetros de integridade, APK aprovado/rejeitado, instalação explícita e Agora não.

As prévias via React Native Web aproximam o blur por CSS somente sobre dados fictícios; o aplicativo usa expo-blur nativo. Ainda é necessário conferir blur, TalkBack/VoiceOver, fonte ampliada, proteção de captura e fluxo do instalador em aparelhos Android/iOS. Nenhuma build assinada ou release nova foi publicada nesta etapa.

## Apoio por Pix e repositório — próxima build 2.2.3

Typecheck, lint e a suíte completa passaram: 12 suítes e 50 testes. O bundle Android foi gerado com `assets/images/donation-pix.svg` local; o prebuild também passou, com versão nativa 2.2.3 / versionCode 4 conferida.

O QR foi decodificado offline do print fornecido pelo mantenedor; a chave no campo Pix corresponde à informada, o CRC confere e não há valor fixo. A representação SVG preserva integralmente o payload. Os testes decodificam o ativo em 248/300 px e conferem o hash do payload original. As prévias de tela em claro/escuro também foram decodificadas com o mesmo conteúdo, sem recursos remotos. Ajustes/Apoio foram inspecionados em 390 px e conferidos sem overflow horizontal em 320 px.

Os testes cobrem cópia explícita da chave, falhas da área de transferência/navegador, bloqueio antes do link externo, destino fixo e ausência de ações automáticas ao montar a tela. Não houve transação bancária ou acesso a um cofre pessoal. O recurso depende de uma nova build de produção; esta revisão não publicou outro APK.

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
