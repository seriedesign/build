const path = require('path');
const fs = require('fs');
const axios = require('axios').default;
const { templateFolderAlreadyExists } = require('./validations');

async function downloadTemplate(baseUrl) {
  const fileName = path.basename(baseUrl);
  const dir = './templates';

  templateFolderAlreadyExists(dir);

  const localFilePath = path.resolve(dir, fileName);

  const response = await axios({
    method: 'GET',
    url: baseUrl,
    responseType: 'stream',
  });

  const writable = fs.createWriteStream(localFilePath);

  return new Promise((resolve, reject) => {
    let error = null;

    response.data.pipe(writable);

    writable.on('error', (err) => {
      writable.close();
      reject(err);
    });

    writable.on('close', () => {
      if (!error) {
        resolve(true);
      }
    });
  });
}

module.exports = { downloadTemplate };
