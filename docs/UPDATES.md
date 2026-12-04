# Atualizações por APK Android

Após desbloquear o cofre, o aplicativo consulta a release estável mais recente de `RaphaelTW/cyclop-guardian`. Também há um botão de consulta em Ajustes. O cofre continua acessível sem rede.

A versão só aparece quando a release inclui `ciclope-guardian-X.Y.Z.apk` com digest SHA-256 publicado pelo GitHub. O usuário decide baixar. O app bloqueia o cofre, baixa em cache privado e valida tamanho, hash, nome do pacote, versão superior e assinatura igual à do aplicativo instalado. O Android exige autorização para instalar aplicativos de fora da loja e uma confirmação final. O app não faz instalação silenciosa.

Para esta versão, use o perfil `production` de EAS, configurado para produzir APK Android:

```bash
npx eas-cli@27.11.0 login
npx eas-cli@27.11.0 build --platform android --profile production
```

Na primeira compilação, siga as perguntas do EAS para vincular o projeto e criar uma chave de assinatura. Guarde o acesso às credenciais de assinatura: versões futuras precisam da mesma chave para instalar por cima. O `versionCode` Android deve aumentar a cada publicação. Não desinstale o app antigo para atualizar, pois isso pode apagar o cofre local. Faça um backup criptografado antes da instalação.

Depois que o build terminar, baixe o APK pelo site da Expo. A release desta versão fica sem APK até o arquivo ser anexado com o nome canônico acima. O atualizador ignora releases sem esse ativo.
