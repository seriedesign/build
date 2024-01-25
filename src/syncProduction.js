const argv = require('yargs').argv;
const fs = require('fs');
const uploadAsset = require('./api/asset');
const uploadLiquid = require('./api/liquid');

async function uploadProduction(files, prodShopCode, outputFolder) {
  const isProd = true
  const paramRules = argv['upload-rules']

  // Tipos de arquivos para subir
  let uploadRules = []

  if (paramRules != undefined && paramRules != 'undefined') {

    const rulesList = paramRules.split(',')
    rulesList.forEach(rule => {
      switch (rule) {
        case 'js' || '.js':
          uploadRules.push('.js')
          break;
        case 'css' || '.css' || 'scss' || '.scss':
          uploadRules.push('.css')
          break;
        case 'liquid' || '.liquid':
          uploadRules.push('.liquid')
      }
    })

    // Pode receber nome de arquivo específico
    rulesList.forEach(rule => {
      if (rule.includes('.')) {
        uploadRules.push(rule.replace('.scss', '.css'))
      }
    })
  }

  if (uploadRules.length > 0) {
    console.log('--> Regras encontradas para upload condicionado: ', uploadRules, '\n')
  }

  // Arquivos
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const fileType = `.${file.replace('.map', '').split('.').pop()}`
    const filename = file.split('/').pop().replace('.map', '')
    let allowUpload = false

    if (file.includes('noMinifiedFolder') || file.includes('index.md') || file.includes('/prints') || file.includes('_above.css')) continue

    // Verifica se o arquivo deve subir, com base nas regras passadas no script
    if (paramRules == undefined || paramRules == 'undefined') allowUpload = true
    if (uploadRules.includes(fileType)) allowUpload = true
    
    if (paramRules != undefined && paramRules != 'undefined') {
      uploadRules.forEach(rule => {
        if (rule.includes('.') && filename.includes(rule)) {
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
