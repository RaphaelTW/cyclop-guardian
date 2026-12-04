# Design system

Puppertino 2.0.0 foi fixado a partir do tag oficial `v2.0.0` (`c538343b`). O bundle `puppertino-mobile.min.css`, helpers JavaScript e licença MIT originais estão em `assets/puppertino`. `PuppertinoPreview` renderiza o bundle em WebView local, sem JavaScript, rede, armazenamento DOM ou segredos. A depuração remota e o acesso por URLs de arquivo estão desativados explicitamente. A navegação é recusada pelo callback para toda URL diferente de `about:blank`, incluindo esquemas externos, sem abrir o navegador do sistema.

Os controles do cofre são nativos porque senha, autenticação e criptografia não devem entrar no DOM. Tokens centralizados em `src/themes/tokens.ts`: fundo, superfície, superfície secundária, destaque, textos, borda, divisor, sucesso, aviso, perigo, input, sombra e gradiente. O padrão agora é Sistema, que acompanha Light/Dark; Dark Fantasy, Aura Light, Aura Dark, Sunset, Red Cherry Blossom, Blue Berry, Rainbow e Synthwave continuam disponíveis. A fonte é a do sistema; fontes Apple não são redistribuídas.

## Interface 2.2.2

As referências consultadas em 04/12/2026 foram puppertino.com, a cópia local Puppertino 2.0.0 em Downloads/raphael/projotetos/Puppertino e o catálogo pessoal Obsidian Vault/iphone_style. Os CSS/JS servem de referência para os componentes nativos: não são executados sobre dados do cofre e os originais Puppertino permanecem intactos e fixados.

- Títulos grandes de 34/41, texto de corpo 17, notas 13 e separadores de espessura mínima.
- Fundos agrupados #F2F2F7 / #000000 e superfícies #FFFFFF / #1C1C1E; destaque azul #007AFF / #0A84FF.
- Seções agrupadas com títulos externos, linhas com ícones e detalhes, busca com limpeza e seletores segmentados.
- Switches de 51 × 31, com controle de acessibilidade, mantendo a preferência de captura e os fluxos nativos de autenticação.
- Navegação inferior em cápsula e ícones Ionicons empacotados localmente; sem download de fontes externas.
- Formulários e detalhes continuam usando TextInput/Text nativos. Voltar respeita a confirmação de alterações não salvas do formulário.

A identidade visual do ciclope permanece no ícone e na marca. Prompts de autenticação, compartilhamento, escolha de arquivos e instalação continuam pertencendo ao sistema operacional. Não se promete identidade pixel a pixel entre Android e iPhone: fontes e interfaces do sistema diferem.

Foram geradas prévias isoladas de oito telas nos dois temas com fixtures fictícias e os componentes reais via React Native Web. Essas prévias não acessam um cofre nem substituem testes em Android/iOS. Validar contraste, escala de fonte, animações e acessibilidade em dispositivos antes da distribuição.
