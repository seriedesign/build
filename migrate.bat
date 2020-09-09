@echo off

SET STG=%1

shift

echo %STG%

if defined %STG% (echo "%STG%") else (echo "Variável de staging não setada..."; exit)

REM SET STG_FOLDER=~\Dropbox\vnda_stg_%STG%

REM if exist %STG_FOLDER% () else (echo "Ops! Você não possui a pasta de staging no Dropbox..." exit)

REM echo O projeto que você deseja migrar para o GitLab é o "%STG%"? [s\n]
REM read resp

REM if %resp%=="s" () else (exit)

REM mkdir ~\Dropbox_bkp\vnda_stg_"%STG%"

REM COPY  "%STG_FOLDER%"/* ~\Dropbox_bkp\vnda_stg_"%STG%"
REM COPY  "%STG_FOLDER%"/* .

REM COPY  ..\estrutura_padrao\.editorconfig .
REM COPY  ..\estrutura_padrao\.gitignore .
REM COPY  ..\estrutura_padrao\dependencies.js .
REM COPY  ..\estrutura_padrao\package.json .
REM COPY  ..\estrutura_padrao\README.md .

REM mv public assets

REM mkdir liquids

REM mv .\*.liquid liquids
REM mv .\partials liquids
REM mv .\views liquids
REM mv .\pages liquids
REM mv .\media liquids

REM sed -i -e "s\nome_do_projeto\%STG%\g" package.json
REM sed -i 16,19d package.json
REM sed -i 7,21d dependencies.js

REM npm remove jquery swiper vanilla-lazyload -D
REM npm i run-script-os -D

REM echo -e "Migração completa!"
REM echo -e "
REM Foi copiada uma versão de backup da pasta em ~\Dropbox_bkp que poderá ser excluída posteriormente."
REM echo -e "
REM Se o projeto não possuir arquivos .scss, apenas .css, remover assets\stylesheets do .gitignore."
REM echo -e "
REM Verifique se não ficou nenhuma pasta fora de \liquids."
REM echo -e "
REM Não esqueça de registrar a Wiki do projeto :)"
REM echo "Documentação em: https:/\gitlab.com\vnda\setup\estrutura_padrao\-\wikis\Documenta%C3%A7%C3%A3o"
REM echo -e "
REM Verifique também se não ficaram arquivos desnecessários como:"
REM echo "- pasta oculta .sass-cache"
REM echo "- imagens gigantes"
REM echo "- pasta template"
REM echo "- pasta public duplicada"
REM echo -e "
REM Enjoy it!"

REM exit
