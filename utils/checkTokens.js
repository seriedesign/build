import 'dotenv/config'

export default function (mode) {

    let result = { ok: false, message: 'CheckTokens - Não foi possível verificar o Token. Estado inicial não foi alterado.' }

    if (mode !== 'staging' && mode !== 'production') {
        result.message = 'CheckTokens - Modo não definido'
    }

    const tokenType = mode === 'staging' ? 'STGTOKEN' : 'PRODTOKEN'
    const tokenValue = process.env[tokenType];

    const checks = {
        undefined: `${tokenType} não encontrado.\nVerifique se você a variável ${tokenType} está definida no arquivo .env da build.\n\nVerifique também se você está com os scripts na versão mais atual.`,
        'undefined': `Token ${tokenType} não econtrado!\n\nVocê criou o arquivo .env e definiou os tokens dentro do arquivo?`,
        '': `Token ${tokenType} não definido corretamente!\n\nVerifique a variável ${tokenType} no arquivo .env da build.`,
        ' ': `Token ${tokenType} não definido corretamente!\n\nVerifique a variável ${tokenType} no arquivo .env da build.`,
        '  ': `Token ${tokenType} não definido corretamente!\n\nVerifique a variável ${tokenType} no arquivo .env da build.`
    };

    if (checks.hasOwnProperty(tokenValue)) {
        result.message = checks[tokenValue];
    } else {
        result.ok = true;
        result.message = '';
    }

    return result
}