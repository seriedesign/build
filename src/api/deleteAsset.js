require('dotenv').config()
const fetch = require("node-fetch");
const argv = require('yargs').argv;

module.exports = async function(file_path) {
  try {
    const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/site_assets/${file_path}`, {
      method: 'DELETE',
      headers: {
        "accept": "application/json",
        "authorization": `Bearer ${process.env.STGTOKEN}`,
        "content-type": "application/json",
        "X-Shop-Host": `${argv.store}.vnda.dev`
      },
    })

    if (response.status !== 200 && response.status !== 204) {
      return `Erro ao apagar: ${file_path} - Status Code ${response.status}`
    }

    return (`Remoção finalizada: ${file_path}`)

  } catch (error) {
    console.log(error)
    return `Erro na requisição para apagar: ${file_path}`
  }
}
