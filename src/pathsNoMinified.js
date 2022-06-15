const path = require('path');
const argv = require('yargs').argv;
const storeHost = argv.store;
const {
  stylesheetsPath,
  customStylesheetsPath,
  javascriptsPath,
  imagesPath,
  fontsPath,
  jsonPath,
  liquidsPath,
  htmlPath,
  faviconPath,
} = require('./paths.js');
const noMinifiedFolder = path.resolve(`../${storeHost}/dist/noMinifiedFolder`);

module.exports.pathsNoMinified = {
  stylesheets: stylesheetsPath(noMinifiedFolder),
  customStylesheets: customStylesheetsPath(noMinifiedFolder),
  javascripts: javascriptsPath(noMinifiedFolder),
  images: imagesPath(noMinifiedFolder),
  fonts: fontsPath(noMinifiedFolder),
  json: jsonPath(noMinifiedFolder),
  favicon: faviconPath(noMinifiedFolder),
  liquids: liquidsPath(noMinifiedFolder),
  html: htmlPath(noMinifiedFolder),
};
