# Validação em dispositivos

Executar com dados explicitamente fictícios em builds release Android e iOS. Registrar fabricante, modelo, SO, build, proteção KeyInfo e resultado observado. Mocks, emulador e simulador não provam autorização por hardware.

1. Sem PIN/passcode: tentar criar/abrir; nenhum arquivo vazio deve substituir um arquivo existente. Configurar segurança do SO e repetir.
2. Desbloquear por biometria forte e por PIN/padrão/senha do aparelho. Cancelar, falhar, provocar lockout e retornar: sem rotas/dados/chave. Android biometria fraca nunca substitui silenciosamente Class 3.
3. Remover passcode, alterar biometria e invalidar a chave. Preservar ciphertext; restaurar somente de backup válido após confirmação. Reinstalar iOS e verificar item órfão no Keychain.
4. Deixar 15/30/60/120/300 s sem interação, pressionar Home, apagar tela e abrir multitarefa. Conteúdo coberto, árvore privada desmontada e capacidades antigas rejeitadas pelo nativo. Repetir durante prompt biométrico/PIN, picker, gerador, edição e compartilhamento.
5. CRUD de nome/usuário/senha com espaços, Unicode, 4096 caracteres e notas grandes; favoritos, busca só por nome e todas as ordenações. Cancelar edição, tentar swipe/back e confirmar descarte. Revelação deve mascarar em até 15 s e sair da tela deve limpar dados.
6. Copiar senha e trocar para outro app, substituir clipboard, retornar após o prazo: não apagar conteúdo novo. Verificar IS_SENSITIVE, iOS localOnly/expiração e limitações de suspensão/encerramento. Não utilizar dados reais.
7. Captura/gravação/multitarefa: FLAG_SECURE Android; cobertura/detecção pública iOS, sem alegar impossibilidade de screenshot. Ativar/desativar a preferência e interromper a gravação sem deixar cobertura presa.
8. TXT sem extensão, BOM, LF/CRLF, espaços finais, UTF-8 inválido, bloco incompleto, mais de 2 MiB/2000 registros. Prévia não pode conter usuário/senha. Confirmar cada política de duplicidade e cancelar antes de commit.
9. Exportar e confirmar arquivo no destinatário. Restaurar Android→iOS e iOS→Android com frase Unicode/espaço final. Senha incorreta, tag/ciphertext/AAD adulterado, KDF hostil e versão desconhecida não podem modificar o destino.
10. Cortar o processo/energia durante escrita e simular disco cheio. Último commit deve permanecer autenticável ou ser recuperável explicitamente; nenhum cofre vazio automático. Verificar `.pending`/`previous` apenas cifrados.
11. Procurar marcador fictício no sandbox, cache, preferências, logs/logcat/console, relatórios de crash do SO, arquivos temporários, WebView, rotas e backup do SO após cada cenário. Documentar método e escopo, sem anexar dumps reais.
12. Modo avião desde o primeiro lançamento após instalação, CRUD/gerador/TXT/backup entre arquivos locais. Capturar tráfego de release e inspecionar manifesto Android com INTERNET/REQUEST_INSTALL_PACKAGES restritas ao atualizador e sem dados privados em requisições. Serviços de compartilhamento externos escolhidos pelo usuário são outra fronteira.
13. TalkBack/VoiceOver, leitura deliberada da senha sem anúncio automático, fonte até 3×, movimento reduzido, rotação suportada, telas pequenas/tablets, teclado e todas as nove paletas. Medir contraste e latência Argon2id em aparelho de entrada.

Os fluxos Maestro fornecidos cobrem a base de bloqueio/CRUD e exigem que o operador lide com os prompts do SO. Acrescente automação específica do dispositivo sem substituir o gate real por bypass ou flag de teste em produção.
