module.exports = function (stats) {
  return (stats.size * 0.000001) > 2 ? true : false
}
