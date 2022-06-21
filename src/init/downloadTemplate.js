const path = require('path');
const fs = require('fs');
const axios = require('axios').default;

async function downloadTemplate(baseUrl) {
  const fileName = path.basename(baseUrl);
  const dir = './templates';

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
  }

  const localFilePath = path.resolve(dir, fileName);

  try {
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
        error = err;

        writable.close();

        reject(err);
      });

      writable.on('close', () => {
        if (!error) {
          resolve(true);
        }

        console.log(`Download concluído. Verifique na pasta ${localFilePath}`);
      });
    });
  } catch (err) {
    throw new Error(err);
  }
}

module.exports = { downloadTemplate };
