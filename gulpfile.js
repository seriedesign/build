const path = require('path');
const fs = require('fs');
const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const sass = require('gulp-sass');
//const imagemin = require('gulp-imagemin');
const gulpif = require('gulp-if');
const using = require('gulp-using');
const argv = require('yargs').argv;
const browserSync = require('browser-sync').create();
const AWS = require('aws-sdk');

const s3 = new AWS.S3();

const drop = argv.drop;
const current_project_drop = drop ? drop : argv.store;
const current_project = argv.store;

const { modules } = require(`../${ current_project }/dependencies`);

const output_folder = `../../Dropbox/vnda_stg_${ current_project_drop }`;
const root_stories = path.basename(path.resolve(__dirname, '../'));

function compileSass(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src([`../${ current_project }/assets/sass/**/**/**/*.scss`], { since: gulp.lastRun(compileSass) })
    .pipe(sass.sync().on('error', sass.logError))
    .pipe(postcss([ cssnano(), autoprefixer() ]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(`../${ current_project }/assets/stylesheets`))
    //.pipe(browserSync.stream())
}

function compareCssFromRepWithDrop(file) {

  var file_name = file.split(path.sep).join('/').replace(`../${ current_project }/`, '../');
  var replace_file_dest1 = path.normalize(`${ root_stories }/${ current_project }/assets`);
  var replace_file_dest2 = path.normalize(`Dropbox/vnda_stg_${ current_project_drop }/public`);
  var file_path = path.resolve(__dirname, file);
  var file_content = fs.readFileSync(file, 'utf8');
  var file_dest = file_path.replace(replace_file_dest1, replace_file_dest2);
  var file_dest_content = '';
  try {
    if (fs.existsSync(file_dest)) {
      file_dest_content = fs.readFileSync(file_dest, 'utf8');
    }
  } catch(err) {
    console.error(err)
  }


  //console.log('from:', file_path, 'to:', file_dest, 'root:', replace_file_dest1, replace_file_dest2)
  //console.log('\n\n\n\n', file_content === file_dest_content)
  
  var equal_files = file_content == file_dest_content;
  //console.log(!equal_files, file)

  var has_css_inline = function (liquid) {
    var liquid_path = path.resolve(__dirname, liquid.path);
    if (liquid_path.includes('.liquid') && !liquid_path.includes('Dropbox')) {
      var buffer = Buffer.from(liquid.contents, 'hex');
      mycontent = buffer.toString();
      //console.log(liquid.path, typeof mycontent, mycontent, file_name, mycontent.includes(file_name))
      //console.log(liquid.path, 'file_name:', file_name, 'includes file_name:', mycontent.includes(file_name))
      
      if (mycontent.includes(file_name)) {
        //console.log(liquid, '\n\n\n', file_name, '\n\n\n', liquid_path, liquid_content.includes(file_name), '-------')
        //console.warn(true, mycontent)
        fs.writeFile(liquid_path, liquid.contents, (err) => {
          if (err) throw err;
        })
        return true
      }
    }
  }

  if (!equal_files) {
    console.log('Update file from stylesheets:', '\x1b[32m', file, '\x1b[0m', 'to Dropbox:', '\x1b[32m', file_dest, '\x1b[0m')
    //console.log(file_content, '\n\n\n\n', file_content.replace(' ', '').trim() === file_dest_content.replace(' ', '').trim(), '\n\n\n\n', file_dest_content)

    return gulp.src(`../${ current_project }/assets/stylesheets/**/**/**/*.css`)
    .pipe(gulp.dest(`${ output_folder }/public/stylesheets`))
    .pipe(gulp.src([`../${ current_project }/liquids/**/**/**/*`]))
    .pipe(gulpif(has_css_inline, using({ prefix: 'The file has been saved!', color: 'yellow', filesize: true })))
  }
}

function liquids(file) {
  console.log('Update liquid file to Dropbox:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(`../${ current_project }/liquids/**/**/**/*`, { since: gulp.lastRun(liquids) })
    .pipe(inlinesource())
      .on('error', function(err) {
        console.error('Error in inlineCss task', err.toString());
      })
    .pipe(gulp.dest(output_folder))
}

function js(file) {
  console.log('Transpile javascript file to Dropbox:', '\x1b[33m', file, '\x1b[0m')
  return gulp.src(`../${ current_project }/assets/javascripts/**/*.js`, { since: gulp.lastRun(js) })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString());
      })
    .pipe(gulp.dest(`${ output_folder }/public/javascripts`))
    //.pipe(browserSync.stream())
}

function image(file) {
  console.log('Image', file, 'saved on Dropbox...')
  return gulp.src(`../${ current_project }/assets/images/**/**/**/*`)
  .pipe(imagemin())
  .pipe(gulp.dest(`${ output_folder }/public/images`))
}

function font(file) {
  console.log('Font', file, 'saved on Dropbox...')
  return gulp.src(`../${ current_project }/assets/fonts/**/**/**/*`)
  .pipe(gulp.dest(`${ output_folder }/public/fonts`))
}

function dependencies(file) {
  modules.forEach(function (moduleItem, i) {
    let moduleName = Object.keys(moduleItem).toString();
    console.log('Node module:', '\x1b[35m', moduleName, '\x1b[0m');
    
    // Para os arquivos da dependencia
    moduleItem[moduleName]['files'].forEach(function (filePath) {
      console.log('Module file:', filePath);
      let pathDestiny = '';
      let extension = path.extname(filePath);

      switch(extension) {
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

      let dest_path = path.resolve(__dirname, `${ output_folder }/public/${ pathDestiny }`);
      //console.log('destiny:', dest_path)
  
      return gulp.src(filePath, { since: gulp.lastRun(dependencies) })
        .pipe(gulp.dest(dest_path))
    });

    // Função para cada dependencia
    if (typeof moduleItem[moduleName]['init'] == 'function') {
      console.log('run module function')
      moduleItem[moduleName]['init'](gulp);
    }
  });
}

const images = gulp.watch(`../${ current_project }/assets/images/**/**/**/*`);
const fonts = gulp.watch(`../${ current_project }/assets/fonts/**/**/**/*`);
const sass_watch = gulp.watch(`../${ current_project }/assets/sass/**/**/**/*.scss`);
const css_watch = gulp.watch(`../${ current_project }/assets/stylesheets/**/**/**/*.css`);
const js_files = gulp.watch(`../${ current_project }/assets/javascripts/**/*.js`);
const liquids_files = gulp.watch(`../${ current_project }/liquids/**/**/**/*`);


function watchFiles() {
  js_files.on('change', js)
  liquids_files.on('change', function(path) {
    liquids(path)
  })
  sass_watch.on('change', function(path){
    compileSass(path);
  })
  css_watch.on('change', function(path){
    compareCssFromRepWithDrop(path)
  })
  /*images.on('change', function(path){
    console.log(path)
    image(path)
  })*/
  fonts.on('change', function(path){
    font(path)
  })
}

function serve() {
  browserSync.init({
    proxy: `https://${ current_project }.vnda.dev`,
    reloadDelay: 1000,
    reloadDebounce: 1000
  })
  //gulp.watch(`${ output_folder }/**/**/**/**/**/*.liquid`).on('change', browserSync.reload);
}

//exports.default = gulp.parallel(dependencies, watchFiles, serve);
//exports.default = gulp.parallel(dependencies, watchFiles);


function runS3() {
  gulp.watch(`../${ current_project }/liquids/**/**/**/*`).on('change', function(file){

    /*AWS.config.getCredentials(function(err) {
      if (err) console.log(err.stack);
      else {
        console.log("Access key:", AWS.config.credentials.accessKeyId);
        console.log("Secret access key:", AWS.config.credentials.secretAccessKey);
      }
    });*/

    
    var basename = path.basename(file);
    var pathFile = file.split(path.sep).join('/').replace(`../${ current_project }/liquids/`, `vnda_stg_${ current_project }/`);
    var buffer = fs.readFileSync(file);
    console.log('file:', file, pathFile);

    /*var params = {
      Bucket: 'vnda-liquid', 
      Prefix: 'vnda_stg_morteaodropbox/' + basename,
      MaxKeys: 1
    };
    s3.listObjects(params, function(err, data) {
      if (err) console.log(err, err.stack); // an error occurred
      else     console.log(data);           // successful response
    }); */

    var params = {
      Bucket: 'vnda-liquid', 
      Key: pathFile
    };

    s3.getObject(params, function(err, data) {
      if (err) console.log(err, err.stack); // an error occurred
      else     console.log(data);  
      
      isEqual = Buffer.compare(buffer, data.Body)
      console.log(isEqual)
      if (isEqual != 0) {
        s3.upload({
          Body: buffer, 
          Bucket: 'vnda-liquid', 
          Key: pathFile
        }, function(err, data) {
          if (err) console.log(err, err.stack);
          else     console.log(data, `File uploaded successfully at ${ data.Location }`);
          browserSync.reload();
        });
      }
    });

  });
}


exports.default = gulp.parallel(runS3);