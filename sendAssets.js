const through = require('through2');
const path = require('path');

const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = `../${ current_project }/dist`;

const AWS = require('aws-sdk');
const s3 = new AWS.S3();


module.exports = function () {
  // return a `through2` stream for `pipe()` compatibility at the node level
  return through.obj(function (file, encoding, callback) {
    // 1. clone new vinyl file for manipulation
    // (See https://github.com/wearefractal/vinyl for vinyl attributes and functions)
    // 2. set new contents
    // * contents can only be a Buffer, Stream, or null
    // * This allows us to modify the vinyl file in memory and prevents the need to write back to the file system.


      var normalizePath = path.resolve(__dirname, `../${ current_project }`).split(path.sep).join('/');
      var pathFile = file.path.split(path.sep).join('/').replace(`${ normalizePath }/dist/vnda-stg-assets-us/`, `${ current_project }/`);
      var buffer = file.contents;
    
      var params = {
        Body: buffer, 
        Bucket: 'vnda-stg-assets-us', 
        Key: pathFile
      };
  
      console.log(params)

      /* s3.upload(params, function(err, data) {
        if (err) console.log(err, err.stack);
        else     console.log(data, `File uploaded successfully at ${ data.Location }`)
      }); */

      callback(null, file);
  });
}