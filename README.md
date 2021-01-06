# Sync com o S3
## Configuração

Primeiro passo é verificar se possui o **aws-cli** instalado e configurado. Caso não tenha, seguir [essas instruções](https://gitlab.com/vnda/setup/build#antes-de-utilizar-os-scripts-de-deploy).

## Passo a passo

Recomendamos criar uma outra pasta para projetos que estão no S3, clonar a build novamente e fazer checkout na branch `feature/s3`, isso evita que precise ficar trocando de branch.

No projeto, adicionar no package:

  - [Essa config](https://gitlab.com/vnda/setup/bolovo2/-/blob/master/package.json#L5-8)
  - [Esses scripts](https://gitlab.com/vnda/setup/bolovo2/-/blob/master/package.json#L10-22)

Explicação:

```json
...
"config": {
  "liquid": "4.0.3", // aqui vai a versão do liquid da loja
  "debug": "true" // aqui é possivel escolher se quer ficar vendo os logs dos arquivos modificados no S3, caso seja false os logs não aparecem no terminal
},
...
"wiki": "run-script-os", // adiciona a Wiki no projeto
"wiki:default": "git submodule add git@gitlab.com:vnda/setup/$npm_package_name.wiki.git",
"wiki:win32": "git submodule add git@gitlab.com:vnda/setup/%npm_package_name%.wiki.git",
"dev": "run-script-os", // inicia a sincronia dos arquivos para desenvolvimento após rodar o script de sync
"dev:default": "cd ../build && gulp default --store=$npm_package_name --liquid=$npm_package_config_liquid --debug=$npm_package_config_debug",
"dev:win32": "cd ../build && gulp default --store=%npm_package_name% --liquid=%npm_package_config_liquid% --debug=%npm_package_config_debug%",
"sync": "run-script-os", // sincroniza o repositório com o S3
"sync:default": "cd ../build && gulp sync --store=$npm_package_name --liquid=$npm_package_config_liquid",
"sync:win32": "cd ../build && gulp sync --store=%npm_package_name% --liquid=%npm_package_config_liquid%",
"vndajs": "run-script-os", // baixa o vnda.js
"vndajs:default": "cd ../build && gulp getVndaJs --store=$npm_package_name --liquid=$npm_package_config_liquid --debug=$npm_package_config_debug",
"vndajs:win32": "cd ../build && gulp getVndaJs --store=%npm_package_name% --liquid=%npm_package_config_liquid% --debug=%npm_package_config_debug%",
"update": "git submodule init && git submodule update", // baixa a Wiki do projeto, caso já tenha sido adicionada
...

```

Primeiro sincronizar o repositório com o S3

```bash
npm run sync
```

Para baixar o **vnda.js**

```bash
npm run vndajs
```

Para iniciar a sincronia dos arquivos em desenvolvimento

```bash
npm run dev
```

## Chamadas dos arquivos de css inline

A chamada dos arquivos de css ***inline*** passa a não ser mais em caminho relativo, fica como nos arquivos externos, por exemplo:

```liquid
<link rel="stylesheet" type="text/css" href="pages/home_above.css" inline>
```

## Migrando o código de uma loja em Liquid 2 para Liquid 4

[Confira instruções aqui](https://docs.vnda.com.br/docs/liquid/migrando/)


## Deploy em lojas em Liquid 2 + S3

O script de deploy fica como no exemplo:

> Trocar o nome da loja

***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/vnda_stg_fernandayamamoto/ s3://vnda-liquid/vnda_prod_fernandayamamoto/ && aws s3 sync s3://vnda-assets-us/vnda_stg_fernandayamamoto/public/ s3://vnda-assets-us/fernandayamamoto/"
```

## Deploy com lojas em Liquid 4

O script de deploy fica como no exemplo:

> Trocar o nome da loja

***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/bolovo2.vnda.com.br/ s3://vnda-liquid/www.bolovo.com.br/"
```
