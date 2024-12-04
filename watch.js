import storeInfos from "./utils/storeInfos.js";
import checkTokens from './utils/checkTokens.js';
import warningMessage from './utils/warningMessage.js';
import watchFiles from './watch/watchFiles.js';

const watch = async () => {
    const tokenStatus = checkTokens('staging')
    if (!tokenStatus.ok) {
        return warningMessage(tokenStatus.message)
    }

    watchFiles(storeInfos);
}

watch()