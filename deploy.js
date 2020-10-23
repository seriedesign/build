const path = require('path');
const fs = require('fs');

const shell = require('shelljs');
const argv = require('yargs').argv;

const stg = argv.stg;
const prod = argv.prod;
const liquid = argv.liquid;


console.log(stg, prod, liquid)

if (!stg) {
  throw new Error('Variável de staging não setada...');
}

if (!prod) {
  throw new Error('Variável de produção não setada...');
}

// const stgFolder = path.resolve(`~/Dropbox/vnda_stg_${ stg }`);
// const prodFolder = path.resolve(`~/Dropbox/vnda_prod_${ prod }`);

const stgFolder = path.resolve(`../../teste/pasta_${ stg }`);
const prodFolder = path.resolve(`../../teste/pasta_${ prod }`);

console.log(stgFolder, prodFolder)

if (!fs.existsSync(stgFolder)) {
  throw new Error('Ops! Você ainda não possui a pasta de staging no Dropbox...')
}

if (!fs.existsSync(prodFolder)) {
  throw new Error('Ops! Você ainda não possui a pasta de produção no Dropbox...')
}

// // console.log(`cp -R ${ stgFolder }/* ${ prodFolder }`)
// // console.log(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`)
// // console.log(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`)

shell.echo(`O projeto que você deseja fazer deploy é o ${ stg } em staging e ${ prod } em produção? [s/n]`)

process.stdin.on('readable', function () {
  let userInput = process.stdin.read().toString().trim();
  
  if (userInput != 's') {
    console.log('Operação cancelada...')
    shell.exit(1)
  }

  shell.cp('-R', `${ stgFolder }/*`, `${ prodFolder }`)

  shell.exec(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`)
  shell.exec(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`)

  shell.exit(1)
}).resume()





// process.stdin.on('readable', () => {
//   let userInput = process.stdin.read();
//       userInput = userInput.trim();


//   if (userInput == 's') {
//     exec(`cp -R ${ stgFolder }/* ${ prodFolder }` , (error, stdout, stderr) => {
//       if (error) {
//         console.error(`exec error: ${error}`);
//         return;
//       }
//       console.log(`stdout: ${stdout}`);
//       console.error(`stderr: ${stderr}`);
//     })
    
//     exec(`aws s3 sync ${ stgFolder } s3://vnda-liquid/vnda_prod_${ prod }/`, (error, stdout, stderr) => {
//       if (error) {
//         console.error(`exec error: ${error}`);
//         return;
//       }
//       console.log(stdout);
//       console.error(stderr);
//     })
    
//     exec(`aws s3 sync ${ stgFolder }/public s3://vnda-assets-us/${ prod }/`, (error, stdout, stderr) => {
//       if (error) {
//         console.error(`exec error: ${error}`);
//         return;
//       }
//       console.log(stdout);
//       console.error(stderr);

//       console.log(`Deploy finalizado no projeto ${ stg } em staging e ${ prod } em produção!`)
//     })

//   } else {
//     console.log('Operação cancelada...');
//   }
// })


