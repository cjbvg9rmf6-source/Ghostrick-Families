import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { WebSocket } from 'ws';
import { createRelay } from './server.mjs';

const origin='https://test.invalid';
const code=()=>randomBytes(4).toString('hex').replace(/[01]/g,'2');
const send=(ws,data)=>ws.send(JSON.stringify(data));
async function setup(t){
  const app=createRelay({origins:[origin]});
  app.http.listen(0,'127.0.0.1'); await once(app.http,'listening');
  t.after(()=>app.close());
  const url='ws://127.0.0.1:'+app.http.address().port+'/families';
  const link=async(originOverride=origin)=>{
    const ws=new WebSocket(url,{origin:originOverride});const history=[];const waiters=new Set();
    ws.on('message',raw=>{const m=JSON.parse(raw);history.push(m);for(const fn of waiters)fn(m)});
    await once(ws,'open');
    const get=fn=>new Promise((resolve,reject)=>{
      if(history.some(fn))return resolve(history.find(fn));
      const hand=m=>{if(fn(m)){clearTimeout(timer);waiters.delete(hand);resolve(m)}};
      const timer=setTimeout(()=>{waiters.delete(hand);reject(new Error('message not received'))},1500);
      waiters.add(hand);
    });
    return {ws,get,history};
  };
  return {link,url};
}
test('two rooms stay separate; the host and guest both receive a match, inputs travel back, and the host leaving closes the room',async t=>{
  const {link}=await setup(t), a=code(), b=code();
  const host=await link(),guest=await link(),other=await link();
  send(host.ws,{t:'join',code:a,host:true});
  send(other.ws,{t:'join',code:b,host:true});
  const h=await host.get(m=>m.t==='welcome');
  await other.get(m=>m.t==='welcome');
  send(guest.ws,{t:'join',code:a,host:false});
  const g=await guest.get(m=>m.t==='welcome');
  send(guest.ws,{t:'presence',data:{n:'guest',c:3,h:1}});
  const peer=await host.get(m=>m.t==='peers'&&m.peers.some(p=>p.presence.n==='guest'));
  assert.equal(peer.peers.find(p=>p.peer===g.id).presence.h,0);
  send(guest.ws,{t:'event',event:'cmd',data:{t:'start',l:[[0,h.id],[3,g.id]]}});
  const marker=90;
  send(host.ws,{t:'event',event:'cmd',data:{t:'start',si:0,l:[[0,h.id],[3,g.id]]}});
  for(const c of [host,guest])assert.equal((await c.get(m=>m.t==='event'&&m.event==='cmd')).peer,h.id);
  send(guest.ws,{t:'event',event:'inp',data:{h:2,q:[[1,2]]}});
  assert.deepEqual((await host.get(m=>m.event==='inp')).data,{h:2,q:[[1,2]]});
  send(host.ws,{t:'event',event:'snap',data:{gt:marker,p:[]}});
  assert.equal((await guest.get(m=>m.event==='snap')).data.gt,marker);
  assert(!other.history.some(m=>m.t==='event'));
  const late=await link();send(late.ws,{t:'join',code:a,host:false});
  assert.equal((await late.get(m=>m.t==='error')).code,'match-started');
  host.ws.close();
  assert.equal((await guest.get(m=>m.t==='ended')).code,'host-left');
});
test('unknown room and disallowed origin get distinct errors',async t=>{
  const {link,url}=await setup(t),g=await link();
  send(g.ws,{t:'join',code:code(),host:false});
  assert.equal((await g.get(m=>m.t==='error')).code,'room-not-found');
  const bad=new WebSocket(url,{origin:'https://unrelated.invalid'});
  bad.on('error',()=>{});
  const [,response]=await once(bad,'unexpected-response');assert.equal(response.statusCode,403);response.destroy();bad.terminate();
});
