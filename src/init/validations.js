const fs = require('fs');

function validateEmptyString(value) {
  if (!value || /^\s*$/.test(value)) {
    return 'Este campo é obrigatório';
  }
}

function validateSubdomain(value) {
  validateEmptyString(value);

  if (!/^[a-zA-Z]+[a-zA-Z0-9\-]*$/.test(value)) {
    return 'Subdomínio inválido. Exemplo: se a URL de staging da loja for "foo-bar.vnda.dev", digite apenas "foo-bar".';
  }

  return true;
}

function validateHost(value) {
  validateEmptyString(value);

  if (!/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/.test(value)) {
    return 'Host inválido. Exemplo válido: "www.foo-bar.com.br"';
  }

  return true;
}

function projectAlreadyExists(subdomain) {
  return fs.existsSync(`../${subdomain}`);
}

function templateFolderAlreadyExists(dir) {
  if (!fs.existsSync(dir)) {
    return fs.mkdirSync(dir);
  }
}

module.exports = {
  validateSubdomain,
  validateHost,
  projectAlreadyExists,
  templateFolderAlreadyExists,
};
