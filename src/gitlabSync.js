const path = require('path')
const argv = require('yargs').argv;
const execSync = require('child_process').execSync
const warningMessage = require('../src/warningMessage');
const simpleGit = require('simple-git');

const outputFolder = path.resolve(`../${argv.store}/`);
const AUTO_BRANCH_NAME = 'auto-deploy'

simpleGit().clean(simpleGit.CleanOptions.FORCE);
const git = simpleGit(outputFolder, { binary: 'git' })

const GitlabSync = {

  handleCommitPush: async function() {
    // garante que usa o remote correto
    let repoPath = `git@gitlab.com:vnda/setup/${argv.store}.git`
    if (argv.agent !== 'vnda') {
      repoPath = `git@gitlab.com:vnda/ag-ncias/${argv.agent.toLowerCase()}/${argv.store}.git`
    }

    console.log(`--> BUILD: Remote origin ${repoPath}\n`)

    // Commita os arquivos alterados
    const status = await git.status()
    if (!status.isClean()) {
      console.log(`--> BUILD: Realizando o commit dos arquivos pendentes...\n`)
      const timestamp = Date.now()
      const date = new Date(timestamp)
      await git.add(['.'])
      await git.commit(`Deploy ${date.getDay()}/${date.getMonth() + 1}/${date.getFullYear()}`)
    }

    // Muda branch para deploy automatizado
    const branchList = await git.branchLocal()
    const currentBranch = branchList.current
    for (const branch of branchList.all) {
      console.log('-- branch: ', branch)
      if (branch === AUTO_BRANCH_NAME) {
        console.log('--> Apagando branch auto-deploy... \n')
        await git.deleteLocalBranch(AUTO_BRANCH_NAME, true)
      }
    }

    await git.checkoutLocalBranch(AUTO_BRANCH_NAME)

    // Adiciona o remote local, caso não tenha
    const remotes = await git.getRemotes()
    let hasRemote = false
    remotes.forEach(remote => {
      if (remote.name === AUTO_BRANCH_NAME) hasRemote = true
    })
    
    if (!hasRemote) {
      console.log('--> BUILD: Criando remote origin...\n')
      await git.addRemote(AUTO_BRANCH_NAME, repoPath)
    }

    // Faz o push
    try {
      console.log('--> BUILD: Realizando o push para o gitlab...\n')
      execSync(`cd ../${argv.store} && git push --force --set-upstream ${AUTO_BRANCH_NAME} ${AUTO_BRANCH_NAME}`, { stdio: [0, 1, 2] })
      await git.checkout(currentBranch, {})
      console.log('\n--> BUILD: Envio dos arquivos para o gitlab finalizado com sucesso.\n')
      return true
    } catch (error) {
      console.log('\n--> BUILD: Erro no envio dos arquivos para o gitlab.\n')
      console.log(error.message);
      
      await git.checkout(currentBranch, {})
      return false
    }
  },

  init: async function() {
    const isRepo = await git.checkIsRepo()

    if (!isRepo) {
      warningMessage(` Repositório git não encontrado!\n\n Verifique a importação dos arquivos do template base\n ou inicie o projeto git com o comando:\n\n git init --initial-branch main`)
      return false
    }

    console.log(`--> BUILD: Iniciando o envio dos arquivos para o gitlab...\n`)
    const done = GitlabSync.handleCommitPush()
    return done
  }
}

module.exports = GitlabSync
