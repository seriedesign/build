const through = require('through2');
const path = require('path');
const crypto = require('crypto');

const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = `../${ current_project }/dist`;

const AWS = require('aws-sdk');
const s3 = new AWS.S3();


module.exports = function () {
  return through.obj(function (file, encoding, callback) {
    var normalizePath = path.resolve(__dirname, `../${ current_project }`).split(path.sep).join('/');
    var pathFileBucketAssets = file.path.split(path.sep).join('/').replace(`${ normalizePath }/dist/public/`, `${ current_project }/`);
    var pathFileBucketLiquid = file.path.split(path.sep).join('/').replace(`${ normalizePath }/dist/public/`, `vnda_stg_${ current_project }/public/`);
    var buffer = file.contents;

    var fileType = path.extname(file.path);

    var ContentTypeFile;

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

    console.log(fileType, ContentTypeFile)
  
    var paramsBucketAssets = {
      Body: buffer, 
      Bucket: 'vnda-stg-assets-us', 
      Key: pathFileBucketAssets,
      ETag: crypto.createHash('md5').update(buffer).digest('hex'),
      ContentType: ContentTypeFile
    };    
    
    var paramsBucketLiquid = {
      Body: buffer, 
      Bucket: 'vnda-liquid', 
      Key: pathFileBucketLiquid,
      ETag: crypto.createHash('md5').update(buffer).digest('hex'),
      ContentType: ContentTypeFile
    };

    //console.log(paramsBucketAssets, paramsBucketLiquid)

    s3.upload(paramsBucketAssets, function(err, data) {
      if (err) console.log(err, err.stack);
      else     console.log(data, `File uploaded successfully at ${ data.Location }`)
    });

    s3.upload(paramsBucketLiquid, function(err, data) {
      if (err) console.log(err, err.stack);
      else     console.log(data, `File uploaded successfully at ${ data.Location }`)
    });

    callback(null, file);
  });
}