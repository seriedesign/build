const argv = require('yargs').argv;

const CheckTokens = function(mode) {

  let result = { ok: false, message: 'CheckTokens - Não houve verificação. Verificar parâmetros da verificação.' }

  if (mode !== 'staging' && mode !== 'production') {
    result.message = 'CheckTokens - Modo não definido'
  }

  let tokenType = mode === 'staging' ? 'stgtoken' : 'prodtoken'

  if (argv[tokenType] === undefined) {
    result.message = 'Você está usando uma versão antiga do script,\nque não funciona mais nesta versão da build.\n\nPor favor, atualize os scripts, incluindo a chamada no package.json.\nLeia o readme dentro de build/sample_scripts/readme.md'
  } else if (argv[tokenType] === 'undefined') {
    result.message = `Token ${tokenType.toUpperCase()} não econtrado!\n\nVocê criou o arquivo .env e definiou os tokens dentro do arquivo?\nLeia o readme dentro de build/sample_scripts/readme.md`
  } else if (argv[tokenType] === '' || argv[tokenType] === ' ' || argv[tokenType] === '  ') {
    result.message = `Token ${tokenType.toUpperCase()} não definido corretamente!\n\nVerifique a variável de ${tokenType.toUpperCase()} no arquivo .env`
  } else {
    result.ok = true
    result.message = ''
  }

  return result
}

module.exports = CheckTokens
