const path = require('path');
const fs = require('fs');

const shell = require('shelljs');
const argv = require('yargs').argv;

const liquid = argv.liquid.toString();
const stg = argv.stg;
const prod = liquid.includes('4') ? argv.url : argv.prod;

const expression = /[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)?/gi;
const regex = new RegExp(expression);
const prodIsUrl = prod.match(regex);

// console.log(stg, prod, liquid)

if (!shell.which('aws')) {
  shell.echo('Ops! Você precisa instalar o aws-cli, saiba como em: https://docs.aws.amazon.com/pt_br/cli/latest/userguide/install-cliv2.html');
  shell.exit(1);
}

if (!stg) {
  throw new Error('Variável de staging não setada...');
}

if (!prod) {
  throw new Error('Variável de produção não setada...');
}

if (!liquid) {
  throw new Error('Versão do liquid não setada...');
}

const stgFolder = path.resolve(`../../Dropbox/vnda_stg_${ stg }`);
const prodFolder = path.resolve(`../../Dropbox/vnda_prod_${ prod }`);
const repFolder = path.resolve(`../${ stg }`);
// console.log(stgFolder, prodFolder)

if (liquid.includes('2')) {
  if (!fs.existsSync(stgFolder)) {
    throw new Error('Ops! Você ainda não possui a pasta de staging no Dropbox...')
  }

  if (!fs.existsSync(prodFolder)) {
    throw new Error('Ops! Você ainda não possui a pasta de produção no Dropbox...')
  }
}

// // console.log(`cp -R ${ stgFolder }/* ${ prodFolder }`)
// // console.log(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`)

shell.echo(`O projeto que você deseja fazer deploy é o ${ stg } em staging e ${ prod } em produção? [s/n]`)

process.stdin.on('readable', function () {
  let userInput = process.stdin.read().toString().trim();
  
  if (userInput != 's') {
    console.log('Operação cancelada...')
    shell.exit(1)
  }

  if (liquid.includes('2')) {
    
    shell.cp('-R', `${ stgFolder }/*`, `${ prodFolder }`)

    if (fs.existsSync(`${ prodFolder }/pages`)) {
      shell.mkdir('-p', `${ stgFolder }/pages`)
      shell.mkdir('-p', `${ repFolder }/pages`)

      shell.cp('-R', `${ prodFolder }/pages/*`, `${ stgFolder }/pages`)
      shell.cp('-R', `${ prodFolder }/pages/*`, `${ repFolder }/pages`)
    }
    
    shell.exec(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`)
    shell.exec(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`)
    
  } else if (liquid.includes('4') && prodIsUrl) {
    shell.exec(`aws s3 sync s3://vnda-liquid/${ stg }.vnda.com.br/ s3://vnda-liquid/${ prod }/`)
  } else if (liquid.includes('4') && !prodIsUrl) {
    console.log('A variável prod precisa ser uma url...')
  } else {
    console.log('Ops! Algo deu errado...')
  }

  shell.exit(1)
}).resume()
