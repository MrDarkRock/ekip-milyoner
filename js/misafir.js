// Katılanların ekranı: yarışmacı, seyirci, telefon jokeri ya da büyük ekran (?tv=1).
ML.misafir=(kod,tv)=>{'use strict';const{PARA,BARAJ,H,$,tl,esc,LS,IC,JN,Snd,TV,amblem,sahne,pips,_,ic,dilSec,paraSec,dilDug,yz}=ML;
const rid=()=>[...crypto.getRandomValues(new Uint32Array(3))].map(x=>x.toString(36)).join('');
let pid=LS.get('pid',null);if(!pid){pid=rid();LS.set('pid',pid)}if(tv)pid='tv'+rid();
let ad=tv?_('Ekran','Bildschirm'):LS.get('ad',''),net=null,L=null,ses=tv||matchMedia('(min-width:900px) and (pointer:fine)').matches,durum='',rs=null;
let dlg=null,st,SC,AM;
function kurul(){document.title=_('Ekip Milyoner: ','Team Millionär: ')+kod;
document.body.innerHTML=`<div class="g${tv?' tvm':''}"><header class="gh"><b>${esc(kod)}</b><span id="gad"></span><span class="st" id="gst" role="status"></span><button class="b" id="gses"></button>${tv?'':dilDug()}</header>
<div class="gtv" id="gtv"></div><div class="gm" id="gm"></div>
<div class="ga"><p class="gb" id="gb"></p><div class="gos" id="gos">${[0,1,2,3].map(i=>`<button class="go" data-i="${i}"><i></i><b>${H[i]}</b><span></span><em></em></button>`).join('')}</div>
<form id="gr" hidden><div class="row"><label><input type="radio" name="em" value="1" checked> ${_('Eminim','Ich bin sicher')}</label><label><input type="radio" name="em" value="0"> ${_('Emin değilim','Nicht sicher')}</label></div><input id="gmsg" maxlength="70" autocomplete="off" placeholder="${_('Kısa not (istersen)','Kurze Nachricht (wenn du magst)')}" aria-label="${_('Kısa not','Kurze Nachricht')}"><button class="main" id="gyol">${_('Cevabımı gönder','Antwort senden')}</button></form>
<div class="gj" id="gj" hidden>${['yari','tel','sey','cift'].map(k=>`<button class="jb" data-j="${k}"><u>${IC[k]}</u><span>${JN[k]}</span></button>`).join('')}<button class="jb cek" data-j="walk"><u><svg viewBox="0 0 56 50"><path d="M24 6H8v38h16M22 25h28M39 13l12 12-12 12"/></svg></u><span>${_('Çekil','Aussteigen')}</span></button></div></div>
<footer id="gf"></footer></div>`;
dlg=null;st=new TV($('#gtv'));SC=sahne();AM=amblem();bagla();sesYaz();hal(durum)}
const kapat=()=>{if(dlg){dlg.remove();dlg=null}};
function kutu(h,on){kapat();dlg=document.createElement('div');dlg.className='dlg';dlg.innerHTML='<div role="dialog" aria-modal="true">'+h+'</div>';document.body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.dataset.sabit||e.target.closest('[data-x]'))kapat()});on(dlg)}
const sor=(b,p,ok,f)=>kutu(`<h2>${esc(b)}</h2><p>${esc(p)}</p><div class="row"><button class="b hot" id="dy">${esc(ok)}</button><button class="b" data-x>${_('Vazgeç','Abbrechen')}</button></div>`,d=>$('#dy',d).onclick=()=>{kapat();f()});
const yol=m=>{if(net&&L)net.send(Object.assign({k:L.me.k},m))};
const html=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const sesYaz=()=>{$('#gses').textContent=ses?_('Sesi kapat','Ton aus'):_('Sesi aç','Ton an')};
const D=()=>({bagli:[_('Bağlı','Verbunden'),1],koptu:[_('Bağlantı koptu, deneniyor','Verbindung weg, neuer Versuch'),0],yok:[_('Oda bulunamadı, deneniyor','Raum nicht gefunden, neuer Versuch'),0],'':[_('Bağlanıyor','Verbindet'),0]});
function hal(s){durum=s;const x=D()[s];if(x){$('#gst').textContent=x[0];$('#gst').className='st'+(x[1]?' ok':'');if(!L)html($('#gm'),s==='yok'?`<div class="gx"><h1>${esc(kod)}</h1><p>${_('Bu kodla açık bir oda yok. Kodu kontrol et ya da sunucunun odayı açmasını bekle.','Mit diesem Code ist kein Raum offen. Prüf den Code oder warte, bis der Raum geöffnet wird.')}</p><a class="b" href="./">${_('Başka kod gir','Anderen Code eingeben')}</a></div>`:`<div class="gx"><p>${s==='koptu'?_('Odaya ulaşılamadı. Bazı iş, okul ve mobil ağlar doğrudan bağlantıyı engeller; başka bir ağ dene.','Der Raum ist nicht erreichbar. Manche Firmen-, Schul- und Mobilnetze blockieren direkte Verbindungen. Versuch es in einem anderen Netz.'):_('Odaya bağlanıyor…','Verbindet mit dem Raum …')}</p></div>`);return}
 Snd.bed(null);const T={baska:_('Oyun başka bir sekmede açık.','Das Spiel ist in einem anderen Tab offen.'),cikti:_('Sunucu seni odadan çıkardı.','Du wurdest aus dem Raum entfernt.'),kapandi:_('Sunucu odayı kapattı.','Der Raum wurde geschlossen.'),dolu:_('Oda dolu, en fazla 30 kişi katılabilir.','Der Raum ist voll, höchstens 30 Leute können mitmachen.')}[s]||_('Bağlantı bitti.','Die Verbindung ist beendet.');
 kutu(`<h2>${T}</h2><div class="row"><button class="b hot" id="yn">${_('Yeniden bağlan','Neu verbinden')}</button><a class="b" href="./" style="text-align:center">${_('Ana sayfa','Startseite')}</a></div>`,d=>{d.dataset.sabit=1;$('#yn',d).onclick=()=>location.reload()})}
function gel(m){if(m.t!=='s'||!m.v||!m.me)return;
 // Para sunucunun dilinde. Ekran dili de öyle, kişi kendisi seçmediyse.
 if(m.dil){if(m.dil!==ML.para)paraSec(m.dil);if(m.dil!==ML.dil&&(tv||!LS.get('dil',null))){dilSec(m.dil);L=null;kurul()}}
 const eski=L;L=m;if(m.snd&&ses)Snd.play(m.snd);if(ses&&Snd.ok())Snd.bed(m.bed);
 if(eski&&(eski.me.k!==m.me.k||eski.me.rol!==m.me.rol||eski.v.ph!==m.v.ph))kapat();
 if(m.me.rol==='t'&&(!eski||eski.me.rol!=='t')){rs=null;$('#gmsg').value='';if(navigator.vibrate)navigator.vibrate([200,100,200])}ciz()}
function ciz(){const{v,me,pl}=L,y=me.rol==='y',t=me.rol==='t',q=v.ph==='q',oy=q&&v.ov&&v.ov.k==='sey',oyAcik=oy&&!v.ov.show&&!y;
 st.render(v);$('#gad').textContent=tv?_('Büyük ekran','Großer Bildschirm'):me.name;
 // dar ekran bölümü
 const sr=v.ov&&v.ov.k==='tel'?v.ov.t:v.t;let h='';
 if(v.ph==='idle')h=`<div class="gx bek">${SC}${AM}<h2>${_('Hazırsın','Du bist dabei')}</h2><p>${_('Sunucu yarışmayı birazdan başlatır.','Gleich geht die Show los.')}</p></div>`;
 if(v.ph==='ladder')h=`<div class="gx"><p>${esc(v.name)}</p><h2>${_(v.n+'. soru','Frage '+v.n)}: ${tl(PARA[v.n])}</h2><ol class="gl">${PARA.slice(1).map((p,i)=>`<li class="${i+1===v.n?'cur':''}${i+1<v.n?' done':''}${BARAJ.includes(i+1)?' brj':''}"><span>${i+1}</span>${tl(p)}</li>`).reverse().join('')}</ol></div>`;
 if(v.ph==='end')h=`<div class="gx bek">${SC}<p>${esc(v.name)}</p><h1>${tl(v.won)}</h1><p>${esc(ic(v.endText))}</p></div>`;
 if(v.ph==='board')h=`<div class="gx"><h2>${_('Gecenin sıralaması','Die Rangliste')}</h2><ol class="gl">${v.board.map((b,i)=>`<li class="${i?'':'cur'}"><span>${i+1}</span><u>${esc(b.name)}</u>${tl(b.won)}</li>`).join('')||_('Henüz yarışan yok','Noch hat niemand gespielt')}</ol></div>`;
 if(q)h=`<div class="gi"><div><b>${esc(v.name)}</b>${_(v.n+'. soru','Frage '+v.n)}, ${tl(PARA[v.n])}</div>${sr&&v.okI==null?`<span class="gt${sr.left<=5?' low':''}">${Math.ceil(sr.left)}</span>`:''}</div>${pips(v.n,v.good)}<div class="gq"><span>${esc(v.q)}</span></div>`;
 html($('#gm'),h);
 // şıklar
 const sec=y&&q&&v.o.length===4&&v.lockI==null&&v.okI==null&&!v.ov&&!me.out,cev=t&&q&&!v.ov.rep&&sr.left>0,can=sec||oyAcik||cev;
 $('#gos').hidden=!q||!!tv;$('#gos').classList.toggle('act',can);
 if(!cev)rs=null;
 document.querySelectorAll('.go').forEach((b,i)=>{const yok=v.elim.includes(i),bad=v.wrong.includes(i),x=v.o[i]||'',s=cev?rs:oyAcik?me.vote:y&&v.lockI==null?me.sel:null;$('span',b).textContent=yok?'':x;b.disabled=!can||yok||bad||!x;
  b.className='go'+(yok||!x?' hid':'')+(bad?' bad':'')+(v.okI===i?' ok':v.lockI===i?' lock':s===i?' sel':'');const p=oy&&v.ov.show;$('i',b).style.width=p?v.ov.pct[i]+'%':'0';$('em',b).textContent=p&&!yok?yz(v.ov.pct[i]):''});
 $('#gr').hidden=!cev;$('#gyol').disabled=rs==null;
 $('#gj').hidden=!y||!(q||v.ph==='ladder')||!!v.ov||v.okI!=null;
 if(y)document.querySelectorAll('#gj [data-j]').forEach(b=>{const k=b.dataset.j;b.disabled=k==='walk'?!me.walk:!me.jok[k];b.classList.toggle('used',k!=='walk'&&v.jok[k]===1)});
 let m='';
 if(tv)m='';else if(q&&v.okI!=null)m=v.good?_(`${v.name} bildi!`,`${v.name} hat es gewusst!`):_(`Doğru cevap ${H[v.okI]} şıkkıydı.`,`Richtig war Antwort ${H[v.okI]}.`);
 else if(cev)m=_(`${v.name} sana soruyor! Cevabını seç ve gönder.`,`${v.name} fragt dich! Wähl deine Antwort und schick sie ab.`);
 else if(t)m=v.ov.rep?_('Cevabın yarışmacıya gitti.','Deine Antwort ist angekommen.'):_('Süre doldu.','Die Zeit ist um.');
 else if(oyAcik)m=me.vote==null?_('Seyirci jokeri: sence doğru cevap hangisi?','Publikumsjoker: Welche Antwort ist richtig?'):_(`Oyun ${H[me.vote]}. Sonuç açılana kadar değiştirebilirsin.`,`Deine Stimme: ${H[me.vote]}. Du kannst sie bis zum Ergebnis ändern.`);
 else if(oy)m=v.ov.show?_('Seyircinin cevabı','Das sagt das Publikum'):_(`Seyirci oy veriyor: ${v.ov.total} oy`,`Das Publikum stimmt ab: ${v.ov.total}`);
 else if(q&&v.ov&&v.ov.k==='tel')m=v.ov.rep?`${v.ov.who}: ${_(H[v.ov.rep.i]+' şıkkı','Antwort '+H[v.ov.rep.i])}, ${v.ov.rep.sure?_('emin','ganz sicher'):_('tam emin değil','nicht ganz sicher')}.${v.ov.rep.msg?` “${v.ov.rep.msg}”`:''}`:v.ov.who?_(`${v.ov.who} telefonda düşünüyor.`,`${v.ov.who} überlegt am Handy.`):_('Yarışmacı yanındakine soruyor.','Gerade wird jemand im Raum gefragt.');
 else if(y&&q)m=v.lockI!=null?_('Cevabın kilitlendi.','Deine Antwort ist eingeloggt.'):me.sel!=null?_(`Seçimin ${H[me.sel]}. Sunucu kilitleyene kadar değiştirebilirsin.`,`Deine Wahl: ${H[me.sel]}. Du kannst sie ändern, bis sie eingeloggt ist.`):me.out?_('Süre doldu.','Die Zeit ist um.'):v.o.length<4?_('Yarışmacı sensin. Şıklar açılıyor.','Du spielst. Die Antworten werden aufgedeckt.'):v.cift&&v.wrong.length?_('Son bir hakkın kaldı.','Noch ein letzter Versuch.'):_('Yarışmacı sensin. Cevabını seç.','Du spielst. Wähl deine Antwort.');
 else if(y)m=v.ph==='ladder'?_('Yarışmacı sensin. Soruyu sunucu açacak.','Du spielst. Gleich kommt die Frage.'):'';
 else if(q)m=v.lockI!=null?_(`${v.name} ${H[v.lockI]} dedi. Doğru mu?`,`${v.name} hat ${H[v.lockI]} gewählt. Stimmt das?`):_(`${v.name} düşünüyor. Seyirci jokerinde sen de oy vereceksin.`,`${v.name} überlegt. Beim Publikumsjoker stimmst du mit ab.`);
 $('#gb').textContent=m;$('#gb').className='gb'+(can?' act':'');
 html($('#gf'),tv?'':pl.map(p=>`<span class="${p.y?'y':''}">${esc(p.name)}${p.id===me.id?_(' (sen)',' (du)'):''}</span>`).join(''));st.fit()}
function bagla(){
$('#gos').onclick=e=>{const b=e.target.closest('.go');if(!b||!L)return;const i=+b.dataset.i;if(L.me.rol==='t'){rs=i;ciz()}else if(L.me.rol==='y')yol({t:'pick',i});else yol({t:'vote',i})};
$('#gr').onsubmit=e=>{e.preventDefault();if(rs==null)return;yol({t:'rep',i:rs,sure:$('#gr').em.value==='1',msg:$('#gmsg').value})};
$('#gj').onclick=e=>{const b=e.target.closest('[data-j]');if(!b||!L)return;const j=b.dataset.j;
 if(j==='walk')return sor(_('Çekilmek istiyor musun?','Willst du aussteigen?'),_('Sunucu onaylarsa kazandığın parayla ayrılırsın.','Wenn die Moderation zustimmt, behältst du dein gewonnenes Geld.'),_('Çekilmek istiyorum','Ich steige aus'),()=>yol({t:'walk'}));
 if(j==='tel'){const o=L.pl.filter(p=>p.id!==L.me.id);return kutu(`<h2>${_('Kime soracaksın?','Wen willst du fragen?')}</h2><div class="chips">${o.map(p=>`<button class="b" data-f="${p.id}">${esc(p.name)}</button>`).join('')}</div><div class="row"><button class="b hot" data-f="0">${_('Yanımdaki birine sözlü','Jemanden neben mir')}</button><button class="b" data-x>${_('Vazgeç','Abbrechen')}</button></div>`,d=>d.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{kapat();yol({t:'jok',j,fr:+x.dataset.f})}))}
 sor(_(JN[j]+' jokeri kullanılsın mı?',`Joker „${JN[j]}“ einsetzen?`),{yari:_('İki yanlış şık silinir.','Zwei falsche Antworten verschwinden.'),sey:_('Odadaki herkes oy verir.','Alle im Raum stimmen ab.'),cift:_('Bu soruda iki cevap hakkın olur. Artık çekilemezsin.','Du hast bei dieser Frage zwei Versuche, kannst aber nicht mehr aussteigen.')}[j],_('Kullan','Einsetzen'),()=>yol({t:'jok',j}))};
$('#gses').onclick=()=>{ses=!ses;if(ses){Snd.vol(.6);Snd.init();if(L)Snd.bed(L.bed)}else Snd.bed(null);sesYaz()}}
const basla=()=>{if(ses){Snd.vol(.6);Snd.init()}ML.uyan();net=ML.Net.join(kod,()=>({t:'hi',pid,name:ad,tv:!!tv}),{state:hal,msg:gel})};
kurul();
// Dil düğmesi yalnızca bu ekranı değiştirir, bağlantı ve yazılanlar kalır.
ML.dilDegis=d=>{const k=$('#ka'),n=k?k.value:null,t=$('#gmsg').value,em=$('#gr').em.value;LS.set('dil',d);dilSec(d);kurul();$('#gmsg').value=t;$('#gr').em.value=em;if(n!=null){ad=n;giris()}else if(L)ciz()};
if(tv){const b=document.createElement('button');b.className='tapfs';b.innerHTML=_('<span>Büyük ekran<small>Ses ve tam ekran için tıkla</small></span>','<span>Großer Bildschirm<small>Klick für Ton und Vollbild</small></span>');document.body.append(b);b.onclick=()=>{b.remove();const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});basla()}}
function giris(){kutu(`<div class="dgb"><h2>${_(esc(kod)+' odasına katıl','Raum '+esc(kod)+' beitreten')}</h2>${dilDug()}</div><form id="kf" style="display:flex;flex-direction:column;gap:14px"><label>${_('Adın','Dein Name')} <input id="ka" maxlength="18" autocomplete="nickname" required value="${esc(ad)}"></label><button class="main">${_('Katıl','Beitreten')}</button></form>`,d=>{d.dataset.sabit=1;const i=$('#ka',d);i.focus();$('#kf',d).onsubmit=e=>{e.preventDefault();ad=i.value.trim();if(!ad)return;LS.set('ad',ad);kapat();basla()}})}
if(!tv)giris();
};
