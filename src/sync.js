const path = require('path');
const es = require('event-stream')
const fs = require('fs');
const argv = require('yargs').argv;
const storeHost = argv.store;
const uploadLiquid = require('./api/liquid')
const outputFolder = path.resolve(`../${storeHost}/dist`).replace(/\\/g, '/');

module.exports = function() {

  return es.map(async (data, callback) => {

    const distFile = data.path.replace(/\\/g, '/')

    let file_data = {
      path: `${distFile.replace(`${outputFolder}/`, '')}`,
      body: ''
    }

    if (distFile.includes('.liquid')) {
      file_data.body = fs.readFileSync(distFile, {encoding: 'utf-8' })
      uploadLiquid(JSON.stringify(file_data))
    } else {
      file_data.body = fs.readFileSync(distFile, {encoding: 'base64' })
    }

    callback(null, data)
  })

};
