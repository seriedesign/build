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

> OBS: executar no ***bash***

```bash
CURRENT=`pwd` STG=`basename "$CURRENT"` ../build/migrate.sh
```

#### Caso haja algum problema de permissão rodar (Linux)


```bash
chmod 755 ../build/migrate.sh
```

- - -

## Antes de utilizar os scripts de deploy

1. Baixar o [aws-cli](https://aws.amazon.com/pt/cli/)
2. Configurar com as credenciais

```bash
aws configure
```

- AWS Access Key ID [None]: **colocar o acesso do S3**
- AWS Secret Access Key [None]: **colocar o acesso do S3**
- Default region name [None]: **us-east-1**
- Default output format [None]: **pode deixar vazio**


- - -

## Deploy em lojas em Liquid 2 + Dropbox

3. Adicionar no package.json do projeto em que for fazer o deploy o nome da loja em produção, como [aqui](https://gitlab.com/vnda/setup/yvydestilaria/-/blob/master/package.json#L3)
4. Adicionar no package.json do projeto em que for fazer o deploy os scripts de deploy dessas três linhas [aqui](https://gitlab.com/vnda/setup/yvydestilaria/-/blob/master/package.json#L17-19)
5. No projeto em que for fazer o deploy rodar

> OBS: executar no ***bash***

```bash
npm run deploy
```

- - -

## Deploy em lojas em Liquid 2 + S3

O script de deploy fica como no exemplo:

> Trocar o nome da loja

***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/vnda_stg_fernandayamamoto/ s3://vnda-liquid/vnda_prod_fernandayamamoto/ && aws s3 sync s3://vnda-assets-us/vnda_stg_fernandayamamoto/public/ s3://vnda-assets-us/fernandayamamoto/"
```

- - -

## Deploy com lojas em Liquid 4

O script de deploy fica como no exemplo:

> Trocar o nome da loja

***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/bolovo2.vnda.com.br/ s3://vnda-liquid/www.bolovo.com.br/"
```


- - -
