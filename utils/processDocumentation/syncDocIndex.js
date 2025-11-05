import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export default async function syncDocIndex(storePath) {
    return new Promise((resolve, reject) => {
        const marpFile = path.join('doc', '.marprc.json');

        if (fs.existsSync(marpFile)) {

            const marpConfigPath = path.resolve('doc', '.marprc.json');
            const markdownFile = path.join(storePath, 'dist', 'public', 'docs', 'index.md');
            const distPath = path.join(storePath, 'dist', 'public', 'docs');

            try {
                execSync(`npx marp -c "${marpConfigPath}" "${markdownFile}"`, {
                    stdio: 'inherit'
                });
                const replaceInFile = (filePath, searchValue, replaceValue) => {
                    const data = fs.readFileSync(filePath, 'utf8');
                    const result = data.replace(searchValue, replaceValue);
                    fs.writeFileSync(filePath, result, 'utf8');
                };

                const copyFile = (src, dest) => {
                    fs.copyFileSync(src, dest);
                };

                const indexPath = path.join(storePath, 'dist', 'public', 'docs', 'index.html');

                replaceInFile(indexPath, '<body', '<body style="background:#f9f8f8;"');
                replaceInFile(indexPath, '/body>', 'script src="../docs/documentation.js"></script></body>');
                copyFile(path.join('doc', 'documentation.css'), path.join(distPath, 'documentation.css'));
                copyFile(path.join('doc', 'documentation.js'), path.join(distPath, 'documentation.js'));
                resolve();

            } catch (error) {
                reject(new Error(`marp error: ${error.message}`));
            }

        } else {
            resolve();
        }
    });
}