import uploadLiquids from '../utils/uploadFiles/uploadLiquids.js';
import uploadCSS from '../utils/uploadFiles/uploadCSS.js';
import uploadJs from '../utils/uploadFiles/uploadJs.js';
import uploadDependencies from '../utils/uploadFiles/uploadDependencies.js';

export default async function uploadFiles(storeInfos, deploy_prod) {
  let storePath = storeInfos.path;
  const codev1 = storeInfos.codev1;
  const storeName = storeInfos.store;
  const token = process.env.STGTOKEN;

  if (deploy_prod) {
    if (codev1 != '' && codev1 != 'undefined') {
      storeName = codev1
    }
  }

  uploadLiquids(storePath, storeName, token, deploy_prod);
  uploadCSS(storePath, storeName, token, deploy_prod);
  uploadJs(storePath, storeName, token, deploy_prod);
  uploadDependencies(storePath, storeName, token, deploy_prod)
  return;
}
