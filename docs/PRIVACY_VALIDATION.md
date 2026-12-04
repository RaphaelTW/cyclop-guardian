# Validação de privacidade e proteção de tela — 04/12/2026

## Requisitos aplicados

| Requisito | Implementação |
| --- | --- |
| Sem comunicação automática com servidores | Removida a consulta de release após desbloqueio; consulta e download dependem de ações explícitas |
| Sem anúncios, analytics, rastreadores, conta, login social, sincronização ou banco remoto | Nenhuma integração encontrada no código do aplicativo ou SDK correspondente identificado no lockfile; não equivale a auditoria de todo o binário |
| Exceção de rede | Atualização manual pelas releases públicas; abertura explícita do repositório fixo em navegador externo após bloquear o cofre, conforme AGENTS.md |
| Recursos locais no Puppertino | CSS original empacotado e cores provenientes dos temas internos |
| CSP restritiva | Scripts, conexões, frames, objetos, formulários e alteração de base URI bloqueados; apenas CSS inline local e imagens data permitidos |
| Navegação externa | Todas as URLs passam pelo callback, que só permite about:blank; sem fallback para abrir navegador ou outros apps |
| Acesso e persistência WebView | JavaScript, abertura automática de janelas, DOM storage, acesso a arquivos/URLs de arquivo, cache, cookies compartilhados e de terceiros desativados |
| Depuração WebView | webviewDebuggingEnabled=false explícito |
| Ponte WebView/React Native | Não existe; nenhuma ação nativa ou operação do cofre é disponibilizada ao DOM |
| Credenciais fora do DOM | Entrada e exibição por componentes nativos; nenhum campo de usuário é interpolado no HTML da prévia |
| Bloqueio da sessão | Provider remove registros e desmonta rotas privadas ao bloquear; autenticação continua vinculada ao Keystore/Keychain |
| Proteção de captura configurável | Ativada por padrão; usuário pode ativar/desativar em Ajustes → Segurança |
| Android | FLAG_SECURE desde onCreate; preferência aplicada pelo Expo ScreenCapture; cobertura nativa opaca ao perder foco |
| iOS | Módulo GuardianPrivacy com notificações públicas UIKit e cobertura opaca durante gravação detectada/interrupções; sem promessa de bloquear screenshots |
| Multitarefa e perda de foco | Cobertura nativa e ocultação visual/de acessibilidade no React Native, mesmo com a opção de captura desativada |
| Falha na proteção | Cofre bloqueado e conteúdo coberto; usuário pode tentar novamente |

O formato do cofre e do backup não foi alterado. Os arquivos originais e a licença MIT do Puppertino foram preservados.

## Testes de regressão adicionados

- `privacy.test.ts`: padrão ativado, respeito à escolha do usuário, chamadas nativas corretas por plataforma e propagação de falhas.
- `privacyGuard.test.tsx`: espera da confirmação nativa antes de montar, ocultação em blur/inactive/background, acessibilidade, erro e nova tentativa, mudança de preferência e limpeza dos observadores.
- `privacyPlugin.test.ts`: FLAG_SECURE antes do início da Activity/React Native, cobertura de foco e geração idempotente.
- `webviewPrivacy.test.tsx`: recusa de esquemas externos usando o dispatcher real da biblioteca, sem chamar Linking; CSP e configurações de isolamento.
- `manualUpdates.test.tsx`: montagem e nova renderização não consultam releases; consulta somente após o botão.

Os testes de componentes usam mocks da ponte nativa. A verificação real de screenshot, gravação, biometria e multitarefa precisa de teste em dispositivo. O código iOS requer compilação e execução em macOS/iOS.

Resultados executados nesta revisão: typecheck e lint passaram; suíte completa com 9 suítes/35 testes passou; geração nativa Android e compilação Kotlin do módulo de segurança e aplicativo passaram. O teste completo em dispositivo não foi concluído. Comandos e limites da validação ficam em `TEST_REPORT.md`.

## Roteiro para validação em dispositivo sem dados pessoais

1. Usar uma instalação de teste isolada e credenciais exclusivamente fictícias; nunca usar um cofre pessoal nem o caminho `teste` do workspace.
2. Com a opção ativada, tentar screenshot e gravação na lista, detalhes, senha revelada, formulário e tela de backup. No Android, esperar recusa ou conteúdo protegido; no iOS, verificar cobertura durante gravação detectada e reconhecer a limitação de screenshot.
3. Abrir multitarefa, central de notificações e outro aplicativo. A prévia e a interface sem foco devem ficar cobertas, inclusive com a opção de captura desativada.
4. Retornar do segundo plano: o cofre deve estar bloqueado. Cancelar e concluir os prompts de biometria/código para verificar que a cobertura não impede a autenticação.
5. Alterar a opção, reiniciar o app e confirmar a persistência. A captura na tela ativa só é liberada quando a opção é desativada.
6. Forçar erro da integração de proteção em build de teste: não liberar a interface sensível; mostrar nova tentativa.
7. Abrir e desbloquear offline: o cofre deve funcionar. Verificar ausência de solicitações do aplicativo até tocar na consulta manual; nenhuma requisição deve conter dados do cofre.
8. Conferir o APK de produção: depuração do aplicativo e WebView desativadas, sem cliente/servidor de desenvolvimento ativo e sem dados sensíveis em logs/cache.

O tráfego de Metro/Development Build pertence ao ambiente de desenvolvimento; a ausência de comunicação automática do aplicativo deve ser conferida também em APK de produção independente de Metro.
