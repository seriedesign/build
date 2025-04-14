import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

export default async function syncDocIndex(storePath) {
    return new Promise((resolve, reject) => {
        const marpFile = path.join('doc/.marprc.json')
        if (fs.existsSync(marpFile)) {
            const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
            const distPath = path.join(storePath, 'dist', 'public', 'docs').replace(/\\/g, '/');
    
            const marp = spawn(cmd, ['marp', '-c', path.resolve('doc/.marprc.json').replace(/\\/g, '/'), `${storePath}/dist/public/docs/index.md`], { stdio: 'inherit' });

            marp.on('close', function (code) {
                if (code !== 0) {
                    return reject(new Error(`marp error ${code}`));
                }

                const replaceInFile = (filePath, searchValue, replaceValue) => {
                    const data = fs.readFileSync(filePath, 'utf8');
                    const result = data.replace(searchValue, replaceValue);
                    fs.writeFileSync(filePath, result, 'utf8');
                };
    
                const copyFile = (src, dest) => {
                    fs.copyFileSync(src, dest);
                };
    
                const indexPath = path.resolve(`${storePath}/dist/public/docs/index.html`);
                replaceInFile(indexPath, '<body', '<body style="background:#f9f8f8;"');
                replaceInFile(indexPath, '/body>', 'script src="../docs/documentation.js"></script></body>');
    
                copyFile(path.join('doc', 'documentation.css').replace(/\\/g, '/'), path.resolve(distPath, 'documentation.css'));
                copyFile(path.join('doc', 'documentation.js').replace(/\\/g, '/'), path.resolve(distPath, 'documentation.js'));
            
                resolve();
            });

            marp.on('error', (err) => { reject(err) });
        } else { resolve() }
    });
}