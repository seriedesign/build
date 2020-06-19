const path = require('path');
const fs = require('fs');

const argv = require('yargs').argv;
const current_project = argv.store;

const AWS = require('aws-sdk');
const s3 = new AWS.S3();
AWS.config.loadFromPath('./config.json');

module.exports = function (file) {
  var normalizePath = path.resolve(__dirname, `../../${ current_project }`).split(path.sep).join('/');
  var pathLocalFile = path.resolve(file).split(path.sep).join('/')
    .replace(`${ normalizePath }/assets/`, `${ normalizePath }/dist/`)
    .replace(`${ normalizePath }/liquids/`, `${ normalizePath }/dist/`);
  var pathFile = path.resolve(file).split(path.sep).join('/')
    .replace(`${ normalizePath }/liquids/`, `${ current_project }.vnda.dev/`)
    .replace(`${ normalizePath }/assets/`, `${ current_project }.vnda.dev/public/`)
    .replace(`${ normalizePath }/dist/`, `${ current_project }.vnda.dev/`);

    console.log(pathLocalFile)

  if (!pathLocalFile.includes('/dist/')){
    try {
      fs.unlinkSync(pathLocalFile)
    } catch(err) {
      console.error(err)
    }
  }
  
  var params = {
    Bucket: 'vnda-liquid', 
    Key: pathFile
  };

  console.log(params)

  // s3.deleteObject(params, function(err, data) {
  //   if (err) console.log(err, err.stack)
  //   else     console.log(data)
  // })
}
