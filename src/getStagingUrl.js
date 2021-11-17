const argv = require('yargs').argv;
const storeHost = argv.store;
const liquidVersion = argv.liquid?.toString() || '4';
const currentBranch = argv.branch?.replace('/', '-') || 'main';
const defaultBranchs = ['master', 'main', 'develop'];
const isNewBranch = !defaultBranchs.some(branch => currentBranch.includes(branch));

let url = '';

if (liquidVersion.includes('2')) {
  url = `vnda_stg_${ storeHost }/`;

  if (isNewBranch) {
    url = url.replace('/', '') + `_${ currentBranch }/`;
  }

} else {
  url = `${ storeHost }.vnda.dev/`;

  if (isNewBranch) {
    url = currentBranch + `.${ url }`;
  }
}

module.exports = url;
