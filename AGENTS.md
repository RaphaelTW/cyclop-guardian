# Ciclope Guardian — regras permanentes

- Cofre pessoal offline, sem conta, sincronização, anúncios ou telemetria. Exceção autorizada: consultar releases públicas de RaphaelTW/cyclop-guardian e baixar APKs do GitHub, sempre sem dados do cofre. Não adicionar outros clientes de rede. A WebView continua sem rede.
- Atualizações Android devem preservar package com.ciclope.guardian, diretórios/aliases do cofre e assinatura. Verificar SHA-256, identidade, versão superior e assinatura do APK antes de abrir o instalador público do SO; nunca apagar dados para atualizar nem prometer instalação silenciosa.
- Nunca ler, imprimir, copiar, enviar, versionar ou usar como fixture o arquivo local `teste`, arquivos de importação reais, cofres, backups, certificados ou credenciais de assinatura. Exemplos devem ser explicitamente fictícios e usar `example.invalid`.
- Chaves permanecem em Kotlin/Swift. Autenticação do sistema precisa liberar material criptográfico protegido por Keystore/Keychain; não adicionar fallback JavaScript, Expo Go, senha embutida ou simples booleano.
- AES-256-GCM; nonces aleatórios de 96 bits; tags de 128 bits. Não escrever algoritmos criptográficos. Backups v1 usam Argon2id v19, 65536 KiB, t=3, p=1, salt=16 bytes; não reduzir silenciosamente.
- Não recriar, sobrescrever ou apagar um cofre inacessível automaticamente. Recuperação e exclusão precisam de ações explícitas do usuário.
- Não passar senhas, usuários, notas, chaves ou senha de backup à WebView ou aos parâmetros de rota. Lista DOM recebe apenas Summary. Mensagens DOM possuem lista fechada de ações e validação de sessão.
- Puppertino 2.0.0 original e MIT em assets/puppertino; nunca carregar CDN. Edite fontes do renderer em src/components/puppertino e execute npm run assets; não edite bundle.ts manualmente.
- Formulários e exibição sensível permanecem nativos. Temas e cores centralizados em src/themes/tokens.ts. Respeitar fontes do sistema, movimento reduzido, escalonamento de fonte e acessibilidade deliberada para senhas.
- Cancelar trabalho ao invalidar a sessão; não persistir Credential em preferências, logs, caches, relatórios ou estado de navegação. A cópia temporária de exportação só pode conter ciphertext.
- Antes de entregar: npm run assets, npm run verify, npm run security:check e npx expo-doctor. Para alterações nativas, compilar e executar os testes da plataforma disponível; registrar claramente as plataformas não verificadas.
- Consultar documentação oficial antes de alterar dependências; usar npx expo install para módulos Expo. Manter package-lock.json e versões nativas fixas. Revisar overrides antes de removê-los.
- Não declarar biometria, hardware, interoperabilidade iOS, publicação ou ausência de vazamentos em dispositivo como validados apenas com mocks ou inspeção de código.
- Não publicar repositório, aplicativo, build ou credenciais em serviços remotos sem autorização.
