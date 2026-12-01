# Ciclope Guardian

**Suas senhas. Seu controle. Sua privacidade.** Gerenciador pessoal de senhas Android/iOS, com cofre offline e sem cadastro. A consulta e o download de atualizações usam o GitHub público. Interface em português com Puppertino original local e nove temas.

O código implementa autenticação vinculada à chave, cofre AES-256-GCM, CRUD, pesquisa/favoritos/ordenação, gerador CSPRNG, importação TXT com prévia, duplicidades e backup portátil Argon2id/AES-GCM. A validação em aparelhos físicos e a compilação iOS continuam sendo requisitos antes de distribuir. Consulte [o relatório de testes](docs/TEST_REPORT.md); testes JavaScript não certificam a segurança da biometria.

## Requisitos e instalação

- Node.js 22.13+ (LTS recomendado), npm, Git, JDK 17 e Android SDK 37/build-tools 37; Android 11/API 30 ou superior.
- Para iOS: macOS, Xcode compatível com Expo SDK 58, CocoaPods, iOS 16.4 ou superior e credenciais Apple para aparelhos/distribuição.
- Windows: CMake 3.31.6/Ninja 1.12+ e caminhos longos habilitados. Se o gerenciador Android falhar, `python scripts/setup-windows-cmake.py` prepara uma cópia oficial verificada por SHA-256 em .vendor, e o plugin configura seu uso no prebuild, sem substituir o SDK. Veja a [orientação do Expo](https://docs.expo.dev/troubleshooting/windows-long-paths/).
- Desenvolvimento precisa de **Expo Development Build**. Expo Go e navegador não implementam o módulo de segurança e não têm fallback simulado.

```powershell
npm ci
npm run assets
npm run native:prepare
npx expo prebuild --platform android
npm run android
npm start
```

No Mac, use `npx expo prebuild --platform ios` seguido de `npm run ios`. `native:prepare` obtém o XCFramework libsodium do commit fixo oficial; a biblioteca é empacotada e não exige rede em execução. A primeira instalação de dependências/build requer internet, o aplicativo compilado não.

## Uso

Configure PIN, padrão ou senha no próprio celular. Abra o Guardian e autentique no prompt do sistema. O aplicativo nunca recebe essa credencial. Cadastre acessos com nome, usuário e senha; os demais campos são opcionais. A lista mostra somente nomes, e as senhas permanecem em controles nativos. Revelar e copiar senha exige nova autenticação por padrão. A sessão bloqueia em segundo plano e por inatividade.

O gerador permite 8–128 caracteres, conjuntos configuráveis e exclusão de caracteres ambíguos. A força mostrada é uma estimativa offline. A aparência pode seguir o dispositivo ou utilizar Light, Dark, Aura Light, Aura Dark, Sunset, Red Cherry Blossom, Blue Berry, Rainbow ou Synthwave.

### Importar TXT

Em Backup → Importar arquivo TXT, selecione um `.txt` ou texto sem extensão. Cada registro possui três linhas (nome, usuário, senha), com uma linha vazia entre registros. UTF-8 estrito, BOM opcional, LF/CRLF, até 2 MiB/2000 registros. Espaços na senha são preservados. A prévia mostra só nomes/contagens e permite ignorar duplicidades, atualizar ou manter ambas; nada é gravado antes da confirmação. Veja [formato TXT](docs/IMPORT_FORMAT.md) e o [exemplo fictício](examples/import-template.txt).

O TXT original continua em texto puro no provedor de origem. O aplicativo não apaga o original; cópias temporárias de tmp/Inbox que o seletor iOS produzir são removidas conforme docs/IMPORT_FORMAT.md.

### Backup e recuperação

Em Backup → Exportar, crie e confirme uma frase-senha exclusiva. Uma nova autenticação libera a exportação `.cguardian` criptografada. Salve pelo compartilhamento do sistema e confirme que o destino recebeu o arquivo. A data indica exportação, não comprova uma cópia salva pelo destinatário.

No novo celular, configure a segurança do sistema, abra um cofre e importe `.cguardian` com a senha original. A prévia permite mesclar ou substituir, com confirmação e autenticação adicional para substituição. Os dados são criptografados com a chave do destino; a chave de origem não é exportada. Senha incorreta/adulteração não modifica o cofre.

Se a chave ficar indisponível, a tela bloqueada mantém o arquivo existente e oferece recuperação da última gravação interrompida. A exclusão do cofre inacessível exige confirmação e autenticação do sistema; somente depois disso se cria outro cofre e restaura um backup. A exclusão é irreversível. Sem backup e senha não há recuperação pelo desenvolvedor.

## Verificação

```powershell
npm run verify
npm test -- --coverage
npm run security:check
npx expo-doctor
python -m pip install -r requirements.txt
python scripts/crypto-vectors.py
```

Após prebuild Android:

```powershell
cd android
.\gradlew.bat :guardian-security:testDebugUnitTest :guardian-security:compileDebugKotlin --console=plain
```

No Mac: `npm run native:prepare` e `python scripts/test-swift.py` executam os testes Swift criptográficos. Os fluxos Maestro em `.maestro` exigem build instalada e interação deliberada com o prompt nativo; `maestro test .maestro/locked.yaml` e `maestro test .maestro/crud.yaml`. Não use credenciais reais nesses testes. O roteiro físico completo está em [DEVICE_TESTS.md](docs/DEVICE_TESTS.md).

## Builds

IDs provisórios: `com.ciclope.guardian` para Android e iOS. Altere `android.package` e `ios.bundleIdentifier` em app.config.ts antes da distribuição; trocar IDs depois pode impedir acesso a um cofre instalado.

```powershell
# APK interno (EAS, requer conta/configuração e pode consumir cota)
npm run build:apk
# AAB para Google Play
npm run build:aab
# iOS para distribuição, credenciais Apple necessárias
npm run build:ios
```

Os perfis `development`, `preview` e `production` estão em eas.json. Para gerar o primeiro APK local no Windows, execute `npm run apk:windows` na raiz. O script realiza prebuild e assembleRelease com sua assinatura privada. Para AAB utilize o perfil production do EAS, mantendo a mesma chave de assinatura se migrar de ambiente. Para a distribuição direta, use scripts/build-apk.ps1: ele configura uma assinatura estável e evita publicar a chave debug padrão. O build release local exige essa configuração de assinatura. Nunca versione keystores, certificados ou senhas. Nenhuma build é publicada automaticamente.

No Mac, abra o workspace gerado em `ios` e faça Archive no Xcode com a equipe e o perfil corretos, ou use o perfil production do EAS. Antes de publicar, validar importação/exportação Android↔iOS e preencher as declarações de criptografia e privacidade solicitadas pelas lojas. A configuração não declara automaticamente uma isenção de criptografia.

## Arquitetura e documentação

`app/` contém rotas; `src/domain` valida dados; `src/repositories` serializa transações e cancela sessões antigas; `src/providers` coordena autenticação/privacidade; `src/components/native` contém dados sensíveis; `src/components/puppertino` renderiza apenas resumos locais. `modules/guardian-security/{android,ios}` contém chaves, arquivos e criptografia. `plugins/` aplica backup/manifest; `assets/` contém logotipo, CSS, JS e licenças locais; `tests/` e `.maestro/` contêm verificações fictícias.

- [Arquitetura](docs/ARCHITECTURE.md), [segurança](docs/SECURITY.md), [threat model](docs/THREAT_MODEL.md).
- [Backup portátil](docs/BACKUP_FORMAT.md), [design e exceções nativas](docs/DESIGN_SYSTEM.md), [privacidade](docs/PRIVACY_POLICY.md).
- [Licenças e créditos](THIRD_PARTY_NOTICES.md), [histórico](CHANGELOG.md), [regras de desenvolvimento](AGENTS.md).
- [Versões resolvidas](docs/VERSIONS.md), incluindo dependências nativas e ferramentas utilizadas.

## Limitações

Não há garantia de limpeza absoluta da memória, proteção em sistema comprometido ou bloqueio absoluto de screenshots no iOS. A limpeza Android da área de transferência depende do processo e do acesso permitido pelo sistema; uma cópia posterior do usuário é respeitada. O seletor nativo pode bloquear a sessão e exigir autenticação de retorno. O splash nativo usa a identidade escura fixa; a preferência salva passa a valer na primeira tela React. Não são implementados autofill do sistema, sincronização ou histórico de senhas.

Puppertino 2.0.0 © codedgar, MIT, empacotado sem alterações nos originais. Controles sensíveis usam equivalentes nativos com tokens centralizados. Fontes são as do sistema; nenhuma fonte Apple é redistribuída. O código deste projeto é disponibilizado sob a licença MIT em LICENSE.

## APK Windows e atualizações pelo GitHub

Execute `npm run apk:windows` na raiz. O script cria/reutiliza sua chave privada fora do repositório e produz `dist/ciclope-guardian-1.0.0.apk`. Guarde a chave e a senha; use sempre a mesma assinatura para atualizar sem desinstalar. Consulte [UPDATES.md](docs/UPDATES.md). Atualizações são oferecidas automaticamente (opção desativável); o download exige sua confirmação e a instalação exige confirmação do Android.
