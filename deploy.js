const path = require('path');
const fs = require('fs');
const { exec, spawn } = require('child_process');

const argv = require('yargs').argv;

const stg = argv.stg;
const prod = argv.prod;

process.stdin.setEncoding('utf8');

//console.log(stg, prod)

if (!stg) {
  throw new Error('Variável de staging não setada...');
}

if (!prod) {
  throw new Error('Variável de produção não setada...');
}

const stgFolder = path.resolve(`../../Dropbox/vnda_stg_${ stg }`);
const prodFolder = path.resolve(`../../Dropbox/vnda_prod_${ prod }`);

//console.log(stgFolder, prodFolder)

if (!fs.existsSync(stgFolder)) {
  throw new Error('Ops! Você ainda não possui a pasta de staging no Dropbox...');
}

if (!fs.existsSync(prodFolder)) {
  throw new Error('Ops! Você ainda não possui a pasta de produção no Dropbox...');
}

// console.log(`cp -R ${ stgFolder }/* ${ prodFolder }`)
// console.log(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`)
// console.log(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`)

console.log(`O projeto que você deseja fazer deploy é o ${ stg } em staging e ${ prod } em produção? [s/n]`)

process.stdin.on('readable', () => {
  let userInput = process.stdin.read();
      userInput = userInput.trim();


  if (userInput == 's') {
    exec(`cp -R ${ stgFolder }/* ${ prodFolder }` , (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        return;
      }
      console.log(`stdout: ${stdout}`);
      console.error(`stderr: ${stderr}`);
    })
    
    exec(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`, (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        return;
      }
      console.log(stdout);
      console.error(stderr);
    })
    
    exec(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`, (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        return;
      }
      console.log(stdout);
      console.error(stderr);

      console.log(`Deploy finalizado no projeto ${ stg } em staging e ${ prod } em produção!`)
    })

  } else {
    console.log('Operação cancelada...');
  }
})


