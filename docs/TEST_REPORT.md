# Relatório de testes — 01/12/2026

Este documento registra execução local; não certifica produção. Plataforma de desenvolvimento: Windows, Node 26.13.1, npm 12, JDK 17. Nenhum aparelho físico conectado e nenhum Xcode disponível.

| Verificação | Resultado observado |
|---|---|
| TypeScript strict | Aprovado, sem erros |
| ESLint | Aprovado, sem erros; última revisão de dependências usa ESLint 10/typescript-eslint |
| Jest + React Native Testing Library | 88 testes em 9 suítes aprovados |
| Cobertura coletada | 93% de linhas no subconjunto de domínio/repositório/gerador/ponte/TXT; não é cobertura total/nativa |
| Expo Doctor | 20/20 verificações aprovadas |
| npm audit | 0 vulnerabilidades reportadas após overrides e atualização; não prova ausência de vulnerabilidades |
| Autolinking Android | Módulo guardian-security localizado |
| Compilação Kotlin do módulo | Aprovada em :guardian-security:compileDebugKotlin |
| JUnit criptográfico Kotlin | 13 testes, 0 falhas/erros: 10 criptográficos e 3 de política do atualizador |
| Vetor independente Python | Argon2id/AES-GCM gerado; adulteração rejeitada |
| Verificações estáticas | Aprovadas para fonte, CSP/hashes, ponte, ausência de logs, rede restrita ao atualizador autorizado e regras Git |
| APK release completo | APK assinado será gerado pelo responsável com scripts/build-apk.ps1 e anexado depois. Não foi gerado/publicado nesta entrega |
| Manifesto release final | processReleaseMainManifest aprovado; INTERNET/REQUEST_INSTALL_PACKAGES autorizadas para o atualizador; debug/backup desativados |
| Swift/iOS/Xcode | Não executado neste Windows |
| Maestro | Fluxos fornecidos, não executados |
| Aparelhos físicos, biometria/Keychain/Keystore | Não executados |
| Varredura real de sandbox/cache/logs e tráfego offline | Não executada em aparelho; análise estática não substitui esses testes |

## Escopo automatizado

Credenciais: criação, consulta, edição, datas, exclusão, pesquisa por nome, favoritos, ordenação e validação; transações concorrentes, erro de armazenamento, invalidação de sessão e cancelamento de importação. Gerador: 8/24/128 caracteres, composição, exclusão de ambíguos, seleção vazia, rejeição de bytes enviesados e ausência de Math.random. TXT: LF/CRLF, BOM, fim de arquivo, Unicode/espaços, registros incompletos/linhas extras, excesso de bytes/registros/campos e todas as políticas de duplicidade.

Autenticação visual com adaptador de teste: sucesso somente após leitura autorizada, cancelamento/falha, ausência de bloqueio do SO, chave invalidada, evento de bloqueio nativo e arquivo corrompido. Esses mocks validam o coordenador React e **não** provam liberação por hardware. Interface: seleção acessível dos nove temas e sistema. DOM: nome hostil é texto, usuário/senha ausentes, todos os scripts têm hashes CSP, bridge rejeita ações/IDs/payloads/sessões inválidos.

Kotlin executa o código criptográfico real (JCA/Bouncy Castle), não mock de AES/Argon2: derivação com vetor argon2-cffi, decifragem de ciphertext cryptography/OpenSSL, roundtrip Unicode, salt/nonce novos, senha incorreta, tag/AAD adulterados, tamanho nonce/tag, senha vazia, KDF malicioso e profundidade JSON. O mesmo vetor e testes XCTest foram preparados para Swift; interoperabilidade Android↔iOS só pode ser afirmada depois de executar ambos e transferir arquivos entre builds reais.

## Pendências para distribuição

Executar [DEVICE_TESTS.md](DEVICE_TESTS.md) nas duas plataformas; compilar o módulo Swift e o aplicativo iOS; rodar Maestro e inspeção de rede/arquivos em release; medir Argon2id em hardware de entrada. Verificar PIN/padrão/biometria forte, cancelamento/lockout, proteção real KeyInfo, remoção de passcode, clipboard suspenso/substituído, screenshot/gravação iOS, picker temporário iOS, interrupção de escrita e disco cheio.

O application ID Android foi fixado em com.ciclope.guardian. A distribuição ainda exige gerar a chave privada de assinatura e validar o APK; publicação em lojas exigirá contato do responsável/segurança e declarações aplicáveis de criptografia/privacidade. Publicação do código, tag e release autorizada no GitHub; APK será fornecido depois. Nenhuma credencial, keystore ou arquivo privado é publicado.

## Atualizador e primeira publicação Android — 01/12/2026

:guardian-security:compileReleaseKotlin, :guardian-security:testDebugUnitTest e :app:processReleaseMainManifest concluídos com BUILD SUCCESSFUL. Metro produziu o bundle de release como dependência dessa verificação. O script de build Windows passou na análise sintática PowerShell; sua execução completa e a geração da chave privada serão realizadas pelo responsável, sem exposição da senha ao assistente.

Os testes novos cobrem versões estáveis, ordem semântica, ausência de APK, URL de outro repositório/domínio, HTTP, credenciais na URL, porta inesperada, digest e limite de tamanho. Verificação de assinatura real de APK e atualização v1→v2 preservando dados exigem dois APKs assinados e um aparelho; não foram declaradas aprovadas.

Revisão final das dependências: override de glob atualizado para 14.0.6 após consulta ao aviso oficial GHSA-qxr8-q827-836c. npm audit voltou a reportar zero vulnerabilidades; isso não equivale a uma auditoria de segurança independente.

## Correção do primeiro build APK — 01/12/2026

O log enviado pelo responsável revelou bloqueio fatal HardcodedDebugMode no manifesto de release escrito pelo plugin. O plugin agora define release.debuggable=false no Gradle e deixa esse atributo ausente no manifesto, conforme a [regra oficial do Android Lint](https://googlesamples.github.io/android-custom-lint-rules/checks/HardcodedDebugMode.md.html). A checagem de segurança lê o elemento application e aceita apenas o atributo ausente (padrão false no Android) ou o literal false; valores true ou não resolvidos são rejeitados.

Após regenerar o Android, :app:lintVitalRelease, :app:processReleaseMainManifest, :guardian-security:compileReleaseKotlin e :guardian-security:testDebugUnitTest concluíram com BUILD SUCCESSFUL em 13m50s. Foram repetidos assets, verify (88 testes em 9 suítes), Expo Doctor (20/20) e security:check (dois manifestos de release). Os 13 testes Kotlin passaram sem falhas. A verificação não utilizou a chave/senha de assinatura do responsável nem gerou um novo APK assinado. iOS e instalação em aparelho continuam não verificados.
