const path = require('path');
const fs = require('fs');
const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const sass = require('gulp-sass');
sass.compiler = require('sass');
const browserSync = require('browser-sync').create();

const sync = require('./modules/sync');
const syncDependencies = require('./modules/syncDependencies');

const del = require('./modules/delete.js');

const maxFileSize = require('./modules/maxFileSize');

const serve = require('./modules/serve.js');
const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = path.resolve(`../${ current_project }/dist`);

const srcLiquids = gulp.watch(`../${ current_project }/liquids/**/*.liquid`);
const srcHtml = gulp.watch(`../${ current_project }/liquids/**/*.html`);
const srcStylesheets = gulp.watch(`../${ current_project }/assets/sass/**/*.scss`);
const srcJavascripts = gulp.watch(`../${ current_project }/assets/javascripts/**/*.js`);
const srcFonts = gulp.watch(`../${ current_project }/assets/fonts`);
const srcImages = gulp.watch(`../${ current_project }/assets/images`);
const srcJson = gulp.watch(`../${ current_project }/assets/*.json`);
const srcFavicon = gulp.watch(`../${ current_project }/assets/*.ico`);
const srcAssets = gulp.watch([
  `../${ current_project }/dist/public/stylesheets/**/*.css`, 
  `../${ current_project }/dist/public/javascripts/**/*.js`, 
  `../${ current_project }/assets/javascripts/**/*.js`, 
  `../${ current_project }/assets/fonts`, 
  `../${ current_project }/assets/images`, 
  `../${ current_project }/assets/*.json`,
  `../${ current_project }/assets/*.ico`
]);
const srcDependencies = gulp.watch([`../${ current_project }/dependencies.js`, `../${ current_project }/package.json`]);

var liquidOptions = {
  rootpath: `${ output_folder }/public/stylesheets/`,
  ignore: [
    'script'
  ]
}

function liquids(file, stats) {
  console.log('Update liquid file to /dist:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/liquids` })
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }`))
    .pipe(sync())
}

function html(file, stats) {
  console.log('Update html file to /dist:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/liquids` })
    .pipe(gulp.dest(`${ output_folder }`))
    .pipe(sync())
}

function stylesheets(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src(`../${ current_project }/assets/sass/**/*.scss`, { base: `../${ current_project }/assets/sass` })
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(`${ output_folder }/public/stylesheets`))
    .pipe(sync())
    //.pipe(browserSync.stream())
}

function javascripts(file) {
  console.log('Transpile javascript file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets/javascripts` })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString())
      })
    .pipe(gulp.dest(`${ output_folder }/public/javascripts`))
    .pipe(sync())
    //.pipe(browserSync.stream())
}

function fonts(file, stats) {
  if (file && stats) {
    var exceedsSize = maxFileSize(stats)
  } else {
    var exceedsSize = false;
  }

  console.log(exceedsSize)

  if (exceedsSize) {
    console.log('This file is larger than 2mb!', '\x1b[33m', file, '\x1b[0m')
  } else {
    console.log('Transpile font file to /dist:', '\x1b[33m', file, '\x1b[0m')
    return gulp.src([`../${ current_project }/assets/fonts/**/*.woff2`, `../${ current_project }/assets/fonts/**/*.woff`, `../${ current_project }/assets/fonts/**/*.ttf`, `../${ current_project }/assets/fonts/**/*.otf`, `../${ current_project }/assets/fonts/**/*.eot`])
      .pipe(gulp.dest(`${ output_folder }/public/fonts`))
      .pipe(sync())
  }
}

function images(file, stats) {
  if (file && stats) {
    var exceedsSize = maxFileSize(stats)
  } else {
    var exceedsSize = false;
  }

  console.log(exceedsSize)

  if (exceedsSize) {
    console.log('This file is larger than 2mb!', '\x1b[33m', file, '\x1b[0m')
  } else {
    console.log('Transpile image file to /dist:', '\x1b[33m', file, '\x1b[0m')
    return gulp.src(file, { base: `../${ current_project }/assets/images` })
      .pipe(gulp.dest(`${ output_folder }/public/images`))
      .pipe(sync())
  }
}

function json(file) {
  console.log('Transpile json file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    .pipe(sync())
}

function favicon(file) {
  console.log('Transpile ico file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    .pipe(sync())
}

function inicialCompile() {
  var distExists = fs.existsSync(output_folder)

  if (distExists) {
    //console.log('dist existe')
  } else {
    //console.log('dist não existe')
    stylesheets(srcStylesheets)
    syncDependencies(srcDependencies)
  }
}

function watchFiles() {
  srcLiquids.on('change', liquids)
  srcHtml.on('change', html)

  srcStylesheets.on('change', stylesheets)
  srcJavascripts.on('change', javascripts)
  srcFonts.on('change', fonts)
  srcImages.on('change', images)
  srcJson.on('change', json)
  srcFavicon.on('change', favicon)
  
  srcFonts.on('add', fonts)
  srcImages.on('add', images)
  srcFavicon.on('add', favicon)

  // gulp.watch(`../${ current_project }/dist/public/stylesheets/**/*.css`).on('change', function(file){
  //   console.log('evento de inline')
  //   return gulp.src(`../${ current_project }/liquids/**/*.liquid`)
  //     .pipe(inlinesource(liquidOptions))
  //       .on('error', function(err) {
  //         console.error('Error in inlineCss task', err.toString());
  //       })
  //     .pipe(gulp.dest(`${ output_folder }`))
  //     .pipe(sync())
  // })
  
  //srcLiquids.on('unlink', del)
  //srcAssets.on('unlink', del)

  srcDependencies.on('change', syncDependencies)
}



//exports.default = gulp.parallel(watchFiles, serve)
//exports.default = gulp.series(inicialCompile, gulp.parallel(watchFiles))
exports.default = gulp.parallel(watchFiles)
