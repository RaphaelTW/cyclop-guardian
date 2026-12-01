# Design system

Puppertino **2.0.0**, pacote oficial @codedgar/puppertino, MIT/codedgar. Referências analisadas: repositório, documentação mobile, dist/css/puppertino-mobile.css, colors.css, typography.css, lists.css e src/js/segmented_controls.js. Os originais completos de CSS/JS e licença ficam em assets/puppertino, sem CDN ou fontes remotas. `scripts/prepare-assets.mjs` resolve os imports locais do bundle mobile e gera o HTML com hashes CSP; somente o helper efetivamente utilizado de segmented controls é executado.

Usos diretos: p-type, p-button/p-button-primary, p-segmented-controls, p-list/p-list-touch/p-list-inset/p-list-row. Tokens originais como --p-sys-blue, --p-control-accent, --p-ios-label, --p-bg-grouped-primary/secondary e --p-list-touch-* recebem os tokens do tema. O renderer acrescenta navegação de título grande, pesquisa local, filtros e identificadores genéricos. Nenhum favicon é buscado.

Os tokens centralizados em src/themes/tokens.ts cobrem background, surface, secondarySurface, primary, secondary, accent, text, textSecondary, textTertiary, border, divider, success, warning, danger, input, shadow e gradient. A preferência é salva sem dados do cofre; troca instantânea por postMessage e contexto React, sem remontar o aplicativo.

| Tema | Fundo | Superfície | Primária acessível |
|---|---|---|---|
| Light | #F2F2F7 | #FFFFFF | #005DC7 |
| Dark | #080809 | #1C1C1E | #64ABFF |
| Aura Light | #F1EEFB | #FFFFFF | #7440B8 |
| Aura Dark | #15111E | #241E30 | #BD93F9 |
| Sunset | #FFF0E5 | #FFF9F3 | #AD4223 |
| Red Cherry Blossom | #FFF0F3 | #FFFFFF | #BC2852 |
| Blue Berry | #EAF1FF | #F9FBFF | #3459BC |
| Rainbow | #F5EFFF | #FFFFFF | #7D37BB |
| Synthwave | #140D29 | #24143F | #FF69CD |

As primárias iniciais foram ajustadas para texto/controles com contraste; não são alterações de algoritmo ou dados. Rainbow possui faixa de gradiente discreta; Synthwave possui acento ciano secundário. Modo adicional `system` acompanha useColorScheme.

## Exceções nativas documentadas

- Prompt de autenticação, escolha de arquivo/compartilhamento e alertas pertencem ao SO: aparência não pode ser modificada sem violar o fluxo seguro.
- Formulários, gerador, detalhes, senha de backup e prévia sensível ficam em React Native, isolados do DOM. Group/Row/Field/Button/Toggle usam os mesmos tokens, cantos de 16 pt, linhas de 52 pt e alvos mínimos de 48 pt. Modais de edição/gerador usam apresentação nativa sheet, e exclusão usa alerta nativo. Não há transmissão de senha para implementar uma sheet DOM.
- A Tab Bar e a navegação entre telas são nativas do Expo Router, para safe areas, leitores de tela, descarte de rotas e isolamento da WebView. Não se criou menu administrativo ou lateral.
- Ajustes e prévias de temas são nativos porque incluem preferências de autenticação, exclusão e recuperação. São grouped/inset lists com os mesmos tokens.
- O clipboard de senha é nativo para expiração/identificação de conteúdo sensível e ownership; copiar usuário usa Expo Clipboard. LocalAuthentication é empregado no módulo Swift; a autenticação do cofre não depende de um booleano de expo-local-authentication.
- O splash do sistema utiliza marca escura fixa; temas personalizados passam a valer após carregar as preferências na primeira tela React. A animação de entrada respeita movimento reduzido. Fontes são exclusivamente as do SO; SF Pro não é redistribuída.

Texto React Native respeita escala do sistema. O renderer DOM usa rem e recebe fontScale limitado a 3, mantendo layout rolável e toque mínimo. Roles/labels, foco visível, contagem live e senha sem anúncio automático foram incluídos. TalkBack/VoiceOver, contraste em hardware e telas pequenas/grandes ainda precisam de revisão manual; testes de props não substituem essa revisão.
