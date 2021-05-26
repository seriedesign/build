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
