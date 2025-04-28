import storeInfos from "./utils/storeInfos.js";
import checkTokens from "./utils/checkTokens.js";
import warningMessage from "./utils/warningMessage.js";
import processDocumentation from "./utils/processDocumentation.js";
import copyPrints from "./utils/copyFiles/copyPrints.js";
import uploadDocs from "./utils/uploadFiles/uploadDocs.js";
import uploadPrints from "./utils/uploadFiles/uploadPrints.js";

const doc = async () => {
  const storeHost = storeInfos.store;
  const storePath = storeInfos.path;
  const STGTOKEN = process.env.STGTOKEN;

  const tokenStatus = await checkTokens('staging', storeInfos.store)

  if (!tokenStatus.ok) {
    return warningMessage(tokenStatus.message)
  }

  await processDocumentation(storePath);
  await copyPrints(storePath);
  await uploadDocs(storePath, storeHost, STGTOKEN);
  await uploadPrints(storePath, storeHost, STGTOKEN);

  return warningMessage('Documentação finalizada!');
};

doc();