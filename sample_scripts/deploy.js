require('dotenv').config()
const execSync = require('child_process').execSync
const package = require('../package.json');

let rules = process.env.RULES
if (rules) rules = process.env.RULES.replace(/ /g, '')

execSync(`cd ../build && gulp deploy --store=${package.name} --liquid=${package.config.liquid} --name_prod=${package.config.nameprod} --preview=${process.env.PREVIEW || ''} --agent=${process.env.AGENT} --upload-rules=${rules} --stgtoken=${process.env.STGTOKEN} --prodtoken=${process.env.PRODTOKEN} --codev1=${package.config.codev1}`, { stdio: [0, 1, 2] })
