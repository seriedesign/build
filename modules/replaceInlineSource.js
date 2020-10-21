const through = require('through2');

module.exports = function (stats) {
  return through.obj(function (file, encoding, callback) {

    
    let fileContent = file.contents.toString('utf8');
    
    if (fileContent.includes('../assets/stylesheets/')) {
      fileContent = fileContent.replace('href="../assets/stylesheets/', 'href="')
      let newContent = Buffer.from(fileContent);
      file.contents = newContent;
    }
    
    // console.log(file.contents)
    callback(null, file);
  });
}
