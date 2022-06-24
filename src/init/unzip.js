const fs = require('fs');
const path = require('path');
const unzipper = require('unzipper');

const unzip = async (template, subdomain) => {
  const subdomainPath = path.resolve(`../${subdomain}`);
  const zipPath = path.resolve(`./templates/${template}-main`);
  const zip = path.resolve(`./templates/${template}-main.zip`);
  const templatesPath = path.resolve('./templates');

  if (fs.existsSync(subdomainPath)) {
    fs.rmSync(subdomainPath, {
      recursive: true,
    });
  }

  return fs
    .createReadStream(zip)
    .pipe(unzipper.Extract({ path: templatesPath }))
    .on('close', () =>
      fs.renameSync(zipPath, subdomainPath, (error) => {
        if (error) console.log(`Ocorreu um erro: ${error}`);
      })
    )
    .promise();
};

module.exports = { unzip };
