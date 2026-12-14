const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'dist','source.md'),'utf8').replace(/\r/g,'');
const rows=[];
let section='',sub='',fence=false;
for(const line of source.split('\n')){
  if(line.startsWith('```'))fence=!fence;
  if(!fence&&/^## [^#]/.test(line)){section=line.slice(3).trim();sub='';}
  if(!fence&&/^### [^#]/.test(line))sub=line.slice(4).trim();
  for(const m of line.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g)){
    let url=m[2].split(/[?#]/)[0];
    if(!url.startsWith('https://outcomeschool.com/blog/')||url.endsWith('/blog/'))continue;
    rows.push({url,label:m[1].replace(/\*|`/g,''),section,sub});
  }
}
const unique=[...new Map(rows.map(x=>[x.url,x])).values()];
const decode=s=>String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n));
const plain=s=>decode(String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
const meta=(html,key)=>{let m=html.match(new RegExp(`<meta\\s+(?:name|property)=["']${key}["']\\s+content=["']([^"']*)["']`,'i'))||html.match(new RegExp(`<meta\\s+content=["']([^"']*)["']\\s+(?:name|property)=["']${key}["']`,'i'));return decode(m?.[1]||'')};
let next=0,done=0;
const results=new Array(unique.length);
async function worker(){while(next<unique.length){let i=next++,row=unique[i];try{
  let response=await fetch(row.url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'AI-System-Design-Lab-Research/1.0'}});
  if(!response.ok)throw Error(`HTTP ${response.status}`);
  let html=await response.text();
  let title=plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||meta(html,'og:title')||row.label);
  let description=meta(html,'description')||meta(html,'og:description');
  let image=meta(html,'og:image');
  let headings=[...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map(x=>plain(x[1])).filter(Boolean).slice(0,25);
  let examples=[...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(x=>plain(x[1])).filter(x=>/^(Let.s say|Suppose|For example|Imagine|Consider|Here is an example|Example:)/i.test(x)&&x.length>60&&x.length<600).slice(0,3);
  results[i]={...row,title,description,image,headings,examples,status:'ok'};
}catch(error){results[i]={...row,status:'error',error:String(error.message)}}
  done++;if(done%25===0||done===unique.length)console.log(`${done}/${unique.length}`);
}}
Promise.all(Array.from({length:4},worker)).then(()=>{
  fs.mkdirSync(path.join(__dirname,'research'),{recursive:true});
  fs.writeFileSync(path.join(__dirname,'research','articles.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify({total:results.length,ok:results.filter(x=>x.status==='ok').length,withImages:results.filter(x=>x.image).length,errors:results.filter(x=>x.status==='error').slice(0,10).map(x=>x.url)}));
});

