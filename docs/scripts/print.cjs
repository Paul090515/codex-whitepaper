const {chromium}=require("playwright"),fs=require("node:fs"),p=require("node:path"),{pathToFileURL}=require("node:url");
const root=p.resolve(__dirname,'..');
const get=n=>fs.readFileSync(p.resolve(root,n),'utf8').trim();
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run']});
 try {
 const page=await browser.newPage({viewport:{width:1120,height:1200},offline:true});
 await page.goto(pathToFileURL(p.join(root,'index.html')).href);
 const book=JSON.parse(get('book.json')),manifest=JSON.parse(get('manifest.json'));
 const materials=['06-活动页.html','07-预约变更.csv','08-运费规则.py'].map(f=>get('practice/'+f));
 const report=await page.evaluate(async({book,manifest,materials,style})=>{
  const $=s=>document.querySelector(s),el=(name,c,html='')=>{let t=document.createElement(name);t.className=c;t.innerHTML=html;return t};
  const icon=$('.cover-icon').src,chapters=[...document.querySelectorAll('article.chapter')],answers=[...document.querySelectorAll('details')].map(t=>t.innerHTML.replaceAll('summary>','h3>'));
  const intro=$('.front > p:nth-of-type(2)').outerHTML;
  document.head.querySelector('style').textContent=style;document.body.replaceChildren();
  const pn=n=>String(n).padStart(2,'0');
  let num=0;
  function sheet(kind,tag){
   num++;const s=el('section','paper '+kind);
   if(num!==1)s.innerHTML=`<div class="running"><b>Codex　使用说明白皮书</b><span>${tag}</span></div><footer><a href="#toc">返回目录</a><span>CODEX　 /　 实用手册　　1.0</span><b>${pn(num)}</b></footer>`;
   document.body.append(s);return s;
  }
  const cv=sheet('cover');
  cv.innerHTML=`<div class="cap"><span>实用手册　/　FIELD GUIDE</span><b>01</b></div><img alt="" src="${icon}"><h1>Codex<br><strong>使用说明白皮书</strong></h1><p>从第一次提问到验收与发布</p>
  <svg viewBox="0 0 660 270" width="660" height="270" fill="none" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#a4c6f1" stroke-width="1.2"/></pattern></defs><rect y="6" width="660" height="253" fill="url(#grid)"/>
  <g transform="translate(43 28)"><rect width="339" height="209" rx="15" fill="#133565"/><g fill="#87bcff"><circle cx="24" cy="22" r="5"/><circle cx="41" cy="22" r="5"/><circle cx="58" cy="22" r="5"/></g><path d="M0 42H339" stroke="#5476ad"/><g stroke="#f8fbff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="m34 70 15 14-15 14M68 96H94"/><path stroke="#9ad7ff" d="M34 134H236M34 164H182"/></g></g>
  <g transform="translate(325 12)"><rect width="286" height="185" rx="15" fill="white" stroke="#1454cc" stroke-width="4"/><g stroke-linecap="round" stroke-width="6"><path d="M24 32H108" stroke="#395777"/><path stroke="#be5a43" d="M24 79H40M62 79H213"/><path stroke="#1454cc" d="M24 126H40M32 118V134M62 126H175"/></g></g>
  <circle cx="550" cy="198" r="56" fill="#1454cc" stroke="#eef6ff" stroke-width="6"/><path d="m525 198 17 17 33-36" stroke="white" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <div class="cstat"><span>20 篇图文指南</span><span>${manifest.prompts} 段指令示例</span><span>3 组实操练习与答案</span></div><div class="cbot"><span>桌面端　/　CLI　/　IDE　/　云端</span><span>${book.checkedAt}　 /　 1.0 版</span></div>`;
  const toc=sheet('toc','阅读导航　／　CONTENTS');toc.id='toc';
  toc.insertAdjacentHTML('beforeend','<h2>今天想完成哪件事？</h2><p>第一次使用，从第 1 篇开始。想动手试一试，直接翻到第 6 篇修好手机网页。<br>第 6 至 8 篇的材料和答案见书末，也可在配套离线网页里下载练习文件。</p>');
  const grid=el('div','tocgrid');toc.append(grid);
  for(let g=0;g<4;g++){
   const d=el('div','part',`<h3>${'一二三四'[g]}　${book.chapters[g*5].group}</h3>`);
   for(let a=g*5;a<g*5+5;a++)d.insertAdjacentHTML('beforeend',`<a href="#task-${a+1}"><span>${pn(a+1)}</span>${book.chapters[a].title}<b>${pn(a*2+3)}</b></a>`);
   grid.append(d);
  }
  toc.insertAdjacentHTML('beforeend','<div class="apps"><a href="#exercises">练习原件　43</a><a href="#answers">核对答案　44</a></div><aside>'+intro+'</aside>');
  let stats=[];
  for (let i=0;i<chapters.length;i++){
    const article=chapters[i],c=book.chapters[i],n=pn(i+1);
    article.querySelectorAll('.chapter-kicker,h2,.dek,.copy,.extra,.next,figcaption').forEach(a=>a.remove());
    for(const f of article.querySelectorAll('figure')){
     let img=f.querySelector('img');img.loading='eager';f.replaceChildren(img);
    }
    article.querySelectorAll('.prompt-label span').forEach(t=>t.textContent=t.closest('.example')?t.textContent:'练习指令');
    const blocks=[...article.children],first=sheet('inside',c.group),second=sheet('inside',n+'　/　'+c.title);
    first.id='task-'+(i+1);
    const head1=`<div class="head"><b>${n}</b><div><h2>${c.title}</h2><span>${c.subtitle}</span></div></div>`;
    const head2=`<div class="continued">${c.title}　/　续</div>`;
    let a=el('div','copyarea',head1),b=el('div','copyarea',head2);first.append(a);second.append(b);
    let best;
    for(const pts of [18,17.5,17,16.5,16,15.5,15,14.5,14]){
     a.style.fontSize=b.style.fontSize=pts+'px';
     for(let j=2;j<=blocks.length-3;j++){
      if(blocks[j-1].tagName==='H3'||blocks[j].tagName==='UL'||blocks[j].textContent==='官方参考') continue;
      a.replaceChildren(a.firstElementChild,...blocks.slice(0,j));b.replaceChildren(b.firstElementChild,...blocks.slice(j));
      const h1=a.offsetHeight,h2=b.offsetHeight,max=Math.max(h1,h2);
      if(max>936)continue;
      const score=Math.abs(h1-h2)+(blocks[j].tagName==='H3'?0:104)+(blocks[j].classList.contains('prompt')?45:0)+(936-max)*.08;
      if(!best||best.score>score)best={j,pts,score,h1,h2};
     }
     if(best)break;
    }
    if(!best)throw Error('No printable layout for '+n);
    a.style.fontSize=b.style.fontSize=best.pts+'px';
    a.replaceChildren(a.firstElementChild,...blocks.slice(0,best.j));b.replaceChildren(b.firstElementChild,...blocks.slice(best.j));
    stats.push([n,best.pts,a.offsetHeight,b.offsetHeight]);
  }
  const ex=sheet('extraP','附录　／　练习原件');ex.id='exercises';
  ex.insertAdjacentHTML('beforeend','<h2>三份可以直接用的材料</h2><p>建议从<a href="https://paul090515.github.io/codex-whitepaper/#practice">配套网页</a>下载原件，也可以按下方文件名分别保存为 UTF-8 文本。<br>网页和运费函数故意保留了错误。先保留原稿，再让 Codex 修改副本。</p>');
  for(const [k,name] of ['06-活动页.html','07-预约变更.csv','08-运费规则.py'].entries()){
   const pre=el('pre','raw');pre.textContent=materials[k];ex.append(el('h3','',name),pre);
  }
  const sol=sheet('extraP solution','附录　／　核对答案');sol.id='answers';
  sol.insertAdjacentHTML('beforeend','<h2>做完后，拿这页对一遍</h2>'+answers.join('')+'<aside><b>关于本书</b><p>本书为独立编写的教学资料。图解为原创示意，产品名称用于说明操作。章节末尾可点击查阅官方说明。示例均为模拟数据，使用真实账号时请先核对权限和费用。</p></aside>');
  await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));
  const bad=[];
  for(const [i,s] of [...document.querySelectorAll('.paper')].entries()){
    const outside=[...s.children].filter(el=>!['FOOTER'].includes(el.tagName)&&el.getBoundingClientRect().bottom-s.getBoundingClientRect().top>1044);
    if(s.scrollWidth>s.clientWidth+1||outside.length)bad.push([i+1,...outside.map(el=>el.className+' '+el.offsetHeight)]);
  }
  return {stats,bad,pages:num,images:document.images.length};
 },{book,manifest,materials,style:get('scripts/print.css')});
 console.log(JSON.stringify(report));if(report.bad.length)throw Error('Print overflow');
 await page.pdf({path:p.join(root,'Codex使用说明白皮书.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true,outline:true,margin:{top:'0',left:'0',right:'0',bottom:'0'}});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
