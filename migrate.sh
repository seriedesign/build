#!/bin/bash

if [ -z $STG ]; then
  echo Variável de staging não setada...
  exit 0
fi

STG_FOLDER=~/Dropbox/vnda_stg_$STG

if [ ! -d "$STG_FOLDER" ]; then
  echo Ops! Você não possui a pasta de staging no Dropbox...
  exit 0
fi

echo O projeto que você deseja migrar para o GitLab é o "$STG"? [s/n]
read resp
if [ $resp != 's' ]; then
  exit 0
fi

mkdir ~/Dropbox_bkp/vnda_stg_"$STG"

cp -R "$STG_FOLDER"/* ~/Dropbox_bkp/vnda_stg_"$STG"
cp -R "$STG_FOLDER"/* .

cp ../estrutura_padrao/.editorconfig .
cp ../estrutura_padrao/.gitignore .
cp ../estrutura_padrao/dependencies.js .
cp ../estrutura_padrao/package.json .
cp ../estrutura_padrao/README.md .

mv public assets

mkdir liquids

mv ./*.liquid liquids
mv ./partials liquids
mv ./views liquids
mv ./pages liquids
mv ./media liquids

sed -i -e "s/nome_do_projeto/$STG/g" package.json
sed -i "16,19d" package.json
sed -i "7,21d" dependencies.js

npm remove jquery swiper vanilla-lazyload -D
npm i run-script-os -D

echo -e "Migração completa!"
echo -e "\nFoi copiada uma versão de backup da pasta em ~/Dropbox_bkp que poderá ser excluída posteriormente."
echo -e "\nSe o projeto não possuir arquivos .scss, apenas .css, remover assets/stylesheets do .gitignore."
echo -e "\nVerifique se não ficou nenhuma pasta fora de /liquids."
echo -e "\nNão esqueça de registrar a Wiki do projeto :)"
echo "Documentação em: https://gitlab.com/vnda/setup/estrutura_padrao/-/wikis/Documenta%C3%A7%C3%A3o"
echo -e "\nVerifique também se não ficaram arquivos desnecessários como:"
echo "- pasta oculta .sass-cache"
echo "- imagens gigantes"
echo "- pasta template"
echo "- pasta public duplicada"
echo -e "\nEnjoy it!"

exit;
