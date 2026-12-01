// Full third-party license texts are generated from installed packages by scripts/licenses.mjs.
export { LICENSES } from './licenses';
export const PRIVACY = `Política de privacidade · 30 de novembro de 2026

O Ciclope Guardian funciona offline e não exige cadastro. Não coletamos, transmitimos ou vendemos dados. O aplicativo não contém anúncios, telemetria, rastreadores, análise de uso ou sincronização remota.

Suas credenciais são criptografadas no armazenamento privado do aplicativo. A autenticação é realizada pelo sistema operacional, que não informa ao aplicativo seu PIN, senha ou biometria. Preferências de aparência e segurança são armazenadas localmente sem credenciais.

Arquivos importados são lidos somente a seu pedido. O TXT original permanece no local de origem e não é criptografado pelo aplicativo. A exportação gera somente um backup criptografado. O destino escolhido no compartilhamento pode pertencer a terceiros; consulte a política desse serviço.

No iOS, o seletor do sistema pode criar uma cópia temporária em tmp/Inbox. Essa cópia privada é removida após leitura, erro ou cancelamento; uma cópia residual de encerramento abrupto é limpa na próxima inicialização. O original externo permanece sob seu controle.

As notificações opcionais são locais e não incluem dados privados. Senhas copiadas usam expiração limitada pelo sistema; a cópia de usuário/e-mail não usa essa expiração especial. Outros aplicativos ou teclados podem acessar dados que você deliberadamente compartilha.

Para remover os registros, utilize Excluir todas as credenciais. Desinstalar apaga os arquivos locais; o Keychain do iOS pode reter itens inacessíveis entre instalações. Os backups exportados precisam ser apagados separadamente. Sem backup válido e sua senha, perder a chave ou o dispositivo pode tornar a recuperação impossível.

A verificação automática de atualizações consulta releases públicas de RaphaelTW/cyclop-guardian no GitHub após desbloquear e pode ser desativada em Ajustes. Somente com sua confirmação o APK é baixado e entregue ao instalador Android. Nenhum conteúdo do cofre é enviado; o GitHub recebe os dados normais da conexão, como IP/cabeçalhos. Atualizações desta política acompanharão novas versões do aplicativo.`;
export const SECURITY_INFO = `Segurança

AES-256-GCM autentica os dados do cofre e dos backups. Uma chave aleatória fica protegida pelo Android Keystore ou Keychain com presença do usuário. A senha do backup deriva uma chave independente com Argon2id (64 MiB, 3 iterações, paralelismo 1). Não existe senha universal nem recuperação pelo desenvolvedor.

O cofre bloqueia ao entrar em segundo plano e por inatividade. As senhas ficam em componentes nativos e não são enviadas à WebView. Não há garantia de limpeza absoluta da memória em runtimes com garbage collector. Root, jailbreak, malware e um sistema operacional comprometido podem romper essas proteções.

Capturas no iOS não podem ser bloqueadas de forma absoluta por APIs públicas. Antes de distribuir esta versão, valide autenticação e armazenamento em aparelhos físicos Android e iOS e revise o relatório de testes no projeto.`;
