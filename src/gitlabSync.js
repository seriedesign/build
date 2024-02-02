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
    console.log(`\n--> BUILD: Iniciando o envio dos arquivos para o gitlab...`)

    // garante que usa o remote correto
    let repoPath = `git@gitlab.com:vnda/setup/${argv.store}.git`
    if (argv.agent !== 'vnda') {
      repoPath = `git@gitlab.com:vnda/ag-ncias/${argv.agent.toLowerCase()}/${argv.store}.git`
    }

    console.log(`\n--> BUILD: Remote origin ${repoPath}`)

    // Commita os arquivos alterados
    const status = await git.status()
    if (!status.isClean()) {
      console.log(`\n--> BUILD: Realizando o commit dos arquivos pendentes...`)
      const timestamp = Date.now()
      const date = new Date(timestamp)
      await git.add(['.'])
      await git.commit(`Deploy ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`)
    }

    // Garante que a branch atual não é a branch de auto-deploy
    const branchList = await git.branchLocal()
    const defaultEntry = branchList.all.filter(branch => {
      if (branch == 'main' || branch == 'master') return branch
    })[0]

    const currentBranch = branchList.current == 'auto-deploy' ? defaultEntry : branchList.current

    await git.checkout(currentBranch)

    // Recria a branch de auto-deploy
    for (const branch of branchList.all) {
      if (branch === AUTO_BRANCH_NAME) {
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
      console.log(`\n--> BUILD: Remote para ${AUTO_BRANCH_NAME} não encontrado. Criando remote...\n`)
      await git.addRemote(AUTO_BRANCH_NAME, repoPath)
    }

    // Busca por atualizações gerais em todos os remotes, através de git fetch
    const remotesForFetch = await git.branch({ '-r': true })
    let haveToFetch = true
    remotesForFetch.all.forEach(remote => {
      if (remote.includes('auto-deploy/')) haveToFetch = false
    })
    
    if (haveToFetch) {
      try {
        console.log('\n--> BUILD: Buscando informações do remote auto-deploy. Por favor, autentique caso necessário...\n')
        execSync(`cd ../${argv.store} && git fetch auto-deploy`, { stdio: [0, 1, 2] })
  
      } catch (error) {
        console.log('\n--> BUILD: Repositório remoto para auto-deploy não encontrado. Caso você tenha autenticado corretamente e o gitlab apresentou erro "fatal: could not read from remote repository", aguarde o processo de criação, que será executado numa etapa adiante. Se você não autenticou corretamente, a etapa de criação futura poderá gerar erro.\n')
      }
    }

    // Verifica se já existe branch main e cria, caso não tenha
    const remoteBranches = await git.branch({ '-r': true })

    console.log('\n--> BUILD: Branches remotos encontrados:', remoteBranches.all)

    if (!remoteBranches.all.includes('auto-deploy/main')
        && !remoteBranches.all.includes('origin/main')
        && !remoteBranches.all.includes(`${argv.store}/main`)) {
      try {
        console.log('\n--> BUILD: Repositório para auto-deploy não encontrado. Criando o repositório, por favor autentique caso necessário...')
        execSync(`cd ../${argv.store} && git push ${AUTO_BRANCH_NAME} main`, { stdio: [0, 1, 2] })
      } catch (error) {
        console.log('\n--> BUILD: Erro ao criar o repositório para auto-deploy no gitlab.')
        console.log(error.message);
        await git.checkout(currentBranch, {})
        return false
      }
    }

    // Faz o push
    try {
      console.log('\n--> BUILD: Enviando o código para a branch de auto-deploy. Por favor, autentique caso necessário...')
      execSync(`cd ../${argv.store} && git push --force ${AUTO_BRANCH_NAME} ${AUTO_BRANCH_NAME}`, { stdio: [0, 1, 2] })
      await git.checkout(currentBranch, {})
      console.log('\n--> BUILD: Envio dos arquivos para o gitlab finalizado com sucesso.')
      return true
    } catch (error) {
      console.log('\n--> BUILD: Erro no envio dos arquivos para o gitlab.')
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

    const done = GitlabSync.handleCommitPush()
    return done
  }
}

module.exports = GitlabSync
