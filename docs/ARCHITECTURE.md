# Arquitetura

## Fronteiras

Expo SDK 58/React Native/TypeScript strict/Expo Router. Somente Android e iOS têm implementação. Não existe fallback de armazenamento JavaScript. Puppertino 2.0.0 é carregado de um HTML local com CSS original consolidado e o helper original de segmented controls. A ponte aceita somente `ready`, `activity`, `add`, `backup`, `lock` e `open` com um ID presente na listagem da sessão.

1. Sistema operacional autentica o dono do aparelho.
2. Kotlin/Swift libera uma DEK aleatória de 32 bytes protegida pelo sistema.
3. Módulo mantém uma capacidade aleatória de sessão e prazo monotônico. Cada leitura/escrita verifica sessão, chave e prazo.
4. Repositório lê apenas durante uma operação autorizada, valida o esquema e publica resumos sem usuário/senha/URL/notas.
5. Detalhes/formulários usam React Native. Nenhuma chave é devolvida ao JavaScript. Credential pode existir temporariamente na memória React Native, nunca em persistência não criptografada.

## Autenticação

Android: chave AES-256 de wrapping no Keystore, autenticação obrigatória, janela de autorização de 15 s e tipos `AUTH_BIOMETRIC_STRONG | AUTH_DEVICE_CREDENTIAL`. BiometricPrompt usa a mesma combinação. O fluxo time-bound permite credencial do dispositivo e não usa CryptoObject por operação. O teste criptográfico real ocorre em `Cipher.init/doFinal` ao embrulhar/desembrulhar a DEK; sucesso no callback não basta. StrongBox é tentado, com fallback para Keystore mantendo autenticação. KeyInfo mostra a proteção real.

iOS: item genérico do Keychain com SecAccessControl `userPresence` e `WhenPasscodeSetThisDeviceOnly`; LAContext de cada liberação não permite reutilização de Touch ID. SecItemCopyMatching precisa retornar a chave sob esse controle. Uma variável React ou autenticação isolada de expo-local-authentication não abre o arquivo.

Máquina visual: INITIALIZING → LOCKED → AUTHENTICATING → UNLOCKED; cancelamento mantém LOCKED; chave indisponível produz KEY_INVALIDATED; arquivo/IO inválido produz ERROR. O nativo pode revogar UNLOCKED independentemente do JavaScript. A árvore privada é desmontada no evento onLock.

## Arquivos e transações

Android usa `noBackupFilesDir/guardian`; iOS Application Support/guardian, excluído de backup e com FileProtectionComplete. `guardian.vault` contém somente `{version,nonce,tag,ciphertext}`. O conteúdo é `{version:1,revision,credentials}`. AES-GCM autentica o AAD UTF-8 literal `guardian.vault.v1`.

Uma escrita valida a revisão anterior, cifra com nonce novo, escreve `.pending`, sincroniza e renomeia no mesmo volume. O último commit autenticado é guardado como `guardian.previous` durante a substituição e removido após sucesso. Uma interrupção pode deixá-lo para recuperação explícita. Nenhum arquivo de plaintext é criado e nenhum histórico permanente de senha é mantido. Erro em IO rejeita a transação; o repositório não publica uma atualização otimista.

O repositório usa fila serial e revisão esperada. Uma geração de sessão invalida leituras, importações e tarefas enfileiradas. O módulo também serializa operações. Limites de bytes, registros e campos reduzem a pressão de memória.

## Ciclo de vida

Inatividade: 15/30/60/120/300 s, padrão 30; relógio monotônico nativo, reiniciado por interação deliberada e com verificação em cada operação. Segundo plano revoga a sessão. Durante um prompt Android pendente que pause a Activity, a DEK é apagada; a conclusão só pode liberar outra vez a chave após autenticação e retorno RESUMED dentro do prazo de autorização. A interface recebe uma cobertura ao perder atividade. Um seletor de arquivos revoga normalmente a sessão e o coordenador solicita nova autenticação ao voltar.

O seletor usa `copyToCacheDirectory:false`; a leitura nativa é limitada e valida UTF-8. O picker iOS do Expo usa asCopy=true e pode produzir uma cópia do SO em tmp/Inbox. O módulo remove somente cópias dentro dos diretórios privados tmp/Inbox após leitura, erro ou cancelamento; inicialização limpa Inbox residual de encerramentos abruptos. Nunca remove o original de um provedor externo. Importações em memória são descartadas ao bloquear/cancelar ou sair da aba Backup. Exportações temporárias são somente criptografadas. O compartilhamento Android recebe 60 s para consumir a URI; limpeza restante ocorre na próxima inicialização.

## Dependências e referências

Versões exatas resolvidas no package-lock.json; componentes nativos no Gradle/podspec. libsodium 1.0.22 vem de swift-sodium 0.12.0, commit `19d6edbb70bce36891993518cd399a043153007a`. Bouncy Castle 1.83 implementa Argon2id no Android; AES-GCM usa JCA/CryptoKit. Nenhum algoritmo criptográfico foi reimplementado.

[Expo Modules](https://docs.expo.dev/modules/module-api/), [Expo Router](https://docs.expo.dev/router/installation/), [Android](https://developer.android.com/identity/sign-in/biometric-auth), [Apple Keychain](https://developer.apple.com/documentation/localauthentication/accessing-keychain-items-with-face-id-or-touch-id), [Puppertino](https://github.com/codedgar/Puppertino).
