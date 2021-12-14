const through = require('through2');
const argv = require('yargs').argv;
const noCompressMode = Boolean(argv.nocompressmode) || false;
const regexInline = /<link\s.*(inline).*>/gm;
const regexStylesheetsFilter = /<link\s.*href\=\"(\/.*\.css)\".*>/;

module.exports = function (stats) {
  return through.obj(function (file, encoding, callback) {

    let fileContent = file.contents.toString('utf8');

    if (fileContent.includes('../assets/stylesheets/')) {
      fileContent = fileContent.replaceAll('href="../assets/stylesheets/', 'href="')
      let newContent = Buffer.from(fileContent);
      file.contents = newContent;
    }

    if (noCompressMode && regexInline.test(fileContent)) {
      const filePath = fileContent.match(regexStylesheetsFilter)[1]?.replace('/', '');
      fileContent = fileContent.replaceAll(' inline', '');
      fileContent = fileContent.replaceAll(`/${ filePath }`, `{{ '${ filePath }' | stylesheet_path }}`);
      let newContent = Buffer.from(fileContent);
      file.contents = newContent;
    }

    callback(null, file);
  });
}
