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
                const storeName = path.basename(storePath);

                // Injeta um CSS no Head para esconder o body cru imediatamente, ANTES dele renderizar na tela
                const hideBodyStyle = `
                    <style>
                        body { opacity: 0; }
                        body.js-loaded { opacity: 1; transition: opacity 0.5s ease; }
                    </style>
                    </head>
                `;
                replaceInFile(indexPath, '</head>', hideBodyStyle);

                // Injeção clássica (sem opacity ou handlers malucos)
                replaceInFile(indexPath, '<body', '<body style="background:#f9f8f8;"');

                const scriptsToInject = `
                       <script>window.OLIST_STORE_HOST = '${storeName}.vnda.dev';</script>
                       <script src="../docs/marked.min.js"></script>
                       <script src="../docs/chatbot.js"></script>
                       <script src="../docs/documentation.js"></script>
                   </body>
                   `;
                replaceInFile(indexPath, '/body>', scriptsToInject);

                copyFile(path.join('doc', 'documentation.css'), path.join(distPath, 'documentation.css'));
                copyFile(path.join('doc', 'documentation.js'), path.join(distPath, 'documentation.js'));

                const distChatbotPath = path.join(distPath);
                copyFile(path.join('doc', 'chatbot', 'chatbot.css'), path.join(distChatbotPath, 'chatbot.css'));
                copyFile(path.join('doc', 'chatbot', 'chatbot.js'), path.join(distChatbotPath, 'chatbot.js'));
                copyFile(path.join('doc', 'chatbot', 'marked.min.js'), path.join(distChatbotPath, 'marked.min.js'));
                resolve();

            } catch (error) {
                reject(new Error(`marp error: ${error.message}`));
            }

        } else {
            resolve();
        }
    });
}