import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';

const files = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ['/sprites.js', 'sprites.js'], ['/families-online.js', 'families-online.js'],
]);
const LIMIT = 64;
const TTL = 60 * 60 * 1000;
const roomCode = /^[a-z2-9]{8}$/;
const BACKLOG = 128 * 1024;
const open = s => s.readyState === WebSocket.OPEN;
const transmit = (s, m) => {
  if (!open(s)) return;
  if (s.bufferedAmount > BACKLOG) {
    if (m.event === 'snap') return; // Do not queue obsolete frames.
    s.close(1013, 'slow link');
    return;
  }
  s.send(JSON.stringify(m));
};
export function createRelay({ origins = [], staticDemo = false } = {}) {
  const rooms = new Map();
  const byAddress = new Map();
  const originSet = new Set(origins);
  const http = createServer(async (req, res) => {
    const path = req.url?.split('?')[0];
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    if (path === '/healthz') {
      const headers={'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
      if(req.headers.origin && originSet.has(req.headers.origin)) headers['Access-Control-Allow-Origin']=req.headers.origin;
      res.writeHead(200,headers).end('ok');return;
    }
    if (staticDemo && path === '/families-config.js') {
      res.writeHead(200, {'Content-Type':'text/javascript','Cache-Control':'no-store'});
      res.end("window.FAMILIES_RELAY_URL=(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/families';");
      return;
    }
    const file = staticDemo && files.get(path);
    if (!file) { res.writeHead(404).end(); return; }
    try {
      const data = await readFile(new URL('../' + file, import.meta.url));
      res.writeHead(200, {'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8','X-Content-Type-Options':'nosniff'});
      res.end(data);
    } catch { res.writeHead(500).end(); }
  });
  const wss = new WebSocketServer({ noServer:true, maxPayload:16*1024, perMessageDeflate:false });
  http.on('upgrade', (req,socket,head) => {
    const origin = req.headers.origin;
    if (req.url !== '/families' || !originSet.has(origin) || wss.clients.size >= LIMIT*4) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return;
    }
    const ip = req.socket.remoteAddress || 'unknown';
    if ((byAddress.get(ip)||0) >= 32) { socket.end('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n'); return; }
    wss.handleUpgrade(req,socket,head,s=>wss.emit('connection',s,ip));
  });
  const roster = (r, left=[]) => {
    const peers = [...r.members.values()].map(m=>({peer:m.id,presence:m.presence}));
    for (const m of r.members.values()) transmit(m.ws,{t:'peers',peers,left});
  };
  const closeRoom = (r, reason) => {
    if (rooms.get(r.code) !== r) return;
    rooms.delete(r.code);
    for (const m of r.members.values()) {
      transmit(m.ws,{t:'ended',code:reason});
      m.ws.close(1000, reason);
    }
  };
  wss.on('connection',(ws,ip)=>{
    let room, me, alive = true, windowStart = Date.now(), count = 0;
    byAddress.set(ip,(byAddress.get(ip)||0)+1);
    const pending=setTimeout(()=>ws.close(1008,'join required'),5000);
    pending.unref();
    ws.on('pong',()=>{alive=true});
    ws.heartbeat=()=>{if(!alive)ws.terminate();else{alive=false;ws.ping()}};
    const reject=code=>{transmit(ws,{t:'error',code});ws.close(1008,code)};
    ws.on('error',()=>{});
    ws.on('message',(raw,binary)=>{
      if (binary) return;
      const now=Date.now();
      if(now-windowStart>=1000){windowStart=now;count=0}
      if(++count>100){ws.close(1008,'rate limited');return}
      let m;try{m=JSON.parse(raw.toString())}catch{return}
      if(!m || typeof m!=='object')return;
      if(!room){
        if(m.t!=='join'||typeof m.host!=='boolean'||typeof m.code!=='string'||!roomCode.test(m.code)){reject('bad-code');return}
        let wantsHost=m.host;
        if(wantsHost&&rooms.has(m.code)){reject('code-taken');return}
        if(wantsHost&&rooms.size>=LIMIT){reject('busy');return}
        room=wantsHost?{code:m.code,created:now,members:new Map(),host:null,started:false}:rooms.get(m.code);
        if(!room){reject('room-not-found');return}
        if(room.members.size>=4){room=null;reject('room-full');return}
        if(room.started){room=null;reject('match-started');return}
        me={id:randomBytes(12).toString('base64url'),ws,presence:{h:wantsHost?1:0}};
        if(wantsHost){room.host=me;rooms.set(room.code,room)}
        room.members.set(me.id,me);clearTimeout(pending);
        transmit(ws,{t:'welcome',id:me.id});roster(room);
        return;
      }
      if(rooms.get(room.code)!==room)return;
      if(m.t==='presence'){
        const p=m.data;
        if(!p||typeof p!=='object')return;
        if(typeof p.n==='string')me.presence.n=p.n.trim().slice(0,8)||'Player';
        if(Number.isInteger(p.c)&&p.c>=0&&p.c<=6)me.presence.c=p.c;
        roster(room);return;
      }
      if(m.t!=='event'||!m.data||typeof m.data!=='object')return;
      const host=room.host===me;
      if(host&&(m.event==='cmd'||m.event==='snap')){
        if(m.event==='cmd'){
          if(m.data.t==='start'){
            if(!Array.isArray(m.data.l)||m.data.l.length<2||m.data.l.length>4)return;
            room.started=true;
          }else if(m.data.t==='end'){room.started=false}
          else return;
        }else if(!room.started)return;
        for(const member of room.members.values())transmit(member.ws,{t:'event',event:m.event,peer:me.id,data:m.data});
      }else if(!host&&m.event==='inp'&&room.started){
        transmit(room.host.ws,{t:'event',event:'inp',peer:me.id,data:m.data});
      }
    });
    ws.on('close',()=>{
      clearTimeout(pending);
      const remain=(byAddress.get(ip)||1)-1;
      if(remain>0)byAddress.set(ip,remain);else byAddress.delete(ip);
      if(!room||!me||rooms.get(room.code)!==room)return;
      if(room.host===me){closeRoom(room,'host-left');return}
      room.members.delete(me.id);roster(room,[{peer:me.id,presence:me.presence}]);
    });
  });
  const heartbeat=setInterval(()=>{
    for(const r of rooms.values())if(Date.now()-r.created>TTL)closeRoom(r,'room-expired');
    for(const c of wss.clients)c.heartbeat?.();
  },25000);
  heartbeat.unref();
  const close=()=>{clearInterval(heartbeat);for(const c of wss.clients)c.terminate();wss.close();return new Promise(resolve=>http.close(resolve))};
  return {http,close};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const port=Number(process.env.PORT||8787);
  const host=process.env.HOST||'127.0.0.1';
  const staticDemo=process.env.LOCAL_DEMO==='1';
  const origins=(process.env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(staticDemo)origins.push('http://localhost:'+port,'http://127.0.0.1:'+port);
  if(!origins.length)throw new Error('Set ALLOWED_ORIGINS before starting the relay.');
  const relay=createRelay({origins,staticDemo});
  relay.http.listen(port,host,()=>console.log('Families relay listening on port '+port));
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{relay.close().then(()=>process.exit(0))});
}
