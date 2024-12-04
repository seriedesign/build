import path from 'path';
import * as sass from 'sass';
import postcss from 'postcss';
import cssnano from 'cssnano';
import autoprefixer from 'autoprefixer';
import { glob } from 'glob';
import { mkdirp } from 'mkdirp';
import { writeFile } from 'fs/promises';

const processScss = async function (storePath) {
    const stylesheetsPath = {
        src: `${storePath}/assets/sass/**/!(custom_style).scss`,
        dist: path.resolve(storePath, 'dist', 'public', 'stylesheets')
    };

    try {
        await mkdirp(stylesheetsPath.dist);
        await mkdirp(path.resolve(stylesheetsPath.dist, 'pages', 'institucional'));

        const files = await glob(stylesheetsPath.src);
        const scssFiles = files.filter(file => !path.basename(file).startsWith('_'));

        const compilePromises = scssFiles.map(async (file) => {
            const outputName = file.split('sass')[1].replace('.scss', '.css');
            const outputPath = path.join(stylesheetsPath.dist, outputName);
            const compiled = sass.compile(file);

            const result = await postcss([autoprefixer(), cssnano()])
                .process(compiled.css, { from: file });

            await writeFile(outputPath, result.css);
        });
        await Promise.all(compilePromises);
    } catch (err) {
        console.error('\nError ao processar os arquivos Scss', err.toString(), "\n\n");
    }
}

export default processScss;