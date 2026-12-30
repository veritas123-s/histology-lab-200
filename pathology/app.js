'use strict';
const el=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),abc=i=>'ABCDEFGH'[i],url=id=>typeof files==='undefined'?'https://linwu-pathology-lab-53f2.civilleaf.chatgpt.site/p/'+id+'.webp':files[id];
const groups={test:'测试复习题',fresh:'新版实验课件',guide:'大纲图谱',mark:'字母指认',pair:'大体与切片配对',desc:'诊断与描述',slides:'课件与实验记录',book:'教材与笔记',plus:'专题补充',core:'基础与重点',all:'全部题目'};
const chapters=['全部章节','适应与损伤','损伤的修复','局部血液循环障碍','炎症','肿瘤','传染病与寄生虫病'];
const KEY='sjtu_morph_path_2026_3', byKey=Object.fromEntries(db.q.map(q=>[q.k,q]));
let state={rec:{},group:'test',chapter:'',spec:'',mode:'c',tab:'learn',order:[],key:'T01',mix:false}, msgid;
try{Object.assign(state,JSON.parse(localStorage.getItem(KEY))||{})}catch{}
let list=[],pos=0,exam=null,marks=true,picture,scale=1;
const rec=q=>state.rec[q.k]??={}, current=()=>list[pos], review=()=>exam?.finished, active=()=>exam&&!exam.finished, entry=q=>exam?exam.entries[q.k]:rec(q);
function notify(s){el('toast').textContent=s;el('toast').hidden=false;clearTimeout(msgid);msgid=setTimeout(()=>el('toast').hidden=true,2100)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{notify('浏览器无法保存，请导出记录')}}
function on(id,fn){if(el(id))el(id).onclick=fn}
function groupOK(q,g){return g==='all'||(g==='core'?q.g!=='plus'&&q.rank<3:q.g===g)}
function filter(q){let r=rec(q);return state.tab==='learn'?(!r.hide&&groupOK(q,state.group)):state.tab==='hidden'?r.hide:!r.hide&&r[state.tab]}
el('zoom').onclose=()=>{if(!el('zoom').open)el('pan').replaceChildren()};
el('modal').onclose=()=>{if(!el('modal').open)el('modal').replaceChildren()};
function reset(start=false){
 if(exam)return;
 const m=new Map(state.order.map((k,i)=>[k,i]));
 list=db.q.filter(q=>filter(q)&&(!state.chapter||q.ch==state.chapter)&&(!state.spec||q.t===state.spec));
 if(state.mix)list=start||!m.size?mix(list):list.sort((a,b)=>(m.get(a.k)??9999)-(m.get(b.k)??9999));
 state.order=state.mix?list.map(q=>q.k):[];
 pos=start?0:Math.max(0,list.findIndex(q=>q.k===state.key));render()
}
function setTab(t){state.tab=t;state.chapter='';state.spec='';state.mix=false;reset(true)}
function settings(){
 const nav=[['learn','练习'],['wrong','错题'],['fav','收藏'],['hidden','已屏蔽']];
 el('tabs').innerHTML=nav.map(([t,n])=>'<button data-tab="'+t+'" class="'+(t===state.tab?'active':'')+'">'+n+(t==='learn'?'':' '+db.q.filter(q=>t==='hidden'?rec(q).hide:!rec(q).hide&&rec(q)[t]).length)+'</button>').join('');
 for(let b of el('tabs').children)b.onclick=()=>setTab(b.dataset.tab);
 el('group').innerHTML=Object.entries(groups).map(([g,n])=>'<option value="'+g+'">'+n+' · '+db.q.filter(q=>groupOK(q,g)).length+'</option>').join('');
 el('group').disabled=state.tab!=='learn';if(state.tab!=='learn')el('group').innerHTML='<option value="'+state.group+'">所有题组</option>';
 el('chapter').innerHTML=chapters.map((s,i)=>'<option value="'+(i||'')+'">'+s+'</option>').join('');
 for(let f of ['group','chapter','spec','mode']){el(f).value=state[f];el(f).onchange=()=>{state[f]=el(f).value;if(f==='group'){state.chapter='';state.spec=''}if(f==='mode'){for(let q of db.q)if(db.choices[q.k]&&!rec(q).done)rec(q).v=[];render()}else reset(true)}}
 el('rnd').textContent=state.mix?'恢复顺序':'随机排序';el('rnd').className=state.mix?'on':'';on('rnd',()=>{state.mix=!state.mix;reset(true)});
}
function photo(id,label='',show=false){
 const pts=show&&marks?db.pins[id]||[]:[];
 return '<div class="photo"><div class="frame" data-img="'+id+'" tabindex="0" role="button" aria-label="放大'+esc(label||'标本图')+'"><img alt="'+esc(label||'病理标本')+'" src="'+url(id)+'" draggable="false">'+pts.map(([x,y,s],i)=>'<span class="marker" style="left:'+x+'%;top:'+y+'%"><i>'+(i+1)+'</i></span>').join('')+'</div>'+(label?'<b>'+esc(label)+'</b>':'')+(pts.length?'<div class="legend">'+pts.map((p,i)=>'<span><b>'+(i+1)+'</b>'+esc(p[2])+'</span>').join('')+'</div>':'')+'</div>'
}
function photos(ids,labels,show){return '<div class="photos '+(ids.length>1?'multi ':'')+(ids.length===3?'tri':'')+'">'+ids.map((id,i)=>photo(id,labels?.[i]||(ids.length>1?'图 '+(i+1):''),show)).join('')+'</div>'}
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
 const z=db.atlas[q.lesson],ans=judge(q,r.v||[]),pass=r.pass,raw=q.free||r.skip,body=q.why;
 return '<div class="result '+(raw?'hint':pass?'ok':'bad')+'"><b>'+(q.free?'辨析题 · 不计分':r.skip?'参考答案':pass?'回答正确':'需复习')+'</b>　'+esc(correct(q))+
 (q.desc?'<small>关键词匹配 '+ans.got+' / '+ans.max+'　'+q.desc.map(([t],i)=>(ans.points[i]?'✓ ':'○ ')+esc(t)).join('　')+'</small>':'')+
 (r.manual?'<small>已按自评记录</small>':'')+'</div><div class="analysis"><h3>判断依据</h3><p>'+esc(body)+'</p>'+
 (q.contrast?photos(q.contrast,['课件对照 1','课件对照 2'],true):'')+
 (q.explain||z?'<h3>'+(['正常胃壁','正常肝组织','肝脏'].includes(q.a[0][1][0])?'正常结构':'形成机制')+'</h3><p>'+esc(q.explain||z.reason)+'</p>':'')+'<small class="source">'+esc(groups[q.g])+'　'+esc(q.src)+(z?'<br>大纲第 '+z.page+' 页　'+esc(z.name):'')+'</small><div class="bar">'+
 (!exam?'<button id="retry">重新作答</button>':'')+(!q.free&&(!exam||q.desc)?'<button id="manual">'+(pass?'自评未掌握':'自评正确')+'</button>':'')+(z?'<button id="lesson">图谱对照</button>':'')+'<button class="primary" id="goNext">'+(pos+1<list.length?'下一题 →':exam?'查看成绩':'返回首题')+'</button></div></div>'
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
function toggleFlag(key){let r=rec(current());r[key]=!r[key];if(key==='hide'||(!r[key]&&state.tab==='fav'&&!exam)){save();reset()}else render()}


function sheet(){
 const total=list.length, answered=q=>active()?entry(q).v?.some(x=>x?.trim()):entry(q).done;
 el('stat').textContent='答题卡　　已答 '+list.filter(answered).length+' / '+total+(active()?'　　可点击题号切换':'　　正确 '+list.filter(q=>!q.free&&entry(q).done&&entry(q).pass).length+'　　待复习 '+list.filter(q=>!q.free&&entry(q).done&&!entry(q).pass).length);
 el('numbers').innerHTML=list.map((q,i)=>'<button data-n="'+i+'" class="'+(pos===i?'cur ':'')+(answered(q)?active()||q.free?'on':entry(q).pass?'ok':'bad':'')+'">'+(i+1)+'</button>').join('');
 el('numbers').onclick=e=>{if(e.target.dataset.n!==undefined)move(Number(e.target.dataset.n))}
}
function render(){
 for(let id of ['tabs','sim','filters','load','download','help'])el(id).hidden=!!exam;
 el('banner').hidden=!exam;if(exam)banner();else settings();
 el('sheet').hidden=!list.length;el('paging').hidden=!list.length;
 if(!list.length){el('question').innerHTML='<div class="empty"><h2>当前范围暂无题目</h2><p>可切换题组或调整章节、标本范围。</p><button id="all">查看全部题目</button></div>';on('all',()=>{state.group='all';setTab('learn')});save();return}
 let q=current(),r=entry(q),a=rec(q),show=!!r.done,flagged=q.f.some(id=>db.pins[id]?.length);
 if(!exam)state.key=q.k;
 if(!show&&!exam)r.generated=!!(state.mode==='c'&&db.choices[q.k]);
 if(r.generated&&!r.opts)r.opts=mix([q.a[0][1][0],...db.choices[q.k]]);
 const buttons=q.options||(r.generated?r.opts:null);r.v=r.v||[];
 const kind=q.desc?'简答':q.kind==='配对'?'配对':buttons?'单选':q.kind==='指认'?'指认':'填空';
 let form='';
 if(buttons){
 form='<div class="choices">'+buttons.map((opt,i)=>{let v=q.options?abc(i):opt,sel=r.v[0]===v,ok=acceptable(v,q.a[0][1]);return '<button data-idx="'+i+'" aria-pressed="'+sel+'" class="opt '+(show?(ok?'ok':sel?'bad':''):sel?'on':'')+'" '+(show?'disabled':'')+'><b>'+abc(i)+'</b>'+esc(opt)+(show&&sel?' <small>已选</small>':'')+'</button>'}).join('')+'</div>'
 }else form=q.a.map(([lab,as],i)=>'<label>'+esc(lab)+'<input data-field="'+i+'" autocomplete="off" placeholder="请输入'+esc(lab)+'" value="'+esc(r.v[i])+'" '+(show?'readonly class="'+(q.free?'':acceptable(r.v[i],as)?'ok':'bad')+'"':'')+'></label>').join('');
 if(q.desc)form+='<label>形态学依据<textarea data-field="'+q.a.length+'" '+(show?'readonly':'')+' placeholder="列举两项形态学特征，分行填写">'+esc(r.v[q.a.length])+'</textarea></label>';
 let text=q.ask.replace('不给器官来源。','').replace('未给器官。','');
 if(buttons&&r.generated)text=text.replace(/写出|给出/g,'选出').replace('填写','选择');
 el('question').innerHTML='<div class="left"><div class="scope"><div class="tools"><span class="tag">'+esc(q.t)+'</span><span>'+q.f.length+' 图</span><span class="spacer"></span>'+(show&&flagged?'<button id="pins">'+(marks?'隐藏标注':'显示标注')+'</button>':'')+'<button id="enlarge">放大查看 ↗</button></div>'+photos(q.f,q.labs,show)+'</div></div>'+
 '<div class="right"><div class="bar meta"><b>第 '+(pos+1)+' / '+list.length+' 题</b>　'+kind+(q.free?' · 不计分':'')+'<span class="spacer"></span>'+
 (!active()?'<button class="'+(a.fav?'gold':'bare')+'" id="fav">'+(a.fav?'★ 已收藏':'☆ 收藏')+'</button>':'')+(!exam?'<button id="hide" class="bare">'+(a.hide?'恢复':'屏蔽')+'</button>':'')+'</div>'+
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
function configure(){
 modal('限时模拟','<p>默认从六章基础题中抽取 12 题。同卷排除已识别的重复图、提示图、争议题和已屏蔽题。</p><label>章节<select id="unit">'+chapters.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><div class="columns">'+['选择','填空','简答'].map((n,i)=>'<label>'+n+'<input type="number" id="qty'+i+'" min="0" max="60" value="'+[6,4,2][i]+'"></label>').join('')+'</div><label>考试时长<select id="duration"><option value="2400">整卷 40 分钟</option><option value="1200">整卷 20 分钟</option><option value="60">每题 60 秒，自动切题</option><option value="30">每题 30 秒，自动切题</option></select></label><small>交卷后统一显示答案。刷新页面将终止本场模拟。</small><p id="err" style="color:#ac352e"></p>',[['取消'],['开始模拟',begin]])
}
function begin(){
 const nums=[0,1,2].map(i=>+el('qty'+i).value),unit=+el('unit').value,duration=+el('duration').value;
 const fail=s=>{el('err').textContent=s;return false};
 if(nums.some(n=>n<0||n>60||!Number.isInteger(n))||!nums.some(Boolean))return fail('各题型请输入 0 至 60 的整数，至少抽取 1 题。');
 let pool=db.q.filter(q=>(!unit||q.ch===unit)&&!q.free&&!excluded.has(q.k)&&q.g!=='plus'&&q.rank<3&&!rec(q).hide&&!q.noexam),chosen=[],entries={},used=new Set();
 const same=id=>db.same[id]||id;
 for(let t of [2,0,1]){
 let count=0;if(!nums[t])continue;
 for(let q of mix(pool)){
 if(t===2?!q.desc:t===0?(q.desc||!(db.choices[q.k]||q.options)):(q.desc||q.options))continue;
 if(q.f.some(f=>used.has(same(f))))continue;
 q.f.forEach(f=>used.add(same(f)));chosen.push(q);entries[q.k]={v:[],generated:t===0&&!q.options};if(++count>=nums[t])break
 }
 if(count<nums[t])return fail('当前范围可用'+['选择','填空','简答'][t]+'题不足。请减少题数或选择全部章节。')
 }
 list=mix(chosen);pos=0;exam={duration,per:duration<=60,end:Date.now()+duration*1000,entries,finished:false};el('sheet').open=false;move(0);return true
}
function banner(){
 el('banner').innerHTML=active()?'<b>限时模拟</b><span class="spacer"></span><small>'+(exam.per?'本题剩余':'整卷剩余')+'</small><strong id="clock"></strong><button class="primary" id="finish">交卷</button>':'<b>试卷解析</b><span class="spacer"></span><button id="report">查看成绩</button><button class="primary" id="leave">返回练习</button>';
 on('finish',confirmFinish);on('report',report);on('leave',leave);if(active())clockText()
}
function clockText(){let t=Math.max(0,Math.ceil((exam.end-Date.now())/1000));el('clock').textContent=[Math.floor(t/60),t%60].map(x=>('0'+x).slice(-2)).join(':');return t}
setInterval(()=>{if(active()&&clockText()===0){if(exam.per&&pos+1<list.length){el('modal').close();el('zoom').close();move(pos+1)}else finish()}},250);
function confirmFinish(){let n=list.filter(q=>!entry(q).v?.some(v=>v?.trim())).length;modal('确认交卷',n?'<p>还有 '+n+' 题未作答，交卷后将计入错题。</p>':'<p>交卷后可查看每题的判断依据。</p>',[['继续作答'],['确认交卷',()=>{finish();return false}]])}
function finish(){el('zoom').close();el('modal').close();exam.finished=true;for(let q of list){let r=entry(q);r.done=true;r.pass=judge(q,r.v).pass;record(q,r)}save();move(0);report()}
function report(){let right=list.filter(q=>entry(q).pass).length,wrong=list.findIndex(q=>!entry(q).pass);modal('模拟成绩　'+right+' / '+list.length,'<p>正确率 '+Math.round(right/list.length*100)+'%　　错题 '+(list.length-right)+' 道</p><p>每题完整答对计 1 分。简答题按诊断和两项形态学特征匹配，可在解析中自评修正。</p>',[['返回练习',leave],['查看解析',()=>move(Math.max(0,wrong))]])}
function leave(){exam=null;reset();window.scrollTo(0,0)}


on('sim',configure);
on('help',()=>modal('题库说明','<p>建议先完成测试复习题，再按章节复习大纲图谱。选择题干扰项为练习改编，原有指认、配对和描述题保留相应的作答方式。</p><p>提交后可放大图片，带定位点的图可显示或隐藏标注。判断依据归纳相关病变的典型表现，不同视野可能仅显示其中一部分。大纲页码对应《临五病理形态学_分星读片大纲》。</p><p>填空按同义词匹配，描述题按关键词计分，可在解析下方自评修正。直接查看解析的题计入待复习，争议题不计分。已屏蔽题可在相应分组恢复。</p><p>题图来自课程课件、实验报告及复习资料，供医学形态学教学复习使用。选择题与解析为学习整理，实际考核以授课要求为准。</p><p>练习进度仅保存在当前浏览器。切换设备或版本时可导出并导入记录。按数字键选择，回车提交，左右方向键切换题目。</p>',[['关闭']]));
el('amount').textContent='共 '+db.q.length+' 题 · '+db.total+' 张图　记录保存在本机';
on('download',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,records:state.rec})],{type:'application/json'}));a.download='病理读片记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)});
on('load',()=>el('upload').click());el('upload').onchange=async e=>{
 try{let f=e.target.files[0];if(!f)return;if(f.size>8000000)throw 1;let d=JSON.parse(await f.text());if(d.version!==1||!d.records)throw 1;let add={};
 for(let q of db.q){let r=d.records[q.k];if(!r||typeof r!=='object'||!Object.keys(r).length)continue;
 let t=add[q.k]={};for(let k of ['wrong','fav','hide','tried','done','pass','skip','manual','generated'])t[k]=r[k]===true;t.v=Array.isArray(r.v)?r.v.slice(0,8).map(x=>String(x??'').slice(0,4000)):[];
 t.generated=!!(t.generated&&db.choices[q.k]);if(t.generated&&Array.isArray(r.opts)&&r.opts.length===4&&new Set(r.opts).size===4&&r.opts.every(s=>[q.a[0][1][0],...db.choices[q.k]].includes(s)))t.opts=r.opts}
 if(!Object.keys(add).length)throw 1;modal('导入记录','<p>将更新 '+Object.keys(add).length+' 道题的作答和标记记录，其他题目保持不变。</p>',[['取消'],['确认导入',()=>{Object.assign(state.rec,add);save();reset();notify('记录已导入')}]])
 }catch{notify('无法识别记录文件')}finally{e.target.value=''}
};
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||!list.length)return;
 let tag=e.target.tagName;if(tag==='TEXTAREA'||tag==='SELECT'||(tag==='INPUT'&&e.key!=='Enter'))return;
 if(e.key==='ArrowLeft'&&pos>0)move(pos-1);
 if(e.key==='ArrowRight'&&pos+1<list.length)move(pos+1);
 if(/^[1-8]$/.test(e.key))document.querySelector('[data-idx="'+(+e.key-1)+'"]')?.click();
 if(e.key==='Enter'&&(tag!=='BUTTON'||e.target.matches('.opt'))&& !e.target.matches('.frame')){e.preventDefault();if(active()||entry(current()).done)cycle();else reveal(false)}
});
reset();

