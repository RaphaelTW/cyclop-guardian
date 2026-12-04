# Formato `.cguardian` versão 1

Envelope JSON UTF-8 com `format=CICLOPE_GUARDIAN_BACKUP`, `version=1`, `createdAt` ISO-8601, `encryption.algorithm=AES-256-GCM`, `encryption.kdf` com Argon2id, `nonce`, `tag` e `ciphertext` em Base64. O conteúdo interno é `{"records":[Credential...]}`. A senha de backup não é armazenada.

Argon2id: memória 65536 KiB, 3 iterações, paralelismo 1, salt de 16 bytes, chave de 32 bytes. Importação aceita no máximo 131072 KiB, 6 iterações e paralelismo 4, rejeitando parâmetros abaixo da configuração de exportação. Nonce: 12 bytes aleatórios. Tag GCM: 16 bytes. Arquivo máximo: 8 MiB; conteúdo antes da criptografia: 4 MiB.

AAD é a codificação UTF-8 de `JSON.stringify([format,version,createdAt,algorithm,kdfAlgorithm,memoryKiB,iterations,parallelism,saltBase64,nonceBase64])`. A tag é separada dos últimos 16 bytes retornados pelo AES-GCM. Implementações Android e iOS podem seguir esta serialização para interoperabilidade. Migrações futuras devem incrementar `version` e adicionar leitor explícito; nunca reinterpretar versão antiga.

Os vetores de interoperabilidade nativa e o desempenho do Argon2id ainda precisam ser verificados em dispositivos físicos.
