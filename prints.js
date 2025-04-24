import storeInfos from "./utils/storeInfos.js";
import checkTokens from "./utils/checkTokens.js";
import warningMessage from "./utils/warningMessage.js";
import processPrints from "./utils/processPrints.js";

const prints = async () => {
  const storeHost = storeInfos.store;
  const storePath = storeInfos.path;
  const STGTOKEN = process.env.STGTOKEN;

  const tokenStatus = await checkTokens('staging', storeInfos.store)

  if (!tokenStatus.ok) {
    return warningMessage(tokenStatus.message)
  }

  await processPrints(storePath);

  return warningMessage('Screenshots finalizadas!');
};

prints();