require('dotenv').config()
const fetch = require("node-fetch");
const ApiResponse = require("./apiResponse");

module.exports = async function(file_data, shop_code, deploy_prod) {
  const file = JSON.parse(file_data)

  let url = 'https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert'
  let token = process.env.STGTOKEN
  if (deploy_prod && deploy_prod === true) {
    url = 'https://api.vnda.com.br/api/v2/site_assets/upsert'
    token = process.env.PRODTOKEN
  }

  try {

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        "accept": "application/json",
        "authorization": `Bearer ${token}`,
        "content-type": "application/json",
        "X-Shop-Code": shop_code
      },
      body: file_data
    })

    return ApiResponse(response, shop_code, file, token, deploy_prod)

  } catch (error) {
    console.log(`${deploy_prod === true ? 'PROD' : 'STG'} ${shop_code} - Erro no envio do arquivo: ${file.path}`)
    return console.log(error)
  }
}
