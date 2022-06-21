#!/usr/bin/env node
const inquirer = require('inquirer');
const { createSpinner } = require('nanospinner');

const {
  promptSubdomain,
  promptHost,
  promptTemplate,
  promptConfirmation,
} = require('./prompts');
const { downloadTemplate } = require('./downloadTemplate');

async function createProject(subdomain, host, template) {
  const createProjectSpinner = createSpinner('Criando projeto...').start();
  const baseUrl = `https://gitlab.com/vnda/templates/${template}/-/archive/main/${template}-main.zip`;

  downloadTemplate(baseUrl, 'download');

  // @TODO (VNC-807) call "unzip template file" method
  // @TODO (VNC-815) call "setup package.json" method

  createProjectSpinner.success({
    text: `Projeto "${subdomain}" criado com sucesso!`,
  });
}

async function command() {
  const subdomain = await promptSubdomain();
  const host = await promptHost();
  const template = await promptTemplate();

  await promptConfirmation(subdomain, template);
  await createProject(subdomain, host, template);
}

command();
