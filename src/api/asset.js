const fetch = require("node-fetch");
const argv = require('yargs').argv;

module.exports = async function(file_data, shop_host, token) {
  const file = JSON.parse(file_data)

  try {

    const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert`, {
      method: 'POST',
      headers: {
        "accept": "application/json",
        "authorization": `Token ${token}`,
        "content-type": "application/json",
        "X-Shop-Host": shop_host
      },
      body: file_data
    })

    if (response.ok) {
      return console.log(`${shop_host} - Upload realizado com sucesso: ${file.path}`)
    } else {
      const data = await response.text()
      console.log(`${shop_host} - ERRO no upload o arquivo: ${file.path}`)
      return console.log(data)
    }

  } catch (error) {
    console.log(`${shop_host} - Erro no envio do arquivo: ${file.path}`)
    return console.log(error)
  }
}
