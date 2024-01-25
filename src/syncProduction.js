const argv = require('yargs').argv;
const fs = require('fs');
const uploadAsset = require('./api/asset');
const uploadLiquid = require('./api/liquid');

async function uploadProduction(files, prodShopCode, outputFolder) {
  const isProd = true
  const rules = argv['upload-types']

  // Tipos de arquivos para subir
  let types = []

  if (rules != undefined && rules != 'undefined') {

    const rulesList = rules.split(',')

    console.log('\n--> rules:', rulesList)

    rulesList.forEach(rule => {
      switch (rule) {
        case 'js':
          types.push('.js')
          break;
        case 'css':
          types.push('.css')
          break;
        case 'liquid':
          types.push('.liquid')
      }
    })

    // Pode receber nome de arquivo específico
    rulesList.forEach(rule => {
      if (rule.includes('.')) {
        types.push(rule.replace('.scss', '.css'))
      }
    })
  }

  // Arquivos
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const fileType = `.${file.replace('.map', '').split('.').pop()}`
    const filename = file.split('/').pop().replace('.map', '')
    let allowUpload = false

    if (file.includes('noMinifiedFolder') || file.includes('index.md') || file.includes('/prints')) continue

    // Verifica se o arquivo deve subir, com base nas regras passadas no script
    if (rules == undefined || rules == 'undefined') allowUpload = true
    if (types.includes(fileType)) allowUpload = true
    
    if (rules != undefined && rules != 'undefined') {
      const rulesList = rules.split(',')
      rulesList.forEach(rule => {
        if (rule.includes('.') && rule.includes(filename)) {
          allowUpload = true
        }
      })
    }

    if (!allowUpload) continue

    // Prepara o arquivo e realiza o upload
    let file_data = {
      path: file.replace(`${outputFolder}/`, ''),
      body: ''
    }

    if (file.includes('.liquid')) {
      file_data.body = fs.readFileSync(file, {encoding: 'utf-8' })
      const result = await uploadLiquid(JSON.stringify(file_data), prodShopCode, isProd)
      console.log(result.message)
      if (!result.ok) break
    } else {
      file_data.body = fs.readFileSync(file, {encoding: 'base64' })
      const result = await uploadAsset(JSON.stringify(file_data), prodShopCode, isProd)
      console.log(result.message)
      if (!result.ok) break
    }
  }

}

module.exports = uploadProduction
