#!/usr/bin/env node
const { createSpinner } = require('nanospinner');

const path = require('path');
const { unzip } = require('./unzip');
const { rename } = require('./rename');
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
  const unzipTemplateFolder = path.resolve(`../${subdomain}`);

  await downloadTemplate(baseUrl);

  await unzip(template, subdomain);

  rename(subdomain, host);

  createProjectSpinner.success({
    text: `Projeto "${subdomain}" criado com sucesso!`,
    text: `Download concluído. Verifique na pasta ${unzipTemplateFolder}`,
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
