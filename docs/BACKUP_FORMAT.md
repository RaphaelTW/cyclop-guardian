# Formato .cguardian v1

Envelope JSON UTF-8 sem BOM na exportação. Nomes de campos ASCII. Base64 RFC 4648 padrão, com padding canônico e sem espaços/quebras. Base64 é somente transporte. Campos adicionais não são aceitos no envelope v1. Ordem dos campos JSON é irrelevante porque o AAD usa a ordem explícita abaixo.

```json
{
  "format": "CICLOPE_GUARDIAN_BACKUP",
  "version": 1,
  "createdAt": "2026-11-30T12:00:00.000Z",
  "encryption": {
    "algorithm": "AES-256-GCM",
    "kdf": {
      "algorithm": "Argon2id",
      "version": 19,
      "memoryKiB": 65536,
      "iterations": 3,
      "parallelism": 1,
      "salt": "BASE64_DE_16_BYTES"
    },
    "nonce": "BASE64_DE_12_BYTES",
    "tag": "BASE64_DE_16_BYTES"
  },
  "ciphertext": "BASE64_DOS_BYTES_CIFRADOS"
}
```

Os valores Base64 acima são placeholders. `createdAt` usa exatamente `YYYY-MM-DDTHH:mm:ss.SSSZ` UTC. A senha é codificada diretamente em UTF-8, sem trim, normalização Unicode, terminador NUL ou transformação de maiúsculas. De 1 a 1024 bytes. A UI recomenda uma frase longa, exclusiva; não armazena a senha.

## KDF, AEAD e AAD

Argon2id versão 1.3 (decimal 19), memória 65536 KiB, 3 iterações, 1 lane, salt aleatório de 16 bytes e saída de 32 bytes. V1 aceita **somente** esses parâmetros: mínimo=máximo. Qualquer outra combinação é rejeitada antes de alocar memória de KDF. Uma atualização de custo precisa de nova versão documentada e testes de migração; não há downgrade silencioso.

AES-256-GCM, nonce aleatório de 96 bits, tag de 128 bits separada do ciphertext. AAD é a concatenação UTF-8 das seguintes linhas com LF (`0A`), sem BOM, CR, aspas nem LF final:

```text
CICLOPE_GUARDIAN_BACKUP
1
<createdAt exatamente como no envelope>
AES-256-GCM
Argon2id
19
65536
3
1
<salt em Base64 canônico>
<nonce em Base64 canônico>
```

Todos os metadados públicos que afetam a interpretação são autenticados. A tag não entra no AAD; ela é o resultado do AEAD. Não há chave do dispositivo no backup. Novos salts/nonces são gerados em cada exportação. Não existe dependência de endianness de plataforma ou da ordem de NSDictionary/JSONObject.

## Conteúdo interno

O plaintext UTF-8 é o objeto `Vault`: `version:1`, `revision` inteiro entre 0 e 2147483646 e `credentials` com até 2000 objetos Credential. UUIDs v4 únicos. Datas ISO 8601 válidas; favorite booleano. Campos obrigatórios e limites são validados integralmente antes da importação. Todo nome, usuário, senha, URL, categoria, nota e data privada ficam dentro desse conteúdo cifrado.

Limites: 8 MiB de plaintext/ciphertext, 16 MiB de envelope UTF-8, profundidade JSON máxima 16. Salt/nonce/tag têm tamanhos exatos; algoritmos e versão são uma lista fechada. Nunca fazer KDF com parâmetros do arquivo sem validar primeiro.

## Importação, falhas e migrações

Senha incorreta, tag inválida, metadado modificado ou estrutura não aceita rejeitam tudo antes de gravar. A aplicação mostra erro genérico, não diagnóstico criptográfico. Depois da abertura, somente nomes/contagens são apresentados; a importação precisa de confirmação. Substituir exige confirmação destrutiva e nova autenticação. O destino usa sua própria chave de dispositivo, preservando as datas importadas para novos registros e atribuindo IDs sem colisão.

Versão desconhecida é rejeitada. Uma futura migração deve ler a versão antiga em memória, validar integralmente, obter confirmação se alterar dados e escrever atomicamente a nova versão, preservando o original até o commit. Não há conversão automática para formato menos seguro.

## Vetor de interoperabilidade

`tests/fixtures/interop.json` é inteiramente fictício e público. Foi produzido independentemente por argon2-cffi e cryptography/OpenSSL, incluindo senha UTF-8 com acento, emoji e espaço final, salt/nonce fixos **apenas no teste**, DEK derivada esperada, AAD e ciphertext. Os testes Kotlin e Swift consomem os mesmos bytes e verificam KDF, decifragem, senha incorreta, adulteração e parâmetros hostis. Gerar de novo com `python scripts/crypto-vectors.py`.

Executar o vetor Swift requer Mac/Xcode; a mera presença desse teste não comprova sua aprovação. O custo de 64 MiB/3 passes ainda precisa de medição em aparelhos físicos de entrada. Referências: [libsodium](https://doc.libsodium.org/password_hashing/default_phf), [Bouncy Castle](https://www.bouncycastle.org/documentation/documentation-java/).
