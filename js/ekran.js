// Aynı bilgisayara bağlı televizyon için ikinci pencere.
ML.ekran=()=>{'use strict';const{$,Snd,TV,_,BC,dilSec,paraSec}=ML;const adla=()=>document.title=_('Ekip Milyoner TV ekranı','Team Millionär: TV-Bild');adla();document.body.innerHTML='<div id="tv" style="height:100%"></div>';
 const tv=new TV($('#tv'));const op=window.opener;let bc;try{bc=new BroadcastChannel(BC)}catch(e){}
 let seq=0;const send=m=>{m.tv=1;if(op&&!op.closed)try{op.postMessage(m,'*');return}catch(e){}if(bc)bc.postMessage(m)};
 const rx=e=>{const m=e.data;if(!m||!m.host||m.id<=seq&&m.boot===rx.boot)return;rx.boot=m.boot;seq=m.id;if(m.dil&&(m.dil!==ML.dil||m.dil!==ML.para)){dilSec(m.dil);paraSec(m.dil);adla();tapYaz()}if(m.v)tv.render(m.v);if('vol'in m)Snd.vol(m.vol);if(m.aud){if(m.snd)Snd.play(m.snd);Snd.bed(m.bed)}else if('aud'in m)Snd.bed(null)};
 const tap=document.createElement('button');tap.className='tapfs';const tapYaz=()=>tap.innerHTML=_('<span>Bu pencereyi televizyona taşı, sonra buraya tıkla<small>Tam ekran olur ve ses açılır</small></span>','<span>Zieh dieses Fenster auf den Fernseher und klick dann hierher<small>Vollbild und Ton gehen an</small></span>');tapYaz();document.body.append(tap);
 addEventListener('message',rx);if(bc)bc.onmessage=rx;
 const go=()=>{Snd.init();const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen().catch(()=>{});tap.remove();setTimeout(()=>send({k:'audio',ok:Snd.ok()}),300)};
 tap.onclick=go;document.addEventListener('dblclick',go);
 addEventListener('keydown',e=>{if(e.key==='F11'||e.key==='Escape'||e.ctrlKey||e.metaKey||e.altKey)return;if(tap.isConnected){go();return}e.preventDefault();if(!e.repeat)send({k:'key',key:e.key,shift:e.shiftKey})});
 document.body.style.cursor='none';let ct;addEventListener('mousemove',()=>{document.body.style.cursor='';clearTimeout(ct);ct=setTimeout(()=>document.body.style.cursor='none',2000)});
 send({k:'hello'});setInterval(()=>send({k:'ping',ok:Snd.ok()}),1500);

};
