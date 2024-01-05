# Build

Para saber mais sobre o nosso ambiente de desenvolvimento, acesse nosso [Portal de desenvolvedor](https://developers.vnda.com.br/docs/ambiente-de-desenvolvimento)

## Scripts previstos na Build

Os scripts previstos na build já estão configurados no package.json de cada loja. Caso precise atualizar uma loja antiga, seguir os passos dentro da pasta sample_scripts. Garanta que você tenha um token de desenvolvedor configurado e ativo na loja, do contrário os scripts não irão funcionar.

&nbsp;

| script           | descrição                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`    | Inicia o gulp watch para escutar as alterações feitas nos arquivos, compilar e enviar ao servidor     |
| `npm run sync`   | Refaz a pasta dist, recompilando todos os arquivos, e envia para o servidor no bucket de **staging**  |
| `npm run deploy` | Refaz a pasta dist, recompilando todos os arquivos, e envia para o servidor no bucket de **produção** |
| `npm run clearpreview` | _Não adicionado por padrão nas lojas_, precisa ser adicionado manualmente, seguindo o padrão dos demais. Remove os arquivos do preview especificado, mas também possui alguns comandos adicionais (ver abaixo) |


## Previews

Os previews são um recurso de staging que permite ter múltiplas visualizações do mesmo store, onde cada uma delas utilizará os arquivos e assets específicos do preview definido.

### Definindo um preview

No arquivo .env da loja, defina o nome do preview na variável de ambiente
```
PREVIEW=nomedopreview
```
Se o preview é novo, execute primeiro o script de `sync` para popular o ambiente com os arquivos. Depois, a programação segue normalmente com o script `dev`

### Utilizando o script clearpreview

Quando tiver um preview definido no arquivo .env do store, este comando **apagará todos os arquivos deste preview**.

&nbsp;

```
PREVIEW=list-all
```

Ao rodar o comando clearpreview com este valor na variável, exibirá uma lista de todos os previews encontrados

&nbsp;

```
PREVIEW=clear-all
```

Ao rodar o comando clearpreview com este valor na variável, apagará os arquivos de **todos os previews exitentes**
