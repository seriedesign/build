import yargs from 'yargs';
import { dirname } from 'path'

let storeInfos = yargs(process.argv).argv;

storeInfos.path = dirname(storeInfos._[1].replace('build', storeInfos.store))

export default storeInfos;