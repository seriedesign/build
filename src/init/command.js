#!/usr/bin/env node

const inquirer = require('inquirer');
const { createSpinner } = require('nanospinner');
const { getTemplates } = require('./getTemplates');

async function command() {
  const { subdomain } = await inquirer.prompt({
    name: 'subdomain',
    type: 'input',
    message: 'Qual é o subdomínio da loja?',
  });

  const { host } = await inquirer.prompt({
    name: 'host',
    type: 'input',
    message: 'Qual é o host da loja?',
  });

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

  const { isConfirmed } = await inquirer.prompt({
    name: 'isConfirmed',
    type: 'confirm',
    message: 'Quase tudo pronto. Deseja criar o projeto?',
    default: false,
  });

  if (isConfirmed) {
    // @TODO (VNC-805) call "download template file zip" method
    // @TODO (VNC-807) call "unzip template file" method
    // @TODO (VNC-815) call "setup package.json" method

    const createProjectSpinner = createSpinner('Criando projeto...').start();
    createProjectSpinner.success({
      text: `Projeto "${subdomain}" criado com sucesso!`,
    });
  }
}

command();
