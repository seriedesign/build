import fse from 'fs-extra';
import path from 'path';

const copyPrints = async function(projectPath) {
    const printsEntryPoints = `${projectPath}/assets/images/prints`;
    const outputPath = path.resolve(projectPath, 'dist', 'public', 'images', 'prints');

    if (!fse.existsSync(printsEntryPoints)) {
        return;
    }

    await fse.copy(printsEntryPoints, outputPath);
}

export default copyPrints;