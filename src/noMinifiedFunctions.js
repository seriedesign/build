const argv = require('yargs').argv;
const storeHost = argv.store;
const gulp = require('gulp');
const sync = require('./sync');
const { pathsNoMinified } = require('./pathsNoMinified.js');
const maxFileSize = require('./maxFileSize');

module.exports = {
  noMinifyJavascriptsFiles: function () {
    return gulp
      .src(pathsNoMinified.javascripts.src)
      .pipe(gulp.dest(pathsNoMinified.javascripts.dist))
      .pipe(sync());
  },

  noMinifyCustomStylesheetsFiles: function () {
    return gulp
      .src(pathsNoMinified.customStylesheets.src)
      .pipe(gulp.dest(`${pathsNoMinified.customStylesheets.dist}`))
      .pipe(sync());
  },

  noMinifyStylesheetsFiles: function () {
    return gulp
      .src(pathsNoMinified.stylesheets.src)
      .pipe(gulp.dest(`${pathsNoMinified.stylesheets.dist}`))
      .pipe(sync());
  },

  noMinifyLiquidsFiles: function () {
    return gulp
      .src(pathsNoMinified.liquids.src)
      .pipe(gulp.dest(pathsNoMinified.liquids.dist))
      //.pipe(sync());
  },

  noMinifyFonts: function (file, stats) {
    return gulp
      .src(pathsNoMinified.fonts.src)
      .pipe(maxFileSize(stats))
      .pipe(gulp.dest(pathsNoMinified.fonts.dist))
      .pipe(sync());
  },

  noMinifyImages: function (file, stats) {
    return gulp
      .src(pathsNoMinified.images.src)
      .pipe(maxFileSize(stats))
      .pipe(gulp.dest(pathsNoMinified.images.dist))
      .pipe(sync());
  },

  noMinifyJson: function () {
    return gulp
      .src(pathsNoMinified.json.src)
      .pipe(gulp.dest(pathsNoMinified.json.dist))
      .pipe(sync());
  },

  noMinifyFavicon: function () {
    return gulp
      .src(pathsNoMinified.favicon.src)
      .pipe(gulp.dest(pathsNoMinified.favicon.dist))
      .pipe(sync());
  },

  noMinifyHtml: function () {
    return gulp
      .src(pathsNoMinified.html.src)
      .pipe(gulp.dest(pathsNoMinified.html.dist))
      .pipe(sync());
  },

  packageJson: function () {
    return gulp
      .src(`../${storeHost}/package.json`)
      .pipe(gulp.dest(`../${storeHost}/dist/noMinifiedFolder`))
      .pipe(sync());
  },

  dependencies: function () {
    return gulp
      .src(`../${storeHost}/dependencies.js`)
      .pipe(gulp.dest(`../${storeHost}/dist/noMinifiedFolder`))
      .pipe(sync());
  },

  screenshots: function () {
    return gulp
      .src(`../${storeHost}/screenshots.js`)
      .pipe(gulp.dest(`../${storeHost}/dist/noMinifiedFolder`))
      .pipe(sync());
  },

  readme: function () {
    return gulp
      .src(`../${storeHost}/README.md`)
      .pipe(gulp.dest(`../${storeHost}/dist/noMinifiedFolder`))
      .pipe(sync());
  },
};
