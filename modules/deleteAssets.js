const path = require('path');
const fs = require('fs');

const argv = require('yargs').argv;
const current_project = argv.store;

const AWS = require('aws-sdk');
const s3 = new AWS.S3();
AWS.config.loadFromPath('../config.json');

module.exports = function (file) {
  var normalizePath = path.resolve(__dirname, `../../${ current_project }`).split(path.sep).join('/');
  var pathLocalFile = path.resolve(file).split(path.sep).join('/').replace(`${ normalizePath }/assets/`, `${ normalizePath }/dist/public/`);
  var pathFileBucketLiquid = path.resolve(file).split(path.sep).join('/')
        .replace(`${ normalizePath }/assets/`, `${ current_project }.vnda.dev/public/`)
        .replace(`${ normalizePath }/dist/public/`, `${ current_project }.vnda.dev/public/`);
  var pathFileBucketAssets = path.resolve(file).split(path.sep).join('/')
        .replace(`${ normalizePath }/assets/`, `${ current_project }/`)
        .replace(`${ normalizePath }/dist/public/`, `${ current_project }/`);

  //console.log(pathLocalFile)

  if (!pathLocalFile.includes('/dist/')){
    try {
      fs.unlinkSync(pathLocalFile)
    } catch(err) {
      console.error(err)
    }
  }
  
  var paramsBucketAssets = {
    Bucket: 'vnda-stg-assets-us', 
    Key: pathFileBucketAssets
  };

  var paramsBucketLiquid = {
    Bucket: 'vnda-liquid', 
    Key: pathFileBucketLiquid
  };

  console.log(paramsBucketAssets)
  console.log(paramsBucketLiquid)

  s3.deleteObject(paramsBucketAssets, function(err, data) {
    if (err) console.log(err, err.stack)
    else     console.log(data)
  }) 

  s3.deleteObject(paramsBucketLiquid, function(err, data) {
    if (err) console.log(err, err.stack)
    else     console.log(data)
  })
}
