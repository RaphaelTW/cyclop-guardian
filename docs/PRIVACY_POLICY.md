# Política de privacidade

Atualizada em 30 de novembro de 2026.

O Ciclope Guardian é um gerenciador pessoal de senhas que funciona offline. Não exige conta, e-mail, assinatura ou servidor. O aplicativo não coleta, transmite ou vende dados; não contém anúncios, rastreadores, telemetria, Google/Firebase Analytics ou serviços de sincronização.

Credenciais e seus metadados ficam criptografados no armazenamento privado do aplicativo. A autenticação é feita pelo sistema operacional; o Guardian não conhece PIN, padrão, senha do dispositivo ou dados biométricos. Aparência, preferências de segurança e data de exportação são armazenadas localmente sem conteúdo do cofre.

Arquivos só são selecionados/importados e compartilhados mediante ação do usuário. O TXT original permanece em texto puro no provedor de origem. O aplicativo não solicita cópia de importação para cache nem o envia a um servidor. O arquivo exportado é sempre criptografado, mas seu destino pode ser um serviço de terceiro escolhido no compartilhamento do SO, sujeito à política desse terceiro. Uma cópia temporária cifrada é removida após o compartilhamento/intervalo de consumo ou na próxima inicialização se o processo tiver sido encerrado.

No iOS, o seletor do sistema pode criar uma cópia temporária do documento escolhido em tmp/Inbox. O Guardian remove somente essa cópia privada após leitura, erro ou cancelamento, e limpa Inbox residual na próxima inicialização em caso de encerramento abrupto. Não remove o arquivo original de um provedor externo.

Ao copiar uma senha, o conteúdo fica disponível ao clipboard por prazo limitado e sob restrições do sistema. Outro aplicativo ou teclado pode acessar um conteúdo que você deliberadamente compartilha. A limpeza Android não pode ser garantida com o processo encerrado; conteúdo posterior copiado pelo usuário não é apagado. A cópia de usuário/e-mail não usa a expiração especial de senha.

Notificações opcionais de backup são locais, periódicas e sem dados privados. Permissões são solicitadas somente quando necessárias; builds Android incluem INTERNET e REQUEST_INSTALL_PACKAGES para o atualizador GitHub, isolado do cofre. Ferramentas de desenvolvimento usam a rede para instalação, Metro e builds, separadamente do aplicativo final.

Para apagar dados, use Excluir todas as credenciais. A desinstalação remove arquivos do aplicativo; itens do Keychain do iOS podem persistir entre instalações, conforme o sistema. Arquivos de backup e TXT que você salvou fora do aplicativo devem ser removidos separadamente.

Não existe recuperação pelo desenvolvedor. Perda do dispositivo, remoção de passcode, invalidação de chave, desinstalação ou formatação podem impedir acesso definitivamente. Recuperar em outro aparelho exige um backup .cguardian válido e a senha usada para criptografá-lo.

O aplicativo não garante segurança em aparelho comprometido por malware/root/jailbreak nem bloqueio absoluto de screenshots no iOS. Uma atualização desta política será distribuída junto de mudanças relevantes de funcionamento. O responsável pelo produto deve definir identificação e contato público antes de distribuição em lojas; esta versão de desenvolvimento não inventa um endereço de contato.

## Atualizações — alteração de 01/12/2026

O app pode consultar automaticamente a release pública mais recente de RaphaelTW/cyclop-guardian no GitHub e permite desativar essa consulta. Download de APK somente após confirmação. Não envia credenciais, chaves ou backups. O GitHub recebe dados de conexão como IP e cabeçalhos HTTP. A consulta é dispensável para usar o cofre offline. O APK baixado é verificado e o Android confirma a instalação, mantendo o sandbox na atualização compatível.
