const argv = require('yargs').argv;
const current_project = argv.store;
const output_folder = `../../${current_project}/dist`;
//const noMinifiedFolder = `../../${current_project}/dist/noMinifiedFolder`;

const path = require('path');
const gulp = require('gulp');
const gulpif = require('gulp-if');
const removeSourcemaps = require('gulp-remove-sourcemaps');

const { modules } = require(`../../${current_project}/dependencies`);

//const sync = require('./sync');

module.exports = function dependencies(cb) {
  modules.forEach(function (moduleItem, i) {
    let moduleName = Object.keys(moduleItem).toString();
    console.log('Node module:', '\x1b[35m', moduleName, '\x1b[0m');

    // Para os arquivos da dependência
    moduleItem[moduleName]['files'].forEach(function (filePath) {
      //console.log('Module file:', filePath);
      let pathDestiny = '';
      let extension = path.extname(filePath);

      switch (extension) {
        case '.js':
          pathDestiny = 'javascripts';
          break;
        case '.css':
          pathDestiny = 'stylesheets';
          break;
        case '.gif':
        case '.svg':
        case '.png':
        case '.jpg':
          pathDestiny = 'images';
          break;
        case '.ttf':
        case '.woff':
        case '.woff2':
        case '.otf':
        case '.eot':
          pathDestiny = 'fonts';
      }

      let dest_path = path.resolve(
        __dirname,
        `${output_folder}/public/${pathDestiny}`
      );
      // let dest_path_noMinifiedFolder = path.resolve(
      //   __dirname,
      //   `${noMinifiedFolder}/assets/${pathDestiny}`
      // );
      //console.log('destiny:', dest_path)
      let isJavascripts = () => {
        if (pathDestiny == 'javascripts') {
          return true;
        }
      };

      return gulp
        .src(filePath)
        .pipe(gulpif(isJavascripts, removeSourcemaps()))
        .pipe(gulp.dest(dest_path))
        //.pipe(gulp.dest(dest_path_noMinifiedFolder));
    });

    // Função para cada dependencia
    if (typeof moduleItem[moduleName]['init'] == 'function') {
      console.log('run module function');
      moduleItem[moduleName]['init'](gulp);
    }
  });
  if (typeof cb == 'function') {
    cb();
  }
};
