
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
  
      const writable = response.data.pipe(fs.createWriteStream(localFilePath));
      writable.on('finish', () => {
        console.log(`Download concluído. Verifique na pasta ${localFilePath}`);
      });
    } catch (err) {
      throw new Error(err);
    }
  }

  module.exports = { downloadTemplate };
