require('dotenv').config()
const fetch = require("node-fetch");
const argv = require('yargs').argv;

module.exports = async function() {

  try {

    const response = await fetch('https://api.sandbox.vnda.com.br/api/v2/templates', {
      headers: {
        "accept": "application/json",
        "authorization": `Bearer ${process.env.STGTOKEN}`,
        "content-type": "application/json",
        "X-Shop-Host": `${argv.store}.vnda.dev`
      },
    })

    return await response.json()

  } catch (error) {
    console.log('Erro ao buscar lista de todos os templates')
    return console.log(error)
  }
}
