#!/bin/bash

if [ -z $STG ]; then
  echo Variável de staging não setada...
  exit 0
fi

if [ -z $PROD ]; then
  echo Variável de produção não setada...
  exit 0
fi

STG_FOLDER=~/Dropbox/vnda_stg_$STG
PROD_FOLDER=~/Dropbox/vnda_prod_$PROD

if [ ! -d "$STG_FOLDER" ]; then
  echo Ops! Você não possui a pasta de staging no Dropbox...
  exit 0
fi

if [ ! -d "$PROD_FOLDER" ]; then
  echo Ops! Você ainda não possui a pasta de produção no Dropbox...
  exit 0
fi

echo -e "\e[1mO projeto que você deseja fazer deploy é o \e[96m$STG\e[0m \e[1mem staging e \e[93m$PROD\e[0m \e[1mem produção? [s/n]"
read resp
if [ $resp != 's' ]; then
  exit 0
fi

cp -u -R "$STG_FOLDER"/* "$PROD_FOLDER"

aws s3 sync "$STG_FOLDER" s3://vnda-liquid/vnda_prod_"$PROD"/
aws s3 sync "$STG_FOLDER"/public s3://vnda-assets-us/"$PROD"/

echo -e "\e[1mDeploy finalizado no projeto \e[96m$STG\e[0m \e[1mem staging e \e[93m$PROD\e[0m \e[1mem produção!"
