# Regras permanentes

- Nunca persista credenciais fora do módulo nativo de segurança; nunca registre senhas, chaves ou conteúdo de backup.
- Não substitua autenticação vinculada ao Keystore/Keychain por um booleano JavaScript ou por SecureStore comum.
- Qualquer mudança no formato do cofre ou do backup exige versão, migração e testes de integridade.
- Preserve exatamente a linha da senha nos arquivos TXT.
- Mantenha arquivos Puppertino originais, versão fixada e aviso MIT.
- Execute `npm run typecheck` e testes relevantes antes de declarar uma alteração pronta.
- O cofre permanece offline e sem telemetria. A única exceção de rede autorizada é consultar releases públicas de RaphaelTW/cyclop-guardian e baixar um APK após ação do usuário; nunca enviar dados do cofre.
- Em atualizações Android, preservar o package `com.ciclope.guardian` e a assinatura, aumentar o `versionCode` e verificar SHA-256, pacote, versão e assinatura antes de abrir o instalador do sistema.
- Não use `teste` da raiz do workspace; trate-o como potencialmente sensível.
