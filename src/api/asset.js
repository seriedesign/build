const fetch = require("node-fetch");
const argv = require('yargs').argv;
const ApiResponse = require("./apiResponse");

module.exports = async function(file_data, shop_host, deploy_prod) {
  const file = JSON.parse(file_data)

  let url = 'https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert'
  if (deploy_prod && deploy_prod === true) {
    url = 'https://api.vnda.com.br/api/v2/site_assets/upsert'
  }

  try {

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        "accept": "application/json",
        "authorization": `Token ${argv.token}`,
        "content-type": "application/json",
        "X-Shop-Host": shop_host
      },
      body: file_data
    })

    ApiResponse(response, shop_host, file)

  } catch (error) {
    console.log(`${shop_host} - Erro no envio do arquivo: ${file.path}`)
    return console.log(error)
  }
}
