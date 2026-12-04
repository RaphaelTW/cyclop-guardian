# Design system

Puppertino 2.0.0 foi fixado a partir do tag oficial `v2.0.0` (`c538343b`). O bundle `puppertino-mobile.min.css`, helpers JavaScript e licença MIT originais estão em `assets/puppertino`. `PuppertinoPreview` renderiza o bundle em WebView local, sem JavaScript, rede, armazenamento DOM ou segredos.

Os controles do cofre são nativos porque senha, autenticação e criptografia não devem entrar no DOM. Tokens centralizados em `src/themes/tokens.ts`: fundo, superfície, superfície secundária, destaque, textos, borda, divisor, sucesso, aviso, perigo, input, sombra e gradiente. Temas: Light, Dark, Aura Light, Aura Dark, Sunset, Red Cherry Blossom, Blue Berry, Rainbow e Synthwave, além do modo Sistema. A fonte é a do sistema; fontes Apple não são redistribuídas.

Esta integração ainda não reproduz todos os componentes interativos Puppertino no fluxo principal. Validar contraste, animações e acessibilidade em Android/iOS físicos antes da distribuição.
