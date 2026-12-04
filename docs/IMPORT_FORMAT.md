# Importação TXT

UTF-8, opcionalmente com BOM; LF ou CRLF. Cada registro contém três linhas, nome, usuário e senha, e uma linha vazia entre registros. A linha da senha é preservada sem `trim`. Arquivo máximo de 2 MiB e 10.000 registros. Nome: até 200 caracteres; usuário: 320; senha: 4096. A prévia exibe nomes e contagens, nunca senhas. Duplicidade é identificada por nome e usuário sem distinção de caixa.

O arquivo TXT original não é criptografado pelo aplicativo. Apague-o de seus locais de origem após confirmar a importação.
