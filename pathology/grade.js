function mix(ar){let a=ar.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\s，。、()（）「」：“”.,;:、！!？?‘’/\-·；—"~]/g,'').replace(/^(?:本图|图示|图中|该图)?(?:病理诊断为|病理诊断|诊断为|诊断|答案是|答案为|可见|答为|答|为|考虑|提示|是)/,'').replace(/瘀血/g,'淤血').replace(/粘膜/g,'黏膜').replace(/食道/g,'食管').replace(/玻变|透明变性|玻璃样变性/g,'玻璃样变').replace(/纤维蛋白性/g,'纤维素性').replace(/苏丹(?:iii|三|3)/g,'苏丹3').replace(/梗塞/g,'梗死').replace(/郎汉斯/g,'朗汉斯').replace(/艾滋病|爱滋病/g,'aids').replace(/嗜中性/g,'中性');
function acceptable(val,answers){
 const v=norm(val),a=answers.map(norm).filter(Boolean);if(!v)return false;if(a.includes(v))return true;
 let chunks=String(val).split(/[（(，,、或／/；;]/).map(norm).filter(Boolean);
 return chunks.length>1&&chunks.every(z=>a.includes(z))
}
function judge(q,v){
 const hits=q.a.map((a,i)=>acceptable(v[i],a[1]));
 let points=[];
 if(q.desc){

  let parts=String(v[q.a.length]||'').split(/[，。；、,;\n]/).map(norm).filter(z=>!/(未见|不见|无明显|没有|未发现|未出现|无空泡|不伴|无角化|未发现)/.test(z));
  points=q.desc.map(([label,rules])=>parts.some(x=>rules.some(r=>new RegExp(r).test(x))));
 }
 let got=hits.filter(Boolean).length+Math.min(2,points.filter(Boolean).length),max=hits.length+(q.desc?2:0);
 return {hits,points,got,max,pass:got===max}
}
