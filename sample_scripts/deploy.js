require('dotenv').config()
const execSync = require('child_process').execSync
const package = require('../package.json');

execSync(`cd ../build && gulp deploy --store=${package.name} --liquid=${package.config.liquid} --name_prod=${package.config.nameprod} --stgtoken=${process.env.STGTOKEN} --prodtoken=${process.env.PRODTOKEN}`, { stdio: [0, 1, 2] })
