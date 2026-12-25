const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const persistent=new Map();
const path=require('node:path');process.chdir(path.resolve(__dirname,'..'));
let html;
function setup(){
 const nodes=new Map(),dialogs=[],intervals=[];
 class E {
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={setProperty(){}};this.classList={s:new Set(),contains(x){return this.s.has(x)},add(x){this.s.add(x)},remove(x){this.s.delete(x)},toggle(x,f){if(f===undefined)f=!this.s.has(x);f?this.s.add(x):this.s.delete(x);return f}};this.events={};this.clientWidth=844;this.clientHeight=390;this.isConnected=true}
  set innerHTML(v){this._html=v;this.children=[];for(const m of v.matchAll(/<(button|div)\b[^>]*data-(c|s|k)="(-?\d+)"/g)){const e=new E(m[1]);e.dataset[m[2]]=m[3];this.children.push(e)}}get innerHTML(){return this._html||''}
  querySelector(k){return (this.q??=new Map()).get(k)||(()=>{const e=new E(k);this.q.set(k,e);return e})()} querySelectorAll(){return []}
  addEventListener(n,f){(this.events[n]??=[]).push(f)} removeEventListener(){} setAttribute(){} append(e){this.children.push(e);if(e.tagName==='DIALOG'&&e.className==='recruitment')dialogs.push(e)} appendChild(e){this.append(e)}
  replaceChildren(){this.children=[];this._html=''} remove(){this.isConnected=false} showModal(){this.open=true} close(){this.open=false;for(const f of this.events.close||[])f()} click(){this.onclick?.()}
  getContext(){return new Proxy({},{get:(o,k)=>o[k]??(()=>{})})}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new E());return nodes.get(id)};
 const document={getElementById:get,createElement:t=>new E(t),body:new E(),head:new E(),documentElement:new E(),addEventListener(){},querySelectorAll:()=>[],hidden:false};
 const sandbox={console,document,navigator:{getGamepads:()=>[],maxTouchPoints:0},Image:class{constructor(){this.complete=true;this.width=1254;this.height=1254}},Audio:class{play(){return Promise.resolve()}pause(){}setAttribute(){}},localStorage:{getItem:k=>persistent.get(k)??null,setItem:(k,v)=>persistent.set(k,v)},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},setInterval:f=>{intervals.push(f);return 0},setTimeout,clearTimeout,innerWidth:844,innerHeight:390,devicePixelRatio:1,performance:{now:()=>100},Date,Math,screen:{},crypto:require('crypto').webcrypto,URLSearchParams,location:{search:'',href:'https://example.test/'}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;
 const c=vm.createContext(sandbox);

 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){const src=m[1].match(/src="([^"]+)"/);const code=src?fs.readFileSync(src[1].split('?')[0],'utf8'):m[2];vm.runInContext(code,c,{filename:src?src[1]:'inline.js'})}
 return {c,run:s=>vm.runInContext(s,c),get,dialogs};
}
async function main(){
 html=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('entry failed to write game HTML')),2000);
  // The entry script reads window.* (i18n, relay config), so give its sandbox a window like a browser.
  const entry={
   fetch:async()=>({ok:true,text:async()=>fs.readFileSync('families-game-source.html','utf8')}),
   document:{getElementById:()=>null,open(){},write(s){clearTimeout(timer);resolve(s)},close(){},querySelector:()=>({})},console
  };
  entry.window=entry;entry.globalThis=entry;
  vm.runInNewContext(fs.readFileSync('families-entry.js','utf8'),entry);
 });
 let x=setup(),run=s=>x.run(s);
const eq=(s,v)=>assert.equal(run(s),v,s);
eq("availableCount()",7);eq("$('fg').children.length",8);eq("setSlot(0,7);slotCh(0)",0);eq("netChars();$('ncg').children.length",7);
eq("start();$('back').onclick();localStorage.getItem(GH_KEY)",null);
const finish="CD=0;state='end';endT=109;PL.forEach((p,i)=>{p.out=i!==1});finishTick();";
eq("AUTO=true;start();"+finish+"localStorage.getItem(GH_KEY)",null);
// Spectating with 1P on auto: the result names P1 instead of saying YOU WIN!.
eq("AUTO=true;start();CD=0;state='end';endT=109;PL.forEach((p,i)=>{p.out=i!==0});finishTick();$('rt').textContent===`P1 ${PL[0].ch.n} の勝利`&&localStorage.getItem(GH_KEY)===null",true);
eq("AUTO=false;start();pause(true);$('pz').events.click[0]({target:{closest:s=>s==='button'?{id:'pza'}:null}});AUTO=false;pause(false);"+finish+"localStorage.getItem(GH_KEY)",null);
eq("AUTO=false;for(let i=0;i<100;i++){start();if(PL.some(p=>p.ci===7))throw Error('locked random')}true",true);
eq(finish+"localStorage.getItem(GH_KEY)",'1');eq("availableCount()",8);eq("$('fg').children.length",9);assert.equal(x.dialogs.length,1);assert.equal(x.dialogs[0].querySelector('h1').textContent,'グール 参戦！');assert.equal(x.dialogs[0].querySelector('img').src,run('IMG.p[7]'));
x.dialogs[0].querySelector('button').onclick();assert.equal(x.dialogs[0].isConnected,false);
eq("setSlot(0,7);start();PL[0].ci",7);run(finish);assert.equal(x.dialogs.length,1);
x=setup();eq("availableCount()",8);eq("$('fg').children.length",9);
persistent.clear();x=setup();eq("availableCount()",7);
run("NET.me='guest';NET.order=[{peer:'host',presence:{h:1}},{peer:'guest',presence:{h:0}}];netCmdIn({peer:'host',data:{t:'start',si:0,l:[[0,'host'],[1,'guest']]}});netCmdIn({peer:'host',data:{t:'end',w:0}})");
// Guests now hold the FINISH presentation (60 frames) before the result, so the unlock waits for it.
eq("localStorage.getItem(GH_KEY)",null);assert.equal(x.dialogs.length,0);
run("for(let i=0;i<60;i++)nclientTick()");
eq("localStorage.getItem(GH_KEY)",'1');assert.equal(x.dialogs.length,1);run("netCmdIn({peer:'host',data:{t:'end',w:0}});for(let i=0;i<60;i++)nclientTick()");assert.equal(x.dialogs.length,1);
persistent.clear();x=setup();run("NET.me='spectator';NET.order=[{peer:'host',presence:{h:1}}];netCmdIn({peer:'host',data:{t:'start',si:0,l:[[0,'host'],[1,'guest']]}});netCmdIn({peer:'host',data:{t:'end',w:0}});for(let i=0;i<60;i++)nclientTick()");eq("localStorage.getItem(GH_KEY)",null);
console.log('PASS: initial roster, locked direct choice, offline CPU selection (100), abandoned, AUTO, AUTO result names P1, manual defeat, cutin once, persisted reload, online client after FINISH, spectator, repeated end');

}
main().catch(e=>{console.error(e);process.exitCode=1});
