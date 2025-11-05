import yargs from 'yargs';
import { resolve } from 'path'

let storeInfos = yargs(process.argv).argv;

const currentDir = process.cwd();
storeInfos.path = resolve(currentDir, '..', storeInfos.store);

export default storeInfos;