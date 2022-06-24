const fs = require('fs');
const path = require('path');

const rename = (subdomain, host) => {
  const file = fs
    .readFileSync(path.resolve(`../${subdomain}/package.json`))
    .toString();

  const package = JSON.parse(file || {});

  package.name = subdomain;
  package.config.url = `https://${subdomain}.vnda.dev`;
  package.config.nameprod = host;

  fs.writeFileSync(
    path.resolve(`../${subdomain}/package.json`),
    JSON.stringify(package, null, 2)
  );
};

module.exports = { rename };
