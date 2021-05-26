# Build 

Esta build é caracterizada por um conjunto de recursos compilados, que são utilizados por todas as lojas produzidas. Atualmente existem duas versões disponíveis em branches separadas, cada uma atendendo à uma versão do Liquid diferente:

- [origin/master](https://gitlab.com/vnda/setup/build/-/tree/master) : Voltada para Liquid 4, sem a sincronização por dropbox.
- [origin/dropbox](https://gitlab.com/vnda/setup/build/-/tree/dropbox) : Voltada para Liquid 2, utilizando a sincronização por dropbox.

&nbsp;

> *Qual devo Clonar?*
>
> Recomendados a criação de duas pastas para projetos, sendo uma para lojas que utilizam Liquid 2 (com a build clonada da branch *dropbox*) e outra para lojas que utilizam Liquid 4 (com a build clonada da branch *master*). Com isto se evita a necessidade de trocar de branch entre ciclos de produção com versões diferentes de Liquid.

&nbsp;

## Pré-requisitos de ambiente

Para o pleno funcionamento da *build* é necessário possuir intalado e configurado a interface de linha de comando **AWS-cli**. Caso ainda não possua instalado, os links de download e instruções de instalação são encontrados [no site oficial](https://aws.amazon.com/pt/cli/).

&nbsp;

## Atualização e Manutenção da Build

Após clonar a build é necessário instalar e atualizar os módulos que compõe a Build. Com a build aberta no editor de código (ex.: VSCode), utilizar o terminal por linha de comando e digitar:

```bash
npm i
```

Após concluida a instalação de todos módulos a build estará pronta para utilização. Caso esteja utilizando mais de uma pasta, cada uma com uma build diferente, o processo de atualização deve ser feito para cada build separadamente.

&nbsp;

> *Minha Build é a versão mais atual?*
>
> Periódicamente novas versões da build serão anunciadas e disponibilizadas através do gitlab. Após syncronizar as mudanças é recomendado que seja seguido o passo anterior de instalação e atualização de módulos através do comando `npm i`.

&nbsp;

# Configurações Extras de Projeto

## Chamadas dos arquivos de css inline

A chamada dos arquivos de css ***inline*** passa a não ser mais em caminho relativo, fica como nos arquivos externos, por exemplo:

```liquid
<link rel="stylesheet" type="text/css" href="pages/home_above.css" inline>
```

&nbsp;

## Migrando o código de uma loja em Liquid 2 para Liquid 4

[Confira instruções aqui](https://docs.vnda.com.br/docs/liquid/migrando/)

&nbsp;


# Package.json

Detalhamento linha a linha sobre o arquivo `package.json` abaixo:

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

&nbsp;

## Configuração para Deploy em lojas em Liquid 2 + S3

No arquivo `package.json`, o script de deploy deve ficar como no exemplo abaixo, porem com o nome da loja no lugar de `exemplo`:

***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/vnda_stg_exemplo/ s3://vnda-liquid/vnda_prod_exemplo/ && aws s3 sync s3://vnda-assets-us/vnda_stg_exemplo/public/ s3://vnda-assets-us/exemplo/"
```

&nbsp;

## Configuração para Deploy em lojas em Liquid 4

No arquivo `package.json`, o script de deploy deve ficar como no exemplo abaixo, porem com o nome da loja no lugar de `exemplo`:


***package.json***
```
"deploy": "aws s3 sync s3://vnda-liquid/exemplo.vnda.dev/ s3://vnda-liquid/www.exemplo.com.br/"
```

