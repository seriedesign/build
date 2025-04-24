import fs from 'fs';
import path from 'path';

export default async function processConfig(storePath) {
  const printsConfig = { docs: {} }
  
  const files = await fs.promises.readdir(`${storePath}/docs`);
  for (const file of files) {

    let isDir = fs.statSync(`${storePath}/docs/${file}`).isDirectory();
    if (isDir) {
      const subFiles = await fs.promises.readdir(`${storePath}/docs/${file}`);
      printsConfig.docs[file] = subFiles;
    }

    let isJs = path.extname(file) === '.js';
    if (isJs) {
      printsConfig.script = path.join(storePath, 'docs', file);
    }
  }

  return printsConfig
}