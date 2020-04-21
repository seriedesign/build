const path = require('path');
const fs = require('fs');
const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const sass = require('gulp-sass');
const browserSync = require('browser-sync').create();

const sendLiquid = require('./sendLiquid');
const sendAssets = require('./sendAssets');

const argv = require('yargs').argv;
const current_project = argv.store;
const drop = argv.drop;
const current_project_drop = drop ? drop : argv.store;

const { modules } = require(`../${ current_project }/dependencies`);

//const output_folder = `../../Dropbox/vnda_stg_${ current_project_drop }`;
const output_folder = `../${ current_project }/dist`;
const root_stories = path.basename(path.resolve(__dirname, '../'));


function serve() {
  browserSync.init({
    proxy: `https://${ current_project }.vnda.dev`,
    reloadDelay: 1000,
    reloadDebounce: 1000
  })
}

const srcLiquids = gulp.watch(`../${ current_project }/src/liquids/**/*.liquid`);
const srcAssets = gulp.watch(`../${ current_project }/src/assets/sass/**/*.scss`);

function sendLiquidsToDist(file, stats) {
  console.log('Update liquid file to /dist:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/src/liquids` })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }/vnda-liquid`))
    //.pipe(sendLiquid())
    //.pipe(browserSync.stream())
}

function sendAssetsToDist(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src(`../${ current_project }/src/assets/sass/**/*.scss`, { base: `../${ current_project }/src/assets/sass` })
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(`../${ current_project }/src/assets/stylesheets`))
    .pipe(gulp.dest(`../${ current_project }/dist/vnda-stg-assets-us/stylesheets`))
    //.pipe(sendAssets())
}

function watchFiles() {
  srcLiquids.on('change', sendLiquidsToDist)
  srcAssets.on('change', sendAssetsToDist)
}


exports.default = gulp.parallel(watchFiles);