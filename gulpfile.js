const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const sass = require('gulp-sass');
sass.compiler = require('sass');

const syncLiquid = require('./syncLiquid');
const syncAssets = require('./syncAssets');

const maxFileSize = require('./maxFileSize');

const argv = require('yargs').argv;
const current_project = argv.store;

const { modules } = require(`../${ current_project }/dependencies`);

const output_folder = `../${ current_project }/dist`;

const srcLiquids = gulp.watch(`../${ current_project }/liquids/**/*.liquid`);
const srcStylesheets = gulp.watch(`../${ current_project }/assets/sass/**/*.scss`);
const srcJavascripts = gulp.watch(`../${ current_project }/assets/javascripts/**/*.js`);
const srcFonts = gulp.watch(`../${ current_project }/assets/fonts`);
const srcImages = gulp.watch(`../${ current_project }/assets/images`);
const srcJson = gulp.watch(`../${ current_project }/assets/*.json`);
const srcFavicon = gulp.watch(`../${ current_project }/assets/*.ico`);

function liquids(file, stats) {
  console.log('Update liquid file to /dist:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/liquids` })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }`))
    .pipe(syncLiquid())
}

function stylesheets(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src(`../${ current_project }/assets/sass/**/*.scss`, { base: `../${ current_project }/assets/sass` })
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(`../${ current_project }/assets/stylesheets`))
    .pipe(gulp.dest(`${ output_folder }/public/stylesheets`))
    .pipe(syncAssets())
}

function javascripts(file) {
  console.log('Transpile javascript file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets/javascripts` })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString())
      })
    .pipe(gulp.dest(`${ output_folder }/public/javascripts`))
    .pipe(syncAssets())
}

function fonts(file) {
  console.log('Transpile font file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src([`../${ current_project }/assets/fonts/**/*.woff2`, `../${ current_project }/assets/fonts/**/*.woff`, `../${ current_project }/assets/fonts/**/*.ttf`, `../${ current_project }/assets/fonts/**/*.otf`, `../${ current_project }/assets/fonts/**/*.eot`])
    .pipe(gulp.dest(`${ output_folder }/public/fonts`))
    .pipe(syncAssets())
}

function images(file, stats) {


  if (file && stats) {
    var exceedsSize = maxFileSize(stats)
  } else {
    var exceedsSize = false;
  }

  console.log(exceedsSize)

  console.log('Transpile image file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets/images` })
    .pipe(gulp.dest(`${ output_folder }/public/images`))
    .pipe(syncAssets())
}

function json(file) {
  console.log('Transpile json file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    .pipe(syncAssets())
}

function favicon(file) {
  console.log('Transpile ico file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    .pipe(syncAssets())
}

function watchFiles() {
  srcLiquids.on('change', liquids)
  //srcStylesheets.on('change', stylesheets)
  //srcJavascripts.on('change', javascripts)
  
  srcFonts.on('change', fonts)
  srcFonts.add(`../${ current_project }/assets/fonts`)

  srcImages.on('change', images)
  srcImages.add(`../${ current_project }/assets/images`)

  //srcJson.on('change', json)

  srcFavicon.on('change', favicon)
  srcFavicon.add(`../${ current_project }/assets/*.ico`)

  // evento de excluir
  /*gulp.watch(`../${ current_project }`).on('unlink', function(file, stats){
    console.log(file, stats)
  })*/
}


exports.default = gulp.parallel(watchFiles);