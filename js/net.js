// Bağlantı: herkes yalnızca sunucunun tarayıcısına bağlanır (WebRTC, PeerJS).
// Ücretsiz PeerJS sunucusu yalnızca ilk buluşma için kullanılır.
(()=>{'use strict';const _=ML._;
const PRE='ekip-milyoner-',opts=()=>window.ML_PEER||{};
const wire=p=>p.on('disconnected',()=>setTimeout(()=>{try{if(!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},2000));

function host(code,h){
 let peer,dead=false,tries=0;const C=new Map(); // pid -> {c,at}
 const open=()=>{if(dead)return;const p=peer=new Peer(PRE+code.toLowerCase(),opts());let up=false;
  p.on('open',()=>{up=true;tries=0;h.state(_('açık','offen'))});
  p.on('error',e=>{if(dead||peer!==p)return;if(up&&!p.destroyed)return;p.destroy();
   // Sayfa yenilenince eski ad birkaç saniye dolu görünebilir.
   if(e.type==='unavailable-id'&&tries>=10){h.state('dolu');return}
   h.state(e.type==='unavailable-id'?_('yeniden açılıyor','wird wieder geöffnet'):_('bağlantı yok, yeniden deneniyor','keine Verbindung, neuer Versuch'));tries++;setTimeout(open,2500)});
  p.on('disconnected',()=>{if(up&&!dead)h.state(_('yeniden bağlanıyor','verbindet neu'))});wire(p);
  p.on('connection',c=>{let pid=null;
   c.on('data',m=>{if(!m||typeof m!=='object')return;
    if(!pid){if(m.t!=='hi'||typeof m.pid!=='string'||m.pid.length<8||m.pid.length>40)return;pid=m.pid;const o=C.get(pid);C.set(pid,{c,at:Date.now()});if(o&&o.c!==c){try{o.c.send({t:'bye',why:'baska'})}catch(e){}setTimeout(()=>o.c.close(),400)}}
    const l=C.get(pid);if(!l||l.c!==c)return;l.at=Date.now();if(m.t!=='p')h.msg(pid,m)});
   const gone=()=>{const l=pid&&C.get(pid);if(l&&l.c===c){C.delete(pid);h.gone(pid)}};c.on('close',gone);c.on('error',gone)})};
 open();
 const beat=setInterval(()=>{for(const[k,l]of C){if(l.c.open)l.c.send({t:'p'});if(Date.now()-l.at>14000){C.delete(k);l.c.close();h.gone(k)}}},2500);
 addEventListener('pagehide',()=>{if(peer)peer.destroy()});
 return{send(pid,m){const l=C.get(pid);if(l&&l.c.open)l.c.send(m)},
  drop(pid,why){const l=C.get(pid);if(!l)return;C.delete(pid);if(l.c.open)l.c.send({t:'bye',why});setTimeout(()=>l.c.close(),500)},
  close(){dead=true;clearInterval(beat);for(const l of C.values())if(l.c.open)l.c.send({t:'bye',why:'kapandi'});setTimeout(()=>peer&&peer.destroy(),500)}};
}

function join(code,hi,h){
 let peer=null,c=null,at=0,dead=false,busy=false,t=null;
 const stop=()=>{dead=true;clearInterval(beat);if(peer)peer.destroy()};
 const again=ms=>{clearTimeout(t);busy=false;if(!dead)t=setTimeout(dial,ms)};
 function dial(){if(dead||busy)return;busy=true;if(c){const o=c;c=null;try{o.close()}catch(e){}}
  if(!peer||peer.destroyed||peer.disconnected){if(peer)peer.destroy();const p=peer=new Peer(opts());
   p.on('open',()=>{if(peer===p)link()});p.on('error',e=>{if(peer!==p||dead)return;if(e.type==='peer-unavailable')h.state('yok');else if(!c||!c.open)h.state('koptu');if(!c||!c.open)again(3000)});
   clearTimeout(t);t=setTimeout(()=>{if(!c||!c.open){h.state('koptu');p.destroy();again(500)}},15000)}else link()}
 function link(){const k=c=peer.connect(PRE+code.toLowerCase(),{reliable:true});clearTimeout(t);t=setTimeout(()=>{if(c===k&&!k.open)again(200)},12000);
  k.on('open',()=>{if(c!==k)return;clearTimeout(t);busy=false;at=Date.now();k.send(hi());h.state('bagli')});
  k.on('data',m=>{if(c!==k||!m)return;at=Date.now();if(m.t==='bye'){stop();h.state(m.why)}else if(m.t!=='p')h.msg(m)});
  k.on('close',()=>{if(c===k&&!dead){c=null;h.state('koptu');again(1000)}});k.on('error',()=>{})}
 const beat=setInterval(()=>{if(c&&c.open){c.send({t:'p'});if(Date.now()-at>9000){h.state('koptu');again(0)}}},2500);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!dead&&c&&c.open)at=Math.max(at,Date.now()-5000)});
 addEventListener('pagehide',()=>{if(peer)peer.destroy()});
 dial();
 return{send(m){if(c&&c.open)c.send(m)},stop};
}
ML.Net={host,join};
})();
