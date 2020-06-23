const path = require('path');
const fs = require('fs');
const through = require('through2');
const sass = require('sass');

const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = path.resolve(`../../${ current_project }/dist`);


module.exports = function () {
  return through.obj(function (file, encoding, callback) {

    console.log(file.path)

    sass.render({ 
      file: file.path, 
      outFile: `${ output_folder }/public/stylesheets`
    }, function(error, result) { // node-style callback from v3.0.0 onwards
      if(!error){
        // No errors during the compilation, write this result on the disk
        console.log(result)
        fs.writeFile(`${ output_folder }/public/stylesheets`, result.css, function(err){
          if(!err){
            //file written on disk
          }
        });
      }
    });

    callback(null, file);
  });
}
