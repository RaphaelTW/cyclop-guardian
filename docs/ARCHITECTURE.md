# Arquitetura

O Expo Router organiza as telas. `GuardianProvider` mantém os registros apenas durante a sessão desbloqueada e desmonta as rotas privadas no bloqueio. A listagem mostra somente nome e favorito.

O módulo Expo `GuardianSecurity` opera o arquivo privado `guardian.vault`: AES-256-GCM, nonce aleatório de 96 bits e AAD `CICLOPE_GUARDIAN_VAULT|1`. A chave não sai do Android Keystore ou Apple Keychain. No Android, a chave exige `BIOMETRIC_STRONG` ou `DEVICE_CREDENTIAL` e a operação criptográfica é efetuada após o prompt; a janela de autorização é de 15 segundos. No iOS, o item usa `WhenPasscodeSetThisDeviceOnly` e `userPresence`. O JavaScript recebe registros descriptografados somente após o módulo abrir o cofre.

O arquivo é gravado com `AtomicFile` no Android e `.atomic` com proteção completa no iOS. Backups externos são independentes da chave local. A interface do cofre é nativa; uma prévia WebView isolada carrega o CSS original Puppertino, sem receber credenciais ou mensagens nativas.

O JSON claro aceito pela camada de segurança é limitado a 3 MiB antes de atravessar o módulo nativo. O arquivo cifrado tem versão e limite de 8 MiB na leitura.
