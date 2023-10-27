const { exec } = require('child_process');
var spawn = require('child_process').spawn;
const path = require('path');
const https = require('https');
const fs = require('fs');
const fetch = require("node-fetch");
const gulp = require('gulp');
const readlineSync = require('readline-sync');
const del = require('del');
const using = require('gulp-using');
// const newfile = require('gulp-file');
const replace = require('gulp-replace');
const util = require('util');
const execPromise = util.promisify(require('child_process').exec);
// const { Marpit } = require('@marp-team/marpit')

const inlinesource = require('gulp-inline-source');
// const inject = require('gulp-inject-string');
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

const sync = require('./src/sync');
const syncDependencies = require('./src/syncDependencies');
const replaceInlineSource = require('./src/replaceInlineSource');
const maxFileSize = require('./src/maxFileSize');
const { s3DistPath, stagingUrl } = require('./src/getStagingUrl');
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
// const {
//   noMinifyJavascriptsFiles,
//   noMinifyCustomStylesheetsFiles,
//   noMinifyStylesheetsFiles,
//   noMinifyLiquidsFiles,
//   noMinifyFonts,
//   noMinifyImages,
//   noMinifyJson,
//   noMinifyFavicon,
//   noMinifyHtml,
//   packageJson,
//   dependencies,
//   screenshots,
//   readme,
// } = require('./src/noMinifiedFunctions.js');
// const { pathsNoMinified } = require('./src/pathsNoMinified.js');
const { listPreviews, hasPreview } = require('./src/previews');

const argv = require('yargs').argv;
const storeHost = argv.store;
const liquidVersion = argv.liquid;
const noCompressMode = argv.nocompressmode?.toLowerCase() == 'true';

const outputFolder = path.resolve(`../${storeHost}/dist`);

// bucket de prod para o s3
let s3ProdPath = argv.name_prod;
if (argv.name_prod != undefined && liquidVersion.includes('2')) {
  const name = s3ProdPath;
  s3ProdPath = name.split('.')[0];
  if (s3ProdPath === 'www') s3ProdPath = name.split('.')[1];
}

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

if (argv.preview == 'true') {
  throw new Error(
    'É necessário indicar um nome para o preview. Exemplo: --preview=nome_do_preview'
  );
}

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

function stylesheets(file, cb) {
  if (file.includes('_above') || file.includes('main.scss')) {
    // Arquivo inline vai compilar tudo
    return gulp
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
      .on('end', cb)

  } else {
    // envia somente o arquivo atualizado
    return (
      gulp
        .src(file)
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
        // .pipe(using())
        .pipe(sync())
    ); 
  }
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

function stylesheetsNoCompress(cb) {
  return (
    gulp
      .src([paths.stylesheets.src, `!../${storeHost}/assets/sass/**/_*.scss`])
      .pipe(
        sass({ includePaths: [`../${storeHost}/assets/sass`] }).on(
          'error',
          sass.logError
        )
      )
      .pipe(gulp.dest(paths.stylesheets.dist))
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

function compileAllStylesheetsNoCompress() {
  return gulp
    .src(paths.stylesheets.src)
    .pipe(sass().on('error', sass.logError))
    .pipe(gulp.dest(paths.stylesheets.dist));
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
              mode: noCompressMode ? 'production' : 'development',
              output: {
                filename: '[name].js',
                chunkFilename: '[name]-[contenthash].js',
              },
              devtool: false,
              stats: 'minimal',
              optimization: {
                minimize: noCompressMode ? false : true,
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

function javascriptsIndex() {
  return gulp
    .src(paths.javascripts.src)
    .pipe(
      webpack({
        mode: noCompressMode ? 'production' : 'development',
        entry: {
          index: `../${storeHost}/assets/javascripts/index.js`,
        },
        output: {
          filename: '[name].js',
          chunkFilename: '[name]-[contenthash].js',
          path: path.resolve(__dirname, paths.javascripts.dist),
        },
        devtool: false,
        stats: 'minimal',
        optimization: {
          minimize: noCompressMode ? false : true,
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
    .pipe(gulp.dest(paths.javascripts.dist))
    .pipe(using())
    .pipe(sync());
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
        mode: noCompressMode ? 'production' : 'development',
        devtool: false,
        stats: 'minimal',
        output: {
          filename: '[name].js',
          chunkFilename: '[name]-[contenthash].js',
        },
        optimization: {
          minimize: noCompressMode ? false : true,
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
      //.pipe(maxFileSize())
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
      // .pipe(using())
      .pipe(maxFileSize(stats))
      .pipe(gulp.dest(paths.images.dist))
      .pipe(sync())
  );
}

function compileAllImages() {
  return (
    gulp
      .src(paths.images.src)
      // .pipe(using())
      //.pipe(maxFileSize())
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
    exec(`node ../${storeHost}/generateTable.js`, function (err, stdout, stderr) {
      console.log(stdout);
      console.log(stderr);
      cb(err);
    });
  }
}

async function mdToHtml(cb) {
  const markdown = await import('gulp-markdown')
  gulp
    .src(paths.documentations.src)
    .pipe(markdown.default())
    .pipe(gulp.dest(paths.documentations.dist))
  cb()
}
 
function concatDocs(cb) {
  gulp
    .src([`${paths.documentations.src}`])
    .pipe(concat(`index.md`))
    .pipe(gulp.dest(paths.documentations.dist))
  cb()
}

async function syncDocIndex(cb){
  if (fs.existsSync(`../${storeHost}/.marprc.json`)){
    const cmd = process.platform === 'win32'? 'npx.cmd' : 'npx';

    var marp = spawn(cmd, ['marp', '-c', `../${storeHost}/.marprc.json`, `../${storeHost}/dist/public/docs/index.md`], {stdio: 'inherit'});
    marp.on('close', function (code) {    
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

  // Arquivos
  const files = await getFileList(outputFolder)

  for (let index = 0; index < files.length; index++) {
    const file = files[index];

    if (file.includes('noMinifiedFolder')) continue

    let file_data = {
      path: file.replace(`${outputFolder}/`, ''),
      body: ''
    }

    if (file.includes('.liquid')) {
      file_data.body = fs.readFileSync(file, {encoding: 'utf-8' })
    } else {
      file_data.body = fs.readFileSync(file, {encoding: 'base64' })
    }

    const json_data = JSON.stringify(file_data)

    if (file.includes('.liquid')) {

      try {
        const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/templates/upsert`, {
          method: 'POST',
          headers: {
            "accept": "application/json",
            "authorization": "Token v6r82KAErR3riNxbn7dY3Zb3",
            "content-type": "application/json",
            "X-Shop-Host": `${argv.store}.vnda.dev`
          },
          body: json_data
        })

        if (response.ok) {
          console.log(`Upload do arquivo ${file_data.path} realizado com sucesso.`)
        } else {
          console.log(`${file_data.path}: envio ocorreu, porém não aceito no servidor.`)
          const data = await response.text()
          console.log(data)
        }

        //console.log(data)

      } catch (error) {
        console.log(`Erro no upload do arquivo: ${file_data.path}`)
        console.log(error)
      }
    } else {

      try {
        const response = await fetch(`https://api.sandbox.vnda.com.br/api/v2/site_assets/upsert`, {
          method: 'POST',
          headers: {
            "accept": "application/json",
            "authorization": "Token v6r82KAErR3riNxbn7dY3Zb3",
            "content-type": "application/json",
            "X-Shop-Host": `${argv.store}.vnda.dev`
          },
          body: json_data
        })

        if (response.ok) {
          console.log(`${file_data.path}: upload realizado.`)
        } else {
          const data = await response.text()
          console.log(`--> Erro no envio: ${file_data.path}`, data)
        }

        //console.log(data)

      } catch (error) {
        console.log(`--> Erro na requisição: ${file_data.path}`, error)
      }

    }
    
  }

  return console.log('syncEnvironment finalizado.');
}

async function syncProduction(cb) {
  if (s3ProdPath == null) {
    console.error(
      'Sem diretório de produção. Defina "config/nameprod" no package.json com o nome correto em produção'
    );
  } else {
    console.log(`Versão do Liquid: ${liquidVersion}`);
    console.log(`Bucket staging: ${s3DistPath} - Bucket production: ${s3ProdPath}`);

    let promise = '';

    if (liquidVersion == '4.0.3') {
      promise = execPromise(
        `aws s3 sync s3://vnda-liquid/${s3DistPath} s3://vnda-liquid/${s3ProdPath}/ --delete --exclude "public/docs/*"`
      );
    } else if (liquidVersion == '2.6.3') {
      promise = execPromise(
        `aws s3 sync s3://vnda-liquid/${s3DistPath} s3://vnda-liquid/vnda_prod_${s3ProdPath}/ --exclude "public/docs/*" && aws s3 sync s3://vnda-liquid/${s3DistPath}public/ s3://vnda-assets-us/${s3ProdPath}/ --exclude "public/docs/*"`
      );
    }

    const child = promise.child;

    child.stdout.on('data', (data) => {
      if (data.includes('upload')) console.log(data);
    });

    child.stderr.on('data', (data) => {
      console.log('stderr', data);
    });

    const { stdout, stderr } = await promise;

    if (typeof cb == 'function') {
      cb();
    }

    return console.log('syncProduction finalizado.');
  }
}

function clearDist(cb) {
  del.sync(`${outputFolder}`, { force: true });
  cb();
}

const parallelAll = gulp.parallel(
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
  documentations, 
  syncDependencies,
);

const seriesAll = gulp.series(
  noCompressMode ? compileAllStylesheetsNoCompress : compileAllStylesheets,
  liquidsInline,
  parallelAll
);

async function validatePreview(cb) {
  const previewAlreadyExist = await hasPreview(s3DistPath);

  if (previewAlreadyExist) {
    const isOk = readlineSync.keyInYN(
      `O nome deste preview "${argv.preview}" já existe. Você tem certeza que deseja sobrescrever suas alterações?`
    );

    if (!isOk) {
      console.log(`Preview "${argv.preview}" não sincronizado.`);

      process.exit(1);
    } else {
      cb();
    }
  }
}

const syncAll = gulp.series(
  validatePreview,
  clearDist,
  downloadVndaJs,
  seriesAll,
  syncEnvironment,
  uploadVndaJs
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
  syncEnvironment,
  uploadVndaJs,
  syncProduction
);

function watchFiles() {
  console.log(`Sincronizando o staging: ${stagingUrl}`);

  gulp.watch(paths.liquids.src).on('change', liquids);
  gulp.watch(paths.html.src).on('change', html);
  gulp.watch(paths.stylesheets.src).on('change', (file) => {
    if (noCompressMode) {
      stylesheetsNoCompress(liquidsInline);
    } else {
      stylesheets(file, liquidsInline);
    }
  });
  gulp.watch(paths.customStylesheets.src).on('change', () => {
    customStylesheets(liquidsInline);
  });
  gulp
    .watch(`../${storeHost}/assets/sass/**/custom_style.scss`)
    .on('change', () => {
      console.warn(
        '\n\n> Esse arquivo não é editável! Acesse a interface administrativa da loja para editá-lo ou edite o arquivo assets/custom-stylesheets/custom_style.css.\n\n'
      );
    });
  gulp
    .watch(paths.javascripts.src, {
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    })
    .on('change', javascripts);
  // gulp.watch(paths.javascripts.src).on('change', javascriptsIndex);

  gulp.watch(paths.fonts.src).on('change', fonts);
  gulp.watch(paths.images.src).on('change', images);
  gulp.watch(paths.json.src).on('change', json);
  gulp.watch(paths.favicon.src).on('change', favicon);
  //gulp.watch(paths.documentations.src).on('change', documentations);

  gulp.watch(paths.dependencies.src).on('change', () => {
    syncDependencies();
    syncEnvironment();
  });

  gulp.watch(paths.fonts.src).on('add', fonts);
  gulp.watch(paths.images.src).on('add', images);
  gulp.watch(paths.favicon.src).on('add', favicon);

  /**
   * No minified files:
   */
  // gulp.watch(pathsNoMinified.fonts.src).on('change', noMinifyFonts);
  // gulp.watch(pathsNoMinified.images.src).on('change', noMinifyImages);
  // gulp.watch(pathsNoMinified.json.src).on('change', noMinifyJson);
  // gulp.watch(pathsNoMinified.favicon.src).on('change', noMinifyFavicon);
  // gulp.watch(pathsNoMinified.html.src).on('change', noMinifyHtml);
  // gulp.watch(`../${storeHost}/package.json`).on('change', packageJson);
  // gulp.watch(`../${storeHost}/dependencies.js`).on('change', dependencies);
  // gulp.watch(`../${storeHost}/screenshots.js`).on('change', screenshots);
  // gulp.watch(`../${storeHost}/README.md`).on('change', readme);

  // gulp.watch(pathsNoMinified.liquids.src).on('change', noMinifyLiquidsFiles);
  // gulp
  //   .watch(pathsNoMinified.stylesheets.src)
  //   .on('change', noMinifyStylesheetsFiles);
  // gulp
  //   .watch(pathsNoMinified.customStylesheets.src)
  //   .on('change', noMinifyCustomStylesheetsFiles);
  // gulp
  //   .watch(pathsNoMinified.javascripts.src, {
  //     awaitWriteFinish: {
  //       stabilityThreshold: 300,
  //       pollInterval: 100,
  //     },
  //   })
  //   .on('change', noMinifyJavascriptsFiles);

  // gulp.watch(pathsNoMinified.fonts.src).on('add', noMinifyFonts);
  // gulp.watch(pathsNoMinified.images.src).on('add', noMinifyImages);
  // gulp.watch(pathsNoMinified.favicon.src).on('add', noMinifyFavicon);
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

async function uploadVndaJs(cb) {
  // Força o upload do arquivo vndaJs

  if (!fs.existsSync(`../${storeHost}/assets/javascripts/vnda.min.js`)){
    downloadVndaJs();
  }

  const promise = execPromise(`aws s3 cp ${paths.javascripts.dist}/vnda.min.js s3://vnda-liquid/${s3DistPath}public/javascripts/vnda.min.js && aws s3 cp ${paths.javascripts.dist}/vnda.min.js.map s3://vnda-liquid/${s3DistPath}public/javascripts/vnda.min.js.map`);

  const child = promise.child;

  child.stdout.on('data', data => {
    console.log(data);
  });

  child.stderr.on('data', (data) => {
    console.log('stderr', data);
  });

  const { stdout, stderr } = await promise;

  if (typeof cb == 'function') cb()
}

async function listPreviewsTask(cb) {
  const previews = await listPreviews(s3DistPath);

  if (previews.length > 0) {
    console.log('Previews encontrados:');
    previews.forEach((preview) => {
      console.log(`-> "${preview}"`);
    });
  } else {
    console.log('Nenhum preview encontrado!');
  }

  cb();
}

const dev = gulp.series(validatePreview, watchFiles);

exports.getVndaJs = downloadVndaJs;
exports.default = dev;
exports.sync = syncAll;
exports.build = build;
exports.deploy = deploy;
exports.listPreviews = listPreviewsTask;
