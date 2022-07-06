const argv = require('yargs').argv;
const storeHost = argv.store;
const liquidVersion = argv.liquid?.toString() || '4';

let s3DistPath = '';
let stagingUrl = '';

const preview = argv.preview && argv.preview.toLowerCase();

if (liquidVersion.includes('2')) {
  s3DistPath = `vnda_stg_${storeHost}/`;
  stagingUrl = `https://${storeHost}.vnda.com.br`;
} else {
  s3DistPath = `${storeHost}.vnda.dev/`;
  stagingUrl = `https://${storeHost}.vnda.dev`;
}

if (preview && !/%.+%/.test(preview)) {
  s3DistPath = `${s3DistPath}previews/${preview}/`;
  const previewStagingUrl = stagingUrl.replace(/^(http|https):\/\//, "")
  stagingUrl = `https://${preview}--${previewStagingUrl}`;
}

module.exports = { s3DistPath, stagingUrl };
