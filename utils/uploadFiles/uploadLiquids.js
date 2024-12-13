import fs from 'fs/promises';
import { glob } from 'glob';
import fetch from 'node-fetch';
import storeInfos from '../storeInfos.js';
import allowUpload from './allowUpload.js';

const uploadLiquids = async function (storePath, storeName, token, rules, deploy_prod) {
  const preview = storeInfos.preview
  const liquidEntryPoints = `${storePath}/dist/**/*.liquid`;
  const paths = await glob(liquidEntryPoints, { absolute: true });
  let shopCode = storeName;

  const controller = new AbortController();
  const signal = controller.signal

  const uploadPromises = paths.map(async (file) => {

    if (signal.aborted) {
      return Promise.reject();
    }

    // Verifica se arquivo está liberado para upload dentro das rules
    const allowed = allowUpload(file, rules)
    if (!allowed) return

    const data = await fs.readFile(file, { encoding: 'utf-8' });
    let path = file.split('dist')[1].substring(1).replace(/\\/g, '/');

    if (preview !== undefined && preview !== 'undefined' && preview !== '') {
      if (preview != '' && preview != ' ') {
        path = `previews/${preview}/${path}`
      }
    }

    const file_data = {
      path: path,
      body: data
    };

    let url = 'https://api.sandbox.vnda.com.br/api/v2/templates/upsert';

    if (deploy_prod && deploy_prod === true) {
      url = 'https://api.vnda.com.br/api/v2/templates/upsert'
      token = process.env.PRODTOKEN
    }

    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(url, {
        signal,
        method: 'POST',
        headers: {
          "accept": "application/json",
          "authorization": `Bearer ${token}`,
          "content-type": "application/json",
          "X-Shop-Code": shopCode
        },
        body: JSON.stringify(file_data),
        signal: controller.signal
      });

      if (response.status === 401) {
        controller.abort()
        throw new Error(`Token não autorizado!\nToken: ${token.substring(0, 4)}***`);
      }

      if (Array.isArray(rules)) {
        if (!rules.includes('no_logs')) {
          console.log(`${deploy_prod ? 'PROD' : 'STG'} ${storeInfos.store} - Arquivo atualizado com sucesso! ${path}`)
        }
      } else {
        console.log(`${deploy_prod ? 'PROD' : 'STG'} ${storeInfos.store} - Arquivo atualizado com sucesso! ${path}`)
      }

    } finally {
      clearTimeout(timeoutId);
    }
  });

  try {
    await Promise.all(uploadPromises).catch(error => {
      if (!signal.aborted) {
        console.log(`\nERRO na atualização do arquivo: ${file}`);
        console.log(error)
      }
    });
  } catch (error) {
    console.error('Error in uploading Liquid files', error);
  }
}

export default uploadLiquids;