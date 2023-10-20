module.exports = async function(file_data) {

  const file = JSON.parse(file_data)

  try {

    const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/templates/upsert`, {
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
      console.log(`Upload do arquivo ${file.path} realizado com sucesso.`)
    } else {
      console.log(`${file.path}: envio ocorreu, porém não aceito no servidor.`)
      // const data = await response.text()
      // console.log(data)
    }

    //console.log(data)

  } catch (error) {
    console.log(`Erro no upload do arquivo: ${file.path}`)
    console.log(error)
  }
}
