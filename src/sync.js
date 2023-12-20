const path = require('path');
const es = require('event-stream')
const fs = require('fs');
const argv = require('yargs').argv;
const storeHost = argv.store;
const uploadLiquid = require('./api/liquid')
const uploadAsset = require('./api/asset')
const outputFolder = path.resolve(`../${storeHost}/dist`).replace(/\\/g, '/');
let tokenAccessDenied = false

module.exports = function() {

  return es.map(async (data, callback) => {

    if (tokenAccessDenied) return

    // arquivos css above são enviados inline no liquid, não aqui no sync
    if (!data.path.includes('_above.css')) {

      // Monta o pathname correto para envio
      const distFile = data.path.replace(/\\/g, '/')
      let pathName = `${distFile.replace(`${outputFolder}/`, '')}`

      if (pathName.includes('sass')) {
        pathName = `public/stylesheets/${pathName.split('sass/')[1]}`
      }

      // Adiciona preview, caso tenha sido informado
      if (argv.preview !== '') {
        pathName = `previews/${argv.preview}/${pathName}`
      }

      // Obj de envio do arquivo conforme API
      // body com diferentes encodings com base no arquivo
      let file_data = {
        path: pathName,
        body: ''
      }

      if (distFile.includes('.liquid')) {
        file_data.body = fs.readFileSync(distFile, {encoding: 'utf-8' })
        const result = await uploadLiquid(JSON.stringify(file_data), `${argv.store}.vnda.dev`)
        console.log(result.message)
        tokenAccessDenied = result.ok
      } else {
        file_data.body = fs.readFileSync(distFile, {encoding: 'base64' })
        const result = await uploadAsset(JSON.stringify(file_data), `${argv.store}.vnda.dev`)
        console.log(result.message)
        tokenAccessDenied = result.ok
      }

    }

    callback(null, data)
  })

};
