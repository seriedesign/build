const inquirer = require('inquirer');
const chalk = require('chalk');
const { createSpinner } = require('nanospinner');
const { getTemplates } = require('./getTemplates');

const {
  validateSubdomain,
  validateHost,
  projectAlreadyExists,
} = require('./validations');

async function promptProjectOverride(subdomain) {
  if (projectAlreadyExists(subdomain)) {
    console.log(
      chalk.bgRed(
        `! Já existe um projeto para a loja "${subdomain}" em seu computador. Se prosseguir, todos os arquivos serão perdidos.`
      )
    );

    const { isOverrideConfirmed } = await inquirer.prompt({
      name: 'isOverrideConfirmed',
      type: 'confirm',
      message: 'Deseja prosseguir e substituir todos os arquivos?',
      default: false,
    });

    if (!isOverrideConfirmed) {
      process.exit();
    }
  }
}

async function promptSubdomain() {
  const { subdomain } = await inquirer.prompt({
    name: 'subdomain',
    type: 'input',
    message: 'Qual é o subdomínio de staging da loja?',
    validate: validateSubdomain,
  });

  // Prompt a confirmation of override if the project already exists
  await promptProjectOverride(subdomain);

  return subdomain;
}

async function promptHost() {
  const { host } = await inquirer.prompt({
    name: 'host',
    type: 'input',
    message: 'Qual é o host de produção da loja?',
    validate: validateHost,
  });

  return host;
}

async function promptTemplate() {
  const templatesSpinner = createSpinner(
    'Obtendo lista de templates...'
  ).start();
  const templates = await getTemplates();
  templatesSpinner.stop();

  const { template } = await inquirer.prompt({
    name: 'template',
    type: 'list',
    message: 'Escolha o template que deseja utilizar:',
    choices: templates,
  });

  return template;
}

async function promptConfirmation(subdomain, template) {
  const { isConfirmed } = await inquirer.prompt({
    name: 'isConfirmed',
    type: 'confirm',
    message: `Quase tudo pronto. Deseja criar o projeto "${subdomain}" utilizando o template "${template}"?`,
    default: false,
  });

  if (!isConfirmed) {
    process.exit();
  }
}

module.exports = {
  promptSubdomain,
  promptProjectOverride,
  promptHost,
  promptTemplate,
  promptConfirmation,
};
