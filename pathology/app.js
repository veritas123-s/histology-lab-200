'use strict';
const el=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),abc=i=>'ABCDEFGH'[i],url=id=>typeof files==='undefined'?'p/'+id+'.webp':files[id];
const groups={test:'测试复习题',fresh:'新版实验课件',guide:'大纲图谱',mark:'字母指认',pair:'大体与切片配对',desc:'诊断与描述',slides:'课件与实验记录',book:'教材与笔记',plus:'专题补充',core:'基础与重点',all:'全部题目'};
const chapters=['全部章节','适应与损伤','损伤的修复','局部血液循环障碍','炎症','肿瘤','传染病与寄生虫病'];
const OLD='sjtu_morph_path_2026_3',KEY='sjtu_path_exam_formats_v4';
const types={c:'选择题',f:'结构填空',d:'病理诊断',s:'简单描述',m:'综合练习'}, names={...types,j:'诊断与描述'};
const drawings={c:'M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9',f:'M4 20h16M5 15l1-4 9-9 3 3-9 9-4 1M13 4l3 3',d:'M10 17a7 7 0 1 1 0-14 7 7 0 1 1 0 14M15 15l6 6M7 10h6M10 7v6',s:'M4 5h16M4 10h16M4 15h12M4 20h7',m:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'};
const byKey=Object.fromEntries(db.q.map(q=>[q.k,q])),fillSet=new Set(formats.fill),dxSet=new Set(formats.dx),jointSet=new Set(formats.joint);
const variants=[], primary=[], index=new Map();
const choices={...db.choices,...formats.plus};
function add(q,type,changes={},suffix=''){
 const item={...q,desc:null,options:null,type,uid:type+':'+q.k+suffix,...changes};
 if(index.has(item.uid))throw Error('重复题号 '+item.uid);
 index.set(item.uid,item);variants.push(item);return item
}
const organAnswers={
 T19:['肾贫血性梗死','肾白色梗死','肾缺血性梗死','肾贫血性梗死伴凝固性坏死','肾贫血性梗死（凝固性坏死）','肾白色梗死（凝固性坏死）','肾脏贫血性梗死'],
 G10:['肾凝固性坏死','凝固性坏死','肾脏凝固性坏死','肾组织凝固性坏死','肾梗死（凝固性坏死）','肾贫血性梗死（凝固性坏死）'],
 G12:['肾干酪样坏死','肾干酪性坏死','干酪样坏死','干酪性坏死','肾脏干酪样坏死'],
 A1e51d852c:['肾贫血性梗死','肾白色梗死','肾缺血性梗死','白色梗死','贫血性梗死','肾脏贫血性梗死']
};
organAnswers.D10=organAnswers.G10;
for(const [k,name] of Object.entries({G31:'急性阑尾炎',D31:'急性阑尾炎',G36:'气管假膜性炎'}))organAnswers[k]=[...new Set([name,...byKey[k].a[0][1]])];
const jointAsk={G09:'取材自宫颈管原柱状上皮区。写出病理诊断。',G63:'患者有梅毒病史。结合主动脉弹力纤维染色写出病理诊断。',G69:'患者有阿米巴痢疾病史。写出病理诊断。',G27:'患者长骨骨折后出现呼吸困难。写出肺切片的病理诊断。',D10:'图示肾脏缺血性病灶，按坏死形态写出诊断。',G12:'请按坏死形态写出诊断。'};
function diagnosis(q){return organAnswers[q.k]?[['答案',organAnswers[q.k]]]:q.a}
function stem(q){return formats.prompt[q.k]||q.ask}
for(const [i,q] of db.q.entries()){
 let c,f,d,s;
 const cAsk=q.k==='G36'?'根据气管黏膜表面覆盖物及组织变化，选择相应的病理诊断。':q.k==='G09'?stem(q):q.ask;
 if(!q.free&&(choices[q.k]||q.options))c=add(q,'c',{a:q.k==='G36'?diagnosis(q):q.a,options:q.options||null,ask:cAsk.replace(/写出|填写|给出/g,'选出')});
 if(fillSet.has(q.k)){
  let a=q.a;
  if(q.k==='M1')a=q.a.slice(1);
  if(q.k==='M3')a=[q.a[0],['B 处',['小血管','血管','充血的小血管','充血的血管','小静脉','充血的小静脉','毛细血管']]];
  f=add(q,'f',{a,ask:stem(q)})
 }
 if(dxSet.has(q.k))d=add(q,'d',{ask:stem(q),a:diagnosis(q)});
 const rub=formats.short[q.k];
 if(rub){
  s=add(q,'s',{ask:rub.ask,desc:rub.points,model:rub.model,a:[]});
  if(jointSet.has(q.k))add(q,'j',{ask:(jointAsk[q.k]||'写出病理诊断。')+rub.ask,desc:rub.points,model:rub.model,a:diagnosis(q)});
 }
 const preferred=s&&(q.g==='desc'||q.g==='test')?s:f||((q.g==='test'||q.g==='guide'||i%2===1)&&d?d:c||d||s);
 if(!preferred)throw Error('缺少题型 '+q.k);
 primary.push(preferred)
}
const pointer=[];
for(const [id,n,x,y] of [['78da6b1dcb22',0,37.4,57.4],['05d9dd22ae24',0,16.2,27.8],['cc64222896da',1,10.5,44.5]]){
 const p=db.pins[id][n];p[0]=x;p[1]=y
}
for(const t of formats.target){
 const base=byKey[t.base];
 const coords=t.pin.map(i=>db.pins[t.f[0]][i]);
 const x=add(base,'f',{...t,labs:null,loc:coords},':'+t.f[0]);
 pointer.push(x)
}
const byType={c:[],f:[],d:[],s:[],j:[],m:primary};
for(const q of variants)byType[q.type].push(q);
byType.f.sort((a,b)=>Number(!a.loc)-Number(!b.loc));
const get=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
let state={rec:{},hidden:{},group:'all',chapter:'',spec:'',mode:'c',tab:'learn',order:[],key:'',mix:false,both:false,last:{}},msgid;
const validRecKeys=['wrong','fav','tried','done','pass','skip','manual'];
function restore(records,version){
 const rec={},hidden={};
 for(const [id,old] of Object.entries(records||{})){
  if(!old||typeof old!=='object'||!Object.keys(old).length)continue;
  let q=index.get(id),alias=false;
  if(version===1){
   const base=byKey[id];if(!Object.hasOwn(byKey,id))continue;
   if(old.hide)hidden[id]=true;
   const type=base.options||old.generated||old.opts?.includes?.(old.v?.[0])?'c':base.desc?'j':fillSet.has(id)?'f':'d';
   q=index.get(type+':'+id);
   if(!q){q=primary.find(z=>z.k===id);alias=true}
  }
  if(!q)continue;
  const r=rec[q.uid]={};for(const k of validRecKeys)r[k]=old[k]===true;
  r.v=Array.isArray(old.v)?old.v.slice(0,5).map(x=>String(x??'').slice(0,3500)):[];
  if(version===1){
   if(id==='M1')r.v=r.v.slice(1);if(id==='M3')r.v=r.v.slice(0,2);
   if(id==='D16'&&q.type==='s'){r.v=r.v.slice(1);alias=false}
   if(alias){r.done=false;r.v=[]}
  }
  if(q.type==='c'&&choices[q.k]&&Array.isArray(old.opts)){
   const allowed=[q.a[0][1][0],...choices[q.k]];
   if(old.opts.length===allowed.length&&new Set(old.opts).size===allowed.length&&old.opts.every(x=>allowed.includes(x)))r.opts=old.opts
  }
 }
 return {rec,hidden}
}
const prev=get(KEY);
if(prev?.rec){Object.assign(state,prev);state.last=state.last||{}}
else {const old=get(OLD);if(old?.rec)Object.assign(state,restore(old.rec,1))}
if(!types[state.mode])state.mode='c';
let list=[],pos=0,exam=null,marks=true,picture,scale=1;
const rec=q=>state.rec[q.uid]??={},current=()=>list[pos],review=()=>exam?.finished, active=()=>exam&&!exam.finished,entry=q=>exam?exam.entries[q.uid]:rec(q);
const flag=q=>!!state.hidden[q.k], mode=()=>state.mode==='s'&&state.both?'j':state.mode;
function notify(s){el('toast').textContent=s;el('toast').hidden=false;clearTimeout(msgid);msgid=setTimeout(()=>el('toast').hidden=true,2100)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{notify('浏览器无法保存，请导出记录')}}
function on(id,fn){if(el(id))el(id).onclick=fn}
function groupOK(q,g){return g==='all'||(g==='core'?q.g!=='plus'&&q.rank<3:q.g===g)}
function range(q,tab=state.tab){
 const r=state.rec[q.uid];
 if(tab==='hidden')return flag(q);
 return !flag(q)&&(tab==='learn'||!!r?.[tab])
}
function source(k){
 if(k==='m'&&['wrong','fav'].includes(state.tab))return variants;
 if(k==='s'&&state.tab!=='learn')return byType.s.concat(byType.j);
 return byType[k]
}
function match(q){return (!state.chapter||q.ch==state.chapter)&&(!state.spec||q.t===state.spec)}
function available(k){
 return source(k).filter(q=>range(q)&&match(q)&&(state.tab!=='learn'||groupOK(q,state.group)))
}
el('zoom').onclose=()=>{if(!el('zoom').open)el('pan').replaceChildren()};
el('modal').onclose=()=>{if(!el('modal').open)el('modal').replaceChildren()};
function reset(start=false){
 if(exam)return;
 const m=new Map(state.order.map((k,i)=>[k,i]));
 list=available(mode());
 if(state.mix)list=start||!m.size?mix(list):list.sort((a,b)=>(m.get(a.uid)??99999)-(m.get(b.uid)??99999));
 state.order=state.mix?list.map(q=>q.uid):[];
 pos=start?0:Math.max(0,list.findIndex(q=>q.uid===state.key));render()
}
function setTab(t){
 if(state.tab==='learn'&&t!=='learn')state.practice={mode:state.mode,group:state.group,both:state.both,key:state.key,chapter:state.chapter,spec:state.spec,mix:state.mix,order:state.order};
 if(t==='learn'&&state.tab!=='learn'&&state.practice){Object.assign(state,state.practice);state.tab=t;reset();return}
 state.tab=t;state.mode=t==='learn'?'c':'m';state.chapter='';state.spec='';state.group='all';state.mix=false;state.both=false;reset(true)
}
function choose(k){
 state.mode=k;state.both=false;state.mix=false;
 if(!available(k).length){state.group='all';if(!available(k).length){state.chapter='';state.spec=''}}
 state.key=state.last[state.tab+k]||'';reset()
}
function settings(){
 const nav=[['learn','练习'],['wrong','错题'],['fav','收藏'],['hidden','已屏蔽']];
 el('tabs').innerHTML=nav.map(([t,n])=>'<button data-tab="'+t+'" class="'+(t===state.tab?'active':'')+'">'+n+(t==='learn'?'':' '+(t==='hidden'?primary:variants).filter(q=>range(q,t)).length)+'</button>').join('');
 for(const b of el('tabs').children)b.onclick=()=>setTab(b.dataset.tab);
 el('types').innerHTML=Object.entries(types).map(([k,n])=>{
  const total=available(k==='s'&&state.mode===k&&state.both?'j':k).length;
  return '<button data-type="'+k+'" aria-pressed="'+(state.mode===k)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" aria-hidden="true"><path d="'+drawings[k]+'"/></svg><span>'+n+'</span><b>'+total+'</b></button>'
 }).join('');
 for(const b of el('types').children)b.onclick=()=>choose(b.dataset.type);
 el('dual').hidden=state.tab!=='learn'||state.mode!=='s';
 el('both').checked=state.both;el('both').onchange=()=>{state.both=el('both').checked;if(!available(mode()).length){state.group='all';state.spec='';state.chapter=''}reset(true)};
 const raw=source(mode()).filter(q=>range(q));
 const ordered={all:'全部来源',core:'基础与重点',test:'测试复习题',fresh:'新版实验课件',guide:'大纲图谱',mark:'字母指认',pair:'大体与切片配对',desc:'描述题原图',slides:'课件与实验记录',book:'教材与笔记',plus:'专题补充'};
 el('group').innerHTML=Object.entries(ordered).map(([g,n])=>{const count=raw.filter(q=>groupOK(q,g)).length;return count||g==='all'||g===state.group?'<option value="'+g+'">'+n+(matchMedia('(max-width:740px)').matches?'':' · '+count)+'</option>':''}).join('');
 el('group').disabled=state.tab!=='learn';el('group').title='图片来源';
 const inGroup=raw.filter(q=>state.tab!=='learn'||groupOK(q,state.group));
 el('chapter').innerHTML=chapters.map((s,i)=>'<option value="'+(i||'')+'" '+(i&&!inGroup.some(q=>q.ch==i)?'disabled':'')+'>'+s+'</option>').join('');
 for(let opt of el('spec').options)opt.disabled=!!opt.value&&!inGroup.some(q=>(!state.chapter||state.chapter==q.ch)&&q.t===opt.value);
 for(const f of ['group','chapter','spec']){
  el(f).value=state[f];el(f).onchange=()=>{state[f]=el(f).value;if(f==='group'){state.chapter='';state.spec=''}if(f==='chapter'&&!available(mode()).length)state.spec='';reset(true)}
 }
 el('rnd').textContent=state.mix?'恢复顺序':'随机排序';el('rnd').className=state.mix?'on':'';on('rnd',()=>{state.mix=!state.mix;reset(true)})
}
function photo(id,label='',show=false,loc=null){
 const pts=loc?(!show||marks?loc:[]):(show&&marks?db.pins[id]||[]:[]);
 return '<div class="photo"><div class="frame" data-img="'+id+'" tabindex="0" role="button" aria-label="放大'+esc(label||'标本图')+'"><img alt="'+esc(label||'病理标本')+'" src="'+url(id)+'" draggable="false">'+pts.map(([x,y,s],i)=>'<span class="marker'+(loc?' askpin':'')+'" style="left:'+x+'%;top:'+y+'%"><i>'+(loc?abc(i):i+1)+'</i></span>').join('')+'</div>'+(label?'<b>'+esc(label)+'</b>':'')+(pts.length&&show?'<div class="legend">'+pts.map((p,i)=>'<span><b>'+(loc?abc(i):i+1)+'</b>'+esc(p[2])+'</span>').join('')+'</div>':'')+'</div>'
}
function photos(ids,labels,show,loc=null){return '<div class="photos '+(ids.length>1?'multi ':'')+(ids.length===3?'tri':'')+'">'+ids.map((id,i)=>photo(id,labels?.[i]||(ids.length>1?'图 '+(i+1):''),show,loc)).join('')+'</div>'}
function bindImages(){
 for(let x of document.querySelectorAll('#question .frame,#modal .frame')){
 x.onclick=()=>{picture=x;scale=1;el('zoomtitle').textContent=x.querySelector('img').alt;el('pan').innerHTML=x.outerHTML;el('zoom').showModal();const img=el('pan').querySelector('img');img.onload=fit;if(img.complete)fit()};
 x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();x.click()}}}
}
function fit(){const p=el('pan'),im=p.querySelector('img');if(!im?.naturalWidth)return;const w=Math.min(p.clientWidth,p.clientHeight*im.naturalWidth/im.naturalHeight);im.parentNode.style.width=w*scale+'px'}
function zoomBy(k){let p=el('pan'),x=(p.scrollLeft+p.clientWidth/2)/p.scrollWidth,y=(p.scrollTop+p.clientHeight/2)/p.scrollHeight;scale=Math.max(1,Math.min(8,scale*k));fit();p.scrollLeft=x*p.scrollWidth-p.clientWidth/2;p.scrollTop=y*p.scrollHeight-p.clientHeight/2}
on('plus',()=>zoomBy(1.5));on('minus',()=>zoomBy(1/1.5));on('fit',()=>zoomBy(0));on('closeZoom',()=>el('zoom').close());window.addEventListener('resize',()=>{if(el('zoom').open)fit()});
let drag;el('pan').onpointerdown=e=>{if(e.pointerType==='mouse'){const p=el('pan');drag=[p.scrollLeft+e.clientX,p.scrollTop+e.clientY];p.setPointerCapture(e.pointerId);e.preventDefault()}};
el('pan').onpointermove=e=>{if(drag){el('pan').scrollLeft=drag[0]-e.clientX;el('pan').scrollTop=drag[1]-e.clientY}};el('pan').onlostpointercapture=()=>drag=null;
function correct(q){return q.a.map(([n,a])=>(q.a.length===1?'':n+'　')+a[0]+(q.options?'　'+(q.options[abcIndex(a[0])]||''):'')).join('　')}
function abcIndex(s){return 'ABCDEFGH'.indexOf(s)}
function explanation(q,r){
 const z=db.atlas[q.lesson],res=judge(q,r.v||[]),raw=q.free||r.skip,body=q.why;
 const result=q.free?'鉴别练习 · 不计分':r.skip?'参考答案':r.pass?'回答正确':'需复习';
 const choicesLabel=r.generated?(abc(r.opts.indexOf(q.a[0][1][0]))+'　'):'';
 const answer=q.type==='s'?'':choicesLabel+correct(q);
 const points=res.points.filter(Boolean).length;
 let note='';
 if(q.desc){
  const details=q.desc.map(([t],i)=>'<li><span class="'+(res.points[i]?'hit':'miss')+'">'+(res.points[i]?'✓':'○')+'</span>'+esc(t)+'</li>').join('');
  note='<div class="rubric"><b>形态要点'+(raw?'':'　匹配 '+Math.min(points,2)+' / 2')+'</b><ul>'+details+'</ul><small>按不同要点计分，最多计两点。可对照参考答案自评。</small></div>'+
   '<h3>参考描述</h3><p>'+esc(q.model)+'</p>';
  if(q.type==='s')note+='<h3>图例</h3><p>'+esc(z?.name||correct(byKey[q.k]))+'</p>'
 }
 return '<div class="result '+(raw?'hint':r.pass?'ok':'bad')+'"><b>'+result+'</b>　'+esc(answer)+
 (r.manual?'<small>已按自评记录</small>':'')+'</div><div class="analysis">'+note+
 (body?'<h3>判断依据</h3><p>'+esc(body)+'</p>':'')+
 (q.contrast?photos(q.contrast,['课件对照 1','课件对照 2'],true):'')+
 (q.explain||z?.reason?'<h3>'+(['正常胃壁','正常肝组织','肝脏'].includes(byKey[q.k].a[0][1][0])?'正常结构':'形成机制')+'</h3><p>'+esc(q.explain||z.reason)+'</p>':'')+
 '<small class="source">'+esc(groups[q.g])+'　'+esc(q.src)+(z?'<br>大纲第 '+z.page+' 页　'+esc(z.name):'')+'</small><div class="bar">'+
 (!exam?'<button id="retry">重新作答</button>':'')+(!q.free&&q.type!=='c'?'<button id="manual">'+(r.pass?'自评未掌握':'自评正确')+'</button>':'')+(z?'<button id="lesson">图谱对照</button>':'')+'<button class="primary" id="goNext">'+(pos+1<list.length?'下一题 →':exam?'查看成绩':'返回首题')+'</button></div></div>'
}
function toggleFlag(key){
 const q=current(),r=rec(q);
 if(key==='hide'){
  if(flag(q))delete state.hidden[q.k];else state.hidden[q.k]=true;
  state.key=(list.slice(pos+1).find(x=>x.k!==q.k)||list.slice(0,pos).reverse().find(x=>x.k!==q.k))?.uid||'';
  reset();return
 }
 r.fav=!r.fav;if(!r.fav&&state.tab==='fav'&&!exam){state.key=(list[pos+1]||list[pos-1])?.uid||'';reset()}else render()
}
function sheet(){
 const total=list.length,has=q=>exam?entry(q):state.rec[q.uid];
 const answered=q=>active()?has(q).v?.some(x=>x?.trim()):has(q)?.done;
 el('stat').textContent='答题卡　已答 '+list.filter(answered).length+' / '+total+(active()?'　点击题号切换':'　正确 '+list.filter(q=>!q.free&&has(q)?.done&&has(q).pass).length+'　待复习 '+list.filter(q=>!q.free&&has(q)?.done&&!has(q).pass).length);
 const nums=el('numbers');if(!el('sheet').open){nums.replaceChildren();return}
 let html='';
 list.forEach((q,i)=>{
  if(!i||(exam&&q.type!==list[i-1].type))html+=(i?'</div>':'')+(exam?'<b class="part">'+names[q.type]+'</b>':'')+'<div class="row">';
  html+='<button data-n="'+i+'" class="'+(pos===i?'cur ':'')+(answered(q)?active()||q.free?'on':has(q).pass?'ok':'bad':'')+'" aria-label="'+names[q.type]+' 第 '+(i+1)+' 题">'+(i+1)+'</button>'
 });
 nums.innerHTML=html+'</div>';
 nums.onclick=e=>{if(e.target.dataset.n!==undefined)move(Number(e.target.dataset.n))}
}
function fields(q,r,show){
 let form='';
 if(q.loc)form+='<p class="formnote"><span class="pointTag">A</span>按图中字母定位，可点击图片放大。</p>';
 form+=q.a.map(([lab,as],i)=>{
  const name=lab==='答案'?(q.type==='f'?'结构名称':'病理诊断'):lab;
  return '<label>'+esc(name)+'<input data-field="'+i+'" autocomplete="off" placeholder="'+(q.type==='f'?'填写结构或细胞名称':'填写诊断名称')+'" value="'+esc(r.v[i])+'" '+(show?'readonly class="'+(q.free?'':acceptable(r.v[i],as)?'ok':'bad')+'"':'')+'></label>'
 }).join('');
 if(q.desc)form+='<label>形态描述 · 任答两点<textarea data-field="'+q.a.length+'" '+(show?'readonly':'')+' placeholder="分行写出两项可见的形态特征">'+esc(r.v[q.a.length])+'</textarea></label>';
 return form
}
function record(q,r){
 const a=rec(q);if(q.free)return;a.wrong=!r.pass;a.tried=true;
 if(exam){a.v=r.v;a.done=true;a.pass=r.pass;a.skip=false;a.manual=r.manual;a.generated=r.generated;a.opts=r.opts}
}
function reveal(skip){
 const q=current(),r=entry(q);if(exam||r.done)return;
 if(!skip&&!r.v?.some(v=>v?.trim()))return notify('请先作答，或直接查看解析');
 r.done=true;r.skip=skip;r.pass=!skip&&judge(q,r.v||[]).pass;record(q,r);render();seeAnswer()
}
function seeAnswer(){const a=document.querySelector('.result');if(a&&a.getBoundingClientRect().bottom>innerHeight-20)a.scrollIntoView({block:'center',behavior:'smooth'})}
function move(n){if(!list.length)return;if(active()&&exam.per&&pos!==n)exam.end=Date.now()+exam.duration*1000;pos=Math.max(0,Math.min(list.length-1,n));render();window.scrollTo({top:0,behavior:'instant'})}
function cycle(){if(pos<list.length-1)move(pos+1);else if(active())confirmFinish();else if(review())report();else move(0)}
function render(){
 for(let id of ['tabs','sim','types','filters','load','download','help'])el(id).hidden=!!exam;
 el('banner').hidden=!exam;if(exam)banner();else settings();
 el('sheet').hidden=!list.length;el('paging').hidden=!list.length;
 if(!list.length){el('question').innerHTML='<div class="empty"><h2>当前范围暂无题目</h2><p>可切换题组或调整章节、标本范围。</p><button id="all">查看全部题目</button></div>';on('all',()=>{state.group='all';state.chapter='';state.spec='';state.tab='learn';choose('m')});save();return}
 let q=current(),r=entry(q),a=rec(q),show=!!r.done,flagged=q.f.some(id=>db.pins[id]?.length);
 if(!exam){state.key=q.uid;state.last[state.tab+mode()]=q.uid}
 r.generated=q.type==='c'&&!q.options;
 if(r.generated&&!r.opts)r.opts=mix([q.a[0][1][0],...choices[q.k]]);
 const buttons=q.options||(r.generated?r.opts:null);r.v=r.v||[];
 const kind=names[q.type];
 let form='';
 if(buttons){
 form='<div class="choices">'+buttons.map((opt,i)=>{let v=q.options?abc(i):opt,sel=r.v[0]===v,ok=acceptable(v,q.a[0][1]);return '<button data-idx="'+i+'" aria-pressed="'+sel+'" class="opt '+(show?(ok?'ok':sel?'bad':''):sel?'on':'')+'" '+(show?'disabled':'')+'><b>'+abc(i)+'</b>'+esc(opt)+(show&&sel?' <small>已选</small>':'')+'</button>'}).join('')+'</div>'
 }else form=fields(q,r,show);
 const text=q.ask.replace('不给器官来源。','').replace('未给器官。','');
 el('question').innerHTML='<div class="left"><div class="scope"><div class="tools"><span class="tag">'+esc(q.t)+'</span><span>'+q.f.length+' 图</span><span class="spacer"></span>'+(show&&flagged?'<button id="pins">'+(marks?'隐藏标注':'显示标注')+'</button>':'')+'<button id="enlarge">放大查看 ↗</button></div>'+photos(q.f,q.labs,show,q.loc)+'</div></div>'+
 '<div class="right"><div class="bar meta"><b>第 '+(pos+1)+' / '+list.length+' 题</b><span class="kind">'+kind+'</span>'+(q.free?' · 不计分':'')+'<span class="spacer"></span>'+
 (!active()?'<button class="'+(a.fav?'gold':'bare')+'" id="fav">'+(a.fav?'★ 已收藏':'☆ 收藏')+'</button>':'')+(!exam?'<button id="hide" class="bare">'+(flag(q)?'恢复':'屏蔽')+'</button>':'')+'</div>'+
 '<progress value="'+(pos+1)+'" max="'+list.length+'"></progress><h2>'+esc(text)+'</h2>'+form+
 (show?explanation(q,r):active()?'<div class="actions bar"><button class="primary" id="examNext">'+(pos===list.length-1?'检查并交卷':'保存并继续 →')+'</button></div>':'<div class="actions bar"><button class="primary" id="submit">提交答案</button><button id="reveal">查看解析</button></div>')+'</div>';
 bindImages();
 on('enlarge',()=>document.querySelector('.frame').click());on('fav',()=>toggleFlag('fav'));on('hide',()=>toggleFlag('hide'));on('pins',()=>{marks=!marks;render()});
 document.querySelectorAll('[data-idx]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.idx);r.v=[q.options?abc(i):buttons[i]];document.querySelectorAll('[data-idx]').forEach(t=>{t.classList.toggle('on',t===b);t.setAttribute('aria-pressed',String(t===b))});if(!exam)save();if(el('sheet').open)sheet()});
 document.querySelectorAll('[data-field]').forEach(b=>b.oninput=()=>{r.v[+b.dataset.field]=b.value;if(!exam)save();if(el('sheet').open)sheet()});
 on('submit',()=>reveal(false));on('reveal',()=>reveal(true));on('retry',()=>{Object.assign(r,{v:[],pass:false,done:false,manual:false,skip:false,opts:null});move(pos)});
 on('manual',()=>{r.pass=!r.pass;r.manual=true;r.skip=false;record(q,r);save();render()});on('lesson',()=>{
 let z=db.atlas[q.lesson],g=byKey['G'+String(q.lesson).padStart(2,'0')];modal(z.name+' · 第 '+z.page+' 页','<div class="analysis">'+photos(g.f,g.labs,true)+z.facts.map(x=>'<h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p>').join('')+'</div>',[['关闭']]);bindImages()});on('goNext',cycle);on('examNext',cycle);
 el('paging').innerHTML='<button id="prev" '+(pos===0?'disabled':'')+'>← 上一题</button><span>'+ (exam?'模拟试卷':esc(groups[q.g]))+'</span><button id="next">'+(pos+1<list.length?'下一题 →':active()?'交卷':review()?'查看成绩':'返回首题')+'</button>';
 on('prev',()=>move(pos-1));on('next',cycle);el('sheet').ontoggle=()=>{if(el('sheet').open)sheet()};sheet();save()
}
const excluded=new Set('B53d7dd9f9 B1b3adbf21 Bb5eb15f44 Bb847535b7 Beb9849ac8 B920b43610 Ba555a2821 B218c52005 Ba7d9c95d7 C0e6b53751 G43 B54031bd46 B73b198239'.split(' '));
function modal(title,html,buttons){
 const m=el('modal');m.innerHTML='<h2>'+esc(title)+'</h2>'+html+'<div class="bar actions">'+buttons.map(([s,f],i)=>'<button class="'+(i===buttons.length-1?'primary':'')+'">'+esc(s)+'</button>').join('')+'</div>';
 m.querySelectorAll('.actions button').forEach((b,i)=>b.onclick=()=>{if(buttons[i][1]?.()!==false)m.close()});if(!m.open)m.showModal()
}
const paperNames=['选择题','结构填空','病理诊断','简单描述'];
function configure(){
 modal('限时模拟','<p>自定各题型数量。同卷避开已识别的重复图、提示图、争议题和已屏蔽题。</p><label>章节<select id="unit">'+chapters.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><div class="counts">'+paperNames.map((n,i)=>'<label>'+n+'<input type="number" id="qty'+i+'" min="0" max="60" value="'+[4,3,3,2][i]+'"><small id="avail'+i+'"></small></label>').join('')+'</div><label class="checkline"><input type="checkbox" id="joint">描述题同时作答病理诊断</label><p class="total" id="total"></p><label>考试时长<select id="duration"><option value="2400">整卷 40 分钟</option><option value="1200">整卷 20 分钟</option><option value="60">每题 60 秒，自动切题</option><option value="30">每题 30 秒，自动切题</option></select></label><small>题量与时间为练习设置。交卷后统一显示答案，刷新将终止本场模拟。</small><p id="err" role="alert" style="color:#ac352e"></p>',[['取消'],['开始模拟',begin]]);
 const update=(event)=>{
  el('err').textContent='';
  const pool=pools(+el('unit').value,el('joint').checked);
  if(['unit','joint'].includes(event?.target.id)){
   const cap=pool[3].length;
   if(!el('qty3').dataset.changed)el('qty3').value=Math.min(2,cap)
  }
  if(event?.target.id==='qty3')el('qty3').dataset.changed='true';
  const nums=quantities();
  el('total').textContent='共 '+nums.reduce((a,b)=>a+b,0)+' 题　'+(el('joint').checked?'含诊断与描述 '+nums[3]+' 题':'按题型分组出题');
  pool.forEach((a,i)=>el('avail'+i).textContent='可选 '+a.length+' 题');
 };
 for(let id of ['joint','unit','qty0','qty1','qty2','qty3'])el(id).oninput=update;
 update()
}
function quantities(){return paperNames.map((_,i)=>Number(el('qty'+i).value))}
function pools(unit,joint){
 const valid=q=>(!unit||q.ch==unit)&&!q.free&&!excluded.has(q.k)&&q.g!=='plus'&&q.rank<3&&!flag(q)&&!q.noexam;
 return ['c','f','d',joint?'j':'s'].map(t=>byType[t].filter(valid))
}
function selectPaper(pool,nums){
 let best=[],failed=0;
 const ids=q=>q.f.map(id=>db.same[id]||id);
 for(let attempt=0;attempt<32;attempt++){
  const chosen=pool.map(()=>[]),used=new Set(),keys=new Set();
  const order=[3,1,2,0].filter(i=>nums[i]).sort((a,b)=>pool[a].length/nums[a]-pool[b].length/nums[b]);
  for(let i of order){
   const candidates=mix(pool[i]);
   if(attempt>10)candidates.sort((a,b)=>a.f.length-b.f.length);
   for(const q of candidates){
    if(keys.has(q.k)||ids(q).some(f=>used.has(f)))continue;
    ids(q).forEach(f=>used.add(f));keys.add(q.k);chosen[i].push(q);
    if(chosen[i].length===nums[i])break
   }
  }
  const miss=nums.findIndex((n,i)=>chosen[i].length<n);
  if(miss<0)return {paper:chosen.flat()};
  if(chosen.flat().length>best.length||attempt===0){failed=miss;best=chosen.flat()}
 }
 return {failed}
}
function begin(){
 const nums=quantities(),unit=+el('unit').value,duration=+el('duration').value;
 const fail=s=>{el('err').textContent=s;return false};
 if(nums.some(n=>n<0||n>60||!Number.isInteger(n))||!nums.some(Boolean))return fail('各题型请输入 0 至 60 的整数，至少抽取 1 题。');
 const pool=pools(unit,el('joint').checked);
 let low=nums.findIndex((n,i)=>pool[i].length<n);
 if(low>=0)return fail('当前范围的'+paperNames[low]+'仅有 '+pool[low].length+' 题，请减少题数或选择全部章节。');
 const {paper,failed}=selectPaper(pool,nums);
 if(!paper)return fail('同卷图片去重后，'+paperNames[failed]+'数量不足。请减少题数或扩大范围。');
 const entries=Object.fromEntries(paper.map(q=>[q.uid,{v:[]}]));
 list=paper;pos=0;exam={duration,per:duration<=60,end:Date.now()+duration*1000,entries,finished:false};
 el('sheet').open=false;move(0);return true
}
function report(){
 const right=list.filter(q=>entry(q).pass).length,wrong=list.findIndex(q=>!entry(q).pass);
 const jumps=[];
 const rows=['c','f','d','s','j'].map(t=>{
  const part=list.filter(q=>q.type===t);if(!part.length)return '';
  const first=list.findIndex(q=>q.type===t&&!entry(q).pass),n=part.filter(q=>entry(q).pass).length;
  jumps.push(first<0?list.indexOf(part[0]):first);
  return '<tr><td>'+names[t]+'</td><td>'+n+' / '+part.length+'</td><td><button data-review="'+(jumps.length-1)+'">'+(n===part.length?'复看':'看错题')+'</button></td></tr>'
 }).join('');
 modal('模拟成绩　'+right+' / '+list.length,'<table class="summary"><thead><tr><th>题型</th><th>答对 / 题数</th><th>解析</th></tr></thead><tbody>'+rows+'</tbody></table><p>正确率 '+Math.round(right/list.length*100)+'%　待复习 '+(list.length-right)+' 题</p><small>各题均按整题答对统计。描述题需匹配两项不同的形态特征，联合题还需诊断正确。可在解析中自评修正。</small>',[['返回练习',leave],['查看解析',()=>move(Math.max(0,wrong))]]);
 el('modal').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{el('modal').close();move(jumps[+b.dataset.review])})
}
function leave(){exam=null;reset();window.scrollTo(0,0)}
on('sim',configure);
on('help',()=>modal('题库说明','<p><b>选择题</b>　选择一项最佳答案。部分选项为练习改编。</p><p><b>结构填空</b>　按字母、箭头或题干指示，填写细胞、组织或病理结构名称。</p><p><b>病理诊断</b>　按题目要求回答器官、病变名称或病理类型。</p><p><b>简单描述</b>　写出两项可见的形态特征。勾选「同时作答病理诊断」可练习同图诊断与描述。关键词匹配有局限，可在解析中自评修正。</p><p><b>综合练习</b>　每道原题选用一种作答方式。同一张图可分别用于多种题型，各题型独立记录。屏蔽会同时隐藏该原题的其他问法。直接查看解析计入待复习，争议题不计分。</p><p>点击标本可放大。提交后可切换标注，对照判断依据和形成机制。单个视野可能仅显示部分典型特征。大纲页码对应《临五病理形态学_分星读片大纲》。</p><p>图片来自课件、实验报告及复习资料，仅供教学复习，考核要求以授课教师为准。进度保存在当前浏览器，可导出记录。数字键选择，回车提交，左右方向键切题。</p>',[['关闭']]));
el('amount').textContent=db.q.length+' 道原题 · '+db.total+' 张图 · 各题型共用部分图片，记录保存在本机';
on('download',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,records:state.rec,hidden:state.hidden})],{type:'application/json'}));a.download='病理读片记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)});
on('load',()=>el('upload').click());el('upload').onchange=async e=>{
 try{
  const f=e.target.files[0];if(!f)return;if(f.size>8000000)throw 1;
  const d=JSON.parse(await f.text());if(![1,2].includes(d.version)||!d.records)throw 1;
  const {rec:add,hidden}=restore(d.records,d.version);
  for(const k of Object.keys(d.hidden||{}))if(Object.hasOwn(byKey,k)&&d.hidden[k]===true)hidden[k]=true;
  if(!Object.keys(add).length&&!Object.keys(hidden).length)throw 1;
  modal('导入记录','<p>将更新 '+Object.keys(add).length+' 道题的记录，合并 '+Object.keys(hidden).length+' 项屏蔽设置。其他题目保持不变。</p>',[['取消'],['确认导入',()=>{Object.assign(state.rec,add);Object.assign(state.hidden,hidden);save();reset();notify('记录已导入')}]])
 }catch{notify('无法识别记录文件')}finally{e.target.value=''}
};
function banner(){
 el('banner').innerHTML=active()?'<b>限时模拟</b><span class="spacer"></span><small>'+(exam.per?'本题剩余':'整卷剩余')+'</small><strong id="clock"></strong><button class="primary" id="finish">交卷</button>':'<b>试卷解析</b><span class="spacer"></span><button id="report">查看成绩</button><button class="primary" id="leave">返回练习</button>';
 on('finish',confirmFinish);on('report',report);on('leave',leave);if(active())clockText()
}
function clockText(){let t=Math.max(0,Math.ceil((exam.end-Date.now())/1000));el('clock').textContent=[Math.floor(t/60),t%60].map(x=>('0'+x).slice(-2)).join(':');return t}
setInterval(()=>{if(active()&&clockText()===0){if(exam.per&&pos+1<list.length){el('modal').close();el('zoom').close();move(pos+1)}else finish()}},250);
function confirmFinish(){let n=list.filter(q=>!entry(q).v?.some(v=>v?.trim())).length;modal('确认交卷',n?'<p>还有 '+n+' 题未作答，交卷后将计入错题。</p>':'<p>交卷后可查看每题的判断依据。</p>',[['继续作答'],['确认交卷',()=>{finish();return false}]])}
function finish(){el('zoom').close();el('modal').close();exam.finished=true;for(let q of list){let r=entry(q);r.done=true;r.pass=judge(q,r.v).pass;record(q,r)}save();move(0);report()}
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||!list.length)return;
 let tag=e.target.tagName;if(tag==='TEXTAREA'||tag==='SELECT'||(tag==='INPUT'&&e.key!=='Enter'))return;
 if(e.key==='ArrowLeft'&&pos>0)move(pos-1);
 if(e.key==='ArrowRight'&&pos+1<list.length)move(pos+1);
 if(/^[1-8]$/.test(e.key))document.querySelector('[data-idx="'+(+e.key-1)+'"]')?.click();
 if(e.key==='Enter'&&(tag!=='BUTTON'||e.target.matches('.opt'))&& !e.target.matches('.frame')){e.preventDefault();if(active()||entry(current()).done)cycle();else reveal(false)}
});
reset();
