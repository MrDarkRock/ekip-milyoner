// Giriş: ana sayfa, soru arşivi ve doğru ekranın seçimi.
(async()=>{'use strict';const{$,esc,LS,DE,_,LOC}=ML,AR=_('arsiv','arsiv-de');
const P=new URLSearchParams(location.search),kod=(P.get('oda')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
if(location.hash==='#tv')return ML.ekran();
if(kod)return ML.misafir(kod,P.get('tv')==='1');
/* arşiv: yalnızca bu tarayıcıda (IndexedDB) */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('ekip-milyoner',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const kv=async(mod,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('kv',mod),r=f(t.objectStore('kv'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error||new Error(_('Tarayıcı arşivi saklayamadı.','Der Browser konnte das Archiv nicht speichern.')))}})};
const gecerli=b=>Array.isArray(b)&&b.length===15&&b.every(l=>Array.isArray(l)&&l.every(q=>Array.isArray(q)&&q.length===6&&q.slice(0,5).every(x=>typeof x==='string'&&x)&&[0,1,2,3].includes(q[5])));
ML.arsivYukle=async t=>{let b;if(DE&&/^\s*</.test(t))throw new Error('Das ist das türkische Spiel. Lade es auf der türkischen Seite. Hier passt nur eine JSON-Datei mit deutschen Fragen.');try{if(/^\s*</.test(t)){const a=t.indexOf('const BANK=');if(a<0)throw 0;b=JSON.parse(t.slice(a+11,t.indexOf(';</script>',a)))}else b=JSON.parse(t)}catch(e){throw new Error(_('Bu dosyada soru arşivi bulunamadı.','In dieser Datei wurde kein Fragenarchiv gefunden.'))}
 if(!gecerli(b))throw new Error(_('Dosyanın biçimi uygun değil: 15 basamak, her soruda 4 şık olmalı.','Das Format passt nicht: Es braucht 15 Stufen und 4 Antworten je Frage.'));await kv('readwrite',s=>s.put(b,AR));return b.reduce((x,l)=>x+l.length,0)};
ML.arsivSil=()=>kv('readwrite',s=>s.delete(AR));
async function banka(){let a=null;try{a=await kv('readonly',s=>s.get(AR))}catch(e){}if(!gecerli(a))return window.BANK;ML.arsivVar=true;
 const nk=q=>(q[0]+q[1+q[5]]).toLocaleLowerCase(LOC).replace(/[^\p{L}\d]/gu,''),g=new Set(a.flat().map(nk));return window.BANK.map((l,i)=>a[i].concat(l.filter(q=>!g.has(nk(q)))))}
const yonet=async()=>{history.replaceState(null,'','#yonet');ML.sunucu(await banka())};
const s=LS.get('state',null);if(location.hash==='#yonet')return yonet();
document.body.innerHTML=`<main class="home"><div class="hsc">${ML.sahne()}</div><div class="hamb">${ML.amblem()}</div><div class="hp"><p>${_('15 soru, 4 joker, 10 milyon. Biri sunar, biri yarışır, herkes oy verir.','15 Fragen, 4 Joker, 1 Million Euro. Eine Person moderiert, eine spielt, alle stimmen ab.')}</p>
<button class="main" id="hs">${s&&s.ph!=='idle'?_('Yarışmaya devam et','Show fortsetzen'):_('Yarışmayı sun','Show moderieren')}</button>
<form id="hk"><label for="hc">${_('Bir odaya katıl','Einem Raum beitreten')}</label><div><input id="hc" maxlength="6" placeholder="${_('Oda kodu','Raumcode')}" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button class="b">${_('Katıl','Beitreten')}</button></div></form><a class="dil" href="${_('de/','../')}" lang="${_('de','tr')}">${_('Auf Deutsch spielen','Türkçe oyna')}</a></div></main>`;
$('#hs').onclick=()=>{ML.Snd.init();yonet()};
$('#hk').onsubmit=e=>{e.preventDefault();const c=$('#hc').value.toLocaleUpperCase('en').replace(/[^A-Z]/g,'');if(c)location.search='?oda='+c};
})();
