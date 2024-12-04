import fs from 'fs';
import path from 'path';
import https from 'https';

const downloadVndaJs = async function(storePath) {
    const files = [
        {
            url: 'https://d1cge10r817zif.cloudfront.net/vndajs/staging/vnda.min.js',
            path: path.resolve(storePath, 'assets', 'javascripts', 'vnda.min.js')
        },
        {
            url: 'https://d1cge10r817zif.cloudfront.net/vndajs/staging/vnda.min.js.map',
            path: path.resolve(storePath, 'assets', 'javascripts', 'vnda.min.js.map')
        }
    ];

    const downloadFile = (item) =>
        new Promise((resolve, reject) => {
            const file = fs.createWriteStream(item.path);
            https.get(item.url, (response) => {
                response.pipe(file);
                file.on('finish', () => resolve(file.close()));
            }).on('error', (err) => {
                fs.unlink(item.path, () => reject(err));
            });
        });

    try {
        await Promise.all(files.map(downloadFile));
    } catch (err) {
        console.error('Error during download:', err);
    }
}

export default downloadVndaJs;