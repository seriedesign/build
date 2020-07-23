### Versões testadas

#### node v12.16.2

#### npm v6.14.4


- - -


Card com doc sobre possíveis erros na build


https://trello.com/c/D9WHlRnX


- - -

## Para colocar uma loja do Dropbox no GitLab

1. Crie o repositório com o mesmo nome do stg da loja
2. Dentro do repositório execute o comando:

```bash
CURRENT=`pwd` STG=`basename "$CURRENT"` ../build/migrate.sh
```

#### Caso haja algum problema de permissão rodar (Linux)

```bash
chmod 755 ../build/migrate.sh
```
