const fs = require('fs')
const argv = require('yargs')
const uploadAsset = require('./src/api/asset');
const uploadLiquid = require('./src/api/liquid');
const outputFolder = path.resolve(`../${argv.store}`);

const NoMinifiedFiles = {
  getFileList: async function(dir) {
    let files = []
    const items = fs.readdirSync(dir, { withFileTypes: true })
    for (const item of items) {
      if (!item.includes('node_modules') && !item.includes('dist')) {
        if (item.isDirectory()) {
          files = [...files, ...getFileList(`${dir}/${item.name}`)]
        } else {
          files.push(`${dir}/${item.name}`)
        }
      }
    }

    return files
  },

  upload: async function() {
    const files = await NoMinifiedFiles.getFileList(outputFolder)

    for (let index = 0; index < files.length; index++) {
      const file = files[index];

      if (file.includes('noMinifiedFolder') || file.includes('index.md')) continue

      // Adiciona preview, caso tenha sido informado
      let pathName = file.replace(`${outputFolder}/`, '')
      if (argv.preview !== '') {
        pathName = `previews/${argv.preview}/${pathName}`
      }

      let file_data = { path: pathName, body: '' }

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

    return console.log('syncEnvironment finalizado.');
  }
}

export default NoMinifiedFiles
