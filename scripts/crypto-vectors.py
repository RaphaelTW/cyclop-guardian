"""Public, fictitious interop vectors from independent argon2-cffi + OpenSSL bindings."""
import base64
import json
from pathlib import Path
from argon2.low_level import hash_secret_raw, Type
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

password = 'Frase fictícia 🌙 com espaços '
salt, nonce = bytes(range(16)), bytes(range(12))
created = '2026-11-30T12:00:00.000Z'
plain = json.dumps({'version': 1, 'revision': 1, 'credentials': [{
    'id': '11111111-1111-4111-8111-111111111111', 'name': 'Portal fictício',
    'username': 'demo@example.invalid', 'password': ' Senha fictícia 🌙\t ',
    'favorite': True, 'createdAt': created, 'updatedAt': created, 'passwordUpdatedAt': created,
}]}, ensure_ascii=False, separators=(',', ':'))
b64 = lambda b: base64.b64encode(b).decode('ascii')
aad = f'CICLOPE_GUARDIAN_BACKUP\n1\n{created}\nAES-256-GCM\nArgon2id\n19\n65536\n3\n1\n{b64(salt)}\n{b64(nonce)}'
key = hash_secret_raw(password.encode(), salt, 3, 65536, 1, 32, Type.ID, version=19)
sealed = AESGCM(key).encrypt(nonce, plain.encode(), aad.encode())
envelope = {'format':'CICLOPE_GUARDIAN_BACKUP','version':1,'createdAt':created,
    'encryption':{'algorithm':'AES-256-GCM','kdf':{'algorithm':'Argon2id','version':19,
        'memoryKiB':65536,'iterations':3,'parallelism':1,'salt':b64(salt)},
        'nonce':b64(nonce),'tag':b64(sealed[-16:])},'ciphertext':b64(sealed[:-16])}
fixture = {'description':'PUBLIC FICTITIOUS VECTOR — NEVER USE THIS KEY OR NONCE IN AN APP',
    'password':password,'keyHex':key.hex(),'aad':aad,'plaintext':plain,'envelope':envelope}
Path('tests/fixtures/interop.json').write_text(json.dumps(fixture,ensure_ascii=False,indent=2),encoding='utf-8')
# Also verify negative cases against the independent library.
assert AESGCM(key).decrypt(nonce,sealed,aad.encode()).decode() == plain
for altered in [sealed[:-1] + bytes([sealed[-1] ^ 1]), bytes(len(sealed))]:
    try:
        AESGCM(key).decrypt(nonce,altered,aad.encode())
        raise AssertionError('Tampered ciphertext accepted')
    except __import__('cryptography.exceptions',fromlist=['InvalidTag']).InvalidTag:
        pass
print('Independent Argon2id/AES-GCM vector generated; tampering rejected.')
