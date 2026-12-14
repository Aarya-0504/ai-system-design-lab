const STAGES=[
  {title:'The foundations',start:'About This AI System Design Guide',desc:'What an AI system is and why its constraints change the design.'},
  {title:'Inference & hardware',start:'Inference Server',desc:'GPU serving, tokens, latency, prefill, and decode.'},
  {title:'Scaling & capacity',start:'Scaling AI Systems',desc:'Parallelism, autoscaling, estimates, and load balancing.'},
  {title:'Caching & routing',start:'Caching in AI',desc:'Reuse work and send each request to the right model.'},
  {title:'Retrieval & RAG',start:'Vector Database',desc:'Turn external knowledge into grounded answers.'},
  {title:'Context engineering',start:'Context Window Management',desc:'Keep the most useful information in a finite window.'},
  {title:'Production serving',start:'Streaming Responses',desc:'Stream, queue, limit, and route live workloads.'},
  {title:'Agents & tools',start:'AI Agents and Agentic Systems',desc:'Build controlled loops with tools, MCP, and memory.'},
  {title:'Multi-agent systems',start:'Multi-Agent Systems',desc:'Coordinate specialist agents and understand A2A.'},
  {title:'Multimodal & voice',start:'Multimodal Systems',desc:'Design systems for images, audio, and edge devices.'},
  {title:'Safety & privacy',start:'Guardrails and Safety',desc:'Guard against misuse, prompt injection, and data leaks.'},
  {title:'Evaluation & operations',start:'Observability in AI Systems',desc:'Measure quality, trace failures, and manage prompts.'},
  {title:'Cost & optimization',start:'Cost Optimization',desc:'Reduce spend and latency while keeping systems reliable.'},
  {title:'Design & interviews',start:'How to Solve Any AI System Design Problem',desc:'Apply an eight-step framework to real case studies.'}
];
const QUESTIONS=[
  {q:'What makes AI system design different from a conventional API design?',a:['Only the choice of programming language','Tokens, GPU capacity, variable outputs, streaming, and cost per request','A requirement to use a vector database'],right:1,why:'AI applications inherit ordinary system constraints and add model-specific latency, compute, quality, and cost concerns.'},
  {q:'Which phase processes the prompt before the model starts generating?',a:['Prefill','Decode','Reranking'],right:0,why:'Prefill handles the input prompt. Decode then generates output tokens one at a time.'},
  {q:'What does tensor parallelism do?',a:['Splits user traffic across regions','Splits a model operation across multiple GPUs','Stores old requests in a cache'],right:1,why:'Tensor parallelism partitions tensors and computation across GPUs when one device is insufficient or slower.'},
  {q:'What does a prompt cache primarily reuse?',a:['The computation for repeated input prefixes','A semantic match to any similar question','The complete vector database'],right:0,why:'Prompt caching avoids recomputing repeated prompt prefixes and can reduce time to first token and input cost.'},
  {q:'Why combine keyword and vector search in RAG?',a:['To avoid all evaluation','To capture exact terms and semantic similarity','To eliminate document parsing'],right:1,why:'Hybrid search can find both precise identifiers and semantically related passages.'},
  {q:'What is a practical response to an overfull context window?',a:['Keep adding text indefinitely','Select, summarize, or compact useful information','Use more agents by default'],right:1,why:'Context management preserves the information needed for the current task within the model’s limits.'},
  {q:'Why stream a model response?',a:['It always lowers total compute cost','It lets the user see output as it is generated','It removes the need for rate limits'],right:1,why:'Streaming improves perceived responsiveness even if the full response takes the same time.'},
  {q:'When is an agent preferable to a fixed workflow?',a:['When steps must be chosen dynamically','Whenever an LLM is used','When every step is already known'],right:0,why:'An agent can select actions at runtime; a fixed workflow is often simpler when steps are predetermined.'},
  {q:'What is MCP primarily for?',a:['Connecting an agent to tools and data','Compressing model weights','Training multiple agents together'],right:0,why:'MCP standardizes how AI applications discover and use tools and data sources.'},
  {q:'What is especially important in a real-time voice assistant?',a:['A low-latency pipeline with interruption handling','A large batch queue for every turn','Only text-only evaluation'],right:0,why:'Speech recognition, model response, and speech output must be coordinated within a tight latency budget.'},
  {q:'What should enforce an irreversible action by an AI agent?',a:['A sentence in the prompt alone','Application code and an approval boundary','A larger context window'],right:1,why:'Hard rules and authorization belong in trusted code, because untrusted text can influence model behavior.'},
  {q:'Why keep evaluation separate from ordinary unit tests?',a:['Model outputs can vary and require quality judgments','Unit tests are always too slow','Evaluations are only for training'],right:0,why:'Quality, grounding, safety, and task success often require datasets and evaluators beyond exact string matches.'},
  {q:'Which change can reduce both retrieval noise and LLM token cost?',a:['Retrieve fewer, more relevant chunks','Always use the largest model','Increase output length'],right:0,why:'Better retrieval can shorten prompts while improving the evidence available to the model.'},
  {q:'What should come first in an AI system design interview?',a:['Pick a GPU vendor','Clarify requirements and success measures','Draw a multi-agent diagram'],right:1,why:'Requirements anchor every later choice: data, latency, quality, cost, safety, and scale.'}
];
const $=s=>document.querySelector(s);
const state={sections:[],active:0,tab:'design',quizStage:0,quizChoice:null,design:{rag:true,cache:false,guard:true,eval:true}};
const saved=JSON.parse(localStorage.getItem('ai-system-design-lab')||'{}');
const progress={done:saved.done||{},notes:saved.notes||{}};
const persist=()=>localStorage.setItem('ai-system-design-lab',JSON.stringify(progress));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.toLowerCase().replace(/<[^>]*>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function parseSource(md){
  let sections=[],current=null,fence=false;
  for(const line of md.replace(/\r/g,'').split('\n')){
    if(/^```/.test(line))fence=!fence;
    if(!fence&&/^## [^#]/.test(line)){
      current={title:line.slice(3).trim(),lines:[],sub:[]};sections.push(current);
    }else if(current){current.lines.push(line);if(!fence&&/^### [^#]/.test(line))current.sub.push(line.slice(4).trim());}
  }
  sections=sections.slice(sections.findIndex(s=>s.title==='About This AI System Design Guide'));
  sections.forEach((s,i)=>{s.id=i;s.stage=stageFor(i,sections);s.summary=summary(s.lines);});
  return sections;
}
function stageFor(index,sections){let stage=0;STAGES.forEach((s,i)=>{let start=sections.findIndex(x=>x.title===s.start);if(start>=0&&index>=start)stage=i;});return stage;}
function summary(lines){let text=lines.join('\n').split(/\n\s*\n/).map(x=>x.trim()).find(x=>x&&!/^([#>`*\-|]|\d+\.)/.test(x)&&x.length>35)||'';return text.replace(/!?(\[([^\]]+)\])\([^)]*\)/g,'$2').replace(/[\*`_]/g,'').slice(0,220);}
function inline(s){return esc(s).replace(/!\[([^\]]*)\]\((https?:\/\/[^)]+)\)/g,(_,alt,url)=>`<img loading="lazy" alt="${alt}" src="${url}">`).replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,(_,label,url)=>`<a href="${url}" target="_blank" rel="noopener">${label}</a>`).replace(/\[([^\]]+)\]\(#[^)]+\)/g,'$1').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*([^*]+)\*/g,'<em>$1</em>');}
function markdown(lines){
  let html='',para=[],list=null,quote=[],code=[],inCode=false,table=[];
  const flushPara=()=>{if(para.length){html+=`<p>${inline(para.join(' '))}</p>`;para=[];}};
  const flushList=()=>{if(list){html+=`</${list}>`;list=null;}};
  const flushQuote=()=>{if(quote.length){html+=`<blockquote>${inline(quote.join(' '))}</blockquote>`;quote=[];}};
  const flushTable=()=>{if(table.length){let rows=table.filter(x=>!/^\s*\|?\s*[-:| ]+\|?\s*$/.test(x));html+='<table>'+rows.map((row,i)=>'<tr>'+row.replace(/^\||\|$/g,'').split('|').map(cell=>`<${i?'td':'th'}>${inline(cell.trim())}</${i?'td':'th'}>`).join('')+'</tr>').join('')+'</table>';table=[];}};
  for(const line of [...lines,'']){
    if(/^```/.test(line)){flushPara();flushList();flushQuote();flushTable();if(inCode){html+=`<pre><code>${esc(code.join('\n'))}</code></pre>`;code=[];inCode=false;}else inCode=true;continue;}
    if(inCode){code.push(line);continue;}
    if(/^\|/.test(line)){flushPara();flushList();flushQuote();table.push(line);continue;}else flushTable();
    if(/^### /.test(line)){flushPara();flushList();flushQuote();let t=line.slice(4);html+=`<h3 id="${slug(t)}">${inline(t)}</h3>`;continue;}
    if(/^#### /.test(line)){flushPara();flushList();flushQuote();let t=line.slice(5);html+=`<h4 id="${slug(t)}">${inline(t)}</h4>`;continue;}
    if(/^> ?/.test(line)){flushPara();flushList();quote.push(line.replace(/^> ?/,''));continue;}else flushQuote();
    if(/^\s*[-*] /.test(line)){flushPara();if(list!=='ul'){flushList();html+='<ul>';list='ul';}html+=`<li>${inline(line.replace(/^\s*[-*] /,''))}</li>`;continue;}
    if(/^\s*\d+\. /.test(line)){flushPara();if(list!=='ol'){flushList();html+='<ol>';list='ol';}html+=`<li>${inline(line.replace(/^\s*\d+\. /,''))}</li>`;continue;}
    if(!line.trim()){flushPara();flushList();continue;}
    if(/^---+$/.test(line.trim())){flushPara();flushList();html+='<hr>';continue;}
    flushList();para.push(line.trim());
  }
  return html;
}
function stageSections(i){return state.sections.filter(x=>x.stage===i)}
function progressUpdate(){let done=state.sections.filter(x=>progress.done[x.id]).length,total=state.sections.length,pct=Math.round(done/total*100);$('#doneCount').textContent=done;$('#progressPercent').textContent=`${pct}%`;$('#progressRing').style.setProperty('--progress',`${pct}%`);$('#stageCount').textContent=STAGES.length;$('#topicCount').textContent=total;}
function renderNav(){let html=STAGES.map((s,i)=>{let items=stageSections(i),done=items.filter(x=>progress.done[x.id]).length;return `<button class="side-link" data-stage="${i}"><span class="side-index">${String(i+1).padStart(2,'0')}</span><span>${esc(s.title)}</span>${done===items.length?'<span class="side-check">✓</span>':''}</button>`}).join('');$('#stageNav').innerHTML=html;$('#stageNav').querySelectorAll('button').forEach(b=>b.onclick=()=>{filterStage(+b.dataset.stage);$('#sidebar').classList.remove('open')});}
function renderCards(filter='all'){let stages=STAGES.map((s,i)=>({s,i})).filter(x=>filter==='all'||x.i===+filter);$('#stageGrid').innerHTML=stages.map(({s,i})=>{let items=stageSections(i),done=items.filter(x=>progress.done[x.id]).length,pct=Math.round(done/items.length*100);return `<div class="stage-card"><div class="stage-top"><span class="stage-num">STAGE ${String(i+1).padStart(2,'0')}</span><span class="stage-badge">${items.length} topic${items.length===1?'':'s'}</span></div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><div class="stage-bottom"><div class="mini-progress" title="${done} of ${items.length} complete"><i style="width:${pct}%"></i></div><button data-open-stage="${i}">${done?'Continue':'Explore topics'}</button></div></div>`}).join('');document.querySelectorAll('[data-open-stage]').forEach(b=>b.onclick=()=>showStageTopics(+b.dataset.openStage));}
function filterStage(i){$('#stageFilter').value=i;renderCards(i);showStageTopics(i);document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',+b.dataset.stage===i));$('#crumbCurrent').textContent=STAGES[i].title;$('#curriculum').scrollIntoView({behavior:'smooth'});}
function showStageTopics(i){let items=stageSections(i);$('#searchResults').hidden=false;$('#searchResults').innerHTML=`<div class="result"><strong>Stage ${i+1}: ${esc(STAGES[i].title)}</strong><small>${items.length} lessons</small></div>`+items.map(s=>`<div class="result"><div><strong>${esc(s.title)}</strong><small>${s.sub.length?s.sub.length+' subtopics · ':''}${progress.done[s.id]?'Understood':'Ready to learn'}</small></div><button data-lesson="${s.id}">Open lesson</button></div>`).join('');attachLessonButtons();$('#searchResults').scrollIntoView({behavior:'smooth',block:'nearest'});}
function attachLessonButtons(){document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.lesson));}
function search(q){q=q.trim().toLowerCase();if(!q){$('#searchResults').hidden=true;renderCards($('#stageFilter').value);return;}let hits=state.sections.filter(s=>[s.title,...s.sub,s.summary].join(' ').toLowerCase().includes(q));$('#stageGrid').innerHTML='';$('#searchResults').hidden=false;$('#searchResults').innerHTML=`<div class="result"><strong>${hits.length} matching topics</strong><small>Search titles, subtopics, and explanations</small></div>`+hits.map(s=>`<div class="result"><div><strong>${esc(s.title)}</strong><small>${esc(STAGES[s.stage].title)}${s.sub.length?' · '+esc(s.sub.slice(0,3).join(', ')):''}</small></div><button data-lesson="${s.id}">Open lesson</button></div>`).join('');attachLessonButtons();}
function linkedArticles(s){
  const matches=[...s.lines.join('\n').matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g)];
  const seen=new Set();
  return matches.map(x=>({label:x[1].replace(/[\*`]/g,''),url:x[2].split(/[?#]/)[0]}))
    .filter(x=>x.url.startsWith('https://outcomeschool.com/blog/')&&!seen.has(x.url)&&seen.add(x.url))
    .map(x=>({...x,...(ARTICLE_INDEX[x.url]||{})}));
}
function articleMarkup(s){
  const items=linkedArticles(s);
  if(!items.length)return '';
  const cards=items.slice(0,2).map(x=>`<a class="article-card" href="${esc(x.url)}" target="_blank" rel="noopener">${x.image?`<img src="${esc(x.image)}" alt="Illustration for ${esc(x.title||x.label)}" loading="lazy">`:''}<span><small>OUTCOME SCHOOL ARTICLE</small><strong>${esc(x.title||x.label)}</strong><em>Read article ↗</em></span></a>`).join('');
  const more=items.slice(2).map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.label)}</a></li>`).join('');
  return `<section class="related-reading" id="related-reading"><div class="feature-head"><div><span class="feature-kicker">GO DEEPER</span><h3>Related articles</h3></div><span class="count-pill">${items.length} linked</span></div><p class="feature-caption">Explore the original deep dives connected to this lesson. Images and articles are by Outcome School.</p><div class="article-grid">${cards}</div>${more?`<details class="more-articles"><summary>Show all ${items.length} linked articles</summary><ul>${more}</ul></details>`:''}</section>`;
}
function exampleMarkup(s){
  const [situation,decision]=LESSON_EXAMPLES[s.title]||STAGE_EXAMPLES[s.stage];
  return `<section class="worked-example" id="worked-example"><div class="feature-kicker">WORKED EXAMPLE</div><h3>Put the idea to work</h3><p class="scenario">${esc(situation)}</p><button type="button" class="reveal-btn">Reveal the design move</button><div class="example-answer" hidden><span>DESIGN MOVE</span><p>${esc(decision)}</p></div></section>`;
}
function openLesson(id){
  const s=state.sections[id];state.active=id;
  $('#lessonStage').textContent=`STAGE ${String(s.stage+1).padStart(2,'0')} · ${STAGES[s.stage].title.toUpperCase()}`;
  $('#lessonTitle').textContent=s.title;
  $('#lessonArticle').innerHTML=`<div class="lesson-summary"><span class="feature-kicker">THE IDEA</span><p>${esc(s.summary||STAGES[s.stage].desc)}</p></div>${exampleMarkup(s)}${articleMarkup(s)}<details class="full-lesson" id="full-lesson"><summary>Read the complete guide section <span>⌄</span></summary><div class="full-lesson-content">${markdown(s.lines)}</div></details>`;
  $('#lessonToc').innerHTML=`<a href="#worked-example">Worked example</a>${linkedArticles(s).length?'<a href="#related-reading">Related articles</a>':''}<a href="#full-lesson">Complete explanation</a>`+s.sub.map(t=>`<a class="subtopic-link" href="#${slug(t)}">${esc(t)}</a>`).join('');
  $('#lessonToc').querySelectorAll('.subtopic-link').forEach(a=>a.onclick=()=>{$('#full-lesson').open=true});
  const reveal=$('#lessonArticle .reveal-btn');reveal.onclick=()=>{const answer=$('#lessonArticle .example-answer');answer.hidden=!answer.hidden;reveal.textContent=answer.hidden?'Reveal the design move':'Hide the design move'};
  $('#lessonNotes').value=progress.notes[id]||'';
  $('#completeLesson').textContent=progress.done[id]?'✓ Understood':'Mark understood';
  $('#prevLesson').disabled=id===0;$('#nextLesson').disabled=id===state.sections.length-1;
  $('#lessonDialog').showModal();$('#lessonArticle').scrollTop=0;
}
function renderTool(){document.querySelectorAll('.tab').forEach(b=>{let active=b.dataset.tab===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active)});if(state.tab==='design')renderDesign();if(state.tab==='cost')renderCost();if(state.tab==='quiz')renderQuiz();}
function renderDesign(){let opts=[['rag','Retrieval (RAG)','Ground answers in your knowledge base.'],['cache','Caching','Reuse repeated work to lower latency and cost.'],['guard','Guardrails','Screen unsafe input and validate output.'],['eval','Evaluation & traces','Measure quality and diagnose failures.']];$('#toolPanel').innerHTML=`<div class="tool-card"><h3>Design a support assistant</h3><p>Toggle components to see how the system changes. Imagine 100,000 users asking questions about your company policies.</p><div class="lab-layout"><div class="option-list">${opts.map(([id,title,desc])=>`<label class="option"><input type="checkbox" data-design="${id}" ${state.design[id]?'checked':''}><span><strong>${title}</strong><small>${desc}</small></span></label>`).join('')}</div><div><div class="diagram" id="designDiagram"></div><div class="feedback" id="designFeedback"></div></div></div></div>`;document.querySelectorAll('[data-design]').forEach(x=>x.onchange=()=>{state.design[x.dataset.design]=x.checked;updateDesign()});updateDesign();}
function updateDesign(){let d=state.design,parts=['User','API gateway'];if(d.guard)parts.push('Input guard');if(d.cache)parts.push('Cache');if(d.rag)parts.push('Retrieve + rerank');parts.push('LLM');if(d.guard)parts.push('Output guard');parts.push('Response');$('#designDiagram').innerHTML=parts.map((p,i)=>`${i?'<b>→</b>':''}<span>${p}</span>`).join('');let notes=[];if(!d.rag)notes.push('Company policy answers have no retrieval layer; grounding will be difficult.');if(!d.guard)notes.push('Sensitive or unsafe requests need a trusted policy boundary in code.');if(!d.eval)notes.push('Without evaluation and traces, failures are hard to detect and improve.');if(d.cache)notes.push('Cache repeated requests only when access control and freshness permit it.');if(!notes.length)notes.push('A sensible baseline: grounded answers, policy checks, and measurement. Now test latency, quality, and cost against your requirements.');$('#designFeedback').innerHTML=`<strong>Design review</strong><br>${esc(notes.join(' '))}`;}
function renderCost(){let v=JSON.parse(localStorage.getItem('ai-system-cost')||'{}');let fields=[['requests','Requests / day',v.requests||10000],['input','Input tokens / request',v.input||1500],['output','Output tokens / request',v.output||300],['days','Days / month',v.days||30],['inputPrice','Input $ / 1M tokens',v.inputPrice||0.5],['outputPrice','Output $ / 1M tokens',v.outputPrice||2]];$('#toolPanel').innerHTML=`<div class="tool-card"><h3>Estimate a token budget</h3><p>Change the workload and rates to see an illustrative monthly model bill. Enter your own provider prices.</p><div class="calc-grid">${fields.map(([id,label,value])=>`<label>${label}<input type="number" min="0" step="${id.includes('Price')?'.01':'1'}" id="calc-${id}" value="${value}"></label>`).join('')}</div><div class="calc-output"><div><strong id="calc-input">—</strong><span>Monthly input tokens</span></div><div><strong id="calc-output">—</strong><span>Monthly output tokens</span></div><div><strong id="calc-total">—</strong><span>Estimated monthly model cost</span></div></div><p class="hint">Estimate excludes retrieval, hosting, storage, caching discounts, taxes, and any provider-specific billing rules.</p></div>`;document.querySelectorAll('.calc-grid input').forEach(x=>x.oninput=updateCost);updateCost();}
function updateCost(){let v={};for(let id of ['requests','input','output','days','inputPrice','outputPrice'])v[id]=Math.max(0,Number($(`#calc-${id}`).value)||0);localStorage.setItem('ai-system-cost',JSON.stringify(v));let input=v.requests*v.input*v.days,output=v.requests*v.output*v.days,total=input/1e6*v.inputPrice+output/1e6*v.outputPrice;$('#calc-input').textContent=input.toLocaleString();$('#calc-output').textContent=output.toLocaleString();$('#calc-total').textContent=total.toLocaleString(undefined,{style:'currency',currency:'USD',maximumFractionDigits:2});}
function renderQuiz(){let q=QUESTIONS[state.quizStage];$('#toolPanel').innerHTML=`<div class="tool-card"><h3>Knowledge check</h3><p>One focused question per stage. Use the lesson when you want to review the reasoning.</p><div class="question">${esc(q.q)}</div><div class="quiz-choices">${q.a.map((a,i)=>`<button class="quiz-choice" data-choice="${i}">${esc(a)}</button>`).join('')}</div><div id="quizFeedback" class="quiz-feedback" aria-live="polite"></div><div class="quiz-meta"><span>Stage ${state.quizStage+1} of ${STAGES.length} · ${esc(STAGES[state.quizStage].title)}</span><button class="ghost-btn" id="nextQuestion">Next question</button></div></div>`;document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(state.quizChoice!==null)return;let i=+b.dataset.choice;state.quizChoice=i;document.querySelectorAll('[data-choice]').forEach(x=>x.classList.add(+x.dataset.choice===q.right?'correct':+x.dataset.choice===i?'wrong':''));$('#quizFeedback').textContent=(i===q.right?'Correct. ':'Not quite. ')+q.why;});$('#nextQuestion').onclick=()=>{state.quizStage=(state.quizStage+1)%QUESTIONS.length;state.quizChoice=null;renderQuiz()};}
async function init(){try{let response=await fetch('source.md');if(!response.ok)throw Error('Could not load the source guide');state.sections=parseSource(await response.text());renderNav();renderCards();progressUpdate();$('#stageFilter').innerHTML='<option value="all">All stages</option>'+STAGES.map((s,i)=>`<option value="${i}">${esc(s.title)}</option>`).join('');$('#stageFilter').onchange=e=>{let v=e.target.value;renderCards(v);$('#searchResults').hidden=true;document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',+b.dataset.stage===+v&&v!=='all'));};$('#topicSearch').oninput=e=>search(e.target.value);$('#searchFocus').onclick=()=>{$('#topicSearch').focus();$('#curriculum').scrollIntoView({behavior:'smooth'})};document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#searchFocus').click()}});$('#continueBtn').onclick=()=>openLesson(state.sections.find(s=>!progress.done[s.id])?.id??0);$('#exploreBtn').onclick=()=>$('#curriculum').scrollIntoView({behavior:'smooth'});$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');$('#closeLesson').onclick=()=>$('#lessonDialog').close();$('#lessonDialog').onclick=e=>{if(e.target===$('#lessonDialog'))$('#lessonDialog').close()};$('#lessonNotes').oninput=e=>{progress.notes[state.active]=e.target.value;persist()};$('#completeLesson').onclick=()=>{progress.done[state.active]=true;persist();progressUpdate();renderNav();renderCards($('#stageFilter').value);$('#completeLesson').textContent='✓ Understood'};$('#prevLesson').onclick=()=>{let id=state.active-1;$('#lessonDialog').close();openLesson(id)};$('#nextLesson').onclick=()=>{let id=state.active+1;$('#lessonDialog').close();openLesson(id)};document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;renderTool()});renderTool();}catch(err){$('#stageGrid').innerHTML=`<div class="tool-card">Could not load the source guide. Serve the dist folder with a local HTTP server and reload.</div>`;console.error(err)}}
init();


