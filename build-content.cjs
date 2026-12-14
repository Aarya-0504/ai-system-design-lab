const fs=require('node:fs');
const path=require('node:path');
const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'research','articles.json'),'utf8'));
const articles={};
for(const row of rows){
  if(row.status!=='ok')continue;
  articles[row.url]={title:row.title,image:row.image};
}
fs.writeFileSync(path.join(__dirname,'dist','articles.js'),`const ARTICLE_INDEX=${JSON.stringify(articles)};\n`);
console.log(`Indexed ${Object.keys(articles).length} linked articles.`);

