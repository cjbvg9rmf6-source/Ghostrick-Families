(() => {
'use strict';
const order=['taunt','grab','sm','s1','s2','guard','dash','jump','atk'];
const keys=['stick',...order], key='ghostrick-families-touch-layout-v2', oldKey='ghostrick-families-touch-layout-v1';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const valid=p=>p&&(p.side===0||p.side===1)&&[p.x,p.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1);
const clean=(o,defaults)=>Object.fromEntries(keys.map(k=>[k,{...(valid(o?.[k])?o[k]:defaults[k])}]));
const center=(u,span,size)=>size/2+u*Math.max(0,span-size);
const normalize=(v,span,size)=>span<=size?.5:clamp((v-size/2)/(span-size));
const point=(rect,size,x,y,side)=>({side,x:normalize(x-rect.left,rect.width,size.w),y:normalize(y-rect.top,rect.height,size.h)});
function defaultFor(h=310,b=42){
 // Preserve the old right-hand diamond and shoulder row. Only guard and dash join from the left.
 const step=clamp((b+7)/Math.max(1,h-b),.155,.25);
 const places={taunt:[0,4],grab:[.5,4],sm:[1,4],guard:[.08,3],dash:[.92,3],
   s1:[.5,2],atk:[0,1],s2:[1,1],jump:[.5,0]};
 return Object.fromEntries([['stick',{side:0,x:.5,y:1}],...order.map(k=>[k,{side:1,x:places[k][0],y:1-places[k][1]*step}])]);
}
function migrate(raw,def){
 if(!Array.isArray(raw?.buttons)||raw.buttons.length!==18)return null;
 if(raw.stick==='left-bottom'&&raw.buttons.slice(0,9).every(x=>x===null)&&raw.buttons.slice(9).every((x,i)=>x===order[i]))return null;
 const result=clean(null,def);
 const prevRow=[def.taunt.y,def.s1.y,1];
 raw.buttons.forEach((k,i)=>{if(order.includes(k))result[k]={side:i<9?0:1,x:(i%3)/2,y:clamp(prevRow[Math.floor(i%9/3)]-(i<9?.23:0))};});
 if(/^(left|right)-(top|bottom)$/.test(raw.stick)) result.stick={side:raw.stick.startsWith('left')?0:1,x:.5,y:raw.stick.endsWith('top')?0:1};
 return result;
}
function overlap(a,sa,b,sb,rects){
 if(a.side!==b.side)return false;
 const r=rects[a.side];
 const dx=Math.abs(center(a.x,r.width,sa.w)-center(b.x,r.width,sb.w));
 const dy=Math.abs(center(a.y,r.height,sa.h)-center(b.y,r.height,sb.h));
 return dx<.76*(sa.w+sb.w)/2&&dy<.76*(sa.h+sb.h)/2;
}
if(typeof module!=='undefined'&&module.exports){module.exports={keys,clean,center,point,defaultFor,migrate,overlap};return;}
if(!(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)||Math.min(screen.width,screen.height)>600)return;
const pad=document.querySelector('#pad'), sides=['#pl','#pr'].map(id=>pad?.querySelector(id));
const stick=sides[0]?.querySelector('#stk');
if(!stick||!sides[1])return;
const actions=new Map([...pad.querySelectorAll('button[data-p],button[data-h]')].map(b=>[b.dataset.p||b.dataset.h,b]));
actions.set('stick',stick);
if(!keys.every(k=>actions.has(k)))return;
const lang=document.documentElement.lang;
const EN=lang==='en',ZH=/^zh/i.test(lang);
const T=EN?['Touch layout','Drag any control within either side.','Cancel','Reset','Save','Move','Could not save on this device.','Controls overlap. Move them apart.','Battle preview']:
ZH?['触屏布局','将摇杆或按钮拖到左右任意位置。','取消','恢复默认','保存','移动','此设备无法保存。','操作按钮有重叠，请移开。','对战预览']:
['スマホ操作配置','スティックもボタンも、左右のスペース内で自由にドラッグ。','キャンセル','初期配置','保存','移動','この端末に保存できませんでした。','操作が重なっています。少し離してください。','対戦プレビュー'];
const el=(tag,o={})=>Object.assign(document.createElement(tag),o);
const style=el('style');
style.textContent=`
html.families-phone #pad #pl,html.families-phone #pad #pr{width:var(--G,clamp(118px,21.5vw,200px));top:0;height:auto;transform:none}
.ft-lane{position:absolute;top:calc(env(safe-area-inset-top,0px) + 46px);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);left:4px;right:4px;pointer-events:none}
html.families-phone{--ft-w:clamp(33px,6.2vw,56px);--ft-h:clamp(32px,12vh,50px);--ft-s:clamp(62px,22vh,112px)}
html.families-phone #pad .ft-lane button,.ft-control{position:absolute;inset:auto;width:var(--fw,var(--ft-w));height:var(--fh,var(--ft-h));transform:translate(-50%,-50%);border-radius:14px;font-size:clamp(9px,2.9vh,13px);padding:0;touch-action:none;user-select:none;-webkit-user-select:none}
html.families-phone #pad .ft-lane #stk{--fw:var(--ft-s);--fh:var(--ft-s);inset:auto;width:var(--fw);height:var(--fh);transform:translate(-50%,-50%)}
html.families-phone #pad #knob{width:40%;height:40%;margin:-20% 0 0 -20%}
#pad .ft-lane button:is([data-p=atk],[data-p=jump]),.ft-control:is([data-action=atk],[data-action=jump]){background-color:#624ba2}
[data-ft-open]{padding:3px 9px!important;min-height:30px;white-space:nowrap;font-size:clamp(9px,2.5vh,13px)!important}
#ft-editor{position:fixed;inset:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;overflow:hidden;border:0;padding:0;background:#0b0820;color:#fff;touch-action:none}
#ft-editor::backdrop{background:#0b0820}
#ft-editor .ft-side{position:absolute;inset-block:0;width:var(--G,clamp(118px,21.5vw,200px));background:#100c24}
#ft-editor .ft-side:first-of-type{left:env(safe-area-inset-left,0px)}
#ft-editor .ft-side:nth-of-type(2){right:env(safe-area-inset-right,0px)}
#ft-editor .ft-lane{outline:1px dashed #8072a9;outline-offset:2px;border-radius:12px}
#ft-preview{position:absolute;inset-block:0;left:calc(var(--G,clamp(118px,21.5vw,200px)) + env(safe-area-inset-left,0px));right:auto;width:calc(100% - 2 * var(--G,clamp(118px,21.5vw,200px)) - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));height:100%;background:#21183c}
#ft-tools{position:absolute;z-index:2;top:calc(env(safe-area-inset-top,0px) + 4px);left:50%;transform:translateX(-50%);width:max-content;max-width:96%;border:1px solid #897bac;border-radius:10px;background:#1b1332ef;padding:3px 7px;text-align:center;color:#fff}
#ft-tools header,#ft-tools p,#ft-tools footer{display:inline-block;font-size:clamp(9px,2.8vh,14px);margin:1px 4px}
#ft-tools p[hidden]{display:none;}
#ft-tools button{min-height:29px;margin:0 2px;border-radius:7px;background:#463169;color:white;border:1px solid #9c87c7;padding:2px 7px}
#ft-tools [data-cmd=save]{background:#dec5ff;color:#221638;font-weight:bold}
.ft-control{pointer-events:auto;z-index:1;border:2px solid #fff9;background:#59418fbb;color:#fff;font-weight:bold}
.ft-control[data-action=stick]{--fw:var(--ft-s);--fh:var(--ft-s);border-radius:50%;background:#373058a0}
.ft-control[data-action=stick]::before{content:"";position:absolute;width:40%;height:40%;left:30%;top:30%;border-radius:50%;background:#fff4;pointer-events:none}
.ft-control[data-moving=true]{z-index:3;outline:2px solid #ffd886}
.ft-control[data-collision=true]{border-color:#ffadad}
`;
document.head.append(style);
document.documentElement.classList.add('families-phone');
const live=sides.map(side=>{const lane=el('div',{className:'ft-lane'});side.append(lane);return lane;});
const dialog=el('dialog',{id:'ft-editor'});
const cv=el('canvas',{id:'ft-preview'});cv.setAttribute('aria-label',T[8]);
const test=[0,1].map(()=>{const side=el('div',{className:'ft-side'}),lane=el('div',{className:'ft-lane'});side.append(lane);dialog.append(side);return lane;});
dialog.append(cv);
const ui=el('div',{id:'ft-tools'}), title=el('header',{id:'ft-title',textContent:T[0]}), help=el('p',{textContent:T[1]}), foot=el('footer');
dialog.setAttribute('aria-labelledby',title.id);
['cancel','reset','save'].forEach((id,i)=>{const b=el('button',{type:'button',textContent:T[i+2]});b.dataset.cmd=id;foot.append(b);});
const issue=el('p',{hidden:true});issue.setAttribute('role','alert');
ui.append(title,help,foot,issue);
dialog.append(ui);document.body.append(dialog);
const previews=new Map();
for(const k of keys){
 const b=el('button',{className:'ft-control',type:'button',textContent:k==='stick'?T[5]:actions.get(k).textContent});
 b.dataset.action=k;previews.set(k,b);test[0].append(b);
}
let saved=null, legacy=null, draft=null, drag=null, rev=0;
try{saved=JSON.parse(localStorage.getItem(key));if(!saved)legacy=JSON.parse(localStorage.getItem(oldKey));}catch(_){}
const copy=o=>Object.fromEntries(keys.map(k=>[k,{...o[k]}]));
function size(k){const b=previews.get(k),s=getComputedStyle(b),fallback=defaultSize(k);return {w:parseFloat(s.width)||fallback.w,h:parseFloat(s.height)||fallback.h};}
function defaultSize(k){return k==='stick'?{w:clamp(innerHeight*.22,62,112),h:clamp(innerHeight*.22,62,112)}:{w:clamp(innerWidth*.062,33,56),h:clamp(innerHeight*.12,32,50)};}
function baseline(){return defaultFor((test[0].clientHeight||live[0].clientHeight||Math.max(170,innerHeight-54)),defaultSize('atk').h);}
function current(){const d=baseline();return saved?clean(saved,d):migrate(legacy,d)||d;}
function position(b,p){b.style.left=`calc(${p.x*100}% + ${.5-p.x} * var(--fw,var(--ft-w)))`;b.style.top=`calc(${p.y*100}% + ${.5-p.y} * var(--fh,var(--ft-h)))`;}
function apply(){
 const v=current();
 for(const k of keys){const b=actions.get(k),p=v[k],lane=live[p.side];if(b.parentNode!==lane)lane.append(b);position(b,p);}
}
function check(){const hit=new Set(),rects=test.map(n=>n.getBoundingClientRect());if(!draft)return hit;
 keys.forEach((k,i)=>keys.slice(i+1).forEach(l=>{if(overlap(draft[k],size(k),draft[l],size(l),rects)){hit.add(k);hit.add(l);}}));return hit;}
function render(){if(!draft)return;const hit=check();for(const k of keys){const b=previews.get(k),p=draft[k],lane=test[p.side];if(b.parentNode!==lane)lane.append(b);position(b,p);b.dataset.collision=String(hit.has(k));}}
function paint(){
 if(!dialog.open)return;
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 const z=Math.min(devicePixelRatio||1,2);cv.width=Math.round(w*z);cv.height=Math.round(h*z);
 const x=cv.getContext('2d');if(!x)return;x.scale(z,z);
 // Use the active game's renderer output when editing during a match.
 const actual=document.querySelector('#cv');
 if(typeof state!=='undefined'&&state==='play'&&actual?.width&&actual.height){
   x.drawImage(actual,0,0,w,h);return;
 }
 // Outside a match, show the same stage art and fighters without starting a real match.
 x.fillStyle='#21183c';x.fillRect(0,0,w,h);
 try{
  const index=typeof si==='number'?si:0, stage=ST[index], a=stage.art;
  if(a?.far.complete&&a.far.width){
   const im=a.far, k=Math.max(w*1.25/im.width,h*1.25/im.height);
   x.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k);
  }
  const sc=Math.min(w/1300,h/710), X=v=>w/2+(v-887)*sc,Y=v=>h/2+(v-430)*sc;
  const ground=stage.fl;
  if(a?.mid.complete&&a.mid.width){
   const im=a.mid,mw=a.mw,mh=mw*im.height/im.width,pitch=mw-a.ov;
   for(let i=-3;i<=3;i++)x.drawImage(im,X(887+i*pitch-mw/2),Y(ground[2]+16-a.mb*mh),mw*sc,mh*sc);
  }
  if(a?.plats[0]?.i.complete&&a.plats[0].i.width)for(const p of a.plats){if(p.i.width)x.drawImage(p.i,X(p.x),Y(p.y),p.w*sc,p.h*sc);}
  else{
   const im=bgs[index];if(im?.width)x.drawImage(im,X(0),Y(300),1774*sc,293*sc);
   for(const p of [ground,...stage.pl]){x.fillStyle='#6c5794';x.fillRect(X(p[0]),Y(p[2]),(p[1]-p[0])*sc,Math.max(3,8*sc));}
  }
  const first=typeof ci==='number'?ci:0,second=first===1?0:1;
  [[first,ground[0]+150],[second,ground[1]-150]].forEach(([c,wx],i)=>{
   const f=SPR[c]?.idle?.[0], im=f?.i?.width?f.i:PI[c];
   if(im?.width){const ht=110*sc,wd=ht*im.width/im.height;x.drawImage(im,X(wx)-wd/2,Y(ground[2])-ht,wd,ht);}
   const hx=w/2+(i?6:-92),hy=h-52;
   x.fillStyle='#100921dc';x.fillRect(hx,hy,86,43);x.strokeStyle=i?'#ff7295':'#94c9ff';x.strokeRect(hx,hy,86,43);
   x.fillStyle='#fff';x.font='bold 17px system-ui';x.fillText('0%',hx+12,hy+20);x.font='10px system-ui';x.fillText(CH[c].n,hx+12,hy+35);
  });
 }catch(_){}
}
function refresh(){if(!dialog.open)return;paint();render();}
function open(){
 if(dialog.open)return;
 issue.hidden=true;dialog.showModal();draft=copy(current());const token=++rev;refresh();
 requestAnimationFrame(refresh);
 setTimeout(()=>{if(token===rev)refresh();},350);
 setTimeout(()=>{if(token===rev)refresh();},1200);
}
function finish(){
 if(drag){const b=previews.get(drag.k);delete b.dataset.moving;drag=null;}
 draft=null;rev++;dialog.close();
}
for(const k of keys){
 const b=previews.get(k);
 b.addEventListener('pointerdown',e=>{
  if(!draft||drag||e.button!==0)return;
  e.preventDefault();const r=b.getBoundingClientRect();
  drag={k,id:e.pointerId,old:{...draft[k]},dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2};
  b.dataset.moving='true';try{dialog.setPointerCapture(e.pointerId);}catch(_){}
 });
}
function move(e){
 if(drag?.id!==e.pointerId)return;
 const [l,r]=test.map(n=>n.getBoundingClientRect());
 // The central battlefield remains clear. A control crosses to the other side as the finger enters it.
 let side=draft[drag.k].side;
 if(e.clientX<=l.right)side=0;if(e.clientX>=r.left)side=1;
 draft[drag.k]=point(side?r:l,size(drag.k),e.clientX-drag.dx,e.clientY-drag.dy,side);issue.hidden=true;render();
}
dialog.addEventListener('pointermove',move);
dialog.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;move(e);delete previews.get(drag.k).dataset.moving;drag=null;});
function cancelDrag(e){if(drag?.id!==e.pointerId)return;draft[drag.k]=drag.old;delete previews.get(drag.k).dataset.moving;drag=null;render();}
dialog.addEventListener('pointercancel',cancelDrag);
dialog.addEventListener('lostpointercapture',cancelDrag);
dialog.addEventListener('cancel',e=>{e.preventDefault();finish();});
dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish();}});
foot.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;
 if(cmd==='cancel')finish();
 if(cmd==='reset'){draft=baseline();issue.hidden=true;render();}
 if(cmd==='save'){
  if(check().size){issue.textContent=T[7];issue.hidden=false;return;}
  try{localStorage.setItem(key,JSON.stringify(draft));}catch(_){issue.textContent=T[6];issue.hidden=false;return;}
  saved=copy(draft);legacy=null;apply();finish();
 }
});
function opener(){const b=el('button',{type:'button',className:'b',textContent:T[0]});b.dataset.ftOpen='';b.addEventListener('click',open);return b;}
document.querySelector('#hlp')?.after(opener());
const guide=document.querySelector('#hbox .tb[data-t="1"]');
if(guide)guide.replaceChildren(el('p',{textContent:T[1]}),opener());
const pz=document.querySelector('#pz');
if(pz)new MutationObserver(()=>{const row=pz.querySelector('.pbt');if(row&&!row.querySelector('[data-ft-open]'))row.prepend(opener());}).observe(pz,{childList:true,subtree:true});
window.addEventListener('resize',()=>{apply();refresh();});
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(!saved)apply();});live.forEach(l=>observer.observe(l));}
apply();
})();
