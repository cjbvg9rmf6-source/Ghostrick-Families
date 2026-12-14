(() => {
  'use strict';
  const order=['taunt','grab','sm','s1','s2','guard','dash','jump','atk'];
  const key='ghostrick-families-touch-layout-v1';
  const defaults=()=>Array(9).fill(null).concat(order);
  const sanitize=a=>Array.isArray(a)&&a.length===18&&a.every(x=>x===null||order.includes(x))&&order.every(k=>a.filter(x=>x===k).length===1)?a.slice():defaults();
  const stickSlots=['left-top','left-bottom','right-top','right-bottom'];
  const readStick=k=>stickSlots.includes(k)?k:'left-bottom';
  const swap=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b;};
  if(typeof module!=='undefined'&&module.exports){module.exports={defaults,sanitize,swap,readStick};return;}
  if(!(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)||Math.min(screen.width,screen.height)>600)return;
  const pad=document.querySelector('#pad'), left=pad?.querySelector('#pl'), right=pad?.querySelector('#pr');
  const stick=left?.querySelector('#stk');
  if(!stick||!right)return;
  const buttons=new Map([...pad.querySelectorAll('button[data-p],button[data-h]')].map(b=>[b.dataset.p||b.dataset.h,b]));
  if(!order.every(k=>buttons.has(k)))return;
  const lang=document.documentElement.lang;
  const T=lang==='en'?['Touch layout','Move buttons between either side. Drag, or tap two slots.','Cancel','Reset','Save','Move','Save failed on this device.','Left','Right']:
    /^zh/i.test(lang)?['触屏布局','将按钮拖到左右任一侧，也可点击两个位置互换。','取消','恢复默认','保存','移动','此设备无法保存。','左侧','右侧']:
    ['スマホ操作配置','ボタンとスティックを左右に移動できます。ドラッグ、または2か所をタップ。','キャンセル','初期配置','保存','移動','この端末に保存できませんでした。','左側','右側'];
  let layout=defaults(),stickPlace='left-bottom';
  try{
    const data=JSON.parse(localStorage.getItem(key));
    layout=sanitize(data?.buttons??data);
    stickPlace=readStick(data?.stick);
  }catch(_){}
  const style=document.createElement('style');
  style.textContent=`
html.families-phone #pad #pl,html.families-phone #pad #pr{width:var(--G);top:0;height:auto;transform:none}
html.families-phone #pad #stk{left:50%;bottom:9px;width:var(--ft-stick);height:var(--ft-stick);transform:translateX(-50%)}
html.families-phone #pad #knob{width:40%;height:40%;margin:-20% 0 0 -20%}
#pad{--ft-stick:clamp(64px,22vh,114px)}
#pad .ft-live{position:absolute;left:4px;right:4px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,clamp(31px,12vh,48px));gap:3px;pointer-events:none}
html.families-phone #pad #stk[data-ft-v=top]{top:45px;bottom:auto}
#pad .ft-live{bottom:9px}
#pad [data-ft-stick-zone=bottom] .ft-live{bottom:calc(16px + var(--ft-stick))}
#pad [data-ft-stick-zone=top] .ft-live{bottom:9px}
#pad .ft-live button{position:relative;inset:auto;width:100%;height:clamp(31px,12vh,48px);border-radius:14px;font-size:clamp(9px,2.9vh,13px);pointer-events:auto;white-space:normal}
#pad .ft-live button[data-p=atk],#pad .ft-live button[data-p=jump]{background-color:#624ba2}
#sel [data-ft-open],#pz [data-ft-open]{padding:3px 9px;min-height:30px;white-space:nowrap;font-size:clamp(9px,2.5vh,13px)}
#ft-editor{color:#fff;background:#17112c;border:1px solid #8371b4;border-radius:16px;padding:8px;width:min(580px,88vw);max-height:94dvh;box-sizing:border-box;touch-action:none}
#ft-editor::backdrop{background:#0d0a19c9}
#ft-editor header{font-weight:bold;text-align:center}
#ft-editor p{margin:3px 0;text-align:center;font-size:clamp(10px,3vh,13px)}
#ft-demo{display:grid;grid-template-columns:1fr minmax(58px,.72fr) 1fr;gap:5px;align-items:end}
.ft-side{background:#211941;border-radius:8px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:4px}
.ft-slot{font-size:clamp(9px,2.9vh,13px);line-height:1.05;height:clamp(28px,11vh,43px);min-width:0;padding:0 2px;border-radius:9px;border:1px solid #9480d9;background:#3b2b6b;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
.ft-slot:empty{background:#251d43;border-style:dashed}.ft-slot[aria-pressed=true]{outline:2px solid #ffdc82;z-index:1}
.ft-stick{grid-column:1/-1;justify-self:stretch;text-align:center;border:1px dashed #ad9dd9;border-radius:999px;padding:2px 5px;font-size:11px;background:#251d43;color:white;min-height:23px;touch-action:none}
.ft-stick[data-active=true]{border-style:solid;background:#614989}.ft-stick[aria-pressed=true]{outline:2px solid #ffdc82}
.ft-label{grid-column:1/-1;text-align:center;font-size:11px}
#ft-editor footer{display:flex;justify-content:center;gap:6px;margin-top:5px}
#ft-editor footer button{min-height:32px;border-radius:8px;background:#574477;color:white;border:1px solid #b9a6dd;padding:2px 12px}
#ft-editor footer [data-cmd=save]{background:#dec5ff;color:#221638;font-weight:700}
#ft-pitch{place-self:stretch;background:#100c20;border-radius:7px;display:grid;place-items:center;color:#c3b6d9;font-size:22px}
  `;
  document.head.append(style);
  document.documentElement.classList.add('families-phone');
  const div=(cls)=>Object.assign(document.createElement('div'),{className:cls});
  const grids=[left,right].map(side=>{const g=div('ft-live');side.append(g);return g;});
  function apply(){
    const [side,v]=stickPlace.split('-');
    const holder=side==='left'?left:right;
    if(stick.parentNode!==holder)holder.append(stick);
    stick.dataset.ftV=v;
    left.dataset.ftStickZone=side==='left'?v:'';
    right.dataset.ftStickZone=side==='right'?v:'';
    layout.forEach((action,i)=>{
      if(!action)return;
      const b=buttons.get(action), g=grids[i<9?0:1];
      if(b.parentNode!==g)g.append(b);
      b.style.gridArea=`${Math.floor(i%9/3)+1} / ${i%3+1}`;
    });
    grids.forEach(g=>{g.style.display=g.children.length?'grid':'none';});
  }
  apply();
  const dialog=document.createElement('dialog');dialog.id='ft-editor';
  const header=document.createElement('header');header.id='ft-title';header.textContent=T[0];dialog.setAttribute('aria-labelledby',header.id);
  const desc=document.createElement('p');desc.textContent=T[1];
  const demo=div('');demo.id='ft-demo';
  const pitch=div('');pitch.id='ft-pitch';pitch.textContent='◆';pitch.setAttribute('aria-hidden','true');
  const sides=[div('ft-side'),div('ft-side')];
  demo.append(sides[0],pitch,sides[1]);
  const slots=[],stickTargets=[];
  sides.forEach((side,s)=>{
    const label=div('ft-label');label.textContent=T[7+s];side.append(label);
    const addStickTarget=v=>{
      const b=document.createElement('button');b.type='button';b.className='ft-stick';
      b.dataset.stickSlot=(s?'right':'left')+'-'+v;stickTargets.push(b);side.append(b);
    };
    addStickTarget('top');
    for(let j=0;j<9;j++){
      const b=document.createElement('button');b.type='button';b.className='ft-slot';b.dataset.slot=slots.length;
      slots.push(b);side.append(b);
    }
    addStickTarget('bottom');
  });
  const foot=document.createElement('footer'), error=document.createElement('p');error.hidden=true;error.setAttribute('role','alert');
  ['cancel','reset','save'].forEach((id,i)=>{const b=document.createElement('button');b.type='button';b.dataset.cmd=id;b.textContent=T[2+i];foot.append(b);});
  dialog.append(header,desc,demo,foot,error);document.body.append(dialog);
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();}});
  let draft=layout.slice(),draftStick=stickPlace,pick=-1,drag=null,skip=0;
  const render=()=>{slots.forEach((b,i)=>{
    const a=draft[i];b.textContent=a?buttons.get(a).textContent:'';
    b.setAttribute('aria-pressed',String(i===pick));b.setAttribute('aria-label',`${T[i<9?7:8]} ${i%9+1} ${b.textContent}`);
  });stickTargets.forEach(b=>{
    const active=b.dataset.stickSlot===draftStick;
    b.dataset.active=String(active);b.textContent=active?('◉ '+T[5]):'＋';
    b.setAttribute('aria-pressed',String(active&&pick==='stick'));
    b.setAttribute('aria-label',T[5]+' '+b.dataset.stickSlot);
  });};
  function open(){if(dialog.open)return;draft=layout.slice();draftStick=stickPlace;pick=-1;drag=null;skip=0;error.hidden=true;render();dialog.showModal();}
  function select(i){
    if(pick==='stick')pick=-1;
    if(i===pick){pick=-1;}
    else if(pick>=0){draft=swap(draft,pick,i);pick=-1;}
    else if(draft[i])pick=i;
    render();
  }
  slots.forEach((b,i)=>{
    b.addEventListener('click',()=>{if(performance.now()>skip)select(i);});
    b.addEventListener('pointerdown',e=>{
      if(!draft[i]||e.button!==0||drag)return;
      drag={i,id:e.pointerId,x:e.clientX,y:e.clientY};
      try{b.setPointerCapture(e.pointerId);}catch(_){}
    });
    b.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      const from=drag;drag=null;
      if(Math.hypot(e.clientX-from.x,e.clientY-from.y)<9)return;
      const d=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');
      if(d&&dialog.contains(d)){draft=swap(draft,from.i,Number(d.dataset.slot));pick=-1;render();}
      skip=performance.now()+280;
    });
    b.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;});
  });
  stickTargets.forEach(b=>{
    b.addEventListener('click',()=>{
      if(performance.now()<=skip)return;
      const loc=b.dataset.stickSlot;
      if(loc===draftStick)pick=pick==='stick'?-1:'stick';
      else if(pick==='stick'){draftStick=readStick(loc);pick=-1;}
      render();
    });
    let start=null;
    b.addEventListener('pointerdown',e=>{
      if(draftStick!==b.dataset.stickSlot||e.button!==0)return;
      start={id:e.pointerId,x:e.clientX,y:e.clientY};
      try{b.setPointerCapture(e.pointerId);}catch(_){}
    });
    b.addEventListener('pointerup',e=>{
      if(start?.id!==e.pointerId)return;
      const distance=Math.hypot(e.clientX-start.x,e.clientY-start.y);start=null;
      if(distance<9)return;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-stick-slot]');
      if(target&&dialog.contains(target)){draftStick=readStick(target.dataset.stickSlot);pick=-1;render();}
      skip=performance.now()+280;
    });
    b.addEventListener('pointercancel',e=>{if(start?.id===e.pointerId)start=null;});
  });
  foot.addEventListener('click',e=>{
    const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;
    if(cmd==='cancel')dialog.close();
    if(cmd==='reset'){draft=defaults();draftStick='left-bottom';pick=-1;render();}
    if(cmd==='save'){
      try{localStorage.setItem(key,JSON.stringify({buttons:draft,stick:draftStick}));}catch(_){error.textContent=T[6];error.hidden=false;return;}
      layout=draft.slice();stickPlace=draftStick;apply();dialog.close();
    }
  });
  const opener=()=>{const b=document.createElement('button');b.type='button';b.className='b';b.dataset.ftOpen='';b.textContent=T[0];b.addEventListener('click',open);return b;};
  const sel=document.querySelector('#hlp');sel?.after(opener());
  const guide=document.querySelector('#hbox .tb[data-t="1"]');
  if(guide){
    const caption=document.createElement('p');
    caption.textContent=lang==='en'?'Default: movement stick on the left, all action buttons on the right.':/^zh/i.test(lang)?'默认：左侧只有移动摇杆，所有动作按钮都在右侧。':'初期配置は左が移動スティック、右がすべてのアクションボタン。';
    guide.replaceChildren(caption,opener());
  }
  const pz=document.querySelector('#pz');
  if(pz)new MutationObserver(()=>{const row=pz.querySelector('.pbt');if(row&&!row.querySelector('[data-ft-open]'))row.prepend(opener());}).observe(pz,{childList:true,subtree:true});
  document.querySelector('#qt')?.addEventListener('click',()=>{if(dialog.open)dialog.close();});
})();
