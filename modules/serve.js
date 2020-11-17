const browserSync = require('browser-sync').create();
const gulp = require('gulp');
const path = require('path');

const argv = require('yargs').argv;
const current_project = argv.store;
// const assets_static = path.resolve(`../${ current_project }/dist/public`);
const assets_static = path.resolve(`../${ current_project }/dist/public/javascripts`);

//console.log(`http://${ current_project }.vnda.dev/`)

module.exports = function serve() {
  browserSync.init({
    // watch: true,
    // injectChanges: true,
    // logLevel: 'silent',
    // serveStatic: [assets_static],
    // ignore: [path.resolve(`../${ current_project }/dist/public/**/*_above.css`), path.resolve(`../${ current_project }/dist/public/**/main.css`)],
    proxy: {
      target: `https://${ current_project }.vnda.com.br/`,
      ws: true // enables websockets
    },
    // https: {            //https://browsersync.io/docs/options/#option-https        
    //   key: path.resolve('../../localhost.key'), 
    //   cert: path.resolve('../../localhost.crt')
    // },
    // notify:false, Comment if browserstack stop syncronize
    https: true,
    open: false,
    reloadDelay: 200,
    reloadDebounce: 500
  })
  // gulp.watch(`../${ current_project }/liquids/**/*.liquid`).on('change', browserSync.reload);
  // gulp.watch(`../${ current_project }/**/*.{liquid,scss}`).on('change', browserSync.reload);
  gulp.watch(`../${ current_project }/**/*.{liquid,scss,js}`).on('change', browserSync.reload);
}
