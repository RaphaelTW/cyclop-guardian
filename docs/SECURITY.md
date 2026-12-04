# Segurança

O cofre falha fechado quando a autenticação ou validação de integridade falha. Não existe senha universal, sincronização remota ou recuperação sem backup criptografado. Remover o bloqueio do dispositivo pode invalidar a chave local. No Android, o backup automático do app está desativado. No iOS, o arquivo do cofre é excluído do backup do sistema.

Para reportar vulnerabilidades, não publique dados de usuários ou provas com segredos. Abra um contato privado com o mantenedor antes da divulgação. Esta versão ainda precisa de revisão independente, builds e testes em dispositivos físicos antes de distribuição.

Limitações: dispositivos com root/jailbreak podem acessar memória do processo. A UI React Native mantém dados em memória durante uma sessão desbloqueada. A limpeza absoluta não pode ser garantida em runtime com garbage collector. A área de transferência pode não ser limpa em segundo plano por restrições do sistema. No iOS, screenshots não têm bloqueio absoluto: usamos notificações públicas UIKit para cobrir o conteúdo durante gravação detectada e perda de foco, sem acesso a camadas internas de campos seguros.

A proteção contra capturas é ativada por padrão e permanece configurável em Ajustes → Segurança. No Android, um config plugin aplica `FLAG_SECURE` antes do início do React Native; a preferência é então aplicada pelo Expo ScreenCapture. A tela aguarda a confirmação nativa antes de montar conteúdo sensível. Se a proteção falhar, o cofre é bloqueado e a interface fica coberta, com opção de tentar novamente. Mudanças de preferência também ocultam a interface até a confirmação.

A ocultação por perda de foco é independente da opção de captura: há cobertura nativa opaca no Android e iOS e ocultação visual/de acessibilidade no React Native (`inactive`, `background`, `blur`). O bloqueio em segundo plano desmonta as rotas privadas. Interrupções temporárias apenas cobrem a interface, preservando o funcionamento dos prompts de autenticação.

A WebView é uma prévia local sem JavaScript nem ponte de mensagens. CSP restringe recursos, conexões, frames, objetos e base URI. Todas as URLs passam pelo callback que só aceita `about:blank`, evitando a abertura automática de URLs externas pelo fallback `Linking` da biblioteca. Depuração remota, cookies compartilhados/de terceiros, cache, armazenamento DOM e acesso a arquivos são explicitamente desativados. Não há operações do cofre expostas ao DOM; se uma ponte for criada futuramente, exigirá lista de ações, validação de tipos/tamanho e autorização nativa de sessão em cada operação.

StrongBox e nível real de proteção por hardware ainda não são medidos. A ausência de JDK/SDK indicada no relatório de 03/12/2026 é histórica; as ferramentas foram encontradas na revisão de 04/12/2026. A distribuição deve aguardar validação física Android/iOS e revisão das dependências e resultados atuais do relatório de testes.
