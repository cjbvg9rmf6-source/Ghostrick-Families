(() => {
  'use strict';
  const localized=text=>window.FamiliesI18n?.text(text)??text;
  const errors = {
    'bad-code':'中継用のルームコードを確認してください',
    'code-taken':'このコードは使用中です。もう一度作ってください',
    'room-not-found':'ルームが見つかりません（コードを確認してください）',
    'room-full':'このルームは満員です',
    'match-started':'このルームは対戦中です',
    'busy':'中継サーバーが混み合っています。少し待ってからお試しください',
    'host-left':'ホストが切断しました',
    'room-expired':'ルームが有効期限を過ぎました',
  };
  const diagnosticKey='familiesDisconnectsV1';
  let records=[];
  try {const stored=JSON.parse(window.localStorage.getItem(diagnosticKey)||'[]');if(Array.isArray(stored))records=stored.slice(-10)} catch {}
  function recordClose(e,host,ready,ended) {
    records=[...records,{at:new Date().toISOString(),role:host?'host':'guest',phase:ready?'joined':'joining',code:Number.isInteger(e.code)?e.code:null,clean:e.wasClean===true,serverEvent:ended}].slice(-10);
    try {window.localStorage.setItem(diagnosticKey,JSON.stringify(records))} catch {}
  }
  function makeUrl(raw) {
    const u = new URL(raw);
    const local = u.protocol==='ws:' && (u.hostname==='localhost'||u.hostname==='127.0.0.1') && location.protocol==='http:';
    if((u.protocol!=='wss:' && !local)||u.username||u.password||u.hash) throw new Error('無効な中継サーバー設定');
    return u.href;
  }
  function create(raw) {
    const url=makeUrl(raw),health=new URL(url);
    health.protocol=health.protocol==='wss:'?'https:':'http:';health.pathname='/healthz';health.search='';
    let waking;
    async function wake(onWait) {
      if(waking) return waking;
      waking=(async()=>{
        const deadline=Date.now()+80000;
        for(let i=0;Date.now()<deadline;i++){
          try{
            const r=await fetch(health,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(4000)});
            if(r.ok && (await r.text()).trim()==='ok')return;
          }catch{}
          if(i===0)onWait?.();
          await new Promise(r=>setTimeout(r,2400));
        }
        throw {code:localized('中継サーバーの起動を待ちましたが、接続できませんでした')};
      })();
      try{await waking}finally{waking=null}
    }
    return {async join(name,opt) {
      await wake(opt?.onWait);
      const code=name.replace(/^gs-/,''),host=!!opt?.host;
      const socket=new WebSocket(url);
      let me,peers=[],settled=false,closed=false,ready=false,serverEvent=null;
      const listeners=new Map(),presListeners=new Set(),errorsListeners=new Set();
      const send=m=>{if(socket.readyState===WebSocket.OPEN) socket.send(JSON.stringify(m))};
      const presence=(raw,left=[])=>({peers:raw.map(p=>({...p,kind:'viewer',isMe:p.peer===me,sameTab:p.peer===me})),left});
      const emitRoster=(left=[])=>{for(const fn of presListeners)fn(presence(peers,left))};
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>fail('中継サーバーに接続できませんでした'),10000);
        const fail=code=>{if(settled)return;settled=true;clearTimeout(timeout);closed=true;socket.close();reject({code:localized(code)})};
        socket.addEventListener('open',()=>send({t:'join',code,host}),{once:true});
        socket.addEventListener('message',e=>{
          let d;try{d=JSON.parse(e.data)}catch{return}
          if(d.t==='welcome'&&!settled){
            me=d.id;settled=true;ready=true;clearTimeout(timeout);resolve();
          } else if(d.t==='error'&&!settled)fail(errors[d.code]||'中継サーバーがルーム参加を拒否しました');
          else if(!ready||closed)return;
          else if(d.t==='peers'&&Array.isArray(d.peers)){peers=d.peers;emitRoster(d.left||[])}
          else if(d.t==='event'){for(const fn of listeners.get(d.event)||[])fn({peer:d.peer,data:d.data})}
          else if(d.t==='ended')serverEvent=Object.hasOwn(errors,d.code)?d.code:'room-ended';
        });
        socket.addEventListener('error',()=>{if(!ready)fail('中継サーバーに接続できませんでした')});
        socket.addEventListener('close',e=>{
          if(closed)return;
          recordClose(e,host,ready,serverEvent);
          if(!ready){fail('中継サーバーとの接続が切れました');return}
          const message=serverEvent ? (errors[serverEvent]||'ルームが終了しました') : '中継サーバーとの接続が切れました';
          for(const fn of errorsListeners)fn({code:localized(message)});
        });
      });
      return {
        onPeers(cb,error){presListeners.add(cb);if(error)errorsListeners.add(error);if(peers.length)cb(presence(peers));return()=>{presListeners.delete(cb);errorsListeners.delete(error)}},
        on(event,cb){if(!listeners.has(event))listeners.set(event,new Set());const list=listeners.get(event);list.add(cb);return()=>list.delete(cb)},
        emit(event,data){send({t:'event',event,data})},
        async presence(data){send({t:'presence',data})},
        async leave(){closed=true;socket.close()},
      };
    }};
  }
  window.FamiliesRelay={create,disconnectHistory:()=>records.map(row=>({...row}))};
})();
