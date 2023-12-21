const fetch = require('node-fetch')
const argv = require('yargs').argv;
const warningMessage = require('./warningMessage')
const listTemplates = require('./api/listTemplates')
const listAssets = require('./api/listAssets')
const deleteTemplate = require('./api/deleteTemplate')
const deleteAsset = require('./api/deleteAsset')

const clearPreview = async function() {

  // Captura somente os arquivos dentro de previews
  const templates = await listTemplates()
  const assets = await listAssets()

  let previewFiles = []
  templates.forEach(file => { if (file.path.includes('previews/')) previewFiles.push(file) })
  assets.forEach(file => { if (file.path.includes('previews/')) previewFiles.push(file) })
  
  if (argv.preview === 'list-all') {
    // Lista todos os previews
    let previews = []
    previewFiles.forEach(file => {
      const previewName = file.path.split('/')[1]
      if (!previews.includes(previewName)) previews.push(previewName)
    })

    let string = 'Previews encontrados:\n\n'
    previews.forEach(preview => { string+= `${preview}\n` })
    return warningMessage(string)

  }

  const preview = (argv.preview.toLowerCase() === 'clear-all') ? '' : `${argv.preview.toLowerCase()}`

  // Apaga todos os arquivos de todos os previews
  for (let index = 0; index < templates.length; index++) {
    const template = templates[index];
    if (template.path.includes(`previews/${preview}`)) {
      const response = await deleteTemplate(template.path)
      console.log(response)
    }
  }

  for (let index = 0; index < assets.length; index++) {
    const asset = assets[index];
    if (asset.path.includes(`previews/${preview}`)) {
      const response = await deleteAsset(asset.path)
      console.log(response)
    }
  }

  return warningMessage('clearpreview finalizado!')

}

module.exports = clearPreview

