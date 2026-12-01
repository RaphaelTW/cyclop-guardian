# Atualizações Android pelo GitHub

Introduzido em 01/12/2026, por solicitação do responsável. O cofre e seus recursos continuam offline. A única exceção de rede do aplicativo é verificar e baixar atualizações públicas de https://github.com/RaphaelTW/cyclop-guardian.

## Fluxo do usuário

Após o primeiro desbloqueio de cada inicialização, o app consulta a release estável mais recente, se a opção de verificação automática estiver ativa. Erros de rede não impedem uso offline. Ajustes permite consultar manualmente ou desativar a consulta automática. Nenhuma credencial, chave, senha de backup ou conteúdo de cofre é enviado; o GitHub recebe os dados normais da conexão (como IP e cabeçalhos HTTP).

Uma release só é oferecida se tiver versão superior, não for draft/prerelease e contiver `ciclope-guardian-X.Y.Z.apk` com tamanho até 200 MiB e digest SHA-256 do GitHub. O usuário escolhe baixar; o cofre é bloqueado antes do download. Recursos de atualização ficam fora do DOM.

O módulo nativo aceita somente a URL exata do repositório/tag/nome esperado e redirects HTTPS em hosts GitHub permitidos. Limita tamanho e tempo; calcula SHA-256 por streaming, compara com o digest, valida o package instalado, versionName da release, versionCode superior e conjunto exato de assinantes do app instalado. Nunca carrega código do APK no processo. A validação de identidade/assinatura é repetida antes da instalação.

O APK público fica em cache privado, separado do cofre. FileProvider expõe apenas a pasta guardian-updates, com autorização temporária de leitura para o instalador do Android. Se necessário, o usuário autoriza "Instalar apps desconhecidos" para o Guardian e toca novamente em Instalar. O sistema exige confirmação final. Não há instalação silenciosa ou garantia de execução se o usuário cancelar.

## Preservação dos dados

A atualização instala por cima, sem desinstalar nem limpar dados. O atualizador não lê/escreve arquivos, chaves ou preferências do cofre. Para continuar recebendo atualizações, manter:

- Application ID `com.ciclope.guardian`.
- A mesma chave/alias de assinatura de release (não a chave debug padrão do Expo).
- `android.versionCode` sempre crescente e versões semânticas `X.Y.Z` coerentes em package.json e app.config.ts.
- Compatibilidade ou migração segura do formato do cofre e seus aliases Keystore. Nunca recriar um cofre inacessível como parte de uma migração.

Faça backup criptografado antes de atualizar. Perder a chave de assinatura impede novas atualizações compatíveis; desinstalar para trocar a assinatura apaga o sandbox e pode tornar o cofre inacessível. O fluxo real v1→v2 ainda precisa de validação em aparelho físico após ambos os APKs assinados existirem. Não se promete ausência absoluta de perda diante de falhas de dispositivo, chave ou versões futuras defeituosas.

## Primeiro APK no Windows

Pré-requisitos: Node, npm, Git, JDK 17 (keytool), Python e Android SDK. O CMake local oficial é preparado automaticamente se faltar. Na raiz:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-apk.ps1
```

O script pede uma senha de assinatura com no mínimo 12 caracteres. Na primeira execução cria uma chave privada PKCS12 fora do projeto, em `%USERPROFILE%\.ciclope-guardian-signing\release.keystore`; nas demais reutiliza a mesma chave. A senha não é gravada em arquivo nem impressa; variáveis temporárias são removidas no finally. Guarde a senha e faça uma cópia segura da chave por seus próprios meios, sem enviá-las ao GitHub ou ao assistente.

Não é necessário certificado digital pessoal, e o script não consulta certificados instalados no Windows: o `keytool` cria uma assinatura própria do aplicativo no arquivo indicado. Em outro PC, restaure por seus próprios meios o mesmo `release.keystore` nesse caminho antes de compilar e informe a mesma senha. Também é possível indicar um caminho diferente:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-apk.ps1 -KeystorePath 'D:\assinatura-guardian\release.keystore'
```

Se o arquivo não existir, o script criará uma chave nova. Uma chave nova não pode substituir a usada no APK já instalado. A senha sozinha não recupera uma chave perdida; preserve o arquivo e a senha separadamente em locais seguros.

Executa assets, testes, Expo Doctor, prebuild Android, assembleRelease e checagens estáticas. O resultado fica em `dist/ciclope-guardian-1.0.0.apk` e `.apk.sha256`. Esse script não publica o APK. As configurações release locais recusam assinatura debug por omissão; EAS continua utilizando seu fluxo próprio de credenciais.

## Publicação desta e das próximas versões

A release v1.0.0 foi preparada sem APK. Quando o responsável fornecer o APK público, anexar com o nome canônico acima; o GitHub calcula seu digest. Não anexar cofres, TXT real, backups, keystores, certificados privados ou senhas.

Para uma versão futura, atualizar package.json, app.config.ts (version e versionCode), CHANGELOG e testes; compilar com a mesma chave e validar atualização sobre a versão anterior usando dados fictícios. Criar commit/tag correspondente e uma release draft, anexar o APK e conferir digest/nome. Publicar a release somente quando o ativo estiver pronto. A primeira versão instalada passa a oferecer o novo APK ao consultar o GitHub.

`REQUEST_INSTALL_PACKAGES` e INTERNET existem para distribuição direta por APK/GitHub. Uma eventual distribuição pela Google Play requer revisar o canal de atualização e as políticas aplicáveis. Não existe token GitHub embarcado e repositório privado não é suportado pelo atualizador.
