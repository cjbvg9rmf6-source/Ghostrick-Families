(()=>{'use strict';if(window.GhostrickUsage)return;
 const game='families',endpoint='https://ghostrick-midnight-hand.bvspdhht8c.chatgpt.site/api/arcade-usage';
 const test=new URLSearchParams(location.search).get('usage_test')==='1';
 const uuid=()=>crypto.randomUUID();let active=null;
 const send=(id,kind,mode,seconds=0)=>{try{const body=JSON.stringify({game,id:id+':'+kind,kind,mode:test?'test':mode,seconds});
 const post=(retry)=>fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body,credentials:'omit',keepalive:true}).then(r=>{if(!r.ok)throw Error('usage '+r.status)}).catch((e)=>{if(test)console.warn('usage send failed',e);if(retry)setTimeout(()=>post(false),1500)});post(true);
 }catch(_){}};
 window.GhostrickUsage={start(mode='offline'){try{if(test)console.info('usage start',mode);active={id:uuid(),at:Date.now(),mode};send(active.id,'start',mode)}catch(e){if(test)console.warn('usage start failed',e)}},end(){if(!active)return;const a=active;active=null;send(a.id,'end',a.mode,Math.min(86400,Math.max(0,Math.round((Date.now()-a.at)/1000))))},abandon(){active=null}};
 if(test)console.info('usage initialized');try{send(uuid(),'view','page')}catch(_){}
})();
