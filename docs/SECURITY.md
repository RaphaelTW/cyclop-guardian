# Segurança

## Escopo e estado

O objetivo é proteger credenciais em repouso e restringir a liberação da chave à autenticação do aparelho. Esta implementação não é uma certificação MASVS nem uma alegação de invulnerabilidade. A aprovação dos testes de domínio e criptografia não substitui revisão independente, builds iOS e autenticação em aparelhos físicos. Consulte TEST_REPORT.md e DEVICE_TESTS.md antes de distribuir.

## Cofre e chaves

DEK de 256 bits gerada pelo CSPRNG do SO. Android guarda somente uma DEK embrulhada por chave AES autenticada do Keystore, em diretório noBackup; iOS guarda a DEK no Keychain com passcode configurado, ThisDeviceOnly e userPresence. A chave nunca é enviada ao React Native/DOM. Android pode usar StrongBox, TEE ou software; o nível real aparece em Ajustes. Não é permitido BIOMETRIC_WEAK no prompt ou na configuração de chave.

No Android, o fluxo time-bound de 15 segundos é necessário para combinar autenticação forte e PIN/padrão/senha. Mesmo com callback de autenticação bem-sucedido, a sessão só abre se o Keystore permitir a operação criptográfica. A DEK permanece apenas na sessão nativa e é invalidada por segundo plano, bloqueio explícito, prazo monotônico ou perda de autorização. No iOS, a leitura do Keychain sob SecAccessControl é o gate, e o LAContext não é reutilizado entre operações de autenticação adicional.

O arquivo usa AES-256-GCM com nonces CSPRNG novos de 12 bytes e tags de 16 bytes. Nonces são probabilisticamente únicos; o limite de volume de um cofre pessoal mantém uma margem ampla, mas não há uma promessa matemática de unicidade de sorteios aleatórios. Versão e contexto são vinculados pelo AAD. Dados privados, inclusive datas/categorias/favoritos, ficam no ciphertext. Senhas existentes não são hasheadas nem normalizadas.

## Escrita e falhas

Arquivo temporário sempre cifrado, fsync e rename atômico no mesmo volume. A revisão impede commits sobre versões divergentes. A geração da sessão invalida operações pendentes. `guardian.previous` só retém o commit anterior durante a troca; após sucesso é removido. Recuperação é uma ação explícita e verifica a tag antes de restaurar. Falha de chave, integridade ou disco não provoca criação automática de outro cofre. Não existe backdoor ou chave do desenvolvedor.

O backup usa Argon2id 1.3 (64 MiB, t=3, p=1), AES-256-GCM e formato estritamente limitado. O salt, nonce e metadados relevantes entram no AAD. Bibliotecas: Bouncy Castle/JCA no Android, libsodium/CryptoKit no iOS. O custo precisa de benchmark em celulares reais; backups permanecem sujeitos a tentativa offline de senha, tornando necessária uma boa frase-senha.

## Memória e UI

Credential existe temporariamente em memória React Native durante uma operação autorizada. O repositório não mantém uma cópia global de todos os objetos; a listagem mantém só Summary. Detalhes são limpos ao perder foco e a árvore privada é desmontada ao bloquear. Buffers nativos de chaves/plaintext são zerados quando acessíveis; strings imutáveis e cópias de bridge/GC impedem garantir limpeza absoluta. Não há crash reporter do aplicativo nem logs com dados privados.

Durante um prompt nativo, conteúdo é coberto ao perder atividade. No Android, se o prompt de credencial pausa a Activity, a DEK é apagada e só volta após autenticação/retorno ao estado RESUMED, dentro da janela nativa. File pickers e share sheets não criam uma sessão paralela: segundo plano bloqueia e retorno de importação exige nova autenticação.

Revelação tem autenticação adicional por padrão e prazo máximo de 15 s. Leitores de tela não recebem a senha automaticamente; o usuário pode permitir leitura deliberada do campo enquanto revelado. A senha não é colocada em alertas nativos que poderiam sobreviver ao bloqueio. Edição possui confirmação de descarte e não mantém histórico de senhas.

## Clipboard, captura e backup de sistema

Senha copiada: prompt adicional por padrão, somente o texto solicitado, marca IS_SENSITIVE Android e expiração 10/15/30/60 s (padrão 15). Android verifica apenas a descrição pública de uma cópia identificada por UUID antes de apagar; não lê textos de outros apps. Se o sistema negar acesso em segundo plano, a tentativa continua ao retornar. No iOS, localOnly + expirationDate e changeCount impedem apagar uma cópia posterior. O usuário/e-mail utiliza Expo Clipboard mediante ação explícita e não tem a mesma expiração da senha. Não há leitura indiscriminada do clipboard.

FLAG_SECURE protege Android por padrão. iOS usa notificações públicas de captura/atividade e cobertura de privacidade, além da proteção de multitarefa documentada pelo Expo. Não usa canvas interno de campo seguro nem APIs privadas. Não é possível impedir absolutamente screenshots no iOS. Desabilitar a opção de captura não desabilita criptografia ou cobertura em segundo plano.

Android: allowBackup=false, fullBackupContent=false, regras de exclusão para cloud/device-transfer, diretório noBackup. iOS: FileProtectionComplete e isExcludedFromBackup para o diretório; Keychain ThisDeviceOnly. Backups exportados pelo usuário são independentes dessas exclusões.

## WebView e rede

HTML estático local, CSS original e um helper local com hashes CSP. default-src/connect-src/frame-src/object-src/font-src/img-src none; estilos inline são necessários para tokens confiáveis do app. Sem CDN, frames, fetch, imagens externas ou favicons. Navegação aceita apenas about:blank, armazenamento DOM/cookies/cache/acesso a arquivo desativados; depuração só em __DEV__. Os nomes entram por JSON postMessage e textContent, sem interpolação em HTML/JavaScript.

A ponte aceita apenas ações fechadas e IDs listados, payload até 512 caracteres e estado UNLOCKED. Não contém RPC genérico. Nenhuma senha, usuário, nota, chave ou senha de backup é enviada ao DOM. O HTML privado é destruído no bloqueio. INTERNET e REQUEST_INSTALL_PACKAGES são autorizadas exclusivamente para consultar/baixar releases do GitHub e abrir o instalador. Cleartext é proibido; a WebView continua sem rede. Veja UPDATES.md. Módulos de desenvolvimento ainda precisam de Metro/rede. Uma captura de tráfego em release é etapa obrigatória de validação física, não inferida de uma análise estática.

## Dependências e compilação

package-lock.json, versões nativas exatas e origem libsodium fixada por commit. Overrides de glob/minimatch substituem versões reportadas pelo npm audit; APIs de desenvolvimento são verificadas por testes e Expo Doctor. Não remover overrides sem nova auditoria. Assinaturas/chaves/arquivos locais sensíveis são ignorados. Nenhum upload ou publicação é realizado pelo setup.

## Reportar vulnerabilidades

O responsável ainda precisa definir um contato privado de segurança antes de publicar. Não existe endereço de e-mail fictício configurado. Até lá, reporte pelo canal privado utilizado para entregar este projeto, sem anexar senhas, dumps reais, backups ou chaves. Descreva versão, plataforma, passos com dados fictícios e impacto. Não publique detalhes exploráveis com dados de terceiros; combine correção e divulgação com o mantenedor. Priorize imediatamente bypass de autenticação, gravação em plaintext e aceitação de ciphertext adulterado.

[OWASP MASVS](https://mas.owasp.org/MASVS/) e [MASTG](https://mas.owasp.org/MASTG/) orientam o modelo de ameaça e o roteiro de testes. Root/jailbreak, teclado malicioso, SO comprometido e instrumentação no processo ultrapassam as garantias de isolamento do aplicativo.
