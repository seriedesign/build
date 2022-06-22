const fs = require('fs');
const path = require('path');
const unzipper = require('unzipper');

const unzip = async (template, subdomain) => {
  if (fs.existsSync(path.resolve(`../${subdomain}`))) {
    console.log('teste');
    // fs.rm(path.resolve(`../${subdomain}`), {
    //   recursive: true,
    // });
    fs.rmSync(path.resolve(`../${subdomain}`), {
      recursive: true,
    });
    console.log(`folder is deleted!`);
  }

  fs.createReadStream(path.resolve(`./templates/${template}-main.zip`))
    .pipe(unzipper.Extract({ path: path.resolve('./templates') }))
    .on('close', () => {
      fs.renameSync(
        path.resolve(`./templates/${template}-main`),
        path.resolve(`../${subdomain}`),
        (error) => {
          if (error) console.log(`Ocorreu um erro: ${error}`);
        }
      );
    })
    .promise();
};

module.exports = { unzip };
