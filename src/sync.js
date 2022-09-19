const es = require('event-stream');
const path = require('path');
const crypto = require('crypto');

const argv = require('yargs').argv;
const storeHost = argv.store;
const debug = Boolean(argv.debug) || false;

const { s3DistPath } = require('./getStagingUrl');

const AWS = require('aws-sdk');
// AWS.config.loadFromPath('./config.example.json');
const s3 = new AWS.S3();

module.exports = function () {
  return es.map(function (file, callback) {
    var normalizePath = path
      .resolve(__dirname, `../../${storeHost}`)
      .split(path.sep)
      .join('/');
    var pathFile = file.path
      .split(path.sep)
      .join('/')
      .replace(`${normalizePath}/dist/`, s3DistPath);
    var buffer = file.contents;

    var fileType = path.extname(file.path);

    var ContentTypeFile = 'text/plain';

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

    var params = {
      Body: buffer,
      Bucket: 'vnda-liquid',
      Key: pathFile,
      ETag: crypto.createHash('md5').update(buffer).digest('hex'),
      ContentType: ContentTypeFile,
    };

    var arrayIsEqual = ['', '.', ' '];
    var isEqual = arrayIsEqual.some((string) => pathFile == string);

    var arrayTestRegex = [
      /^\/home\//,
      /^\/Users\//,
      /^\C:\//,
      /^\C:\\/,
      /^\/mnt\/c\/Users\//,
      /^\/c\/Users\//,
    ];
    var testRegex = arrayTestRegex.some((regex) => regex.test(pathFile));

    // console.log(pathFile)
    // console.log("isEqual", isEqual, !isEqual)
    // console.log("testRegex", testRegex)
    // console.log(pathFile)

    if (!isEqual && !testRegex) {
      s3.upload(params, function (err, data) {
        if (err) console.log(err, err.stack);
        else if (debug)
          console.log(`Arquivo atualizado com sucesso em ${data.Location}`);
        //else     console.log(data, `File uploaded successfully at ${ data.Location }`)
      });
    }

    callback(null, file);
  });
};
