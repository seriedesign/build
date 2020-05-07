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
      var pathFile = file.path.split(path.sep).join('/').replace(`${ normalizePath }/dist/vnda-stg-assets-us/`, `${ current_project }/`);
      var buffer = file.contents;
    
      var params = {
        Body: buffer, 
        Bucket: 'vnda-stg-assets-us', 
        Key: pathFile,
        ETag: crypto.createHash('md5').update(buffer).digest('hex'),
        ContentType: 'text/css'
      };
  
      console.log(params)

      s3.upload(params, function(err, data) {
        if (err) console.log(err, err.stack);
        else     console.log(data, `File uploaded successfully at ${ data.Location }`)
      });

      callback(null, file);
  });
}