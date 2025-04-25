import fs from 'fs/promises';

const arrPages = [];

async function readMd(dir, file) {
	try {
		let text = await fs.readFile(dir + file, 'utf8');

		let image = '';

		if (!text.includes('![Computer](../images/prints/computer.png)'))
			image = `
- ![Computer](../images/prints/computer.png)
- ![Print](../images/prints/${file.replace('.md', '').replace(' ', '-').toLowerCase()}.png)

`;

		let newText = image + text.replace(/(\r?\n\*\*\*\r?\n)/, '').replace(/(\-.\-.\-\r\n\r\n\r\n)/, '') + '\r\n***\r\n';

		await fs.writeFile(dir + file, newText);

		let arrH2 = [];
		let h1 = /[^#]#\s(.*?)[\n\r].*/g.exec(text) || [];

		let regex = /[^#]##\s(.*?)[\n\r].*/g;
		let myArray;
		while ((myArray = regex.exec(text)) !== null) {
			arrH2.push(myArray[1]);
		}

		let arrPage = [];
		arrPage.push(h1[1]);
		arrPage.push(arrH2);
		arrPages.push(arrPage);
	} catch (err) {
		console.log('Error readMd', err);
	}
}

export default async function generateTable(storePath) {
	try {
		let files = await fs.readdir(`${storePath}/docs/`);
		files.sort();

		for (const file of files) {
			let isDir = (await fs.stat(`${storePath}/docs/${file}`)).isDirectory();
			if (isDir) {
				let files2 = await fs.readdir(`${storePath}/docs/${file}/`);
				files2.sort();

				for (const file2 of files2.filter((f) => f.includes('md'))) {
					let page = await readMd(`${storePath}/docs/${file}/`, file2);
					if (page) arrPages.push(page);
				}
			} else if (file.includes('md') && !file.includes('TABLE') && !file.includes('index')) {
				let page = await readMd(`${storePath}/docs/`, file);
				if (page) arrPages.push(page);
			}
		}

		let md = `
<!-- _class: table-of-contents -->

# Orientações de cadastro

![Logo Vnda](../images/prints/vnda.svg)

## [Tabela de conteúdos](#1)
\n`;
        arrPages.forEach((pg, index) => {
            md += `- ### [${pg[0]}](#${index + 2}) \r`;
            for (let i = 0; i < pg[1].length; i++) {
                md += `   - [${i + 1} ${pg[1][i]}](#${index + 2}) \r`;
            }
            md += `\r\r`;
        });
        md += `
\r
***
\r
`;

		await fs.writeFile(`${storePath}/docs/00-TABLE.md`, md);
	} catch (err) {
		console.log('Error generateTable', err);
	}
}