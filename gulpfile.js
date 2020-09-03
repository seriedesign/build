const path = require('path');
const gulp = require('gulp');

const inlinesource = require('gulp-inline-source');

const terser = require('gulp-terser');
const webpack = require('webpack-stream');

const sass = require('gulp-sass');
sass.compiler = require('sass');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');

const browserSync = require('browser-sync').create();
const sync = require('./modules/sync');
const syncDependencies = require('./modules/syncDependencies');

// Evento para excluir arquivos no S3 quando são excluídos no repositório, inconcluído por enquanto
//const delFile = require('./modules/delete.js');

// Módulo para verificar arquivos com mais de 2MB, impedindo o envio de arquivos grandes (fontes e imagens)
const maxFileSize = require('./modules/maxFileSize');

// Configuração do Browsersync
const serve = require('./modules/serve.js');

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
    src: `../${ current_project }/assets/images/**/*.{png,jpg,svg,jpeg,gif}`,
    dist: `${ output_folder }/public/images`
  },
  fonts: {
    src: `../${ current_project }/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`,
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


function logFileUpdated(file) {
  return console.log('Updated file: ', '\x1b[36m', file, '\x1b[0m')
}

const liquidOptions = {
  rootpath: paths.stylesheets.dist,
  ignore: [
    'script'
  ]
}

function liquids(file, stats) {
  logFileUpdated(file)
  return gulp.src(file, { base: `../${ current_project }/liquids` })
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync())
}

function compileAllLiquids(file, stats) {
  return gulp.src(paths.liquids.src)
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync())
}

function liquidsInline(file, stats) {
  logFileUpdated(file)
  return gulp.src(`../${ current_project }/liquids/*.liquid`)
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync())
}

function html(file, stats) {
  return gulp.src(file)
    .pipe(gulp.dest(paths.html.dist))
    .pipe(sync())
}

function stylesheets(file){
  return gulp.src(paths.stylesheets.src)
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(paths.stylesheets.dist))
    .pipe(sync())
}

function javascripts(file) {
  let filename = path.basename(file);
  return gulp.src(file)
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString())
      })
    .pipe(webpack({
      //watch: true,
      mode: 'production',
      output: {
        filename: filename
      }
    }))
    .pipe(gulp.dest(paths.javascripts.dist))
    .pipe(sync())
}

function fonts() {
  return gulp.src(file)
    .pipe(gulp.dest(paths.fonts.dist))
    .pipe(sync())
}

function compileAllFonts() {
  return gulp.src(`../${ current_project }/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`)
    .pipe(gulp.dest(paths.fonts.dist))
    .pipe(sync())
}

function images(file, stats) {
  if (file && stats) {
    let exceedsSize = maxFileSize(stats)
  } else {
    let exceedsSize = false;
  }

  if (exceedsSize) {
    console.log('This file is larger than 2mb!', '\x1b[33m', file, '\x1b[0m')
  } else {
    logFileUpdated(file)
    return gulp.src(paths.images.src)
      .pipe(gulp.dest(paths.images.dist))
      .pipe(sync())
  }
}

function compileAllImages() {
  return gulp.src(paths.images.src)
    .pipe(gulp.dest(paths.images.dist))
    .pipe(sync())
}

function json(file) {
  logFileUpdated(file)
  return gulp.src(paths.json.src)
    .pipe(gulp.dest(paths.json.dist))
    .pipe(sync())
}

function favicon(file) {
  logFileUpdated(file)
  return gulp.src(paths.favicon.src)
    .pipe(gulp.dest(paths.favicon.dist))
    .pipe(sync())
}


// Função para compilar todos os arquivos, inativa por enquanto
const seriesAll = gulp.series(
  stylesheets,
  javascripts,
  images,
  fonts,
  json,
  favicon,
  liquids,
  html
)


function watchFiles() {

  console.log('Sincronizando...')

  gulp.watch(paths.liquids.src).on('change', liquids)
  gulp.watch(paths.html.src).on('change', html)

  gulp.watch(paths.stylesheets.src).on('change', gulp.series(stylesheets, liquidsInline))

  gulp.watch(paths.javascripts.src, {  
    awaitWriteFinish: {
      stabilityThreshold: 300,
      pollInterval: 100
    }
  }).on('change', javascripts)

  gulp.watch(paths.fonts.src).on('change', fonts)
  gulp.watch(paths.images.src).on('change', images)
  gulp.watch(paths.json.src).on('change', json)
  gulp.watch(paths.favicon.src).on('change', favicon)

  gulp.watch(paths.dependencies.src).on('change', syncDependencies)
  
  gulp.watch(paths.fonts.src).on('add', fonts)
  gulp.watch(paths.images.src).on('add', images)
  gulp.watch(paths.favicon.src).on('add', favicon)
  
  // gulp.watch(`${ output_folder }/**/*`).on('change', function(file){
  //   console.log(file, 'atualizou... evento')
  //   return gulp.src(file)
  //     .pipe(sync())
  // })
}


//exports.default = gulp.parallel(serve)
//exports.default = gulp.parallel(seriesAll, syncDependencies, watchFiles)
exports.default = gulp.parallel(compileAllLiquids, compileAllImages, compileAllFonts, favicon, watchFiles, syncDependencies)
