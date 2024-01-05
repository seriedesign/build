const ApiResponse = async function(response, shop_code, file, token, deploy_prod) {

  let result = { ok: false, message: 'ApiResponse - Retorno não tratado' }
  let data = await response.text()

  if (data.includes('<body')) data = ''

  if (response.ok) {
    result.ok = true
    result.message = `${deploy_prod === true ? 'PROD' : 'STG'} ${shop_code} - Upload realizado com sucesso: ${file.path}`
  } else if (response.status === 401) {
    result.ok = false
    result.message = `${deploy_prod === true ? 'PROD' : 'STG'} ${shop_code} - Token não autorizado. Verifique se o token utilizado possui permissão.\nToken utilizado: ${token.slice(0,4)}***\n${data}`
  } else {
    result.ok = false
    result.message = `${deploy_prod === true ? 'PROD' : 'STG'} ${shop_code} - ERRO no upload o arquivo: ${file.path}.\n\n${data}`
  }

  return result
}

module.exports = ApiResponse
