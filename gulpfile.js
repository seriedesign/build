const { exec, spawn } = require('child_process');
const path = require('path');
const https = require('https');
const fs = require('fs');
const gulp = require('gulp');
const del = require('del');
const using = require('gulp-using');

const inlinesource = require('gulp-inline-source');

const terser = require('gulp-terser');
const webpack = require('webpack-stream');
const named = require('vinyl-named');

const sass = require('gulp-sass');
sass.compiler = require('sass');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const removeSourcemaps = require('gulp-remove-sourcemaps');

const browserSync = require('browser-sync').create();
const sync = require('./src/sync');
const syncDependencies = require('./src/syncDependencies');
const replaceInlineSource = require('./src/replaceInlineSource');

// Evento para excluir arquivos no S3 quando são excluídos no repositório, inconcluído por enquanto
//const delFile = require('./src/delete.js');

// Módulo para verificar arquivos com mais de 2MB, impedindo o envio de arquivos grandes (fontes e imagens)
const maxFileSize = require('./src/maxFileSize');

// Configuração do Browsersync
const serve = require('./src/serve.js');

const argv = require('yargs').argv;
const storeHost = argv.store;
const liquidVersion = argv.liquid;
const currentBranch = argv.branch;
const hashBranch = argv.hash;

// console.log(`Staging da branch: ${ storeHost }-${ hashBranch }.vnda.dev/ \n Branch atual: ${ currentBranch }`);

const s3DistPath = liquidVersion.toString().includes('2') ? `vnda_stg_${ storeHost }/` : `${ storeHost }.vnda.dev/`;
const outputFolder = path.resolve(`../${ storeHost }/dist`);

const paths = {
  dependencies: {
    src: `../${ storeHost }/dependencies.js`
  },
  stylesheets: {
    src: `../${ storeHost }/assets/sass/**/*.scss`,
    dist: `${ outputFolder }/public/stylesheets`
  },
  javascripts: {
    src: `../${ storeHost }/assets/javascripts/*.js`,
    dist: `${ outputFolder }/public/javascripts`
  },
  images: {
    src: [
      `../${ storeHost }/assets/images/**/*.{png,jpg,jpeg,gif,svg,ico,xml,json}`,
      `!../${ storeHost }/assets/images/prints/*.png`
    ],
    dist: `${ outputFolder }/public/images`
  },
  fonts: {
    src: `../${ storeHost }/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`,
    dist: `${ outputFolder }/public/fonts`
  },
  json: {
    src: `../${ storeHost }/assets/*.json`,
    dist: `${ outputFolder }/public`
  },
  favicon: {
    src: `../${ storeHost }/assets/*.ico`,
    dist: `${ outputFolder }/public`
  },
  liquids: {
    src: `../${ storeHost }/liquids/**/*.liquid`,
    dist: `${ outputFolder }`
  },
  html: {
    src: `../${ storeHost }/liquids/**/*.html`,
    dist: `${ outputFolder }`
  }
}

if (!s3DistPath || s3DistPath == '' || s3DistPath == ' ') {
  throw new Error('Ops! Algo deu errado com as variáveis...');
}

function logFileUpdated(file) {
  //return console.log('Updated file: ', '\x1b[36m', file, '\x1b[0m')
}

const liquidOptions = {
  rootpath: paths.stylesheets.dist,
  ignore: [
    'script'
  ]
};

function liquids(file, stats) {
  logFileUpdated(file)
  return gulp.src(file, { base: `../${ storeHost }/liquids` })
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync())
}

function liquidsInline() {
  return gulp.src(paths.liquids.src)
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync())
}

function compileAllLiquids() {
  return gulp.src(paths.liquids.src)
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(paths.liquids.dist))
}

function compileAllHtml() {
  return gulp.src(paths.html.src)
    .pipe(gulp.dest(paths.html.dist))
}

function html(file, stats) {
  return gulp.src(file)
    .pipe(gulp.dest(paths.html.dist))
    .pipe(sync())
}

function stylesheets(cb) {
  return gulp.src([paths.stylesheets.src, `!../${ storeHost }/assets/sass/**/_*.scss`])
    .pipe(sass.sync({ includePaths: [`../${ storeHost }/assets/sass`] }).on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(paths.stylesheets.dist))
    // .pipe(using())
    .pipe(sync())
    .on('end', cb)
    // .pipe(browserSync.stream())
}

function compileAllStylesheets() {
  return gulp.src(paths.stylesheets.src)
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(paths.stylesheets.dist))
}

function compileAllMinifiedStylesheets() {
  return gulp.src(`../${ storeHost }/assets/stylesheets/**/*.css`)
    .pipe(gulp.dest(paths.stylesheets.dist))
}

function javascripts(file) {
  let filename = path.basename(file);

  if (filename.includes('.min.js')) {
    return gulp.src(file)
      .pipe(gulp.dest(paths.javascripts.dist))
      .pipe(sync())
  } else {
    return gulp.src(file)
      .pipe(terser())
        .on('error', function(err) {
          console.error('Error in js task', err.toString())
        })
      .pipe(webpack({
        mode: 'production',
        output: {
          filename: filename
        },
        stats: 'minimal',
        devtool: 'none'
      }))
      .pipe(gulp.dest(paths.javascripts.dist))
      .pipe(sync())
  }
}

function compileAllMinifiedJavascripts() {
  return gulp.src(`../${ storeHost }/assets/javascripts/*.min.js`)
    .pipe(gulp.dest(paths.javascripts.dist))
}

function compileAllJavascripts() {
  return gulp.src(`../${ storeHost }/assets/javascripts/!(*.min).js`)
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString())
      })
    .pipe(named())
    .pipe(webpack({
      mode: 'production',
      stats: 'minimal',
      devtool: 'none'
    }))
    .pipe(gulp.dest(paths.javascripts.dist))
}

function compileAllFonts() {
  return gulp.src(`../${ storeHost }/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`)
    //.pipe(maxFileSize())
    .pipe(gulp.dest(paths.fonts.dist))
}

function fonts(file, stats) {
  logFileUpdated(file)
  return gulp.src(file)
    .pipe(maxFileSize(stats))
    .pipe(gulp.dest(paths.fonts.dist))
    .pipe(sync())
}

function images(file, stats) {
  logFileUpdated(file)
  return gulp.src(file, { base: `../${ storeHost }/assets/images` })
    // .pipe(using())
    .pipe(maxFileSize(stats))
    .pipe(gulp.dest(paths.images.dist))
    .pipe(sync())
}

function compileAllImages() {
  return gulp.src(paths.images.src)
    // .pipe(using())
    //.pipe(maxFileSize())
    .pipe(gulp.dest(paths.images.dist))
}

function json(file) {
  logFileUpdated(file)
  return gulp.src(file, { base: `../${ storeHost }/assets` })
    .pipe(gulp.dest(paths.json.dist))
    .pipe(sync())
}

function compileAllJson() {
  return gulp.src(paths.json.src)
    .pipe(gulp.dest(paths.json.dist))
}

function favicon(file) {
  logFileUpdated(file)
  return gulp.src(file, { base: `../${ storeHost }/assets` })
    .pipe(gulp.dest(paths.favicon.dist))
    .pipe(sync())
}

function compileAllFavicon() {
  return gulp.src(paths.favicon.src)
    .pipe(gulp.dest(paths.favicon.dist))
}

function syncEnvironment(cb) {
  exec(`aws s3 sync ${ outputFolder }/ s3://vnda-liquid/${ s3DistPath } --delete --exclude "public/images/prints/*"`, (error, stdout, stderr) => {
    if (error) {
      console.error(`exec error: ${error}`);
      return;
    }
    console.log(stdout);
    console.error(stderr);
  })
  if (typeof cb == 'function') {
    cb()
  }
}

function clearDist(cb) {
  del.sync(`${ outputFolder }`, { force: true })
  cb()
}

const parallelAll = gulp.parallel(
  compileAllMinifiedStylesheets,
  compileAllJavascripts,
  compileAllMinifiedJavascripts,
  compileAllImages,
  compileAllFonts,
  compileAllJson,
  compileAllFavicon,
  compileAllLiquids,
  compileAllHtml,
  syncDependencies,
);

const seriesAll = gulp.series(
  compileAllStylesheets,
  parallelAll,
  syncEnvironment,
  vndaJs
);

const syncAll = gulp.series(
  clearDist,
  seriesAll
);

const build = gulp.series(
  compileAllStylesheets,
  parallelAll
);

function watchFiles() {

  if (liquidVersion.toString().includes('2')) {
    console.log(`Sincronizando o staging: https://${ storeHost }.vnda.com.br/`)
  } else {
    console.log(`Sincronizando o staging: https://${ storeHost }.vnda.dev/`)
  }

  gulp.watch(paths.liquids.src).on('change', liquids)
  gulp.watch(paths.html.src).on('change', html)

  gulp.watch(paths.stylesheets.src).on('change', (file) => {
    stylesheets(liquidsInline)
  })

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

  gulp.watch(paths.dependencies.src).on('change', () => {
    syncDependencies()
    syncEnvironment()
  })
  
  gulp.watch(paths.fonts.src).on('add', fonts)
  gulp.watch(paths.images.src).on('add', images)
  gulp.watch(paths.favicon.src).on('add', favicon)
}

function vndaJs(cb) {
  let url = 'https://d26jr4bexhgh39.cloudfront.net/common/javascripts/vnda.min.js';

  let download = function(url, dest, cb) {
    let file = fs.createWriteStream(dest);
    https.get(url, function(response) {
      response
      .pipe(file)
      
      gulp.src(dest)
        .pipe(removeSourcemaps())
        .pipe(gulp.dest(paths.javascripts.dist))
        .pipe(sync())

      file.on('finish', function() {
        file.close(cb);
      });
    });
  }

  download(url, paths.javascripts.dist + '/vnda.min.js')
  cb()
}

exports.getVndaJs = vndaJs
exports.default = watchFiles
exports.sync = syncAll
exports.build = build
