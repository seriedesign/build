require('dotenv').config()
const execSync = require('child_process').execSync
const package = require('../package.json');

execSync(`cd ../build && gulp clearpreview --store=${package.name} --liquid=${package.config.liquid} --debug=${package.config.debug} --stgtoken=${process.env.STGTOKEN} --preview=${process.env.PREVIEW || ''}`, { stdio: [0, 1, 2] })

//AGENT=list-all -> lista dos os previews existentes
//AGENT=clear-all -> apaga todos os previews existentes
//AGENT=nome-do-preview -> apaga os arquivos do preview em questão
