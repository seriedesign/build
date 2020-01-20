const path = require('path');
// const { parallel, watch, src, dest, lastRun } = require('gulp');
const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const concat = require('gulp-concat');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');

const { modules } = require('../dependencies');

const current_project = path.basename(path.join(__dirname, '../'));
const output_folder = `../../../Dropbox/vnda_stg_${ current_project }`;

function sendCSStoDropbox(file){
  console.log('Css updated...', file)

  const plugins = [
    autoprefixer(),
    cssnano()
  ];

  return gulp.src(['../assets/stylesheets/**/**/**/*.css', '!*_above.css', '!main.css'])
    .pipe(postcss(plugins))
      .on('error', function(err) {
        console.error('Error in sendCSStoDropbox task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }/public/stylesheets`))
}

function inlineCss(file) {
  console.log('Liquid file updated / inline...', file)
  return gulp.src('../liquids/**/**/**/*', { since: gulp.lastRun(inlineCss) })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(output_folder))
}

function liquids(file) {
  console.log('Liquid file updated...', file)
  return gulp.src('../liquids/**/**/**/*', { since: gulp.lastRun(liquids) })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in liquids task', err.toString());
      })
    .pipe(gulp.dest(output_folder))
}

function js(file) {
  console.log('Javascript file updated...', file)
  return gulp.src('../assets/javascripts/**/*.js', { since: gulp.lastRun(js) })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }/public/javascripts`))
}

function dependencies(file) {
  console.log('Dependencies updated...', file);

  modules.forEach(function (moduleItem, i) {
    let moduleName = Object.keys(moduleItem);
    console.log('module', moduleName);
    
    // Para os arquivos da dependencia
    moduleItem[moduleName]['files'].forEach(function (filePath) {
      console.log('module file', filePath);
      let pathDestiny = '';
  
      if (filePath.includes('.js')) {
        pathDestiny = '/public/javascripts';
  
      } else if (filePath.includes('.css')) {
        pathDestiny = '/public/stylesheets';
        
      // Para as imagens
      } else if (filePath.includes('.gif') || filePath.includes('.svg') || filePath.includes('.png') || filePath.includes('.jpg')) {
        pathDestiny = '/public/images';
      
      // Para as fontes
      } else if (filePath.includes('.ttf') || filePath.includes('.woff') || filePath.includes('.woff2') || filePath.includes('.otf') || filePath.includes('.eot')) {
        pathDestiny = '/public/fonts';

      } else {
        pathDestiny = '/public/';
      }
  
      return gulp.src(filePath, { since: gulp.lastRun(dependencies) })
      .pipe(gulp.dest(`${ output_folder }${pathDestiny}`))
    });

    // Função para cada dependencia
    if (typeof moduleItem[moduleName]['init'] == 'function') {
      console.log('run module function')
      moduleItem[moduleName[0]]['init'](gulp);
    }
  });
}


const css_watch = gulp.watch('../assets/stylesheets/**/**/**/*.css')
const js_files = gulp.watch('../assets/javascripts/**/*.js')
const liquids_files = gulp.watch('../liquids/**/**/**/*')


function watchFiles() {
  js_files.on('change', js)
  css_watch.on('change', function(path, stats){
    inlineCss(path)
    sendCSStoDropbox(path)
  })
  liquids_files.on('change', function(path, stats){
    liquids(path)
  })
}

exports.default = gulp.parallel(dependencies, watchFiles)
