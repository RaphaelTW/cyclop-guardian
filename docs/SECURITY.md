# Segurança

O cofre falha fechado quando a autenticação ou validação de integridade falha. Não existe senha universal, sincronização remota ou recuperação sem backup criptografado. Remover o bloqueio do dispositivo pode invalidar a chave local. No Android, o backup automático do app está desativado. No iOS, o arquivo do cofre é excluído do backup do sistema.

Para reportar vulnerabilidades, não publique dados de usuários ou provas com segredos. Abra um contato privado com o mantenedor antes da divulgação. Esta versão ainda precisa de revisão independente, builds e testes em dispositivos físicos antes de distribuição.

Limitações: dispositivos com root/jailbreak podem acessar memória do processo. A UI React Native mantém dados em memória durante uma sessão desbloqueada. A limpeza absoluta não pode ser garantida em runtime com garbage collector. A área de transferência pode não ser limpa em segundo plano por restrições do sistema. Proteção contra capturas de tela no iOS depende de APIs públicas do sistema.

StrongBox e nível real de proteção por hardware ainda não são medidos. A compilação nativa não foi possível no ambiente Windows atual sem JDK e Android SDK; a distribuição deve aguardar validação física Android/iOS e revisão das dependências apontadas no relatório de testes.
