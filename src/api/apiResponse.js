const ApiResponse = async function(response, shop_host, file, token) {

  let result = { ok: false, message: 'ApiResponse - Retorno não tratado' }
  let data = await response.text()

  if (data.includes('<body')) data = ''

  if (response.ok) {
    result.ok = true
    result.message = `${shop_host} - Upload realizado com sucesso: ${file.path}`
  } else if (response.status === 401) {
    result.ok = false
    result.message = `${shop_host} - Token não autorizado. Verifique se você possui permissão para realizar o upload de arquivos para este host.\nToken utilizado: ${token.slice(0,4)}***\n${data}`
  } else {
    result.ok = false
    result.message = `${shop_host} - ERRO no upload o arquivo: ${file.path}.\n\n${data}`
  }

  return result
}

module.exports = ApiResponse
