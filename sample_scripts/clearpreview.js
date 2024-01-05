require('dotenv').config()
const execSync = require('child_process').execSync
const package = require('../package.json');

execSync(`cd ../build && gulp clearpreview --store=${package.name} --liquid=${package.config.liquid} --debug=${package.config.debug} --stgtoken=${process.env.STGTOKEN} --preview=${process.env.PREVIEW || ''}`, { stdio: [0, 1, 2] })

//PREVIEW=list-all -> lista dos os previews existentes
//PREVIEW=clear-all -> apaga todos os previews existentes
//PREVIEW=nome-do-preview -> apaga os arquivos do preview em questão
