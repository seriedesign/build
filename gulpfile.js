const path = require('path');
const fs = require('fs');
const gulp = require('gulp');
const inlinesource = require('gulp-inline-source');
const terser = require('gulp-terser');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const Fiber = require('fibers');
const sass = require('gulp-sass');
sass.compiler = require('sass');
//const imagemin = require('gulp-imagemin');
const webpack = require('webpack-stream');
const gulpif = require('gulp-if');
const using = require('gulp-using');
const argv = require('yargs').argv;

const drop = argv.drop;
const current_project_drop = drop ? drop : argv.store;
const current_project = argv.store;

const { modules } = require(`../${ current_project }/dependencies`);

const output_folder = `../../Dropbox/vnda_stg_${ current_project_drop }`;
const root_stories = path.basename(path.resolve(__dirname, '../'));

function compileSass(file){
  console.log(`Compile file from sass to stylesheets:`, '\x1b[31m', file, '\x1b[0m')

  return gulp.src([`../${ current_project }/assets/sass/**/**/**/*.scss`], { since: gulp.lastRun(compileSass) })
    .pipe(sass({fiber: Fiber}).on('error', sass.logError))
    .pipe(postcss([ cssnano(), autoprefixer() ]))
      .on('error', function(err) {
        console.error('Error in compileSass task', err.toString())
      })
    .pipe(gulp.dest(`../${ current_project }/assets/stylesheets`))
}

function compareCssFromRepWithDrop(file, stats) {

  var file_name = file.split(path.sep).join('/').replace(`../${ current_project }/`, '../');
  var replace_file_dest1 = path.normalize(`${ root_stories }/${ current_project }/assets`);
  var replace_file_dest2 = path.normalize(`Dropbox/vnda_stg_${ current_project_drop }/public`);
  var file_path = path.resolve(__dirname, file);
  var file_content = fs.readFileSync(file);
  var file_dest = file_path.replace(replace_file_dest1, replace_file_dest2);
  var file_dest_content = Buffer.from('');
  var file_dest_stats = Buffer.from('');
  try {
    if (fs.existsSync(file_dest)) {
      file_dest_content = fs.readFileSync(file_dest);
      file_dest_stats = fs.statSync(file_dest);
    }
  } catch(err) {
    console.error(err)
  }

  //console.log(stats.mtime, file_dest_stats.mtime)

  //console.log('from:', file_path, 'to:', file_dest, 'root:', replace_file_dest1, replace_file_dest2)
  //console.log('\n\n\n\n', file_content === file_dest_content)
  //console.log(file_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, ''), '\n' , file_dest_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, ''), '\n', !file_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, '') == file_dest_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, ''))
  
  var equal_files = Buffer.compare(file_content, file_dest_content) != 0 ? true : false;

  //console.log(Buffer.compare(file_content, file_dest_content))

  //var equal_files = file_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, '') == file_dest_content.replace(' ', '').replace(/(\r\n|\n|\r)/gm,'').replace(/\s+/g, '');
  //console.log(!equal_files, file, '\n\n', file_content, '\n\n', file_dest_content)

  var has_css_inline = function (liquid) {
    var liquid_path = path.resolve(__dirname, liquid.path);
    if (liquid_path.includes('.liquid') && !liquid_path.includes('Dropbox')) {
      var buffer = Buffer.from(liquid.contents, 'hex');
      mycontent = buffer.toString();
      //console.log(liquid.path, typeof mycontent, mycontent, file_name, mycontent.includes(file_name))
      //console.log(liquid.path, 'file_name:', file_name, 'includes file_name:', mycontent.includes(file_name))
      
      if (mycontent.includes(file_name)) {
        //console.log(liquid, '\n\n\n', file_name, '\n\n\n', liquid_path, mycontent.includes(file_name), '-------')
        //console.warn(true, mycontent)
        liquids(liquid_path)
        return true
      }
    }
  }

  var is_above = function () {
    if (file_name.includes('_above.css') || file_name.includes('main.css')) { 
      return true 
    }
  }

  if (equal_files) {
    console.log('Update file from stylesheets:', '\x1b[32m', file, '\x1b[0m', 'to Dropbox:', '\x1b[32m', file_dest, '\x1b[0m')
    
    //console.log(file_content, '\n\n\n\n', file_content.replace(' ', '').trim() === file_dest_content.replace(' ', '').trim(), '\n\n\n\n', file_dest_content)

    return gulp.src(file, { base: `../${ current_project }/assets/stylesheets` })
    .pipe(gulp.dest(`${ output_folder }/public/stylesheets`))
    .pipe(gulpif(is_above, gulp.src(`../${ current_project }/liquids/**/**/**/*.liquid`)))
    .pipe(gulpif(has_css_inline, using({ prefix: 'The file has been saved!', color: 'yellow', filesize: true })))
  }
}

var liquidOptions = {
  /*handlers: [
    function (source, context) {
      console.log('htmlpath:', context.htmlpath, '\n\n', 'html:', context.html)
    }
  ],*/
  ignore: [
    'script'
  ]
}

function liquids(file) {
  console.log('Update liquid file to Dropbox:', '\x1b[36m', file, '\x1b[0m')
  return gulp.src(`../${ current_project }/liquids/**/**/**/*.liquid`, { since: gulp.lastRun(liquids) })
    .pipe(inlinesource(liquidOptions))
      .on('error', function(err) {
        console.error('Error in liquids task', err.toString());
      })
    .pipe(gulp.dest(output_folder))
}

function js(file) {
  console.log('Transpile javascript file to Dropbox:', '\x1b[33m', file, '\x1b[0m')
  let filename = path.basename(file);
  return gulp.src(`../${ current_project }/assets/javascripts/**/*.js`, { since: gulp.lastRun(js) })
    .pipe(terser())
      .on('error', function(err) {
        console.error('Error in js task', err.toString());
      })
    .pipe(webpack({
      //watch: true,
      mode: 'production',
      output: {
        filename: filename
      }
    }))
    .pipe(gulp.dest(`${ output_folder }/public/javascripts`))
}

function image(file) {
  console.log('Image', file, 'saved on Dropbox...')
  return gulp.src(`../${ current_project }/assets/images/**/**/**/*`)
  //.pipe(imagemin())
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
const sass_watch = gulp.watch(`../${ current_project }/assets/sass/**/**/**/*`);
const css_watch = gulp.watch(`../${ current_project }/assets/stylesheets/**/**/**/*.css`, { awaitWriteFinish: true });
const js_files = gulp.watch(`../${ current_project }/assets/javascripts/**/*.js`);
const liquids_files = gulp.watch(`../${ current_project }/liquids/**/**/**/*.liquid`);


function watchFiles() {
  js_files.on('change', js)
  liquids_files.on('change', function(file) {
    liquids(file)
  })
  sass_watch.on('change', function(file){
    compileSass(file)
  })
  css_watch.on('change', function(file, stats){
    compareCssFromRepWithDrop(file, stats)
  })
  images.on('change', image)
  fonts.on('change', font)
  images.on('add', image)
  fonts.on('add', font)
  gulp.watch(`../${ current_project }/assets/*`).on('change', function(file){
    console.log('File', file, 'saved on Dropbox...')
    return gulp.src([`../${ current_project }/assets/*.{json,xml}`, `../${ current_project }/assets/favicon.{ico,png}`])
    .pipe(gulp.dest(`${ output_folder }/public`))
  })
}

exports.default = gulp.parallel(dependencies, watchFiles);
