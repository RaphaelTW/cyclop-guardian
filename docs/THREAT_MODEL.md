# Modelo de ameaças

| Ameaça | Mitigação | Risco restante |
| --- | --- | --- |
| Extração do armazenamento | AES-GCM e chave vinculada ao dispositivo | Dispositivo comprometido |
| Roubo físico | Bloqueio do sistema, prompt nativo, bloqueio do app | Sessão já desbloqueada |
| Backup adulterado | GCM com AAD e parâmetros validados antes do KDF | Frase-senha fraca |
| Brute force do backup | Argon2id 64 MiB / 3 iterações | Frase-senha escolhida pelo usuário |
| Ponte WebView | Sem ponte; WebView apenas para prévia local | Falhas no motor WebView |
| Logs e arquivos temporários | Não registrar segredos; apagar cópias importadas | Cópia original TXT externa |
| Corrupção/gravação interrompida | Gravação atômica e autenticação do ciphertext | Falha física do dispositivo |
| Captura de tela | Expo ScreenCapture, ocultação no seletor de apps | Outro dispositivo fotografar a tela |

Revisar dependências e binários de produção antes da publicação. Não afirmar proteção absoluta em dispositivos comprometidos.
