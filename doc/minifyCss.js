import fs from 'fs';
import path from 'path';
import postcss from 'postcss';
import postcssImport from 'postcss-import';
import cssnano from 'cssnano';

const inputFile = path.resolve('doc/documentation.scss');
const outputFile = path.resolve('doc/documentation.css');

async function minifyCss() {
  try {
    if (!fs.existsSync(inputFile)) {
      console.error(`Arquivo de entrada não encontrado: ${inputFile}`);
      return;
    }

    const scssContent = fs.readFileSync(inputFile, 'utf8');

    const result = await postcss([
      postcssImport,
      cssnano({
        preset: ['default', { discardComments: false }]
      })
    ]).process(scssContent, { from: inputFile, to: outputFile });

    fs.writeFileSync(outputFile, result.css, 'utf8');
    console.log(`Arquivo CSS gerado com sucesso: ${outputFile}`);
  } catch (error) {
    console.error('Erro ao processar o CSS:', error);
  }
}

minifyCss();