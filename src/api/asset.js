const fetch = require("node-fetch");
const argv = require('yargs').argv;

module.exports = async function(file_data) {

  const file = JSON.parse(file_data)

  try {

    const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert`, {
      method: 'POST',
      headers: {
        "accept": "application/json",
        "authorization": "Token v6r82KAErR3riNxbn7dY3Zb3",
        "content-type": "application/json",
        "X-Shop-Host": `${argv.store}.vnda.dev`
      },
      body: file_data
    })

    if (response.ok) {
      return console.log(`Upload realizado com sucesso: ${file.path}`)
    } else {
      const data = await response.text()
      console.log(`ERRO no upload o arquivo: ${file.path}`)
      return console.log(data)
    }

  } catch (error) {
    console.log(`Erro no envio do arquivo: ${file.path}`)
    return console.log(error)
  }
}
