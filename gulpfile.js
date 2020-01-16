const path = require('path');
const { parallel, watch, src, dest, lastRun } = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const concat = require('gulp-concat');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');

const { modules } = require('../dependencies');

const current_project = path.basename(__dirname);
const output_folder = `../../../Dropbox/vnda_stg_${ current_project }`;


const jsDeps = modules;

function sendCSStoDropbox(file){
  console.log('Css updated...', file)

  const plugins = [
    autoprefixer(),
    cssnano()
  ];

  return src(['../assets/stylesheets/**/**/**/*.css', '!../assets/stylesheets/**/**/**/*_above.css', '!../assets/stylesheets/main.css'])
    .pipe(postcss(plugins))
      .on('error', function(err) {
        console.error('Error in sendCSStoDropbox task', err.toString());
      })
    .pipe(dest(`${ output_folder }/public/stylesheets`))
}

function inlineCss(file) {
  console.log('Liquid file updated / inline...', file)
  return src('../liquids/**/**/**/*', { since: lastRun(inlineCss) })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(dest(output_folder))
}

function liquids(file) {
  console.log('Liquid file updated...', file)
  return src('../liquids/**/**/**/*', { since: lastRun(liquids) })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in liquids task', err.toString());
      })
    .pipe(dest(output_folder))
}

function js(file) {
  console.log('Javascript file updated...', file)
  return src('../assets/javascripts/**/*.js', { since: lastRun(js) })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString());
      })
    .pipe(dest(`${ output_folder }/public/javascripts`))
}

function dependencies(file) {
  console.log('Dependencies updated...', file)
  return src(jsDeps, { since: lastRun(dependencies) })
    .pipe(concat('main.min.js'))
    .pipe(dest(`${ output_folder }/public/javascripts`))
}

function lazyload(file) {
  console.log('Lazyload updated...', file)
  return src('../node_modules/vanilla-lazyload/dist/lazyload.min.js', { since: lastRun(lazyload) })
    .pipe(dest(`${ output_folder }/public/javascripts`))
}

function intersectionObserver(file) {
  console.log('intersectionObserver updated...', file)
  return src('../node_modules/intersection-observer/intersection-observer.js', { since: lastRun(intersectionObserver) })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in terser task', err.toString());
      })
    .pipe(dest(`${ output_folder }/public/javascripts`))
}

const css_watch = watch('../assets/stylesheets/**/**/**/*.css')
const js_files = watch('../assets/javascripts/**/*.js')
const liquids_files = watch('../liquids/**/**/**/*')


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

exports.default = parallel(dependencies, lazyload, intersectionObserver, watchFiles)
