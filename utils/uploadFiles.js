import uploadLiquids from '../utils/uploadFiles/uploadLiquids.js';
import uploadCSS from '../utils/uploadFiles/uploadCSS.js';
import uploadJs from '../utils/uploadFiles/uploadJs.js';
import uploadDependencies from '../utils/uploadFiles/uploadDependencies.js';

export default async function uploadFiles(storeInfos, deploy_prod) {
    const storePath = storeInfos.path;
    const storeName = storeInfos.store;
    const token = process.env.STGTOKEN
    uploadLiquids(storePath, storeName, token, deploy_prod);
    uploadCSS(storePath, storeName, token, deploy_prod);
    uploadJs(storePath, storeName, token, deploy_prod);
    uploadDependencies(storePath, storeName, token, deploy_prod)
    return;
}