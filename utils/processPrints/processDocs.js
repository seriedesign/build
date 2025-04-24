import fs from 'fs';
import path from 'path';
import pageSwitch from './playwrightActions/pageSwitch.js';
import pageScreenshot from './playwrightActions/pageScreenshot.js';

export default async function processDocs(storePath, docPath, docFiles, playwright, script) {
  for (const file of docFiles) {

    let isUrl = file === '.url';
    if (isUrl) {
      const url = fs.readFileSync(`${storePath}/docs/${docPath}/${file}`, 'utf8').trim();
      await pageSwitch(playwright, url, script);
    }

    let isMd = path.extname(file) === '.md';
    if (isMd) {
      const md = fs.readFileSync(`${storePath}/docs/${docPath}/${file}`, 'utf8');
      await pageScreenshot(playwright, md, file, docPath, storePath);
    }
  }
}