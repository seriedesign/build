const es = require('event-stream');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const argv = require('yargs').argv;
const storeHost = argv.store;
const debug = Boolean(argv.debug) || false;
const upload = require('./api/liquid')

const { s3DistPath } = require('./getStagingUrl');

const AWS = require('aws-sdk');
// AWS.config.loadFromPath('./config.example.json');
const s3 = new AWS.S3();

module.exports = function () {
  return es.map(async function (file, callback) {

    const normalizePath = path
      .resolve(__dirname, `../../${storeHost}`)
      .split(path.sep)
      .join('/');

    const pathFile = file.path
      .split(path.sep)
      .join('/')
      .replace(`${normalizePath}/dist/`, s3DistPath);

    const buffer = file.contents;

    const fileType = path.extname(file.path);

    let ContentTypeFile = 'text/plain';

    switch (fileType) {
      case '.js':
        ContentTypeFile = 'text/javascript';
        break;
      case '.css':
        ContentTypeFile = 'text/css';
        break;
      case '.json':
        ContentTypeFile = 'application/json';
        break;
      case '.gif':
        ContentTypeFile = 'image/gif';
        break;
      case '.jpg':
        ContentTypeFile = 'image/jpeg';
        break;
      case '.png':
        ContentTypeFile = 'image/png';
        break;
      case '.svg':
        ContentTypeFile = 'image/svg+xml';
        break;
      case '.html':
        ContentTypeFile = 'text/html';
        break;
      case '.ico':
        ContentTypeFile = 'image/x-icon';
        break;
    }

    const arrayIsEqual = ['', '.', ' '];
    const isEqual = arrayIsEqual.some((string) => pathFile == string);

    const arrayTestRegex = [
      /^\/home\//,
      /^\/Users\//,
      /^\C:\//,
      /^\C:\\/,
      /^\/mnt\/c\/Users\//,
      /^\/c\/Users\//,
    ];
    const testRegex = arrayTestRegex.some((regex) => regex.test(pathFile));

    // console.log(pathFile)
    // console.log("isEqual", isEqual, !isEqual)
    // console.log("testRegex", testRegex)
    // console.log(pathFile)

    if (!isEqual && !testRegex) {

      const outputFolder = path.resolve(`../${storeHost}/dist`);
      
      console.log(pathFile)

      let file_data = {
        path: pathFile.replace(`${outputFolder}/`, ''),
        body: fs.readFileSync(file, { encoding: 'utf-8' })
      }

      const json_data = JSON.stringify(file_data)
      await upload(json_data)
    }

    callback(null, file);
  });
};
