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
//const browserSync = require('browser-sync').create();
const changed =  require('gulp-changed');

const sync = require('./modules/sync');
const syncDependencies = require('./modules/syncDependencies');

const del = require('./modules/delete.js');

const maxFileSize = require('./modules/maxFileSize');

//const serve = require('./modules/serve.js');
const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = path.resolve(`../${ current_project }/dist`);


const paths = {
  dependencies: {
    src: `../${ current_project }/dependencies.js`
  },
  stylesheets: {
    src: `../${ current_project }/assets/sass/**/*.scss`,
    dist: `${ output_folder }/public/stylesheets`
  },
  javascripts: {
    src: `../${ current_project }/assets/javascripts/**/*.js`,
    dist: `${ output_folder }/public/javascripts`
  },
  images: {
    src: `../${ current_project }/assets/images`,
    dist: `${ output_folder }/public/images`
  },
  fonts: {
    src: `../${ current_project }/assets/fonts`,
    dist: `${ output_folder }/public/fonts`
  },
  json: {
    src: `../${ current_project }/assets/*.json`,
    dist: `${ output_folder }/public`
  },
  favicon: {
    src: `../${ current_project }/assets/*.ico`,
    dist: `${ output_folder }/public`
  },
  liquids: {
    src: `../${ current_project }/liquids/**/*.liquid`,
    dist: `${ output_folder }`
  },
  html: {
    src: `../${ current_project }/liquids/**/*.html`,
    dist: `${ output_folder }`
  }
}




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
    //.pipe(sync())
}

function html(file, stats) {
  console.log('Update html file to /dist:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/liquids` })
    .pipe(gulp.dest(`${ output_folder }`))
    //.pipe(sync())
}

function stylesheets(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src(paths.stylesheets.src, { since: gulp.lastRun(stylesheets) })
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(paths.stylesheets.dist))
    //.pipe(sync())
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
    //.pipe(sync())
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
      //.pipe(sync())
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
      //.pipe(sync())
  }
}

function json(file) {
  console.log('Transpile json file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    //.pipe(sync())
}

function favicon(file) {
  console.log('Transpile ico file to /dist:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(file, { base: `../${ current_project }/assets` })
    .pipe(gulp.dest(`${ output_folder }/public`))
    //.pipe(sync())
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

  gulp.watch(paths.liquids.src).on('change', liquids)
  gulp.watch(paths.html.src).on('change', html)

  gulp.watch(paths.stylesheets.src).on('change', stylesheets)
  gulp.watch(paths.javascripts.src).on('change', javascripts)
  gulp.watch(paths.fonts.src).on('change', fonts)
  gulp.watch(paths.images.src).on('change', images)
  gulp.watch(paths.json.src).on('change', json)
  gulp.watch(paths.favicon.src).on('change', favicon)

  gulp.watch(paths.dependencies.src).on('change', syncDependencies)
  
  gulp.watch(paths.fonts.src).on('add', fonts)
  gulp.watch(paths.images.src).on('add', images)
  gulp.watch(paths.favicon.src).on('add', favicon)
  

  // gulp.watch(`../${ current_project }/assets/sass/**/*`).on('change', function(file){
  //   console.log('evento inline')
  //   return gulp.src(`../${ current_project }/liquids/**/*`)
  //     .pipe(inlinesource(liquidOptions))
  //       .on('error', function(err) {
  //         console.error('Error in inlineCss task', err.toString());
  //       })
  //     .pipe(gulp.dest(`${ output_folder }`))
  // })
  
  //srcLiquids.on('unlink', del)
  //srcAssets.on('unlink', del)

  

  gulp.watch(`${ output_folder }/`).on('change', function(file){
    console.log('evento em dist', file)
    return gulp.src(file)
      .pipe(gulp.dest(`../${ current_project }/s3`))
  })
}



//exports.default = gulp.parallel(watchFiles, serve)
//exports.default = gulp.series(inicialCompile, gulp.parallel(watchFiles))
exports.default = gulp.parallel(watchFiles)
