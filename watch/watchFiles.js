import chokidar from 'chokidar';
import checkTokens from '../utils/checkTokens.js';
import warningMessage from '../utils/warningMessage.js';

import processLiquids from "../utils/processFiles/processLiquids.js";
import uploadLiquids from '../utils/uploadFiles/uploadLiquids.js';

import processScss from "../utils/processFiles/processScss.js";
import uploadCSS from '../utils/uploadFiles/uploadCSS.js';

import processJs from "../utils/processFiles/processJs.js";
import uploadJs from '../utils/uploadFiles/uploadJs.js';

import copyAssets from '../utils/copyAssets.js';
import uploadDependencies from '../utils/uploadFiles/uploadDependencies.js';

export default async function watchFiles(storeInfos) {
    const storeHost = storeInfos.store;
    const storePath = storeInfos.path;
    const STGTOKEN = process.env.STGTOKEN
    const storePreview = storeInfos.preview;

    console.clear();

    const tokenStatus = checkTokens('staging');
    if (!tokenStatus.ok) {
        return warningMessage(tokenStatus.message);
    }

    const preview = storePreview || '';

    let text = ` Sincronizando o staging:\n https://${preview !== '' ? `${preview}--` : ''}${storeHost}.vnda.dev`;
    if (preview !== '') text = ` >> Preview em uso: ${preview}\n\n` + text;
    warningMessage(text);

    const watcher = chokidar.watch(storePath, {
        ignored: (path) => path.includes('dist') || path.includes('node_modules') || path.includes('.git') || path.includes('scripts/'),
        awaitWriteFinish: {
            stabilityThreshold: 300,
            pollInterval: 100,
        },
    });

    watcher.on('change', async (path) => {
        const fileType = path.split('.').pop();

        if (fileType === 'liquid') {
            await processLiquids(storePath);
            uploadLiquids(storePath, storeHost, STGTOKEN);
            console.log(`>> ${path} foi alterado!`);
            return
        }

        if (fileType === 'scss') {
            await processScss(storePath);
            await processLiquids(storePath);
            uploadLiquids(storePath, storeHost, STGTOKEN);
            uploadCSS(storePath, storeHost, STGTOKEN);
            console.log(`>> ${path} foi alterado!`);
            return
        }

        if (fileType === 'js') {
            await processJs(storePath);
            uploadJs(storePath, storeHost, STGTOKEN);
            console.log(`>> ${path} foi alterado!`);
            return
        }

        if (fileType === 'png' || fileType === 'jpg' || fileType === 'jpeg' || fileType === 'gif' || fileType === 'svg' || fileType === 'ico' || fileType === 'xml' || fileType === 'json') {
            await copyAssets(storePath);
            uploadDependencies(storePath, storeHost, STGTOKEN)
            console.log(`>> ${path} foi alterado!`);
            return
        }
    });
}