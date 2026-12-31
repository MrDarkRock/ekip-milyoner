// Katılanların ekranı: yarışmacı, seyirci, telefon jokeri ya da büyük ekran (?tv=1).
ML.misafir=(kod,tv)=>{'use strict';const{PARA,BARAJ,H,$,tl,esc,LS,IC,JN,Snd,TV,amblem,sahne,pips}=ML;
const rid=()=>[...crypto.getRandomValues(new Uint32Array(3))].map(x=>x.toString(36)).join('');
let pid=LS.get('pid',null);if(!pid){pid=rid();LS.set('pid',pid)}if(tv)pid='tv'+rid();
let ad=tv?'Ekran':LS.get('ad',''),net=null,L=null,ses=tv||matchMedia('(min-width:900px) and (pointer:fine)').matches,durum='',rs=null;
document.title='Ekip Milyoner: '+kod;
document.body.innerHTML=`<div class="g${tv?' tvm':''}"><header class="gh"><b>${esc(kod)}</b><span id="gad"></span><span class="st" id="gst" role="status"></span><button class="b" id="gses"></button></header>
<div class="gtv" id="gtv"></div><div class="gm" id="gm"></div>
<div class="ga"><p class="gb" id="gb"></p><div class="gos" id="gos">${[0,1,2,3].map(i=>`<button class="go" data-i="${i}"><i></i><b>${H[i]}</b><span></span><em></em></button>`).join('')}</div>
<form id="gr" hidden><div class="row"><label><input type="radio" name="em" value="1" checked> Eminim</label><label><input type="radio" name="em" value="0"> Emin değilim</label></div><input id="gmsg" maxlength="70" autocomplete="off" placeholder="Kısa not (istersen)" aria-label="Kısa not"><button class="main" id="gyol">Cevabımı gönder</button></form>
<div class="gj" id="gj" hidden>${['yari','tel','sey','cift'].map(k=>`<button class="jb" data-j="${k}"><u>${IC[k]}</u><span>${JN[k]}</span></button>`).join('')}<button class="jb cek" data-j="walk"><u><svg viewBox="0 0 56 50"><path d="M24 6H8v38h16M22 25h28M39 13l12 12-12 12"/></svg></u><span>Çekil</span></button></div></div>
<footer id="gf"></footer></div>`;
const st=new TV($('#gtv')),SC=sahne(),AM=amblem();let dlg=null;
const kapat=()=>{if(dlg){dlg.remove();dlg=null}};
function kutu(h,on){kapat();dlg=document.createElement('div');dlg.className='dlg';dlg.innerHTML='<div role="dialog" aria-modal="true">'+h+'</div>';document.body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.dataset.sabit||e.target.closest('[data-x]'))kapat()});on(dlg)}
const sor=(b,p,ok,f)=>kutu(`<h2>${esc(b)}</h2><p>${esc(p)}</p><div class="row"><button class="b hot" id="dy">${esc(ok)}</button><button class="b" data-x>Vazgeç</button></div>`,d=>$('#dy',d).onclick=()=>{kapat();f()});
const yol=m=>{if(net&&L)net.send(Object.assign({k:L.me.k},m))};
const html=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const sesYaz=()=>{$('#gses').textContent=ses?'Sesi kapat':'Sesi aç'};
const D={bagli:['Bağlı',1],koptu:['Bağlantı koptu, deneniyor',0],yok:['Oda bulunamadı, deneniyor',0],'':['Bağlanıyor',0]};
function hal(s){durum=s;const x=D[s];if(x){$('#gst').textContent=x[0];$('#gst').className='st'+(x[1]?' ok':'');if(!L)html($('#gm'),s==='yok'?`<div class="gx"><h1>${esc(kod)}</h1><p>Bu kodla açık bir oda yok. Kodu kontrol et ya da sunucunun odayı açmasını bekle.</p><a class="b" href="./">Başka kod gir</a></div>`:`<div class="gx"><p>${s==='koptu'?'Odaya ulaşılamadı. Bazı iş, okul ve mobil ağlar doğrudan bağlantıyı engeller; başka bir ağ dene.':'Odaya bağlanıyor…'}</p></div>`);return}
 Snd.bed(null);const T={baska:'Oyun başka bir sekmede açık.',cikti:'Sunucu seni odadan çıkardı.',kapandi:'Sunucu odayı kapattı.',dolu:'Oda dolu, en fazla 30 kişi katılabilir.'}[s]||'Bağlantı bitti.';
 kutu(`<h2>${T}</h2><div class="row"><button class="b hot" id="yn">Yeniden bağlan</button><a class="b" href="./" style="text-align:center">Ana sayfa</a></div>`,d=>{d.dataset.sabit=1;$('#yn',d).onclick=()=>location.reload()})}
function gel(m){if(m.t!=='s'||!m.v||!m.me)return;const eski=L;L=m;if(m.snd&&ses)Snd.play(m.snd);if(ses&&Snd.ok())Snd.bed(m.bed);
 if(eski&&(eski.me.k!==m.me.k||eski.me.rol!==m.me.rol||eski.v.ph!==m.v.ph))kapat();
 if(m.me.rol==='t'&&(!eski||eski.me.rol!=='t')){rs=null;$('#gmsg').value='';if(navigator.vibrate)navigator.vibrate([200,100,200])}ciz()}
function ciz(){const{v,me,pl}=L,y=me.rol==='y',t=me.rol==='t',q=v.ph==='q',oy=q&&v.ov&&v.ov.k==='sey',oyAcik=oy&&!v.ov.show&&!y;
 st.render(v);$('#gad').textContent=tv?'Büyük ekran':me.name;
 // dar ekran bölümü
 const sr=v.ov&&v.ov.k==='tel'?v.ov.t:v.t;let h='';
 if(v.ph==='idle')h=`<div class="gx bek">${SC}${AM}<h2>Hazırsın</h2><p>Sunucu yarışmayı birazdan başlatır.</p></div>`;
 if(v.ph==='ladder')h=`<div class="gx"><p>${esc(v.name)}</p><h2>${v.n}. soru: ${tl(PARA[v.n])}</h2><ol class="gl">${PARA.slice(1).map((p,i)=>`<li class="${i+1===v.n?'cur':''}${i+1<v.n?' done':''}${BARAJ.includes(i+1)?' brj':''}"><span>${i+1}</span>${tl(p)}</li>`).reverse().join('')}</ol></div>`;
 if(v.ph==='end')h=`<div class="gx bek">${SC}<p>${esc(v.name)}</p><h1>${tl(v.won)}</h1><p>${esc(v.endText)}</p></div>`;
 if(v.ph==='board')h=`<div class="gx"><h2>Gecenin sıralaması</h2><ol class="gl">${v.board.map((b,i)=>`<li class="${i?'':'cur'}"><span>${i+1}</span><u>${esc(b.name)}</u>${tl(b.won)}</li>`).join('')||'Henüz yarışan yok'}</ol></div>`;
 if(q)h=`<div class="gi"><div><b>${esc(v.name)}</b>${v.n}. soru, ${tl(PARA[v.n])}</div>${sr&&v.okI==null?`<span class="gt${sr.left<=5?' low':''}">${Math.ceil(sr.left)}</span>`:''}</div>${pips(v.n,v.good)}<div class="gq"><span>${esc(v.q)}</span></div>`;
 html($('#gm'),h);
 // şıklar
 const sec=y&&q&&v.o.length===4&&v.lockI==null&&v.okI==null&&!v.ov&&!me.out,cev=t&&q&&!v.ov.rep&&sr.left>0,can=sec||oyAcik||cev;
 $('#gos').hidden=!q||!!tv;$('#gos').classList.toggle('act',can);
 if(!cev)rs=null;
 document.querySelectorAll('.go').forEach((b,i)=>{const yok=v.elim.includes(i),bad=v.wrong.includes(i),x=v.o[i]||'',s=cev?rs:oyAcik?me.vote:y&&v.lockI==null?me.sel:null;$('span',b).textContent=yok?'':x;b.disabled=!can||yok||bad||!x;
  b.className='go'+(yok||!x?' hid':'')+(bad?' bad':'')+(v.okI===i?' ok':v.lockI===i?' lock':s===i?' sel':'');const p=oy&&v.ov.show;$('i',b).style.width=p?v.ov.pct[i]+'%':'0';$('em',b).textContent=p&&!yok?'%'+v.ov.pct[i]:''});
 $('#gr').hidden=!cev;$('#gyol').disabled=rs==null;
 $('#gj').hidden=!y||!(q||v.ph==='ladder')||!!v.ov||v.okI!=null;
 if(y)document.querySelectorAll('#gj [data-j]').forEach(b=>{const k=b.dataset.j;b.disabled=k==='walk'?!me.walk:!me.jok[k];b.classList.toggle('used',k!=='walk'&&v.jok[k]===1)});
 let m='';
 if(tv)m='';else if(q&&v.okI!=null)m=v.good?`${v.name} bildi!`:`Doğru cevap ${H[v.okI]} şıkkıydı.`;
 else if(cev)m=`${v.name} sana soruyor! Cevabını seç ve gönder.`;
 else if(t)m=v.ov.rep?'Cevabın yarışmacıya gitti.':'Süre doldu.';
 else if(oyAcik)m=me.vote==null?'Seyirci jokeri: sence doğru cevap hangisi?':`Oyun ${H[me.vote]}. Sonuç açılana kadar değiştirebilirsin.`;
 else if(oy)m=v.ov.show?'Seyircinin cevabı':`Seyirci oy veriyor: ${v.ov.total} oy`;
 else if(q&&v.ov&&v.ov.k==='tel')m=v.ov.rep?`${v.ov.who}: ${H[v.ov.rep.i]} şıkkı, ${v.ov.rep.sure?'emin':'tam emin değil'}.${v.ov.rep.msg?` “${v.ov.rep.msg}”`:''}`:v.ov.who?`${v.ov.who} telefonda düşünüyor.`:'Yarışmacı yanındakine soruyor.';
 else if(y&&q)m=v.lockI!=null?'Cevabın kilitlendi.':me.sel!=null?`Seçimin ${H[me.sel]}. Sunucu kilitleyene kadar değiştirebilirsin.`:me.out?'Süre doldu.':v.o.length<4?'Yarışmacı sensin. Şıklar açılıyor.':v.cift&&v.wrong.length?'Son bir hakkın kaldı.':'Yarışmacı sensin. Cevabını seç.';
 else if(y)m=v.ph==='ladder'?'Yarışmacı sensin. Soruyu sunucu açacak.':'';
 else if(q)m=v.lockI!=null?`${v.name} ${H[v.lockI]} dedi. Doğru mu?`:`${v.name} düşünüyor. Seyirci jokerinde sen de oy vereceksin.`;
 $('#gb').textContent=m;$('#gb').className='gb'+(can?' act':'');
 html($('#gf'),tv?'':pl.map(p=>`<span class="${p.y?'y':''}">${esc(p.name)}${p.id===me.id?' (sen)':''}</span>`).join(''));st.fit()}
$('#gos').onclick=e=>{const b=e.target.closest('.go');if(!b||!L)return;const i=+b.dataset.i;if(L.me.rol==='t'){rs=i;ciz()}else if(L.me.rol==='y')yol({t:'pick',i});else yol({t:'vote',i})};
$('#gr').onsubmit=e=>{e.preventDefault();if(rs==null)return;yol({t:'rep',i:rs,sure:$('#gr').em.value==='1',msg:$('#gmsg').value})};
$('#gj').onclick=e=>{const b=e.target.closest('[data-j]');if(!b||!L)return;const j=b.dataset.j;
 if(j==='walk')return sor('Çekilmek istiyor musun?','Sunucu onaylarsa kazandığın parayla ayrılırsın.','Çekilmek istiyorum',()=>yol({t:'walk'}));
 if(j==='tel'){const o=L.pl.filter(p=>p.id!==L.me.id);return kutu(`<h2>Kime soracaksın?</h2><div class="chips">${o.map(p=>`<button class="b" data-f="${p.id}">${esc(p.name)}</button>`).join('')}</div><div class="row"><button class="b hot" data-f="0">Yanımdaki birine sözlü</button><button class="b" data-x>Vazgeç</button></div>`,d=>d.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{kapat();yol({t:'jok',j,fr:+x.dataset.f})}))}
 sor(JN[j]+' jokeri kullanılsın mı?',{yari:'İki yanlış şık silinir.',sey:'Odadaki herkes oy verir.',cift:'Bu soruda iki cevap hakkın olur. Artık çekilemezsin.'}[j],'Kullan',()=>yol({t:'jok',j}))};
$('#gses').onclick=()=>{ses=!ses;if(ses){Snd.vol(.6);Snd.init();if(L)Snd.bed(L.bed)}else Snd.bed(null);sesYaz()};sesYaz();
const basla=()=>{if(ses){Snd.vol(.6);Snd.init()}ML.uyan();net=ML.Net.join(kod,()=>({t:'hi',pid,name:ad,tv:!!tv}),{state:hal,msg:gel})};
hal('');
if(tv){const b=document.createElement('button');b.className='tapfs';b.innerHTML='<span>Büyük ekran<small>Ses ve tam ekran için tıkla</small></span>';document.body.append(b);b.onclick=()=>{b.remove();const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});basla()}}
else kutu(`<h2>${esc(kod)} odasına katıl</h2><form id="kf" style="display:flex;flex-direction:column;gap:14px"><label>Adın <input id="ka" maxlength="18" autocomplete="nickname" required value="${esc(ad)}"></label><button class="main">Katıl</button></form>`,d=>{d.dataset.sabit=1;const i=$('#ka',d);i.focus();$('#kf',d).onsubmit=e=>{e.preventDefault();ad=i.value.trim();if(!ad)return;LS.set('ad',ad);kapat();basla()}});
};
