require('dotenv').config()

const CheckTokens = function(mode) {

  let result = { ok: false, message: 'CheckTokens - Não houve verificação. Verificar parâmetros da verificação.' }

  if (mode !== 'staging' && mode !== 'production') {
    result.message = 'CheckTokens - Modo não definido'
  }

  const tokenType = mode === 'staging' ? 'STGTOKEN' : 'PRODTOKEN'

  if (process.env[tokenType] === undefined) {
    result.message = `${tokenType} não encontrado.\nVerifique se você a variável ${tokenType} está definida no arquivo .env da build.\n\nVerifique também se você está com os scripts na versão mais atual.`
  } else if (process.env[tokenType] === 'undefined') {
    result.message = `Token ${tokenType} não econtrado!\n\nVocê criou o arquivo .env e definiou os tokens dentro do arquivo?`
  } else if (process.env[tokenType] === '' || process.env[tokenType] === ' ' || process.env[tokenType] === '  ') {
    result.message = `Token ${tokenType} não definido corretamente!\n\nVerifique a variável ${tokenType} no arquivo .env da build.`
  } else {
    result.ok = true
    result.message = ''
  }

  return result
}

module.exports = CheckTokens
