import fs from 'fs';
import { glob } from 'glob';
import fetch from 'node-fetch';
import storeInfos from '../storeInfos.js';
import allowUpload from './allowUpload.js';
import path from 'path';

const uploadPrints = async function (storePath, storeName, token, rules) {
  const printsEntryPoints = path.join(storePath, 'dist', 'public', 'images', 'prints', '**', '*.{png,svg}').replace(/\\/g, '/');
  const paths = await glob(printsEntryPoints, { absolute: true, cwd: path.resolve(storePath) });
  let shopCode = storeName;

  // Controller para abortar envio em caso de statuscode negativo na requisição
  const globalController = new AbortController();
  const globalSignal = globalController.signal;

  const uploadPromises = paths.map(async (file) => {

    if (globalSignal.aborted) {
      return Promise.reject(new Error("Operação abortada"));
    }

    // Verifica se arquivo está liberado para upload dentro das rules
    const allowed = allowUpload(file, rules)
    if (!allowed) return

    const data = await fs.promises.readFile(file, { encoding: 'base64' });

    // Preserva o caminho relativo dentro de "prints"
    const relativePath = path.relative(path.join(storePath, 'dist'), file).replace(/\\/g, '/');

    const file_data = {
      path: relativePath,
      body: data
    };

    let url = 'https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert';

    // Controller local, para não conflitar com o global. Cuida da operação somente deste fetch
    const localController = new AbortController()
    const localSignal = localController.signal

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(url, {
        signal: localSignal,
        method: 'POST',
        headers: {
          "accept": "application/json",
          "authorization": `Bearer ${token}`,
          "content-type": "application/json",
          "X-Shop-Code": shopCode
        },
        body: JSON.stringify(file_data)
      });

      if (!globalSignal.aborted) {
        console.log(`STG ${storeInfos.store} - Imagem atualizada com sucesso! ${relativePath}`)
      }

    } catch (error) {
      console.log(`\nERRO na atualização da imagem: ${file}`);
      console.log(error)
    } finally {
      clearTimeout(timeoutId);
    }
  });

  try {
    await Promise.all(uploadPromises);
  } catch (error) {
    if (!globalSignal.aborted) {
      console.error('\nErro durante o upload prints:', error);
    } else {
      console.error('\nErro no globalSignal do upload prints:', error)
    }
  }
}

export default uploadPrints;