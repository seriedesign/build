import fs from 'fs';
import { exec } from 'child_process';
import path from 'path';

export default async function generateTable(storePath) {
	if (fs.existsSync(path.join(storePath, 'generateTable.js'))) {
		return exec(`node ${path.join(storePath, 'generateTable.js')}`, function (err, stdout, stderr) {
			console.log(stdout);
			console.log(stderr);
		});
	}
}