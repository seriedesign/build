import fs from 'fs';
import exec from 'child_process';

export default async function generateTable(storePath){
    if (fs.existsSync(`../${storePath}/generateTable.js`)){
        return exec(`node ../${storePath}/generateTable.js`, function (err, stdout, stderr) {
            console.log(stdout);
            console.log(stderr);
        });
    }
}