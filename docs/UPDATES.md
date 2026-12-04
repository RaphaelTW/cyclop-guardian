# Atualizações por APK Android

O aplicativo consulta a release estável mais recente de `RaphaelTW/cyclop-guardian` somente após o usuário tocar em Ajustes → Verificar nova versão. Abrir ou desbloquear o aplicativo não inicia consultas. O cofre continua acessível sem rede.

A versão só aparece quando a release inclui `ciclope-guardian-X.Y.Z.apk` com digest SHA-256 publicado pelo GitHub. O usuário decide baixar. O app bloqueia o cofre, baixa em cache privado e valida tamanho, hash, nome do pacote, versão superior e assinatura igual à do aplicativo instalado. O Android exige autorização para instalar aplicativos de fora da loja e uma confirmação final. O app não faz instalação silenciosa.

Para esta versão, use o perfil `production` de EAS, configurado para produzir APK Android:

```bash
npx eas-cli@27.11.0 login
npx eas-cli@27.11.0 build --platform android --profile production
```

Na primeira compilação, siga as perguntas do EAS para vincular o projeto e criar uma chave de assinatura. Guarde o acesso às credenciais de assinatura: versões futuras precisam da mesma chave para instalar por cima. O `versionCode` Android deve aumentar a cada publicação. Não desinstale o app antigo para atualizar, pois isso pode apagar o cofre local. Faça um backup criptografado antes da instalação.

Depois que o build terminar, baixe o APK pelo site da Expo. A release desta versão fica sem APK até o arquivo ser anexado com o nome canônico acima. O atualizador ignora releases sem esse ativo.

## Estado de distribuição em 04/12/2026

O APK 1.1.0 foi anexado à release v1.1.0 com nome canônico, tamanho de 109.812.486 bytes e SHA-256 `b4862de5a46062016a20874ec79dbf79ecb2136367c2a8a445f5e76b32c7b2f7`. A assinatura foi verificada com apksigner. Pacote com.ciclope.guardian, versionCode 2. O digest publicado pelo GitHub confere com o arquivo local e foi aceito pelo parser do atualizador para uma versão instalada anterior; 1.1.0 instalada não anuncia novamente a mesma versão.

A referência pública da assinatura de produção deste APK é o SHA-256 do certificado: `d6d6989fb08035632eed48bed46de38460bfb71b25e69a2761fda940e2893f8c`. Isso é um fingerprint público, não uma chave privada.

As alterações seguintes usam 2.2.2 / versionCode 3. A numeração planejada anteriormente como 1.2.0 foi alterada antes da publicação por decisão do mantenedor. A tag é v2.2.2, e o ativo esperado é ciclope-guardian-2.2.2.apk. A release inicialmente disponibiliza o código e aguarda o APK de produção. Até o APK e seu digest estarem validados e anexados, a release 1.1.0 permanece marcada como latest para o atualizador. Gerar a próxima build com a mesma assinatura antes de anexar um novo ativo; nunca usar a chave de debug para substituir a assinatura de produção.
