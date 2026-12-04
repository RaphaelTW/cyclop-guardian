# Apoio ao projeto

Em Ajustes → Apoiar o projeto e Sobre → Apoiar o projeto, o usuário encontra uma doação voluntária por Pix. A chave pública foi fornecida pelo mantenedor e está em `src/services/projectSupport.ts`. Não é uma credencial de autenticação do cofre.

O QR Code foi lido offline do print indicado pelo mantenedor em 04/12/2026. A estrutura Pix identifica exatamente a chave fornecida, o CRC foi conferido e não há valor fixo. O mesmo payload foi codificado em um SVG estático local, `assets/images/donation-pix.svg`, com margem branca. A ida e volta de decodificação preservou o payload integral; não foram inventados ou alterados dados de destinatário. O SVG não contém scripts nem recursos externos. Expo Image, já usado no projeto, renderiza o ativo nativo sem WebView.

O botão de copiar usa a área de transferência do sistema apenas após ação do usuário. A chave é pública e não usa o temporizador da rotina de cópia de senhas, permitindo colá-la no banco após o bloqueio do cofre. A interface orienta conferir o destinatário antes de confirmar no banco. Não há integração bancária, cobrança, pagamento automático, armazenamento de transações ou solicitação de acesso ao cofre.

O repositório fixo https://github.com/RaphaelTW/cyclop-guardian está disponível em Sobre e na tela de apoio. A ação bloqueia o cofre antes de chamar Linking.openURL, sem dados privados na URL. O aplicativo não consulta o repositório ao montar a tela.

`tests/projectSupport.test.ts` valida a chave copiada, ausência de abertura de navegador ao copiar, ordem de bloqueio/abertura, falhas e QR decodificável em tamanhos de tela. O hash do payload do print é usado para detectar alterações de destinatário ou metadados. `tests/supportScreen.test.tsx` valida os controles e a ausência de ações automáticas.

O decodificador jsQR é dependência de desenvolvimento para os testes, sem inclusão no bundle do aplicativo. O gerador do QR foi usado somente no ambiente local de preparação. Nenhum formato do cofre ou backup foi alterado. A funcionalidade está preparada para uma próxima build 2.2.3 / versionCode 4; o APK 2.2.2 publicado não é modificado.
