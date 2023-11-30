const fs = require('fs')
const path = require('path')
const argv = require('yargs').argv
const uploadAsset = require('./api/asset')
const uploadLiquid = require('./api/liquid')
const outputFolder = path.resolve(`../${argv.store}/`)

const NoMinifiedFiles = {
  getFileList: function(dir) {
    let files = []
    const items = fs.readdirSync(dir, { withFileTypes: true })

    for (let index = 0; index < items.length; index++) {
      const item = items[index]

      if (item.name.includes('node_modules') ||
          item.name.includes('dist') ||
          item.name.includes('.env') ||
          item.name.includes('.git') ||
          item.name.includes('.editorconfig')) {
        continue
      }

      if (item.isDirectory()) {
        files = [...files, ...NoMinifiedFiles.getFileList(`${dir}/${item.name}`)]
      } else {
        files.push(`${dir}/${item.name}`)
      } 
    }

    return files
  },

  upload: async function() {
    console.log('Iniciando o upload dos arquivos não minificados...')

    const files = await NoMinifiedFiles.getFileList(outputFolder)

    for (let index = 0; index < files.length; index++) {
      const file = files[index];

      if (file.includes('noMinifiedFolder') || file.includes('index.md')) continue

      let file_data = { path: file.replace(`${outputFolder}/`, 'noMinified/'), body: '' }

      if (file.includes('.liquid')) {
        file_data.body = fs.readFileSync(file, {encoding: 'utf-8' })
      } else {
        file_data.body = fs.readFileSync(file, {encoding: 'base64' })
      }

      const json_data = JSON.stringify(file_data)

      file.includes('.liquid') ?
        await uploadLiquid(json_data, `${argv.store}.vnda.dev`) :
        await uploadAsset(json_data, `${argv.store}.vnda.dev`)
    }

    return console.log('Upload de arquivos não minificados finalizado.');
  }
}

module.exports = NoMinifiedFiles
