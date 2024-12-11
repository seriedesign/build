import fs from 'fs';
import { glob } from 'glob';
import fetch from 'node-fetch';
import storeInfos from '../storeInfos.js';
import allowUpload from './allowUpload.js';

const uploadDependencies = async function (storePath, storeName, token, deploy_prod) {
    const preview = storeInfos.preview
    const jSEntryPoints = `${storePath}/dist/public/**/*`;
    const paths = await glob(jSEntryPoints, { absolute: true });
    let shopCode = storeName;

    const uploadPromises = paths.map(async (file) => {
        const stats = await fs.promises.stat(file);
        if (stats.isDirectory()) {
            return;
        }

        // Verifica se arquivo está liberado para upload dentro das rules
        const allowed = allowUpload(file, rules)
        if (!allowed) return

        const data = await fs.promises.readFile(file, { encoding: 'base64' });
        let path = file.split('dist')[1].substring(1).replace(/\\/g, '/');

        if (path.includes('.js') || path.includes('.css') || path.includes('.min')) {
            return;
        }

        if (preview !== undefined && preview !== 'undefined' && preview !== '') {
            if (preview != '' && preview != ' ') {
                path = `previews/${preview}/${path}`
            }
        }

        const file_data = {
            path: path,
            body: data
        };

        let url = 'https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert';

        if (deploy_prod && deploy_prod === true) {
            url = 'https://api.vnda.com.br/api/v2/site_assets/upsert'
            token = process.env.PRODTOKEN
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
            await fetch(url, {
                method: 'POST',
                url: url,
                headers: {
                    "accept": "application/json",
                    "authorization": `Bearer ${token}`,
                    "content-type": "application/json",
                    "X-Shop-Code": shopCode
                },
                body: JSON.stringify(file_data)
            });

        } catch (error) {
            if (error.name === 'AbortError') {
                console.log(`Timeout ao enviar o arquivo: ${file}`);
            } else {
                console.log(`Erro no envio do arquivo: ${file}`);
            }
        } finally {
            clearTimeout(timeoutId);
        }
    });

    try {
        await Promise.all(uploadPromises);
    } catch (error) {
        console.log('Error in uploading dependencies files', error);
    }
}

export default uploadDependencies;