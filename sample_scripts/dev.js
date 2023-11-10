require('dotenv').config()
const execSync = require('child_process').execSync
const package = require('../package.json');

execSync(`cd ../build && gulp default --store=${package.name} --liquid=${package.config.liquid} --debug=${package.config.debug} --token=${process.env.TOKEN} --preview=${process.env.PREVIEW || ''} --agent=${process.env.AGENT}`, { stdio: [0, 1, 2] })
