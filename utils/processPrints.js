import processConfig from './processPrints/processConfig.js';
import processPlaywright from './processPrints/processPlaywright.js';
import processDocs from './processPrints/processDocs.js';

export default async function processPrints(storePath) {
  const printsConfig = await processConfig(storePath);
  const printsPlaywright = await processPlaywright();
  
  for (const [docPath, docFiles] of Object.entries(printsConfig.docs)) {
    await processDocs(
      storePath,
      docPath,
      docFiles,
      printsPlaywright,
      printsConfig.script
    )
  }

  await printsPlaywright.context.desktop.close();
  await printsPlaywright.context.mobile.close();
  await printsPlaywright.browser.close();
}