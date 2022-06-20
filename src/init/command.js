#!/usr/bin/env node

const inquirer = require('inquirer');
const { createSpinner } = require('nanospinner');

const { unzip } = require('./unzip');
const { rename } = require('./rename');
const {
  promptSubdomain,
  promptHost,
  promptTemplate,
  promptConfirmation,
} = require('./prompts');

async function createProject(subdomain, host, template) {
  const createProjectSpinner = createSpinner('Criando projeto...').start();

  // @TODO (VNC-805) call "download template file zip" method

  // @TODO (VNC-807) call "unzip template file" method
  const fn = unzip(template, subdomain);

  // @TODO (VNC-815) call "setup package.json" method
  fn.on('close', () => rename(subdomain, host));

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
