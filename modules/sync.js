const through = require('through2');
const path = require('path');
const crypto = require('crypto');

const argv = require('yargs').argv;
const current_project = argv.store;
const liquid_version = argv.liquid;
const loglevel = argv.loglevel;

console.log(loglevel)

const s3DistPath = liquid_version.toString().includes('2') ? `vnda_stg_${ current_project }/` : `${ current_project }.vnda.com.br/`;

const AWS = require('aws-sdk');
const s3 = new AWS.S3();

// É necessário o arquivo de config apenas se não tiver o aws-cli configurado
//AWS.config.loadFromPath('./config.json');

module.exports = function () {
  return through.obj(function (file, encoding, callback) {
    var normalizePath = path.resolve(__dirname, `../../${ current_project }`).split(path.sep).join('/');
    var pathFile = file.path.split(path.sep).join('/').replace(`${ normalizePath }/dist/`, s3DistPath);
    var buffer = file.contents;

    var fileType = path.extname(file.path);

    var ContentTypeFile = 'text/plain';

    switch(fileType) {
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
      case '.ico':
        ContentTypeFile = 'image/x-icon';
        break;
    }

    // console.log(fileType, ContentTypeFile)
    
    var params = {
      Body: buffer, 
      Bucket: 'vnda-liquid', 
      Key: pathFile,
      ETag: crypto.createHash('md5').update(buffer).digest('hex'),
      ContentType: ContentTypeFile
    };

    // console.log(pathFile)

    if (!pathFile.includes('_above.css') && !pathFile.includes('main.css')) {
      s3.upload(params, function(err, data) {
        if (err) console.log(err, err.stack);
        else if (loglevel == 'info') console.log(`File uploaded successfully at ${ data.Location }`)
        //else     console.log(data, `File uploaded successfully at ${ data.Location }`)
      });
    }

    callback(null, file);
  });
}
