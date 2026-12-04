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

## Material Thin e alertas — 2.2.3

Referência: [Puppertino Materials](https://puppertino.com/docs/materials/), consultada em 04/12/2026. A preferência do mantenedor é Thin também nos alertas. `ThinMaterial` centraliza o preenchimento claro `rgba(246,246,246,0.48)` e escuro `rgba(0,0,0,0.20)`. Cartões/listas agrupadas e a cápsula de abas usam esse acabamento sobre superfícies locais; diálogos usam blur nativo com expo-blur e `systemThinMaterialLight/Dark`. Os CSS/JS originais Puppertino 2.0.0 permanecem intactos.

O efeito nativo é uma aproximação visual do material da referência; a intensidade 65 do Expo não equivale a pixels CSS e não reproduz literalmente blur 30px/saturação 180%. No Android 12+ o blur usa um `BlurTargetView` irmão do diálogo e o método `dimezisBlurViewSdk31Plus`. Android anterior, Reduzir Transparência, contraste aumentado ou falha na leitura inicial de acessibilidade mantêm uma superfície opaca e legível. Preferências são reconsultadas ao retornar ao app. Não são criadas capturas de tela em arquivo para produzir o efeito.

`AlertProvider` apresenta avisos em fila, usando `AppDialog`, com título 17, mensagem 13, cantos arredondados, divisores finos e ações azuis/vermelhas conforme o tema. Ações curtas podem ficar lado a lado; textos longos e fontes ampliadas usam uma coluna. Todo o conteúdo é rolável para manter ações acessíveis em telas baixas/fontes grandes. Voltar/cancelar não executa ações destrutivas; a área externa bloqueia toques e a acessibilidade da tela abaixo. Senhas e conteúdo copiado não aparecem nas mensagens.

Avisos cobrem senha/usuário copiados, senha gerada copiada, Pix, erros de formulário/backup, confirmações de descarte/exclusão/restauração e todos os estados da atualização. O fluxo de atualização preserva a consulta explícita, o bloqueio antes do download e as verificações nativas do APK. Biometria, compartilhamento, seletor de arquivos, permissões e instalador continuam sendo interfaces do sistema.

## Abas Glass, ícones e formulários — 2.2.4

Referências indicadas pelo mantenedor, consultadas em 04/12/2026: [abas](https://puppertino.com/docs/mobile/tabs/#tb-profile), [ícones](https://puppertino.com/docs/icons/), [cores](https://puppertino.com/docs/colors/) e [formulários](https://puppertino.com/docs/mobile/forms/#text-fields). A cópia local original Puppertino 2.0.0 também foi consultada sem modificar seus arquivos.

`TabChromeProvider` fornece um `BlurTargetView` por cena; a barra é irmã desse conteúdo, evitando que o efeito inclua a própria barra. O callback `screenLayout` do navegador envolve as cenas, e a troca de aba fornece o alvo correspondente ao blur. A cápsula flutua sobre o conteúdo: três células, largura de 272, altura de 62, seleção interna de 54 e ícones de 22. Fontes maiores ampliam a cápsula, e os conteúdos recebem espaço para que a última ação possa ser rolada acima dela. A barra se oculta durante a digitação e retorna com o fechamento do teclado.

`GlassMaterial` usa as APIs públicas de expo-glass-effect quando o sistema iOS oferece Liquid Glass, com checagem de disponibilidade e acessibilidade. Nas versões compatíveis do Android, usa expo-blur, tint e reflexos de borda; no Android 11 e com transparência reduzida/contraste aumentado, mantém superfície opaca. O blur e os reflexos no Android aproximam a referência; não executam a refração WebGL de Glassworks. Nenhum script CDN, snapdom, captura DOM ou WebView é usado para renderizar credenciais. Os alertas continuam usando o material Thin da 2.2.3.

`Icon` passa a renderizar 27 SVGs Phosphor originais de core 2.1.1, com licença MIT e manifest local, usando Expo Image e tint do tema. Não há download de ícones em runtime. Formulários usam TextInput nativo em `FieldGroup`, com separadores, linhas de 52 e cantos de 26. Campos avulsos têm preenchimento suave; limpar exige ação explícita e não altera espaços ou conteúdo de senha. Campos protegidos não exibem botão de limpeza personalizado.

Os switches usam trilho 64 × 28, botão 38 × 24, deslocamento de 22 e alvo de toque de pelo menos 44. Ao pressionar, o botão se expande como uma lente translúcida; cores e posição continuam indicando o estado. Reduzir Movimento remove as transições. Claro/escuro usam os acentos atuais da referência, com verde de switch, azul de controles e vermelho de ações destrutivas. Outros temas continuam disponíveis.

A distribuição do projeto permanece Android. A ramificação iOS de Liquid Glass está preparada e coberta por mocks de disponibilidade, mas precisa de compilação e validação em aparelho Apple; as prévias de navegador também não reproduzem exatamente o renderizador Android/iOS.
