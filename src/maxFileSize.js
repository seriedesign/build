const through = require('through2');

module.exports = function (stats) {
  return through.obj(function (file, encoding, callback) {

    var exceedsSize = false;

    if (file && stats) {
      var exceedsSize = (stats.size * 0.000001) > 2 ? true : false
    }

    if (exceedsSize) {
      throw new Error('Opa! Esse arquivo possui mais de 2mb:', file.path);
    }

    callback(null, file);
  });
}
