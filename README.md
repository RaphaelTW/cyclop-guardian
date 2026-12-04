<div align="center">

<a href="assets/images/cyclops-portrait.png"><img src="assets/images/icon.png" alt="Ciclope Guardian: guerreiro ciclope de olho vermelho, capa escarlate e moldura dourada" width="190" /></a>

# CICLOPE GUARDIAN

**Seu cofre. Seu domínio.**

Gerenciador pessoal de senhas para Android, com cofre local e interface inspirada no iPhone.

[![Release](https://img.shields.io/github/v/release/RaphaelTW/cyclop-guardian?style=for-the-badge&color=D9A94F&label=release)](https://github.com/RaphaelTW/cyclop-guardian/releases/latest)
[![Último commit](https://img.shields.io/github/last-commit/RaphaelTW/cyclop-guardian?style=for-the-badge&color=8C2825&label=atualizado)](https://github.com/RaphaelTW/cyclop-guardian/commits/main/)
[![Licença MIT](https://img.shields.io/github/license/RaphaelTW/cyclop-guardian?style=for-the-badge&color=49372F)](LICENSE)

[Recursos](#-recursos) · [Instalar](#-instalar) · [Gerar APK](#-gerar-o-apk-na-expo) · [Atualizações](#-atualizações) · [Segurança](#-segurança)

</div>

---

## ⚔️ Recursos

| Cofre | Aparência | Controle |
| :--- | :--- | :--- |
| Cadastro, edição, favoritos, pesquisa e ordenação | Claro/escuro automático no estilo iPhone, mais temas opcionais | Bloqueio automático e autenticação nativa |
| Gerador local de senhas | Ícone e marca do ciclope em pixel art | Importação TXT e backup `.cguardian` criptografado |
| Dados guardados no dispositivo | Puppertino 2.0.0 empacotado localmente | Consulta e download de atualização pelo próprio app |

## 📲 Instalar

Baixe o **APK 2.2.3** na [release publicada](https://github.com/RaphaelTW/cyclop-guardian/releases/tag/v2.2.3). O instalador Android pedirá sua confirmação. O projeto está configurado apenas para **Android** nesta fase.

> [!IMPORTANT]
> O APK `ciclope-guardian-2.2.3.apk` e seu SHA-256 estão disponíveis na release marcada como mais recente. Pacote, versão, tamanho, hash e assinatura foram verificados; a assinatura corresponde à da 2.2.2 e o versionCode passou de 3 para 4. Faça um backup e mantenha a instalação existente para atualizar por cima.

A [2.2.3](https://github.com/RaphaelTW/cyclop-guardian/releases/tag/v2.2.3) inclui alertas no estilo do aplicativo, material Thin e apoio opcional por Pix com QR Code local. O APK assinado está disponível na release e pelo atualizador manual do aplicativo.

O código da [2.2.4](https://github.com/RaphaelTW/cyclop-guardian/releases/tag/v2.2.4) adiciona abas flutuantes com vidro nativo, ícones Phosphor locais, campos agrupados e switches no estilo da referência Puppertino. O novo APK está em preparação; a 2.2.3 continua sendo a versão disponível para instalação até a validação e publicação do próximo arquivo assinado.

## 🛠️ Gerar o APK na Expo

<details>
<summary><strong>Mostrar os comandos e requisitos</strong></summary>

Na raiz do projeto, instale as dependências e entre na sua conta Expo:

```bash
npm ci
npx eas-cli@27.11.0 login
npx eas-cli@27.11.0 build --platform android --profile production
```

Na primeira execução, responda às perguntas para vincular o projeto Expo e gerar a chave de assinatura Android. Quando o build terminar, baixe o APK no site da Expo. Preserve o acesso à **mesma chave de assinatura** para as próximas versões; outra chave impede a atualização por cima do app instalado.

[Instruções completas](docs/UPDATES.md) · [Documentação oficial do EAS](https://docs.expo.dev/build/setup/)

</details>

<details>
<summary><strong>💻 Executar o código localmente</strong></summary>

Requer Node.js compatível com Expo SDK 58 e Android Studio/SDK. O módulo de segurança é nativo, então use um Development Build Android; Expo Go não executa esse projeto.

```bash
npm ci
npm run assets
npx expo prebuild --platform android
npm run android
```

Para conferir o código: `npm run typecheck`, `npm test` e `npm run lint`.

</details>

## 🔥 Atualizações

O app consulta a release estável mais recente no GitHub somente quando você toca em **Ajustes → Verificar nova versão**. Se houver um APK de versão superior, o app oferece o download. O cofre é bloqueado antes do download.

O APK baixado passa por verificação de **SHA-256, tamanho, pacote, versão e assinatura**. Depois disso, o instalador do Android pede permissão e confirmação. Faça um backup antes de atualizar e **não desinstale** o app antigo.

<details>
<summary><strong>Como publicar uma nova versão</strong></summary>

1. Aumentar a versão e o `android.versionCode`.
2. Gerar um APK com a **mesma chave de assinatura**.
3. Anexar `ciclope-guardian-X.Y.Z.apk` à release `vX.Y.Z`.
4. O app só anuncia a versão quando o APK e o digest SHA-256 estão disponíveis.

[Detalhes do fluxo](docs/UPDATES.md)

</details>

## 🛡️ Segurança

- O cofre usa AES-256-GCM e chave protegida pelo Android Keystore.
- Não há conta, anúncios, telemetria ou sincronização.
- O cofre funciona offline. A rede serve para consultar releases públicas e baixar o APK após ações explícitas suas; não há consulta automática, e dados do cofre não são enviados.
- A proteção contra capturas começa ativada e pode ser controlada em Ajustes → Segurança. O conteúdo é ocultado ao perder o foco, mesmo com essa opção desativada. No iOS, a proteção usa cobertura durante gravação detectada e interrupções, sem prometer bloqueio de screenshots.
- Para recuperar o cofre em outro aparelho, guarde um backup `.cguardian` e sua frase-senha separadamente.
- O TXT legado contém senhas em texto puro fora do app. Remova o arquivo de origem após a importação.

<details>
<summary><strong>Documentos técnicos e limites de validação</strong></summary>

[Arquitetura](docs/ARCHITECTURE.md) · [Formato do backup](docs/BACKUP_FORMAT.md) · [Importação TXT](docs/IMPORT_FORMAT.md) · [Modelo de ameaças](docs/THREAT_MODEL.md) · [Segurança](docs/SECURITY.md) · [Relatório de testes](docs/TEST_REPORT.md) · [Política de privacidade](docs/PRIVACY_POLICY.md)

A compilação e o fluxo de atualização por APK ainda precisam ser validados em aparelho Android físico. A interface principal usa controles nativos; a prévia Puppertino é local.

</details>

## 📜 Créditos

Puppertino 2.0.0, de Edgar Pérez, sob licença MIT. Consulte [avisos de terceiros](THIRD_PARTY_NOTICES.md), [licença do projeto](LICENSE) e [licença Puppertino](assets/puppertino/LICENSE).
