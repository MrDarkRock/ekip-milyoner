// Giriş: ana sayfa, soru arşivi ve doğru ekranın seçimi.
(async()=>{'use strict';const{$,esc,LS}=ML;
const P=new URLSearchParams(location.search),kod=(P.get('oda')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
if(location.hash==='#tv')return ML.ekran();
if(kod)return ML.misafir(kod,P.get('tv')==='1');
/* arşiv: yalnızca bu tarayıcıda (IndexedDB) */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('ekip-milyoner',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const kv=async(mod,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('kv',mod),r=f(t.objectStore('kv'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error||new Error('Tarayıcı arşivi saklayamadı.'))}})};
const gecerli=b=>Array.isArray(b)&&b.length===15&&b.every(l=>Array.isArray(l)&&l.every(q=>Array.isArray(q)&&q.length===6&&q.slice(0,5).every(x=>typeof x==='string'&&x)&&[0,1,2,3].includes(q[5])));
ML.arsivYukle=async t=>{let b;try{if(/^\s*</.test(t)){const a=t.indexOf('const BANK=');if(a<0)throw 0;b=JSON.parse(t.slice(a+11,t.indexOf(';</script>',a)))}else b=JSON.parse(t)}catch(e){throw new Error('Bu dosyada soru arşivi bulunamadı.')}
 if(!gecerli(b))throw new Error('Dosyanın biçimi uygun değil: 15 basamak, her soruda 4 şık olmalı.');await kv('readwrite',s=>s.put(b,'arsiv'));return b.reduce((x,l)=>x+l.length,0)};
ML.arsivSil=()=>kv('readwrite',s=>s.delete('arsiv'));
async function banka(){let a=null;try{a=await kv('readonly',s=>s.get('arsiv'))}catch(e){}if(!gecerli(a))return window.BANK;ML.arsivVar=true;
 const nk=q=>(q[0]+q[1+q[5]]).toLocaleLowerCase('tr').replace(/[^\p{L}\d]/gu,''),g=new Set(a.flat().map(nk));return window.BANK.map((l,i)=>a[i].concat(l.filter(q=>!g.has(nk(q)))))}
const yonet=async()=>{history.replaceState(null,'','#yonet');ML.sunucu(await banka())};
const s=LS.get('state',null);if(location.hash==='#yonet')return yonet();
document.body.innerHTML=`<main class="home"><div class="hsc">${ML.sahne()}</div><div class="hamb">${ML.amblem()}</div><div class="hp"><p>15 soru, 4 joker, 10 milyon. Biri sunar, biri yarışır, herkes oy verir.</p>
<button class="main" id="hs">${s&&s.ph!=='idle'?'Yarışmaya devam et':'Yarışmayı sun'}</button>
<form id="hk"><label for="hc">Bir odaya katıl</label><div><input id="hc" maxlength="6" placeholder="Oda kodu" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button class="b">Katıl</button></div></form></div></main>`;
$('#hs').onclick=()=>{ML.Snd.init();yonet()};
$('#hk').onsubmit=e=>{e.preventDefault();const c=$('#hc').value.toLocaleUpperCase('en').replace(/[^A-Z]/g,'');if(c)location.search='?oda='+c};
})();
