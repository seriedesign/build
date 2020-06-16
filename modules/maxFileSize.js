module.exports = function (stats) {
  return (stats.size * 0.0001) > 2 ? true : false
}