// Sunucu paneli ve oyun motoru. Yalnızca oyunu yöneten kişinin tarayıcısında çalışır.
ML.sunucu=BANK=>{'use strict';const{PARA,BARAJ,H,$,tl,esc,LS,hash,JN,Snd,TV,qr,IC}=ML;
/* ================= OYUN MOTORU ================= */
const CFG=Object.assign({t1:15,t2:45,ciftAt:10,vol:.7,phone:30},LS.get('cfg',{}));
let used=new Set(LS.get('used',[])),board=LS.get('board',[]),hist=[],solo=false,peek=false,lockAt=0,tvWin=null,tvSeen=0,tvAud=false;
const fresh=()=>({ph:'idle',n:1,name:'',easy:false,q:null,shown:0,sel:null,lock:null,done:false,good:false,elim:[],wrong:[],cift:false,ju:{tel:0,sey:0,yari:0,cift:0},pid:null,ov:null,left:0,total:0,run:false,out:false,won:0,endText:''});
let S=LS.get('state',null)||fresh();S.run=false;if(S.ov)S.ov.run=false;
const safe=n=>{let r=0;for(const b of BARAJ)if(n>b)r=PARA[b];return r},cur=()=>S.n>1?PARA[S.n-1]:0;
const limit=n=>n<=5?+CFG.t1:n<=10?+CFG.t2:0;
const lvl=n=>S.easy?Math.max(1,Math.ceil(n*7/15)):n;
function draw(){const l=lvl(S.n);let pool=BANK[l-1].filter(q=>!used.has(hash(q[0])));if(!pool.length){BANK[l-1].forEach(q=>used.delete(hash(q[0])));pool=BANK[l-1]}
 const a=new Uint32Array(1);(window.crypto||{getRandomValues:x=>x[0]=Math.random()*4e9}).getRandomValues(a);const q=pool[a[0]%pool.length];used.add(hash(q[0]));LS.set('used',[...used]);return q}
const push=()=>{hist.push(JSON.stringify(S));if(hist.length>80)hist.shift()};
const ans=()=>S.ph==='q'&&S.shown===4?`. Doğru cevap: ${S.q[1+S.q[5]]}`:'';
const jokOk=k=>{if(S.ph!=='q'||S.shown<4||S.lock!=null||S.done||S.ov||S.out)return false;if(S.ju[k]||S.cift)return false;if(k==='cift'&&S.n<=+CFG.ciftAt)return false;return true};
const A={
 start(name,easy,pid){push();const f=fresh();f.name=name;f.easy=easy;f.pid=pid||null;f.ph='ladder';S=f;snd('intro');up()},
 next(){const g=guide();if(g.off||!g.f)return;g.f()},
 open(){push();S.q=draw();Object.assign(S,{ph:'q',shown:0,sel:null,lock:null,done:false,good:false,elim:[],wrong:[],cift:false,ov:null,out:false,run:false,left:limit(S.n),total:limit(S.n)});peek=false;snd('open');up()},
 opt(all){if(S.ph!=='q'||S.shown>=4)return;push();S.shown=all?4:S.shown+1;if(S.shown===4&&S.total)S.run=true;snd('opt');up()},
 pick(i){if(S.ov){if(S.ov.k==='sey'&&!S.ov.show)A.vote(i,1);return}if(S.ph!=='q'||S.shown<4||S.lock!=null||S.done||S.out||S.elim.includes(i)||S.wrong.includes(i))return;S.sel=S.sel===i?null:i;up()},
 rpick(i){if(S.ov||S.ph!=='q'||S.shown<4||S.lock!=null||S.done||S.out||S.elim.includes(i)||S.wrong.includes(i)||S.sel===i)return;S.sel=i;up()},
 lock(){if(S.sel==null||S.lock!=null||S.ov)return;push();S.lock=S.sel;S.run=false;lockAt=Date.now();snd('lock');up()},
 reveal(){if(Date.now()-lockAt<900)return;push();if(S.lock===S.q[5]){S.done=S.good=true;snd(S.n===15?'million':BARAJ.includes(S.n)?'baraj':'ok')}else if(S.cift&&!S.wrong.length){S.wrong=[S.lock];S.lock=S.sel=null;S.run=S.total>0;snd('half')}else{S.done=true;S.good=false;S.wrong=[...S.wrong,S.lock];snd('bad')}up()},
 cont(){push();if(S.good){if(S.n===15)return A.end(PARA[15],'Büyük ödülü kazandın!',1);S.n++;S.ph='ladder';S.q=null;S.done=false;S.lock=S.sel=null;S.elim=[];S.wrong=[];S.cift=false;S.total=0;up()}else A.end(safe(S.n),`${S.n}. soruda elendin${safe(S.n)?', baraj parası senin':''}`,1)},
 walk(){if(S.ph!=='q'&&S.ph!=='ladder'||S.done||S.lock!=null||S.cift)return;ask(`${S.name} çekiliyor mu?`,`Kazandığı ${tl(cur())} ile yarışmayı bitirir.`,'Çekiliyor',()=>{push();S.run=false;S.ov=null;A.end(cur(),`${S.n}. soruda çekildi${ans()}`,1)})},
 timeUp(){push();A.end(S.cift?safe(S.n):cur(),`${S.n}. soruda süre doldu${ans()}`,1)},
 end(w,t,np){if(!np)push();S.ph='end';S.won=w;S.endText=t;S.run=false;S.eid=Date.now();board=board.concat({id:S.eid,name:S.name,won:w,n:S.n}).sort((a,b)=>b.won-a.won||b.n-a.n);LS.set('board',board);snd(w===PARA[15]?'million':'end');up()},
 joker(k,fr){if(!jokOk(k))return;if(k==='tel'&&fr===undefined&&others().length)return telAsk();push();S.ju[k]=1;S.run=false;S.sel=null;
  if(k==='yari'){const w=[0,1,2,3].filter(i=>i!==S.q[5]);w.splice(Math.random()*3|0,1);S.elim=w;snd('half');S.run=S.total>0}
  if(k==='cift'){S.cift=true;snd('jok');S.run=S.total>0}
  if(k==='tel'){const p=fr&&P.get(fr);S.ov={k,fr:p?fr:null,who:p?p.name:'',rep:null,left:+CFG.phone,total:+CFG.phone,run:false};snd('jok')}
  if(k==='sey'){S.ov={k,v:[0,0,0,0],pv:{},show:false};snd('jok')}up()},
 vote(i,d){if(!S.ov||S.ov.show||S.elim.includes(i))return;S.ov.v[i]=Math.max(0,S.ov.v[i]+d);up()},
 votes(){push();S.ov.show=true;snd('bars');up()},
 phone(){push();S.ov.run=true;up()},
 closeOv(){push();S.ov=null;S.run=S.total>0;up()},
 pause(){if(S.ov&&S.ov.k==='tel'){if(S.ov.left>0)S.ov.run=!S.ov.run;up();return}if(S.ph==='q'&&S.total&&S.shown===4&&S.lock==null&&!S.done&&!S.ov&&S.left>0){S.run=!S.run;up()}},
 more(){if(S.ph!=='q'||!S.total||S.done)return;push();S.left+=15;S.total=Math.max(S.total,S.left);S.out=false;S.run=S.shown===4&&S.lock==null&&!S.ov;up()},
 swap(){if(S.ph!=='q'||S.done||S.lock!=null)return;ask('Soru değişsin mi?','Aynı seviyeden yeni bir soru açılır. Bu soru bir daha gelmez. Kullanılan joker geri gelmez.','Soruyu değiştir',()=>A.open())},
 undo(){const h=hist.pop();if(!h)return;const old=S;S=JSON.parse(h);S.run=false;if(S.ov)S.ov.run=false;if(old.ph==='end'&&S.ph!=='end'){board=board.filter(b=>b.id!==old.eid);LS.set('board',board)}up()},
 board(){push();S.ph='board';up()},
 idle(){push();S=fresh();up()}
};
function guide(){ // sıradaki adım
 if(S.ph==='idle')return{t:'Yeni yarışmacı',f:askName,c:'Yarışmacının adını yaz, oyun başlasın.'};
 if(S.ph==='ladder')return{t:`${S.n}. soruyu aç`,s:tl(PARA[S.n]),f:A.open,c:S.n===1?`Hoş geldin ${S.name}! Kendini tanıt, heyecan var mı?`:S.n===+CFG.ciftAt+1?'Çift cevap jokeri açıldı.'+(limit(S.n)?'':' Bundan sonra süre sınırı yok.'):`Cebinde ${tl(cur())} var. Devam mı?`};
 if(S.ph==='end')return{t:'Sıralamayı göster',f:A.board,c:S.endText};
 if(S.ph==='board')return{t:'Yeni yarışmacı',f:askName,c:'Sırada kim var?'};
 if(S.ov){if(S.ov.k==='tel'){if(S.ov.left<=0)return{t:'Jokeri kapat',f:A.closeOv,c:'Süre bitti. Cevap yarışmacının.'};if(!S.ov.run&&S.ov.left===S.ov.total)return{t:`${S.ov.total} saniyeyi başlat`,f:A.phone,c:S.ov.who?`${S.ov.who} telefonunda soruyu görüyor. Hazırsa süreyi başlat.`:'Kime sormak istiyorsun? Kişi hazır olunca başlat.'};return{t:'Jokeri kapat',f:A.closeOv,c:S.ov.rep?`${S.ov.who} cevap verdi: ${H[S.ov.rep.i]}. Karar yarışmacının.`:S.ov.who?`${S.ov.who} düşünüyor. Cevabı ekrana kendiliğinden gelir.`:'Konuşuyorlar. Erken biterse kapat.'}}
  if(!S.ov.show){const n=tally().reduce((a,b)=>a+b,0),on=others().length,pn=Object.keys(S.ov.pv).length;return{t:n?'Sonucu ekrana ver':'Oyları gir',off:!n,f:A.votes,c:on?`Telefondan ${pn} / ${on} oy geldi. Telefonu olmayanların oyunu aşağıdan ekle.`:'Üçe kadar say, herkes aynı anda parmak kaldırsın. Oyları aşağıdan ya da A-D tuşlarıyla gir.'}}
  return{t:'Jokeri kapat',f:A.closeOv,c:'Seyirci konuştu. Karar yarışmacının.'}}
 if(S.shown<4)return{t:`${H[S.shown]} şıkkını aç`,s:'Shift+Boşluk: hepsini aç',f:()=>A.opt(),c:'Soruyu yüksek sesle oku.'};
 if(S.done)return S.good?{t:S.n===15?'Büyük ödül!':'Devam et',f:A.cont,c:S.n===15?'İnanılmaz! 10 milyon TL!':`Tebrikler! ${tl(PARA[S.n])} kazandı.`}:{t:'Sonucu göster',f:A.cont,c:'Olmadı. Elinde kalan: '+tl(safe(S.n))};
 if(S.lock!=null)return{t:'Cevabı aç',f:A.reveal,c:'Biraz beklet. Heyecan şimdi güzel.'};
 if(S.out&&S.sel==null)return{t:'Süre doldu, bitir',s:`${tl(S.cift?safe(S.n):cur())} ile ayrılır`,f:A.timeUp,c:'İstersen +15 saniye verip devam ettirebilirsin.'};
 if(S.sel!=null)return{t:`Son karar ${H[S.sel]}, kilitle`,s:'TV’de turuncu olur',f:A.lock,c:'“Son kararın mı?” diye sor.'};
 return{t:'Cevap bekleniyor',s:'A, B, C ya da D seç',off:1,c:S.cift?'Çift cevap açık. Bu soruda çekilemez, başka joker kullanamaz.':'Yarışmacı düşünüyor.'}}

/* ---- görünüm verisi: doğru cevap açılmadan TV’ye gitmez ---- */
function view(){const jk={};for(const k of['tel','sey','yari','cift'])jk[k]=S.ov&&S.ov.k===k||k==='cift'&&S.cift?2:S.ju[k]?1:k==='cift'&&S.n<=+CFG.ciftAt?3:0;
 const v={ph:S.ph,n:S.n,name:S.name,jok:jk,safe:safe(S.n),won:S.won,endText:S.endText,board:board.slice(0,10).map(b=>({name:b.name,won:b.won})),room:net?{code:oda,url:link(),pl:[...P.values()].filter(p=>p.on&&!p.tv).map(p=>p.name)}:null,q:'',o:[],elim:S.elim,wrong:S.wrong,lockI:S.lock,okI:null,good:S.good,cift:S.cift,t:null,ov:null};
 if(S.q){v.q=S.q[0];v.o=S.q.slice(1,1+S.shown);if(S.done)v.okI=S.q[5];if(S.total)v.t={left:S.left,total:S.total}}
 if(S.ov){if(S.ov.k==='tel')v.ov={k:'tel',who:S.ov.who||'',rep:S.ov.rep||null,run:S.ov.run,t:{left:S.ov.left,total:S.ov.total}};else{const V=tally(),T=V.reduce((a,b)=>a+b,0);v.ov={k:'sey',on:others().length>0,show:S.ov.show,total:T,pct:S.ov.show?pct(V,T):[]}}}return v}
const pct=(a,T)=>{const r=a.map(x=>Math.floor(x*100/T));let d=100-r.reduce((x,y)=>x+y,0);a.map((x,i)=>[x*100/T%1,i]).sort((x,y)=>y[0]-x[0]).forEach(([,i])=>{if(d-->0)r[i]++});return r};
const bedFor=()=>{if(S.ph!=='q'||S.done||S.shown<4)return null;if(S.ov)return S.ov.k==='tel'?(S.ov.run?'phone':null):S.ov.show?null:'vote';return S.n<=5?1:S.n<=10?2:S.n<=13?3:4};

/* ---- iletişim ---- */
let bc;try{bc=new BroadcastChannel('ekip-milyoner')}catch(e){}const boot=Date.now();let mid=0,qs=null;
const alive=()=>Date.now()-tvSeen<4500;
function emit(x){const aud=alive()&&tvAud&&!solo;const m=Object.assign({host:1,id:++mid,boot,aud,vol:+CFG.vol,bed:bedFor()},x);
 if(tvWin&&!tvWin.closed)try{tvWin.postMessage(m,'*')}catch(e){}if(bc)bc.postMessage(m);cast(m);
 Snd.vol(+CFG.vol);if(aud)Snd.bed(null);else{if(m.snd)Snd.play(m.snd);if(Snd.ok())Snd.bed(m.bed)}}
function snd(k){qs=k}
const rx=e=>{const m=e.data;if(!m||!m.tv)return;const was=alive(),wa=tvAud;tvSeen=Date.now();if(m.k==='ping'||m.k==='audio')tvAud=!!m.ok;if(e.source&&e.source.postMessage&&e.source!==window)tvWin=e.source;
 if(m.k==='hello'||!was||wa!==tvAud){emit({v:view()});stat()}if(m.k==='key')key(m.key,m.shift)};
addEventListener('message',rx);if(bc)bc.onmessage=rx;
function openTV(){tvWin=window.open(location.href.split('#')[0]+'#tv','milyonerTV','popup,width=1280,height=720');if(!tvWin)ask('TV penceresi açılamadı','Tarayıcı açılır pencereyi engelledi. Adres çubuğundaki simgeden izin verip tekrar dene.','Tamam',()=>{},1)}

/* ================= PANEL ================= */
document.title='Ekip Milyoner: sunucu paneli';
const IK=(d)=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,IKN={tv:'M3 5h18v12H3zM8 21h8',tek:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',ses:'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',sus:'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4',ayar:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',yar:'M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 2.2M12 17.5v.5M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',geri:'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',goz:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',deg:'M4 9h14l-4-4M20 15H6l4 4',cek:'M10 4H4v16h6M9 12h12M17 8l4 4-4 4',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h2',ars:'M3 7l2-3h14l2 3v13H3zM3 7h18M12 10v7M9 14l3 3 3-3'},ikon=k=>IK(IKN[k]);

document.body.innerHTML=`<div class="host" id="host"><div class="bar0"><strong><img src="img/icon-192.png" width="34" height="34" alt="">Ekip Milyoner</strong><span class="st" id="st"></span><button class="b hot" id="btv">${ikon('tv')}TV ekranını aç</button><button class="b" id="bsolo">${ikon('tek')}Tek ekran</button><button class="b" id="bmute"></button><button class="b" id="bset">${ikon('ayar')}Ayarlar</button><button class="b" id="bhelp">${ikon('yar')}Yardım</button></div>
<div class="grid"><div class="col"><div class="prev" id="prev"></div><div class="hq" id="hq"></div><div class="obs">${[0,1,2,3].map(i=>`<button class="ob" data-i="${i}"></button>`).join('')}</div></div>
<div class="col"><div class="cue" id="cue"></div><button class="main" id="main"></button>
<div class="pn" id="vp" hidden><h3>Seyirci oyları</h3><div class="vot">${[0,1,2,3].map(i=>`<div><b style="color:var(--gold)">${H[i]}</b> <span></span><button class="b" data-v="${i}">+1</button><button class="b" data-w="${i}">−1</button></div>`).join('')}</div></div>
<div class="pn" id="odapn"></div>
<div class="pn"><h3>Jokerler</h3><div class="gj">${['yari','tel','sey','cift'].map((k,i)=>`<button class="jb" data-j="${k}" title="Tuş: ${i+1}"><u>${IC[k]}</u><span>${JN[k]}</span></button>`).join('')}</div></div>
<div class="pn sur"><h3 id="th">Süre</h3><div class="row"><button class="b" id="bp">Durdur</button><button class="b" id="bm">+15 saniye</button></div></div>
<div class="arac"><button class="b" id="bu" title="Tuş: Z">${ikon('geri')}Geri al</button><button class="b" id="bpk"></button><button class="b" id="bsw">${ikon('deg')}Soruyu değiştir</button><button class="b dgr" id="bw" title="Tuş: K">${ikon('cek')}Çekiliyor</button></div>
<div class="row alt"><button class="b" id="bnew">Yarışmayı bitir</button><button class="b" id="bbd">Sıralama</button><button class="b" id="bars">Soru arşivi</button></div><p id="cnt"></p></div></div></div><div class="solo" id="solo" hidden><div id="stv" style="height:100%"></div><div class="keys">Boşluk: ileri · A-D: cevap · 1-4: joker · P: süre · K: çekil · Z: geri al · Esc: panele dön</div></div>`;
const pv=new TV($('#prev')),sv=new TV($('#stv'));
let dlg=null;
function box(html,on){close();dlg=document.createElement('div');dlg.className='dlg';dlg.innerHTML='<div role="dialog" aria-modal="true">'+html+'</div>';document.body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))close()});on&&on(dlg);const f=dlg.querySelector('input,select,.hot');f&&f.focus()}
function close(){if(dlg){dlg.remove();dlg=null}}
function ask(h,p,ok,f,one){box(`<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row"><button class="b hot" id="dy">${esc(ok)}</button>${one?'':'<button class="b" data-x>Vazgeç</button>'}</div>`,d=>$('#dy',d).onclick=()=>{close();f()})}
function askName(){box(`<h2>Yarışmacı kim?</h2>${online().length?`<div class="chips">${online().map(p=>`<button type="button" class="b" data-p="${p.id}">${esc(p.name)}</button>`).join('')}</div><p style="color:var(--mut)">Odadan birini seçersen cevabını kendi telefonundan verir. Yanındaki biriyse adını yaz.</p>`:''}<form id="nf" style="display:flex;flex-direction:column;gap:14px"><label>Adı <input id="nn" maxlength="22" autocomplete="off" list="nl" required></label><datalist id="nl">${[...new Set(board.map(b=>b.name))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist><label>Zorluk <select id="nz"><option value="0">Orijinal</option><option value="1">Kolay (çocuklar için)</option></select></label><div class="row"><button class="b hot">Yarışmayı başlat</button><button type="button" class="b" data-x>Vazgeç</button></div></form>`,d=>{let pid=null;const cp=[...d.querySelectorAll('[data-p]')],mark=()=>cp.forEach(b=>b.classList.toggle('on',!!pid&&P.get(pid)&&P.get(pid).id===+b.dataset.p));
 cp.forEach(b=>b.onclick=()=>{const p=[...P.values()].find(x=>x.id===+b.dataset.p);if(!p)return;pid=p.pid;$('#nn',d).value=p.name;mark()});$('#nn',d).oninput=()=>{pid=null;mark()};
 $('#nf',d).onsubmit=e=>{e.preventDefault();const n=$('#nn',d).value.trim();if(!n)return;const z=$('#nz',d).value==='1';close();Snd.init();A.start(n,z,pid)}})}
function settings(){box(`<h2>Ayarlar</h2><label>1-5. soru süresi (sn, 0: süresiz) <input type="number" min="0" max="600" id="c1" value="${CFG.t1}"></label><label>6-10. soru süresi (sn, 0: süresiz) <input type="number" min="0" max="600" id="c2" value="${CFG.t2}"></label><label>Yanındakine sorma süresi (sn) <input type="number" min="5" max="300" id="c3" value="${CFG.phone}"></label><label>Çift cevap jokeri <select id="c4"><option value="10">10. sorudan sonra (2026)</option><option value="7">7. sorudan sonra (eski)</option><option value="0">Baştan açık</option></select></label><label>Ses düzeyi <input type="range" min="0" max="1" step="0.1" id="c5" value="${CFG.vol}"></label><p style="color:var(--mut)">Görülen soru: ${used.size.toLocaleString('tr-TR')} / ${TOT.toLocaleString('tr-TR')}</p><div class="row"><button class="b hot" id="cs">Kaydet</button><button class="b" id="cr">Görülen soruları sıfırla</button><button class="b" id="cb">Sıralamayı sıfırla</button><button class="b" data-x>Kapat</button></div>`,d=>{$('#c4',d).value=String(CFG.ciftAt);
 const num=(i,a,b,df)=>{const x=parseInt($(i,d).value,10);return isNaN(x)?df:Math.min(b,Math.max(a,x))};
 $('#cs',d).onclick=()=>{CFG.t1=num('#c1',0,600,15);CFG.t2=num('#c2',0,600,45);CFG.phone=num('#c3',5,300,30);CFG.ciftAt=+$('#c4',d).value;CFG.vol=+$('#c5',d).value;LS.set('cfg',CFG);close();up()};
 $('#cr',d).onclick=()=>ask('Görülen sorular sıfırlansın mı?','Daha önce çıkan sorular yeniden gelebilir.','Sıfırla',()=>{used=new Set();LS.set('used',[]);up()});
 $('#cb',d).onclick=()=>ask('Sıralama silinsin mi?','Tüm yarışmacıların sonuçları silinir.','Sil',()=>{board=[];LS.set('board',board);up()})})}
function help(){box(`<h2>Online oynama</h2><p><b>Online oda aç</b> düğmesine bas ve linki gönder. Herkes telefonundan ya da bilgisayarından katılır. Yarışmacıyı odadan seçersen cevabını ve jokerlerini kendi ekranından kullanır, son kararı sen kilitlersin. Uzaktaysanız bir de sesli görüşme açın, oyun ses taşımaz.</p><p>Oyun bu sekmede çalışır. Sekmeyi kapatırsan oda durur, yeniden açınca kaldığı yerden sürer.</p><h2>Televizyona bağlama</h2><ol><li>Bilgisayarı HDMI ile televizyona bağla.</li><li>Windows’ta <b>Windows + P</b> tuşuna basıp <b>Genişlet</b> seç. Mac’te Ekranlar ayarında yansıtmayı kapat.</li><li><b>TV ekranını aç</b> düğmesine bas, açılan pencereyi televizyona sürükle ve içine bir kez tıkla.</li><li>Bu panel sende kalır. Doğru cevap açılana kadar televizyonda görünmez.</li></ol><p>Kablosuz: Chrome’da TV penceresinde sağ tık, <b>Yayınla</b>, sekmeyi televizyona gönder. Ekran sadece kopyalanıyorsa (yansıtma) <b>Tek ekran modu</b>nu kullan.</p><h2>Tuşlar</h2><p>Boşluk veya Enter: sıradaki adım. Shift+Boşluk: dört şıkkı birden aç. A B C D: cevap. 1 yarı yarıya, 2 yanındakine sor, 3 seyirci, 4 çift cevap. P: süreyi durdur. K: çekil. Z: geri al.</p><div class="row"><button class="b hot" data-x>Tamam</button></div>`)}
const TOT=BANK.reduce((a,l)=>a+l.length,0);
/* ================= ONLINE ODA ================= */
// P: pid -> {pid,id,name,tv,on}. pid gizli kimliktir, başka oyunculara yalnızca id gider.
const P=new Map();let net=null,oda=null,odaDurum='',pno=0;
const link=()=>location.origin+location.pathname+'?oda='+oda;
const online=()=>[...P.values()].filter(p=>p.on&&!p.tv),others=()=>net?online().filter(p=>p.pid!==S.pid):[];
const tally=()=>S.ov&&S.ov.k==='sey'?S.ov.v.map((x,i)=>x+Object.values(S.ov.pv||{}).filter(y=>y===i).length):[0,0,0,0];
function cast(m){if(!net)return;const v=m.v,pl=online().map(p=>({id:p.id,name:p.name,y:p.pid===S.pid}));
 for(const p of P.values()){if(!p.on)continue;const y=!!S.pid&&S.pid===p.pid,t=!!S.ov&&S.ov.k==='tel'&&S.ov.fr===p.pid;
  net.send(p.pid,{t:'s',v,snd:m.snd||null,bed:m.bed,pl,me:{id:p.id,name:p.name,rol:p.tv?'tv':y?'y':t?'t':'s',k:S.q?hash(S.q[0]):0,sel:y?S.sel:null,vote:S.ov&&S.ov.pv&&S.ov.pv[p.pid]!=null?S.ov.pv[p.pid]:null,out:S.out,
   jok:y?Object.fromEntries(['yari','tel','sey','cift'].map(k=>[k,jokOk(k)])):null,walk:y&&canWalk()}})}}
const canWalk=()=>(S.ph==='q'||S.ph==='ladder')&&!S.done&&S.lock==null&&!S.cift&&!S.ov;
const temiz=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
function gelen(pid,m){ // misafirden gelen her şey burada denetlenir
 if(m.t==='hi'){let p=P.get(pid);if(!p){if(P.size>=60)for(const[k,x]of P)if(!x.on&&k!==S.pid){P.delete(k);break}
   if(online().length>=30)return net.drop(pid,'dolu');p={pid,id:++pno,name:'',tv:!!m.tv};P.set(pid,p)}
  const ks=LS.get('kisi',{}),b=temiz(m.name,18)||'Misafir';let n=ks[pid]&&ks[pid][0]===b?ks[pid][1]:b,i=2;while([...P.values()].some(x=>x!==p&&x.on&&x.name.toLocaleLowerCase('tr')===n.toLocaleLowerCase('tr')))n=b.slice(0,15)+' '+i++;
  if(!p.tv){ks[pid]=[b,n];LS.set('kisi',ks)}p.name=n;p.on=true;up();return}
 const p=P.get(pid);if(!p||!p.on||p.tv)return;const i=[0,1,2,3].includes(m.i)?m.i:null,y=!!S.pid&&S.pid===pid;
 if(m.k!==undefined&&m.k!==(S.q?hash(S.q[0]):0))return;
 if(m.t==='pick'&&y&&i!=null)A.rpick(i);
 if(m.t==='jok'&&y&&['yari','tel','sey','cift'].includes(m.j)&&jokOk(m.j)){const f=m.fr?others().find(x=>x.id===m.fr):null;A.joker(m.j,f?f.pid:null)}
 if(m.t==='walk'&&y&&canWalk()&&!dlg)A.walk();
 if(m.t==='vote'&&!y&&i!=null&&S.ov&&S.ov.k==='sey'&&!S.ov.show&&!S.elim.includes(i)){S.ov.pv[pid]=i;up()}
 if(m.t==='rep'&&i!=null&&S.ov&&S.ov.k==='tel'&&S.ov.fr===pid&&S.ov.left>0&&!S.elim.includes(i)){S.ov.rep={i,sure:!!m.sure,msg:temiz(m.msg,70)};S.ov.run=false;snd('jok');up()}}
function odaAc(kod){if(net)return;const ab='ABCDEFGHJKLMNPRSTUVYZ',r=new Uint32Array(4);crypto.getRandomValues(r);oda=kod||[...r].map(x=>ab[x%ab.length]).join('');odaDurum='açılıyor';
 net=ML.Net.host(oda,{msg:gelen,gone(pid){const p=P.get(pid);if(p){p.on=false;up()}},state(s){odaDurum=s;if(s==='dolu'&&!kod){odaKapat();odaAc()}else odaPanel()}});LS.set('oda',oda);up()}
function odaKapat(){if(net)net.close();net=null;oda=null;P.clear();LS.set('oda',null);LS.set('kisi',{});up()}
function kopya(b,t){const ok=()=>{const o=b.innerHTML;b.textContent='Kopyalandı';setTimeout(()=>b.innerHTML=o,1500)};(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(ok).catch(()=>prompt('Linki kopyala',t))}
function odaPanel(){const e=$('#odapn');if(!e)return;const h=net?`<h3>Online oda: ${esc(odaDurum)}</h3><div class="odak"><b>${esc(oda)}</b><button class="b hot" data-o="link">${ikon('link')}Linki kopyala</button><button class="b" data-o="qr">${ikon('qr')}QR kod</button><button class="b" data-o="kapat">Kapat</button></div><div class="chips">${[...P.values()].filter(p=>p.on||p.pid===S.pid).map(p=>`<span class="${p.on?'':'off'}">${esc(p.name)}${p.tv?' (TV)':p.pid===S.pid?' (yarışmacı)':''}${p.on?'':' koptu'}<button data-at="${p.id}" aria-label="${esc(p.name)} odadan çıkar">×</button></span>`).join('')||'<em>Henüz katılan yok. Linki gönder.</em>'}</div>`:
 `<h3>Online oyna</h3><div class="row"><button class="b hot" data-o="ac">Online oda aç</button></div>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
$('#odapn').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const o=b.dataset.o;
 if(o==='ac'){Snd.init();odaAc()}if(o==='link')kopya(b,link());
 if(o==='qr')box(`<h2>Odaya katıl: ${esc(oda)}</h2><div class="qrb">${qr(link())}</div><p style="text-align:center;word-break:break-all">${esc(link())}</p><p style="color:var(--mut)">İnternete bağlı bir televizyonda ya da ikinci bilgisayarda büyük ekran için: <span style="word-break:break-all">${esc(link())}&tv=1</span></p><div class="row"><button class="b hot" data-x>Tamam</button></div>`);
 if(o==='kapat')ask('Oda kapansın mı?','Katılanların bağlantısı kesilir. Oyun bu ekranda sürer.','Odayı kapat',odaKapat);
 if(b.dataset.at){const p=[...P.values()].find(x=>x.id===+b.dataset.at);if(p)ask(`${p.name} çıkarılsın mı?`,'Yeniden katılmak isterse linki tekrar açması gerekir.','Odadan çıkar',()=>{if(net)net.drop(p.pid,'cikti');if(S.pid===p.pid)S.pid=null;P.delete(p.pid);up()})}});
function telAsk(){if(dlg)return;box(`<h2>${esc(S.name)} kime soruyor?</h2><div class="chips">${others().map(p=>`<button class="b" data-f="${p.id}">${esc(p.name)}</button>`).join('')}</div><div class="row"><button class="b hot" id="yan">Yanındaki birine sözlü</button><button class="b" data-x>Vazgeç</button></div>`,d=>{$('#yan',d).onclick=()=>{close();A.joker('tel',null)};d.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const p=[...P.values()].find(x=>x.id===+b.dataset.f);close();A.joker('tel',p?p.pid:null)})})}
function arsiv(){box(`<h2>Soru arşivi</h2><p>${ML.arsivVar?'Arşivin yüklü. Yeni bir dosya seçersen eskisinin yerini alır.':'Bilgisayarındaki <b>milyoner.html</b> dosyasını ya da kendi soru dosyanı (JSON) seç. Sorular bu tarayıcıda saklanır, hiçbir yere yüklenmez ve online odalarda da kullanılır.'}</p><input type="file" id="af" accept=".html,.json,text/html,application/json" style="width:100%"><p id="ah" role="alert" style="color:#ffb3b5"></p><div class="row">${ML.arsivVar?'<button class="b dgr" id="as">Arşivi kaldır</button>':''}<button class="b" data-x>Kapat</button></div>`,d=>{
 $('#af',d).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const n=await ML.arsivYukle(await f.text());ask('Arşiv yüklendi',`${n.toLocaleString('tr-TR')} soru eklendi. Sayfa yenilenecek, oyun kaldığı yerden sürer.`,'Tamam',()=>location.reload(),1)}catch(x){$('#ah',d).textContent=x.message||'Dosya okunamadı.'}};
 if(ML.arsivVar)$('#as',d).onclick=()=>ask('Arşiv kaldırılsın mı?','Yalnızca sitenin kendi soruları kalır.','Kaldır',async()=>{await ML.arsivSil();location.reload()})})}

function stat(){const e=$('#st'),a=alive();e.textContent=a?(tvAud?'TV bağlı, ses TV’de':'TV bağlı, ses panelde'):'TV bağlı değil';e.className='st'+(a?' ok':'');$('#btv').classList.toggle('hot',!a)}
function up(){const v=view();emit({v,snd:qs});qs=null;(solo?sv:pv).render(v);LS.set('state',S);panel()}
function panel(){odaPanel();const g=guide(),m=$('#main');m.disabled=!!g.off;m.innerHTML=esc(g.t)+(g.s?`<small>${esc(g.s)}</small>`:'');$('#cue').textContent=g.c||'';
 $('#hq').innerHTML=S.q&&S.ph==='q'?`<small>${S.n}. soru, ${tl(PARA[S.n])}</small>${esc(S.q[0])}`:`<small>${S.name?esc(S.name):'Yarışmacı yok'}</small>${S.ph==='idle'?'Başlamak için yeni yarışmacı ekle.':'Soru bekleniyor.'}`;
 document.querySelectorAll('.ob').forEach((b,i)=>{const on=S.ph==='q'&&S.q;b.innerHTML=`<b>${H[i]}</b>${on?esc(S.q[1+i]):''}`;b.disabled=!on||S.shown<4||S.lock!=null||S.done||S.out||!!S.ov||S.elim.includes(i)||S.wrong.includes(i);b.className='ob'+(on&&S.done&&S.q[5]===i?' ok':S.sel===i||S.lock===i?' sel':'')+(on&&peek&&S.q[5]===i?' peek':'')});
 document.querySelectorAll('.pn [data-j]').forEach(b=>b.disabled=!jokOk(b.dataset.j));
 const vp=$('#vp');vp.hidden=!(S.ov&&S.ov.k==='sey'&&!S.ov.show);if(!vp.hidden)vp.querySelectorAll('.vot>div').forEach((d,i)=>{$('span',d).textContent=tally()[i];d.querySelectorAll('button').forEach(b=>b.disabled=S.elim.includes(i))});
 $('#bu').disabled=!hist.length;$('#bw').disabled=!((S.ph==='q'||S.ph==='ladder')&&!S.done&&S.lock==null&&!S.cift);$('#bsw').disabled=!(S.ph==='q'&&!S.done&&S.lock==null);$('#bpk').disabled=!(S.ph==='q'&&S.q);$('#bpk').innerHTML=ikon('goz')+(peek?'Cevabı gizle':'Cevabı gör');
 $('#bnew').disabled=S.ph==='idle';$('#bbd').disabled=S.ph==='q'||S.ph==='ladder';$('#bmute').innerHTML=+CFG.vol?ikon('ses')+'Sesi kapat':ikon('sus')+'Sesi aç';
 $('#cnt').textContent=`${TOT.toLocaleString('tr-TR')} soruluk banka${ML.arsivVar?', arşivin yüklü':''}.`;tpanel();stat()}
function tpanel(){const o=S.ov&&S.ov.k==='tel'?S.ov:null,x=o||S,has=S.ph==='q'&&!S.done&&x.total>0;$('#th').textContent=has?`${o?'Konuşma süresi':'Süre'}: ${Math.ceil(x.left)} sn${x.run?'':' (duruyor)'}`:S.ph==='q'&&!S.total?'Süre: bu soruda sınır yok':'Süre';$('#bp').textContent=x.run?'Durdur (P)':'Başlat (P)';$('#bp').disabled=!has||x.left<=0||(!o&&(S.shown<4||S.lock!=null||!!S.ov));$('#bm').disabled=!has||!!o||S.lock!=null}
/* ---- saat ---- */
let last=performance.now();setInterval(()=>{const n=performance.now(),d=(n-last)/1000;last=n;const x=S.ov&&S.ov.k==='tel'?S.ov:S;if(!x.run)return;const a=Math.ceil(x.left);x.left=Math.max(0,x.left-d);const b=Math.ceil(x.left);
 if(a!==b){if(b===0){x.run=false;if(x===S)S.out=true;snd('time');up();return}if(b<=5)snd('tick');const v=view();emit({v,snd:qs});qs=null;(solo?sv:pv).render(v);tpanel()}},100);
setInterval(stat,2000);
/* ---- tuşlar ---- */
function key(k,sh){if(dlg){if(k==='Enter'||k===' '){const h=$('.hot',dlg);if(h&&!$('input',dlg))h.click()}else if(k==='Escape')close();return}
 const l=k.length===1?k.toLocaleLowerCase('tr-TR'):k;
 if(k===' '||k==='Enter'){if(sh&&S.ph==='q'&&S.shown<4)A.opt(true);else A.next();return}
 const i='abcd'.indexOf(l);if(l.length===1&&i>=0){if(sh&&S.ov&&S.ov.k==='sey')A.vote(i,-1);else A.pick(i);return}
 if(k==='1')A.joker('yari');if(k==='2')A.joker('tel');if(k==='3')A.joker('sey');if(k==='4')A.joker('cift');if(l==='p')A.pause();if(l==='z')A.undo();if(l==='k')A.walk();if(k==='Escape'&&solo)setSolo(false)}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key)||e.key==='Tab')return;if(e.target.matches('input,select')){if(e.key==='Escape')close();return}if(dlg&&e.target.closest('.dlg button')&&(e.key==='Enter'||e.key===' '))return;if(e.key===' '||e.key==='Enter')e.preventDefault();if(e.repeat)return;key(e.key,e.shiftKey)});
function setSolo(x){solo=x;$('#solo').hidden=!x;$('#host').hidden=x;if(x){Snd.init();const d=document.documentElement;d.requestFullscreen&&d.requestFullscreen().catch(()=>{});sv.fit()}else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});up()}
document.addEventListener('fullscreenchange',()=>{if(solo&&!document.fullscreenElement)setSolo(false)});
$('#main').onclick=()=>{Snd.init();A.next()};$('#btv').onclick=()=>{Snd.init();openTV()};$('#bsolo').onclick=()=>setSolo(true);$('#bset').onclick=settings;$('#bhelp').onclick=help;
$('#bmute').onclick=()=>{CFG.vol=+CFG.vol?0:.7;LS.set('cfg',CFG);up()};$('#bp').onclick=A.pause;$('#bm').onclick=A.more;$('#bu').onclick=A.undo;$('#bpk').onclick=()=>{peek=!peek;panel()};$('#bsw').onclick=A.swap;$('#bw').onclick=A.walk;$('#bbd').onclick=A.board;$('#bars').onclick=arsiv;
$('#bnew').onclick=()=>S.ph==='end'||S.ph==='board'?askName():ask('Yarışma yarıda kesilsin mi?',`${S.name} için sonuç kaydedilmez.`,'Bitir',A.idle);
document.querySelectorAll('.ob').forEach(b=>b.onclick=()=>A.pick(+b.dataset.i));document.querySelectorAll('.pn [data-j]').forEach(b=>b.onclick=()=>A.joker(b.dataset.j));
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>A.vote(+b.dataset.v,1));document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>A.vote(+b.dataset.w,-1));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.closest('.dlg'))b.blur()});
addEventListener('beforeunload',()=>{if(tvWin&&!tvWin.closed&&S.ph==='idle')tvWin.close()});
up();ML.uyan();if(LS.get('oda',null))odaAc(LS.get('oda',null));
};
