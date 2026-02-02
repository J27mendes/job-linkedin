# LinkedIn Job Scraper 🚀

Este é um script de automação em Node.js que utiliza Puppeteer para buscar vagas de emprego no LinkedIn. O sistema filtra os resultados por palavras-chave e localização, salvando apenas as vagas novas para evitar repetições.

## 🛠️ Tecnologias e Requisitos

Node.js: v22.13.0

NPM: 10.9.2

Bibliotecas Principal: Puppeteer (Automação de Navegador)

## 📋 Funcionalidades

Busca em Lote: Realiza múltiplas pesquisas baseadas em uma lista de termos técnicos.

Filtro Inteligente: Filtra títulos de vagas e localizações específicas (Ex: Remoto, Recife, João Pessoa).

Controle de Duplicatas: Utiliza um arquivo vagas.json para rastrear IDs de vagas já visualizadas.

Saída Formatada: Gera um arquivo novas_vagas.txt com os links e detalhes das oportunidades encontradas no dia.

## 📂 Estrutura de Dependências

Conforme as necessidades do script job-linkedin.mjs, o arquivo de configuração necessário é:

JSON

{
"name": "linkedin-job-scraper",
"version": "1.0.0",
"type": "module",
"scripts": {
"start": "node job-linkedin.mjs"
},
"dependencies": {
"puppeteer": "^24.4.0"
}
}
🚀 Como Executar
Instale as dependências:

Bash

npm install
Execute o scraper:

Bash

npm start
Verifique os resultados:

As novas vagas aparecerão em novas_vagas.txt.

O histórico de IDs será atualizado em vagas.json.

Se por algum motivo você não quiser usar o NPM
node job-linkedin.mjs

## ⚙️ Configuração

Você pode personalizar as buscas editando as seguintes constantes no arquivo job-linkedin.mjs:

allowedTitles: Cargos de seu interesse.

allowedLocations: Cidades ou modalidades (Remoto, Híbrido).

searchQueries: Os termos exatos que o script jogará na busca do LinkedIn.
