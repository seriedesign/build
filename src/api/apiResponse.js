const ApiResponse = async function(response, shop_host, file) {
  if (response.ok)
    return console.log(`${shop_host} - Upload realizado com sucesso: ${file.path}`)

  if (response.status === 401) {
    console.log(`${shop_host} - Token não autorizado. Verifique se você possui permissão para realizar o upload de arquivos para este host.`)
  } else {
    console.log(`${shop_host} - ERRO no upload o arquivo: ${file.path}`)
  }

  const data = await response.text()
  console.log(data)
}

module.exports = ApiResponse
