1. No repositório do projeto, instale a dependência dotenv
- npm install -D dotenv

2. No repositório da loja, crie uma pasta com o nome "scripts" na raiz do projeto

3. Copie os três scripts da pasta sample_scripts para dentro dessa pasta criada
- deploy.js
- dev.js
- sync.js

4. No arquivo package.json da loja, substitua os scripts para os que estão dentro do arquivo scripts.json

5. Copie o arquivo ".env.sample" para a raiz do projeto

6. Crie um arquivo ".env" na raiz do projeto. Dentro dele, coloque as informações com base no exemplo do arquivo ".env.sample". OBS: a variável PREVIEW não é obrigatória, use-a somente quando for fazer uso de um preview
