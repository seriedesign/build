const { exec } = require('child_process');
var spawn = require('child_process').spawn;
const path = require('path');
const https = require('https');
const fs = require('fs');
const gulp = require('gulp');
const del = require('del');
const replace = require('gulp-replace');
const uploadAsset = require('./src/api/asset');
const uploadLiquid = require('./src/api/liquid');
const inlinesource = require('gulp-inline-source');
var concat = require('gulp-concat');

const TerserPlugin = require('terser-webpack-plugin');
const webpack = require('webpack-stream');
const compiler = require('webpack');
const named = require('vinyl-named');

const sass = require('gulp-sass')(require('sass'));
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const removeSourcemaps = require('gulp-remove-sourcemaps');

const warningMessage = require('./src/warningMessage');
const gitlabSync = require('./src/gitlabSync');
const checkTokens = require('./src/checkTokens.js');
const clearPreview = require('./src/clearPreview.js');
const sync = require('./src/sync');
const syncDependencies = require('./src/syncDependencies');
const replaceInlineSource = require('./src/replaceInlineSource');
const maxFileSize = require('./src/maxFileSize');
const { s3DistPath } = require('./src/getStagingUrl');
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
  robotsPath,
  sitemapPath,
  documentationsPath,
} = require('./src/paths.js');

const argv = require('yargs').argv;
const storeHost = argv.store;
const noCompressMode = argv.nocompressmode?.toLowerCase() == 'true';
const outputFolder = path.resolve(`../${storeHost}/dist`);

const paths = {
  dependencies: {
    src: `../${storeHost}/dependencies.js`,
  },
  stylesheets: stylesheetsPath(outputFolder),
  customStylesheets: customStylesheetsPath(outputFolder),
  javascripts: javascriptsPath(outputFolder),
  images: imagesPath(outputFolder),
  fonts: fontsPath(outputFolder),
  json: jsonPath(outputFolder),
  favicon: faviconPath(outputFolder),
  documentations: documentationsPath(outputFolder),
  liquids: liquidsPath(outputFolder),
  html: htmlPath(outputFolder),
  robots: robotsPath(outputFolder),
  sitemap: sitemapPath(outputFolder)
};

if (!s3DistPath || s3DistPath == '' || s3DistPath == ' ') {
  throw new Error('Ops! Algo deu errado com as variáveis...');
}

const liquidOptions = {
  rootpath: paths.stylesheets.dist,
  ignore: ['script'],
};

function liquids(file, stats) {
  return gulp
    .src(file, { base: `../${storeHost}/liquids` })
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
    .on('error', function (err) {
      console.error('Error in inlineCss task', err.toString());
    })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync());
}

function liquidsInline() {
  return gulp
    .src([paths.liquids.src, ...paths.liquids.excludes])
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
    .on('error', function (err) {
      console.error('Error in inlineCss task', err.toString());
    })
    .pipe(gulp.dest(paths.liquids.dist))
    .pipe(sync());
}

function compileAllLiquids() {
  return gulp
    .src(paths.liquids.src)
    .pipe(replaceInlineSource())
    .pipe(inlinesource(liquidOptions))
    .on('error', function (err) {
      console.error('Error in inlineCss task', err.toString());
    })
    .pipe(gulp.dest(paths.liquids.dist));
}

function compileAllHtml() {
  return gulp.src(paths.html.src).pipe(gulp.dest(paths.html.dist));
}

function html(file, stats) {
  return gulp.src(file).pipe(gulp.dest(paths.html.dist)).pipe(sync());
}

function stylesheets(cb) {
  return (
    gulp
      .src([paths.stylesheets.src, `!../${storeHost}/assets/sass/**/_*.scss`])
      .pipe(
        sass({ includePaths: [`../${storeHost}/assets/sass`] }).on(
          'error',
          sass.logError
        )
      )
      .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function (err) {
        console.error('Error in compileSass task', err.toString());
      })
      .pipe(gulp.dest(paths.stylesheets.dist))
      .pipe(sync())
      .on('end', cb)
  ); 
}

function customStylesheets(cb) {
  return (
    gulp
      .src([paths.customStylesheets.src])
      .pipe(postcss([cssnano(), autoprefixer()]))
      .on('error', function (err) {
        console.error('Error in compileCss task', err.toString());
      })
      .pipe(gulp.dest(paths.customStylesheets.dist))
      // .pipe(using())
      .pipe(sync())
      .on('end', cb)
  );
}

function compileAllStylesheets() {
  return gulp
    .src(paths.stylesheets.src)
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([cssnano(), autoprefixer()]))
    .on('error', function (err) {
      console.error('Error in compileSass task', err.toString());
    })
    .pipe(gulp.dest(paths.stylesheets.dist));
}

function compileAllCustomStylesheets() {
  return gulp
    .src(paths.customStylesheets.src)
    .pipe(postcss([cssnano(), autoprefixer()]))
    .on('error', function (err) {
      console.error('Error in compileCss task', err.toString());
    })
    .pipe(gulp.dest(paths.customStylesheets.dist));
}

function compileAllMinifiedStylesheets() {
  return gulp
    .src(`../${storeHost}/assets/stylesheets/**/!(custom_style).css`)
    .pipe(gulp.dest(paths.stylesheets.dist));
}

function javascripts(file) {
  let filename = path.basename(file);

  if (filename.includes('.min.js')) {
    return gulp.src(file).pipe(gulp.dest(paths.javascripts.dist)).pipe(sync());
  } else {
    return (
      gulp
        .src(paths.javascripts.entryPoints)
        .pipe(named())
        .pipe(
          webpack(
            {
              mode: 'production',
              output: {
                filename: '[name].js',
                chunkFilename: '[name].js',
              },
              devtool: 'source-map',
              stats: 'minimal',
              optimization: {
                minimize: true,
                minimizer: [
                  new TerserPlugin({
                    parallel: true,
                    extractComments: false,
                    terserOptions: {
                      ecma: 5,
                      safari10: true,
                      mangle: noCompressMode ? true : false,
                      compress: noCompressMode ? false : true,
                      format: {
                        comments: false,
                      },
                    },
                  }),
                ],
              },
            },
            compiler,
            function (err, stats) {
              // console.log(stats);
            }
          )
        )
        .pipe(gulp.dest(paths.javascripts.dist))
        // .pipe(using())
        .pipe(sync())
    );
  }
}

function compileAllMinifiedJavascripts() {
  return gulp
    .src(`../${storeHost}/assets/javascripts/**/*.min.js`)
    .pipe(gulp.dest(paths.javascripts.dist));
}

function compileAllJavascripts() {
  return gulp
    .src([
      `../${storeHost}/assets/javascripts/!(*.min).js`,
      `../${storeHost}/assets/javascripts/pages/!(*.min).js`,
    ])
    .pipe(named())
    .pipe(
      webpack({
        mode: 'production',
        devtool: 'source-map',
        stats: 'minimal',
        output: {
          filename: '[name].js',
          chunkFilename: '[name].js',
        },
        optimization: {
          minimize: true,
          minimizer: [
            new TerserPlugin({
              parallel: true,
              extractComments: false,
              terserOptions: {
                ecma: 5,
                safari10: true,
                mangle: noCompressMode ? true : false,
                compress: noCompressMode ? false : true,
                format: {
                  comments: false,
                },
              },
            }),
          ],
        },
      })
    )
    .pipe(gulp.dest(paths.javascripts.dist));
}

function compileAllFonts() {
  return (
    gulp
      .src(`../${storeHost}/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`)
      .pipe(gulp.dest(paths.fonts.dist))
  );
}

function fonts(file, stats) {
  return gulp
    .src(file)
    .pipe(maxFileSize(stats))
    .pipe(gulp.dest(paths.fonts.dist))
    .pipe(sync());
}

function images(file, stats) {
  return (
    gulp
      .src(file, { base: `../${storeHost}/assets/images` })
      .pipe(maxFileSize(stats))
      .pipe(gulp.dest(paths.images.dist))
      .pipe(sync())
  );
}

function compileAllImages() {
  return (
    gulp
      .src(paths.images.src)
      .pipe(gulp.dest(paths.images.dist))
  );
}

function json(file) {
  return gulp
    .src(file, { base: `../${storeHost}/assets` })
    .pipe(gulp.dest(paths.json.dist))
    .pipe(sync());
}

function compileAllJson() {
  return gulp.src(paths.json.src).pipe(gulp.dest(paths.json.dist));
}

function compileRobots() {
  return gulp.src(paths.robots.src, { allowEmpty: true }).pipe(gulp.dest(paths.robots.dist));
}

function compileSitemap() {
  return gulp.src(paths.sitemap.src, { allowEmpty: true }).pipe(gulp.dest(paths.sitemap.dist));
}

function favicon(file) {
  return gulp
    .src(file, { base: `../${storeHost}/assets` })
    .pipe(gulp.dest(paths.favicon.dist))
    .pipe(sync());
}

async function generateTable(cb) {
  if (fs.existsSync(`../${storeHost}/generateTable.js`)){
    return exec(`node ../${storeHost}/generateTable.js`, function (err, stdout, stderr) {
      console.log(stdout);
      console.log(stderr);
      cb(err);
    });
  }
}
 
function concatDocs(cb) {
  return gulp
    .src([`${paths.documentations.src}`])
    .pipe(concat(`index.md`))
    .pipe(gulp.dest(paths.documentations.dist))
  cb()
}

async function syncDocIndex(cb){
  if (fs.existsSync(`../${storeHost}/.marprc.json`)){
    const cmd = process.platform === 'win32'? 'npx.cmd' : 'npx';

    var marp = spawn(cmd, ['marp', '-c', `../${storeHost}/.marprc.json`, `../${storeHost}/dist/public/docs/index.md`], {stdio: 'inherit'});
    return marp.on('close', function (code) {    
      cb(code);
      gulp
        .src(`../${storeHost}/dist/public/docs/index.html`)
        .pipe(replace('<body', '<body style="background:#f9f8f8;"'))
        .pipe(replace('/body>', 'script src="../docs/documentation.js"></script></body>'))
        .pipe(gulp.dest(paths.documentations.dist))

      gulp
        .src(`../${storeHost}/docs/documentation.css`)
        .pipe(gulp.dest(paths.documentations.dist))

      gulp
        .src(`../${storeHost}/docs/documentation.js`)
        .pipe(gulp.dest(paths.documentations.dist))
    }); 
  } 
}

const documentations = gulp.series(
  generateTable, 
  concatDocs,
  syncDocIndex
)

function compileAllFavicon() {
  return gulp.src(paths.favicon.src).pipe(gulp.dest(paths.favicon.dist));
}

function getFileList(dir) {
  let files = []
  const items = fs.readdirSync(dir, { withFileTypes: true })
  for (const item of items) {
    if (item.isDirectory()) {
      files = [...files, ...getFileList(`${dir}/${item.name}`)]
    } else {
      files.push(`${dir}/${item.name}`)
    }
  }

  return files
}

async function syncEnvironment(cb) {

  const tokenStatus = checkTokens('staging')
  if (!tokenStatus.ok) {
    return warningMessage(tokenStatus.message)
  }

  const files = await getFileList(outputFolder)

  for (let index = 0; index < files.length; index++) {
    const file = files[index];

    if (file.includes('noMinifiedFolder') || file.includes('index.md')) continue

    // Adiciona preview, caso tenha sido informado
    let pathName = file.replace(`${outputFolder}/`, '')
    if (argv.preview !== '') {
      pathName = `previews/${argv.preview}/${pathName}`
    }

    let file_data = { path: pathName, body: '' }

    if (file.includes('.liquid')) {
      file_data.body = fs.readFileSync(file, {encoding: 'utf-8' })
      const result = await uploadLiquid(JSON.stringify(file_data), storeHost)
      console.log(result.message)
      if (!result.ok) break
    } else {
      file_data.body = fs.readFileSync(file, {encoding: 'base64' })
      const result = await uploadAsset(JSON.stringify(file_data), storeHost)
      console.log(result.message)
      if (!result.ok) break
    }
  }

  return warningMessage(' SyncEnvironment finalizado.')
}

async function syncProduction(cb) {

  const tokenStatus = checkTokens('production')
  if (!tokenStatus.ok) {
    return warningMessage(tokenStatus.message)
  }

  if (argv.agent == 'undefined') {
    return warningMessage(` Agente não definido!\n\n Coloque corretamente a variável AGENT no arquivo .env`)
  }

  if (argv.codev1 == '' || argv.codev1 == ' ') {
    return warningMessage(' Você possui codev1 definido, porém vazio!\n\n Verifique o parâmetro no package.json')
  }

  console.log(`\n--> Store: ${storeHost} | Agent: ${argv.agent}\n`);

  let prodShopCode = storeHost
  if (argv.codev1 != '' && argv.codev1 != ' ' && argv.codev1 != 'undefined' && argv.codev1 != undefined) {
    prodShopCode = argv.codev1
    console.log(`--> codev1 encontrado! Esta loja é um v2. codev1: ${argv.codev1}\n`)
  }

  if (argv.agent !== 'vnda') {
    const gitStatus = await gitlabSync.init()
    if (!gitStatus)
      return warningMessage(' Erro no upload dos arquivos para o Gitlab!\n\n Verifique os logs anteriores para identificar o problema.')
  }

  const isProd = true

  return warningMessage(' Sync Production finalizado.')

  // Arquivos
  const files = await getFileList(outputFolder)

  for (let index = 0; index < files.length; index++) {
    const file = files[index];

    if (file.includes('noMinifiedFolder') || file.includes('index.md') || file.includes('/prints')) continue

    let file_data = {
      path: file.replace(`${outputFolder}/`, ''),
      body: ''
    }

    if (file.includes('.liquid')) {
      file_data.body = fs.readFileSync(file, {encoding: 'utf-8' })
      const result = await uploadLiquid(JSON.stringify(file_data), prodShopCode, isProd)
      console.log(result.message)
      if (!result.ok) break
    } else {
      file_data.body = fs.readFileSync(file, {encoding: 'base64' })
      const result = await uploadAsset(JSON.stringify(file_data), prodShopCode, isProd)
      console.log(result.message)
      if (!result.ok) break
    }
  }

  return warningMessage(' Sync Production finalizado.')
}

function clearDist(cb) {
  del.sync(`${outputFolder}`, { force: true });
  cb();
}

const parallelAll = gulp.series(
  compileAllMinifiedStylesheets,
  compileAllCustomStylesheets,
  compileAllJavascripts,
  compileAllMinifiedJavascripts,
  compileAllImages,
  compileAllFonts,
  compileAllJson,
  compileAllFavicon,
  compileAllLiquids,
  compileAllHtml,
  compileRobots,
  compileSitemap,
  syncDependencies
);

const seriesAll = gulp.series(
  compileAllStylesheets,
  liquidsInline,
  parallelAll
);

const syncAll = gulp.series(
  clearDist,
  downloadVndaJs,
  documentations,
  seriesAll,
  syncEnvironment,
);

const build = gulp.series(
  compileAllStylesheets,
  compileAllCustomStylesheets,
  parallelAll
);

const deploy = gulp.series(
  clearDist,
  downloadVndaJs,
  seriesAll,
  syncProduction
);

function watchFiles() {
  console.clear()

  const tokenStatus = checkTokens('staging')
  if (!tokenStatus.ok) {
    return warningMessage(tokenStatus.message)
  }

  let text = ` Sincronizando o staging:\n https://${argv.preview !== '' ? `${argv.preview}--` : ''}${storeHost}.vnda.dev`
  if (argv.preview !== '') text = ` >> Preview em uso: ${argv.preview}\n\n` + text
  warningMessage(text)

  gulp.watch(paths.liquids.src).on('change', liquids);
  gulp.watch(paths.html.src).on('change', html);
  gulp.watch(paths.stylesheets.src).on('change', () => {
    stylesheets(liquidsInline);
  });
  gulp.watch(paths.customStylesheets.src).on('change', () => {
    customStylesheets(liquidsInline);
  });
  gulp
    .watch(paths.javascripts.src, {
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    })
    .on('change', javascripts);

  gulp.watch(paths.fonts.src).on('change', fonts);
  gulp.watch(paths.images.src).on('change', images);
  gulp.watch(paths.json.src).on('change', json);
  gulp.watch(paths.favicon.src).on('change', favicon);

  gulp.watch(paths.dependencies.src).on('change', () => {
    syncDependencies();
    syncEnvironment();
  });

  gulp.watch(paths.fonts.src).on('add', fonts);
  gulp.watch(paths.images.src).on('add', images);
  gulp.watch(paths.favicon.src).on('add', favicon);
}

async function downloadVndaJs(cb) {  
  let url =
  'https://d1cge10r817zif.cloudfront.net/vndajs/staging/vnda.min.js';

  let download = function (url, dest, cb) {
    let file = fs.createWriteStream(dest);
    https.get(url, function (response) {
      response.pipe(file);

      gulp
        .src(dest)
        .pipe(removeSourcemaps())
        .pipe(gulp.dest(paths.javascripts.dist))
        .pipe(sync());

      file.on('finish', function () {
        file.close(cb);
      });
    });
  };

  download(url, `../${storeHost}/assets/javascripts/vnda.min.js`);

  download('https://d1cge10r817zif.cloudfront.net/vndajs/staging/vnda.min.js.map', `../${storeHost}/assets/javascripts/vnda.min.js.map`)
  cb();

}

const dev = gulp.series(watchFiles);

exports.getVndaJs = downloadVndaJs;
exports.default = dev;
exports.sync = syncAll;
exports.build = build;
exports.deploy = deploy;
exports.clearpreview = clearPreview;
