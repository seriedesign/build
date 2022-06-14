const through = require('through2');
const argv = require('yargs').argv;
const noCompressMode = argv.nocompressmode?.toLowerCase() == 'true';
const regexInline =
  /(<link\s.*href\=\")\/?(.*\.css)(\".*)(\s?inline)\s?(.*>)/gm;

module.exports = function (stats) {
  return through.obj(function (file, encoding, callback) {
    let fileContent = file.contents.toString('utf8');

    if (fileContent.includes('../assets/stylesheets/')) {
      fileContent = fileContent.replaceAll(
        'href="../assets/stylesheets/',
        'href="'
      );
      let newContent = Buffer.from(fileContent);
      file.contents = newContent;
    }

    if (noCompressMode && regexInline.test(fileContent)) {
      fileContent = fileContent.replaceAll(
        regexInline,
        (match, p1, p2, p3, p4, p5) =>
          `${p1}{{ '${p2}' | stylesheet_path }}${p3}${p5}`
      );
      let newContent = Buffer.from(fileContent);
      file.contents = newContent;
    }

    callback(null, file);
  });
};
