# Modelo de ameaça

Ativos: credenciais e metadados privados, DEK, chaves de wrapping, frase-senha/backup, sessão e área de transferência. Fronteiras: SO/Keystore/Keychain → módulo nativo → runtime React Native → WebView local; storage privado; DocumentPicker/ShareSheet e aplicativos externos escolhidos pelo usuário.

| Ameaça | Controle implementado | Risco residual / validação |
|---|---|---|
| Roubo/perda física | Autenticação de dispositivo vinculada à chave, bloqueio por prazo/segundo plano | Dispositivo desbloqueado e dono coagido não são eliminados; validar hardware real |
| Extração do sandbox | AES-GCM e chave do SO; noBackup/ThisDeviceOnly | Root/jailbreak/instrumentação podem acessar memória e abusar de sessões |
| Bypass de booleano JavaScript | Capacidade e prazo nativos, DEK liberada criptograficamente | Runtime comprometido durante sessão autorizada pode solicitar operações |
| Autenticação fraca | BIOMETRIC_STRONG ou DEVICE_CREDENTIAL, userPresence iOS | PIN fraco do usuário; política do SO e falsos positivos de hardware |
| Adulteração de cofre/backup | AEAD, AAD determinístico, formato/algoritmos limitados | Um atacante pode apagar arquivos ou repor uma versão antiga válida; não há contador antirollback externo |
| Brute force de backup | Argon2id 64 MiB/3/1 e senha independente | Frase curta/reutilizada continua vulnerável; medir custo em aparelhos reais |
| Arquivo hostil/DoS | Limites de tamanho/campos/registros/profundidade, KDF exato antes de alocação | Provedor de arquivos do SO pode ser lento ou indisponível |
| Corrida de transações | Fila serial, revisão esperada, geração de sessão, gate nativo | Interrupção de energia/FS exige teste de falha real |
| Corrupção/interrupção | Escrita/rename atômicos, fsync, commit anterior autenticado durante troca | Firmware/FS defeituoso e apagamento deliberado exigem backup externo |
| HTML/JS injetado em nome | postMessage JSON, textContent, CSP, ações fechadas e sem segredos DOM | Comprometimento de dependência ou do WebView em nível de SO |
| Ponte WebView manipulada | Allowlist, ID presente e sessão, limite 512 | XSS poderia acionar navegação/add/lock; nunca obtém uma operação arbitrária de chave |
| Clipboard | Autenticação, IS_SENSITIVE/localOnly, expiração e ownership | Apps/teclados podem ler conteúdo compartilhado; Android pode suspender limpeza |
| Screenshot/gravação/multitarefa | FLAG_SECURE, cobertura e APIs públicas iOS | Screenshot iOS não pode ser impedido absolutamente; foto externa |
| Logs/crash report | Sem logs privados ou telemetria/crash SDK | Diagnósticos do SO/dev tooling precisam ser auditados em release |
| Backup automático | Exclusões do SO e armazenamento privado | Comportamentos OEM comprometidos não são controláveis |
| Dependência comprometida | Lockfile, versões nativas exatas, commit upstream, auditoria | Auditoria npm não identifica toda alteração maliciosa; revisão independente necessária |
| Perda/invalidação da chave | Preservar arquivo; fluxo explícito de backup/restauração | Sem backup/senha não há recuperação; reinstalação iOS pode reter item órfão |
| Vazamento por rede | Cofre sem rede; CSP none no DOM; atualizador GitHub isolado com URLs/assinatura/digest verificados | ShareSheet/provedor escolhido pode pertencer a terceiros |
| Acessibilidade indevida | Senha mascarada e leitura deliberada temporária | Serviço de acessibilidade malicioso autorizado pelo usuário pode ler a UI |

Não há senha universal, acesso remoto do desenvolvedor, nuvem ou recuperação por cadastro. A aplicação não detecta root/jailbreak como garantia de integridade: sinais podem ser falsificados. Não implementa autofill/password provider e não injeta segredos em aplicativos de terceiros.

O teste de clipboard/armazenamento/logs deve usar um marcador fictício exclusivo e procurar esse marcador após CRUD, importação, falha e bloqueio. Não se deve usar nem expor dados reais para provar ausência de vazamentos. O resultado é limitado à plataforma/build/cenário observado, não uma afirmação universal.
