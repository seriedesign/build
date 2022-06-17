const fs = require('fs');
const path = require('path');
const { argv } = require('yargs');
const unzipper = require('unzipper');

const projectFolderPath = 'basictemplate-main';
const projectFolderName = argv.projectfoldername;

const unzipTask = (cb) => {
  fs.createReadStream(path.resolve(`../${projectFolderPath}.zip`))
    .pipe(unzipper.Extract({ path: path.resolve(`../`) }))
    .on('close', () => {
      fs.rename(
        path.resolve(`../${projectFolderPath}`),
        path.resolve(`../${projectFolderName}`),
        (error) => {
          if (error) console.log(`Ocorreu um erro: ${error}`);
        }
      );
    });

  cb();
};

module.exports = { unzipTask };
