const fetch = require("node-fetch");
const argv = require('yargs').argv;
const ApiResponse = require("./apiResponse");

module.exports = async function(file_data, shop_host, deploy_prod) {
  const file = JSON.parse(file_data)

  let url = 'https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert'
  let token = argv.stgtoken
  if (deploy_prod && deploy_prod === true) {
    url = 'https://api.vnda.com.br/api/v2/site_assets/upsert'
    token = argv.prodtoken
  }

  try {

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        "accept": "application/json",
        "authorization": `Token ${token}`,
        "content-type": "application/json",
        "X-Shop-Host": shop_host
      },
      body: file_data
    })

    return ApiResponse(response, shop_host, file, token)

  } catch (error) {
    console.log(`${shop_host} - Erro no envio do arquivo: ${file.path}`)
    return console.log(error)
  }
}
