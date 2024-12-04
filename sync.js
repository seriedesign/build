import storeInfos from "./utils/storeInfos.js";
import clearDist from "./utils/clearDist.js";
import downloadVndaJs from "./utils/downloadVndaJs.js";
import processDocumentation from "./utils/processDocumentation.js";
import processFiles from "./utils/processFiles.js";
import copyAssets from "./utils/copyAssets.js";
import uploadFiles from "./utils/uploadFiles.js";

const storePath = storeInfos.path;

const sync = async () => {
    await clearDist(storePath);
    await downloadVndaJs(storePath);
    await processDocumentation(storePath);
    await processFiles(storePath);
    await copyAssets(storePath);
    uploadFiles(storeInfos);

    return;
};

sync();