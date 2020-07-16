const browserSync = require('browser-sync').create();
const gulp = require('gulp');

const argv = require('yargs').argv;
const current_project = argv.store;

const output_folder = `../../${ current_project }/dist`;

//console.log(`http://${ current_project }.vnda.dev/`)

module.exports = function serve() {
  browserSync.init({
    proxy: `https://${ current_project }.vnda.dev/`,
    https: {            //https://browsersync.io/docs/options/#option-https        
      key: '/home/milene/localhost.key', 
      cert: '/home/milene/localhost.crt'
    },
    reloadDelay: 1000,
    reloadDebounce: 1000
  })
  gulp.watch(`${ output_folder }/**/*.liquid`).on('change', browserSync.reload);
}
