// Ortak parçalar: sabitler, ses, televizyon sahnesi.
(()=>{'use strict';
// Dil: _(türkçe, almanca) o an seçili dildeki metni verir. Ödül basamakları ayrı tutulur,
// çünkü katılan kişi kendi ekranını başka dilde görse de para sunucunun dilindedir.
let dil='tr',pd='tr';const _=(tr,de)=>dil==='de'?de:tr,LOC=()=>_('tr-TR','de-DE'),ic=x=>Array.isArray(x)?_(x[0],x[1]):x;
const PB={tr:[0,2000,5000,7500,10000,20000,30000,50000,100000,200000,300000,500000,1000000,2000000,4000000,10000000],de:[0,50,100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,500000,1000000]},BB={tr:[5,7,10],de:[5,10]};
const PARA=[...PB.tr],BARAJ=[...BB.tr],H='ABCD',$=(s,r=document)=>r.querySelector(s);
const dilSec=d=>{dil=d==='de'?'de':'tr';document.documentElement.lang=dil},paraSec=d=>{pd=d==='de'?'de':'tr';PARA.splice(0,99,...PB[pd]);BARAJ.splice(0,99,...BB[pd])};
const kur=(n,a,b)=>{const i=PB[a].indexOf(n);return i<0?n:PB[b][i]}; // aynı basamağın öbür dildeki ödülü
const dilDug=()=>`<span class="dm" role="group" aria-label="Dil / Sprache">${[['tr','Türkçe'],['de','Deutsch']].map(([k,a])=>`<button type="button" data-dil="${k}" lang="${k}" title="${a}" aria-label="${a}" aria-pressed="${k===dil}">${k.toUpperCase()}</button>`).join('')}</span>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dil]');if(b&&b.dataset.dil!==dil&&ML.dilDegis)ML.dilDegis(b.dataset.dil)});
const tl=n=>n.toLocaleString(LOC())+(pd==='de'?' €':' TL'), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('mly_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('mly_'+k,JSON.stringify(v))}catch(e){}}};
const yz=n=>_('%'+n,n+' %'),hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const IC={tel:'<svg viewBox="0 0 56 50"><circle cx="17" cy="14" r="8"/><path d="M4 44c0-12 6-17 13-17s13 5 13 17"/><path d="M34 8h18v14H42l-6 6v-6h-2z"/></svg>',sey:'<svg viewBox="0 0 56 50"><circle cx="28" cy="13" r="8"/><path d="M14 45c0-12 6-18 14-18s14 6 14 18"/><circle cx="9" cy="19" r="5"/><circle cx="47" cy="19" r="5"/><path d="M2 42c0-8 3-12 8-12M54 42c0-8-3-12-8-12"/></svg>',yari:'50:50',cift:'×2'};
const JN={get tel(){return _('Yanındakine sor','Joker fragen')},get sey(){return _('Seyirciye sor','Publikum fragen')},get yari(){return _('Yarı yarıya','Fünfzig-fünfzig')},get cift(){return _('Çift cevap','Doppelte Antwort')}};

/* ================= SES (özgün sentez) ================= */
const Snd=(()=>{let c,g,bedT,bedN=null,step=0,nt=0,vol=.7;
 const init=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;c=new A();g=c.createGain();g.gain.value=vol;const k=c.createDynamicsCompressor();g.connect(k);k.connect(c.destination)}if(c.state==='suspended')c.resume();return true};
 const n=(f,t,d,v=.2,type='sine',to)=>{const o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.02);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(g);o.start(t);o.stop(t+d+.05)};
 const ch=(fs,t,d,v,ty)=>fs.forEach(f=>n(f,t,d,v/Math.sqrt(fs.length),ty));
 const S={
  open:t=>[196,247,294,392].forEach((f,i)=>n(f,t+i*.07,.7,.16,'triangle')),
  opt:t=>n(523,t,.18,.13,'triangle'),
  intro:t=>{[[110,165,220],[131,196,262],[147,220,294],[165,247,330,494]].forEach((k,i)=>ch(k,t+i*.42,i==3?2.4:.6,.42,'sawtooth'));n(55,t,3.4,.3)},
  lock:t=>{ch([98,147,196],t,1.6,.45,'sawtooth');n(49,t,2,.4);n(300,t,.5,.12,'square',90)},
  ok:t=>{[392,494,587,784].forEach((f,i)=>n(f,t+i*.1,.5,.2,'triangle'));ch([392,494,587,784,988],t+.45,1.7,.4,'sawtooth')},
  bad:t=>{ch([233,277,330],t,.8,.4,'sawtooth');n(220,t+.35,1.8,.4,'sawtooth',55);n(65,t+.35,2,.4)},
  baraj:t=>{S.ok(t);[784,988,1175,1568].forEach((f,i)=>n(f,t+1.1+i*.12,.9,.16,'triangle'))},
  million:t=>{for(let r=0;r<4;r++)[392,494,587,784,988,1175].forEach((f,i)=>n(f*(r%2?1.122:1),t+r*.8+i*.09,.6,.15,'triangle'));ch([196,294,392,494,587,784],t+3.2,4,.6,'sawtooth')},
  jok:t=>{n(300,t,.6,.2,'sawtooth',1200);[660,880,1320].forEach((f,i)=>n(f,t+.4+i*.09,.4,.14,'triangle'))},
  half:t=>{n(880,t,.25,.2,'square',220);n(660,t+.22,.3,.2,'square',110)},
  tick:t=>n(1100,t,.06,.16,'square'),
  time:t=>{for(let i=0;i<3;i++)ch([196,233],t+i*.32,.26,.4,'square')},
  bars:t=>{for(let i=0;i<10;i++)n(330*Math.pow(1.0595,i),t+i*.09,.12,.12,'triangle');ch([587,740,880],t+1,1,.3,'triangle')},
  end:t=>{[[196,247,294],[175,220,262],[196,247,294,392]].forEach((k,i)=>ch(k,t+i*.5,i==2?2.6:.7,.42,'sawtooth'))}};
 const play=k=>{if(vol&&init()&&S[k])S[k](c.currentTime+.03)};
 const BED={1:{bpm:92,b:[73.4,73.4,87.3,65.4],m:[293,349,440,349]},2:{bpm:84,b:[65.4,65.4,77.8,58.3],m:[261,311,392,466]},3:{bpm:70,b:[55,55,58.3,51.9],m:[220,261,329,311]},4:{bpm:58,b:[49,49,46.2,51.9],m:[196,233,293,277]},phone:{bpm:120,b:[82,82,82,82],m:[659,0,659,0]},vote:{bpm:108,b:[98,110,98,82],m:[392,494,587,494]}};
 const bed=k=>{if(k===bedN)return;bedN=k;clearInterval(bedT);if(k==null||!vol||!init())return;step=0;nt=c.currentTime+.15;
  bedT=setInterval(()=>{const B=BED[k];if(!B||!vol)return;if(nt<c.currentTime-.5)nt=c.currentTime+.05;while(nt<c.currentTime+.35){const q=60/B.bpm/2,bar=(step>>3)%4;if(step%2===0){n(B.b[bar],nt,q*1.9,.22,'triangle');n(B.b[bar]/2,nt,q*1.6,.2)}const m=B.m[(step+bar)%4];if(m&&step%2)n(m,nt,q*1.2,.035,'triangle');if(step%8===0)ch([B.b[bar]*2,B.b[bar]*3],nt,q*8,.05,'sawtooth');nt+=q;step++}},100)};
 return{play,bed(k){bed(k)},ok:()=>!!c&&c.state==='running',init,vol(v){vol=v;if(g)g.gain.value=v;if(!v){const b=bedN;bed(null);bedN=null}}}})();

/* ================= SAHNE ÇİZİMİ ================= */
let sayac=0;
const dizi=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// 15 parçalı halka: her parça bir soru, altın olanlar baraj.
const amblem=()=>{const k='a'+ ++sayac;return`<svg class="amb" viewBox="0 0 600 600" role="img" aria-label="${_('Ekip Milyoner','Team Millionär')}"><defs><radialGradient id="${k}d" cx=".5" cy=".32" r=".75"><stop offset="0" stop-color="#3a4fe0"/><stop offset=".55" stop-color="#141c74"/><stop offset="1" stop-color="#070a34"/></radialGradient><linearGradient id="${k}y" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c6ff"/></linearGradient></defs>
<circle cx="300" cy="300" r="298" fill="#050722"/><g fill="none" stroke-width="20" transform="rotate(-90 300 300)">${dizi(15,i=>`<circle class="sg${BARAJ.includes(i+1)?' b':''}" style="animation-delay:${i*.18}s" cx="300" cy="300" r="278" pathLength="150" stroke-dasharray="8.6 141.4" stroke-dashoffset="${-i*10-.7}"/>`)}</g>
<circle cx="300" cy="300" r="252" fill="url(#${k}d)" stroke="#ffc44d" stroke-width="3"/><path d="M92 236a216 216 0 0 1 416 0c-120-46-296-46-416 0z" fill="#fff" opacity=".07"/>
<g text-anchor="middle" font-family="BSC,'Barlow Semi Condensed',sans-serif" font-weight="700"><text x="300" y="222" font-size="66" fill="#ffcf5a" font-weight="600">${_('Ekip','Team')}</text><text x="300" y="354" font-size="${_(118,106)}" fill="url(#${k}y)">${_('MİLYONER','MILLIONÄR')}</text></g>
<g fill="#ffc44d"><path d="M300 398l13 13-13 13-13-13z"/><path d="M252 402l9 9-9 9-9-9zM348 402l9 9-9 9-9-9z" opacity=".7"/></g></svg>`};
// Stüdyo: kavisli ışık duvarı, tavan halkası, kürsüde iki koltuk, önde seyirci.
const sahne=()=>{const k='s'+ ++sayac,koltuk=(x,y)=>`<g transform="translate(${x} 0) scale(${y} 1)"><ellipse cx="0" cy="872" rx="58" ry="13" fill="#070a30"/><path d="M-6 772h12v98h-12z" fill="#27318c"/><path d="M-2 772h4v98h-4z" fill="#8fa0ff"/><ellipse cx="0" cy="838" rx="34" ry="7" fill="none" stroke="#7f90ee" stroke-width="4"/><path d="M-66 758C-88 700-88 640-74 596q18-12 32-1C-54 650-50 704-34 752z" fill="url(#${k}k)" stroke="#8fa0ff" stroke-width="2.5"/><rect x="-66" y="746" width="128" height="30" rx="15" fill="url(#${k}k)" stroke="#8fa0ff" stroke-width="2.5"/></g>`;
 const lam=[-1.35,-1,-.62,-.22,.22,.62,1,1.35].map(a=>[960+Math.sin(a)*760,78+Math.cos(a)*88]);
 return`<svg class="sc" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="${k}w" x2="0" y2="1"><stop offset="0" stop-color="var(--duvar)" stop-opacity="0"/><stop offset=".45" stop-color="var(--duvar)" stop-opacity=".75"/><stop offset=".95" stop-color="var(--duvar2)"/><stop offset="1" stop-color="#fff"/></linearGradient>
<radialGradient id="${k}p" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="var(--duvar2)"/><stop offset="1" stop-color="#0b1050"/></radialGradient><radialGradient id="${k}z"><stop offset="0" stop-color="var(--duvar2)" stop-opacity=".7"/><stop offset="1" stop-color="var(--duvar2)" stop-opacity="0"/></radialGradient>
<linearGradient id="${k}k" x2="1" y2="1"><stop offset="0" stop-color="#3c4bc4"/><stop offset="1" stop-color="#0c1150"/></linearGradient></defs>
<g>${dizi(39,j=>{const a=(j-19)/19*1.3,c=Math.cos(a),h=470+(1-c)*520,t=712+(1-c)*150;return`<rect class="dv d${j*7%5}" x="${(960+Math.sin(a)*1400-(c*46+8)/2).toFixed(0)}" y="${(t-h).toFixed(0)}" width="${(c*46+8).toFixed(0)}" height="${h.toFixed(0)}" fill="url(#${k}w)"/>`})}</g>

<g class="halka" fill="none"><ellipse cx="960" cy="70" rx="768" ry="94" stroke="#04061f" stroke-width="34"/><ellipse cx="960" cy="60" rx="768" ry="94" stroke="#4f60d8" stroke-width="3"/><ellipse cx="960" cy="84" rx="768" ry="94" stroke="#28338f" stroke-width="3"/></g><g class="halka">${lam.map(([x,y])=>`<path d="M${x-20} ${y-30}h40l-7 32h-26z" fill="#0a0e40"/><ellipse cx="${x}" cy="${y+2}" rx="14" ry="6" fill="#fff"/>`).join('')}</g>
<g class="pod"><ellipse cx="960" cy="925" rx="1080" ry="200" fill="url(#${k}z)"/><path d="M390 868v40a570 94 0 0 0 1140 0v-40z" fill="#060932"/><path d="M390 886a570 94 0 0 0 1140 0" fill="none" stroke="#ffc44d" stroke-width="7"/><path d="M390 904a570 94 0 0 0 1140 0" fill="none" stroke="#5d70f0" stroke-width="3"/><ellipse cx="960" cy="868" rx="570" ry="94" fill="url(#${k}p)" stroke="#aebcff" stroke-width="3"/><ellipse cx="960" cy="868" rx="400" ry="64" fill="none" stroke="#c9d3ff" stroke-width="2" opacity=".5"/>
<ellipse cx="960" cy="876" rx="70" ry="12" fill="#070a30"/><path d="M936 874l8-140h32l8 140z" fill="url(#${k}k)" stroke="#8fa0ff" stroke-width="2"/><ellipse cx="960" cy="732" rx="86" ry="15" fill="#1b2580" stroke="#aebcff" stroke-width="2.5"/><path d="M884 722l26-74 12 5-24 72zM1036 722l-26-74-12 5 24 72z" fill="#0b0f46" stroke="#aebcff" stroke-width="2"/><path d="M884 722l26-74M1036 722l-26-74" stroke="#7fe0ff" stroke-width="5"/>${koltuk(736,1)}${koltuk(1184,-1)}</g>
<g class="sey" fill="#03041a" stroke="#4454c8" stroke-width="2.5">${dizi(28,j=>{const x=j*104-30+(j*37%26),y=1034+(j*53%24);return`<path d="M${x-66} 1100c0-44 26-${1090-y} 66-${1090-y}s66 ${1044-y+46} 66 ${1090-y}z"/><circle cx="${x}" cy="${y-18}" r="31"/>`})}</g></svg><svg class="sc hz" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${k}b" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="880"><stop offset="0" stop-color="#e8edff" stop-opacity=".5"/><stop offset=".45" stop-color="#b8c6ff" stop-opacity=".14"/><stop offset="1" stop-color="#b8c6ff" stop-opacity="0"/></linearGradient></defs><g>${lam.map(([x,y],i)=>{const t=960+(x-960)*(i%2?-.25:.55);return`<path d="M${x-9} ${y}h18L${t+130} 900H${t-130}z" fill="url(#${k}b)"/>`}).join('')}</g></svg>`};
const pips=(n,ok)=>`<div class="pips">${dizi(15,i=>`<i class="${i+1<n||ok&&i+1===n?'d':i+1===n?'c':''}${BARAJ.includes(i+1)?' brj':''}"></i>`)}</div>`;
const kad=`<div class="timer"><svg viewBox="0 0 250 250"><circle class="tik" cx="125" cy="125" r="119" pathLength="120" stroke-dasharray=".45 1.55"/><circle class="bgc" cx="125" cy="125" r="100"/><circle class="fg" cx="125" cy="125" r="100" pathLength="703.7" stroke-dasharray="703.7"/></svg><span></span></div>`;

/* ================= TV GÖRÜNÜMÜ ================= */
class TV{
 constructor(root){this.r=root;root.classList.add('tvwrap');this.yaz();new ResizeObserver(()=>this.fit()).observe(root)}
 yaz(){const root=this.r;this.dl=dil+pd;this.amb=amblem();
  root.innerHTML=`<div class="stage">${sahne()}<div class="perde"></div><div class="mood"></div>
  <div class="game"><div class="top"><div class="joks">${['yari','tel','sey','cift'].map(k=>`<div class="jk" data-j="${k}">${IC[k]}</div>`).join('')}</div><div class="who"></div></div>
  <div class="mid"></div><div class="q"><div class="rail" style="top:93px"></div><div class="hx"><div class="o"></div><div class="n"></div><div class="t"></div></div></div>
  <div class="opts"><div class="rail" style="top:50px"></div><div class="rail" style="top:170px"></div>${[0,1,2,3].map(i=>`<div class="hx op" data-o="${i}" style="left:${i%2?748:60}px;top:${i>1?120:0}px"><div class="o"></div><div class="n"></div><div class="t"><b>${H[i]}:</b><span></span></div></div>`).join('')}</div>
  <div class="ovh"></div><div class="lad">${PARA.slice(1).map((p,i)=>`<div class="${BARAJ.includes(i+1)?'baraj':''}"><i>${i+1}</i><b>${tl(p)}</b></div>`).join('')}</div></div><div class="fullh"></div></div>`;
  this.s=$('.stage',root);this.fit=()=>{const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;const k=Math.min(w/1920,h/1080);this.s.style.transform=`translate(${(w-1920*k)/2}px,${(h-1080*k)/2}px) scale(${k})`};
  this.fit()}
 html(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
 render(v){if(this.dl!==dil+pd)this.yaz();const s=this.s,g=$('.game',s),F=$('.fullh',s);s.dataset.ph=v.ph==='idle'&&v.room?'lob':v.ph;s.dataset.mood=v.ph!=='q'?'':v.okI!=null?(v.good?'ok':'bad'):v.lockI!=null?'lock':'';s.classList.toggle('m2',v.n>5&&v.n<=10);s.classList.toggle('m3',v.n>10);
  const inGame=v.ph==='ladder'||v.ph==='q';g.hidden=!inGame;
  if(!inGame){let h='';
   if(v.ph==='idle')h=`<div class="logo">${this.amb}</div>${v.room?`<div class="join"><p>${_('Telefonunla katıl','Mach mit am Handy')}</p><div class="qr">${qr(v.room.url)}</div><b>${esc(v.room.code)}</b><small>${esc(v.room.url.replace(/^https?:\/\//,'').replace(/\?.*/,''))}</small><div class="plist">${v.room.pl.slice(0,14).map(n=>`<span>${esc(n)}</span>`).join('')||_('<em>Henüz katılan yok</em>','<em>Noch niemand dabei</em>')}</div></div>`:''}`;
   if(v.ph==='end'){const mil=v.won===PARA[15];h=`<div class="full">${mil?Array.from({length:110},(_,i)=>`<div class="conf" style="left:${(i*137)%1920}px;background:${['#ffc44d','#21c063','#6d8bff','#ff6b8a','#fff'][i%5]};animation-duration:${3+(i%7)*.5}s;animation-delay:-${(i%11)*.5}s"></div>`).join(''):''}<div class="son"><div class="big1">${esc(v.name)}</div><div class="big2" style="font-size:${mil?210:190}px">${tl(v.won)}</div><div class="big3">${esc(ic(v.endText))}</div></div></div>`}
   if(v.ph==='board')h=`<div class="full"><div class="tblk"><h2>${_('Gecenin sıralaması','Die Rangliste')}</h2><div class="tbl">${v.board.slice(0,10).map((b,i)=>`<div><i>${i+1}</i><b>${esc(b.name)}</b><em>${tl(b.won)}</em></div>`).join('')||_('Henüz yarışan yok','Noch hat niemand gespielt')}</div></div></div>`;
   this.html(F,h);this.html($('.ovh',s),'');return}
  this.html(F,'');
  $('.who',s).innerHTML=`${esc(v.name)}<small>${_(v.n+'. soru','Frage '+v.n)}</small>`;
  s.querySelectorAll('.jk').forEach(e=>{const k=e.dataset.j;e.className='jk'+(v.jok[k]===1?' used':v.jok[k]===2?' on':v.jok[k]===3?' locked':'')});
  [...$('.lad',s).children].forEach((e,i)=>{e.classList.toggle('cur',i+1===v.n);e.classList.toggle('done',i+1<v.n)});
  const M=$('.mid',s),Q=$('.q',s),O=$('.opts',s);
  if(v.ph==='ladder'){Q.hidden=O.hidden=true;this.html(M,`<div><div class="big1">${_(v.n+'. soru','Frage '+v.n)}</div><div class="big2">${tl(PARA[v.n])}</div>${pips(v.n)}<div class="big3">${BARAJ.includes(v.n)?_('Baraj sorusu','Sicherheitsstufe'):v.n===15?_('Büyük ödül','Der Hauptgewinn'):v.safe?_('Garantilediğin: ','Sicher hast du: ')+tl(v.safe):_('İlk baraj 5. soruda','Erste Sicherheitsstufe bei Frage 5')}</div></div>`);this.html($('.ovh',s),'');return}
  Q.hidden=O.hidden=false;
  const qt=$('.q .t',s),L=v.q.length;qt.style.fontSize=(L<75?54:L<110?48:L<150?42:37)+'px';if(qt.textContent!==v.q){qt.textContent=v.q;const x=qt.parentNode;x.classList.remove('gir');void x.offsetWidth;x.classList.add('gir')}
  s.querySelectorAll('.op').forEach((e,i)=>{const sp=$('span',e),x=v.o[i]||'';if(x){sp.textContent=x;sp.style.fontSize=(x.length<21?44:x.length<30?37:31)+'px'}
   const c=['hx','op'];if(!x)c.push('hid');if(v.elim.includes(i))c.push('elim');if(v.wrong.includes(i))c.push('bad');if(v.okI===i)c.push('ok','blink');else if(v.lockI===i)c.push('sel');const cn=c.join(' ');if(e.className!==cn)e.className=cn});
  let m='';
  if(v.okI!=null&&v.good)m=`<div><div class="big1">${_('Doğru cevap','Richtig!')}</div><div class="big2">${tl(PARA[v.n])}</div>${pips(v.n,1)}${BARAJ.includes(v.n)?_('<div class="big3">Barajı geçtin, bu para garanti</div>','<div class="big3">Sicherheitsstufe erreicht, das Geld ist dir sicher</div>'):v.n===10?'':''}</div>`;
  else if(v.okI!=null)m=`<div><div class="big1" style="font-size:60px">${_(`Doğru cevap ${H[v.okI]} şıkkıydı`,`Richtig war Antwort ${H[v.okI]}`)}</div></div>`;
  else if(v.cift)m=`<div><div class="big1">${_('Çift cevap','Doppelte Antwort')}</div><div class="big3" style="font-size:60px">${v.wrong.length?_('Son bir hakkın kaldı','Noch ein letzter Versuch'):_('İki cevap hakkın var','Du hast zwei Versuche')}</div></div>`;
  if(v.t&&v.okI==null){if(!$('.timer',M)||M._h!=='T'){M.innerHTML=kad;M._h='T'}this.dial($('.timer',M),v.t)}
  else this.html(M,m);
  const V=$('.ovh',s);let h='';
  if(v.ov){if(v.ov.k==='tel'){const o=v.ov,key='TEL'+o.who+JSON.stringify(o.rep||0);if(V._h!==key){V.innerHTML='<div class="ov"><div class="ph">'+kad+'<div>'+(o.rep?`<h2>${esc(o.who)}: ${_(H[o.rep.i]+' şıkkı','Antwort '+H[o.rep.i])}</h2><p>${o.rep.sure?_('Kendinden emin.','Ist sich sicher.'):_('Tam emin değil.','Ist sich nicht ganz sicher.')}</p>${o.rep.msg?`<p>“${esc(o.rep.msg)}”</p>`:''}`:o.who?_(`<h2>${esc(o.who)} hatta</h2><p>Soru telefonunda. Cevap vermek için ${o.t.total} saniyesi var.</p>`,`<h2>${esc(o.who)} ist dran</h2><p>Die Frage ist auf dem Handy. Zeit für die Antwort: ${o.t.total} Sekunden.</p>`):_(`<h2>Yanındakine sor</h2><p>Güvendiğin birini seç. Soruyu ve şıkları konuşmak için ${o.t.total} saniyeniz var.</p>`,`<h2>Joker fragen</h2><p>Wähle jemanden, dem du vertraust. Ihr habt ${o.t.total} Sekunden, um über die Frage zu sprechen.</p>`))+'</div></div></div>';V._h=key}this.dial($('.timer',V),v.ov.t);return}
   if(!v.ov.show){const key='VOTE'+v.elim+!!v.ov.on;if(V._h===key){$('.cnt',V).textContent=v.ov.total;return}V.innerHTML=`<div class="ov"><div><h2>${_('Seyirciye sor','Publikum fragen')}</h2><p>${v.ov.on?_('Telefonundan oy ver ya da parmak kaldır','Stimm am Handy ab oder zeig mit den Fingern'):_('Herkes aynı anda parmakla oy versin','Alle stimmen gleichzeitig mit den Fingern ab')}</p><div class="fing">${[0,1,2,3].filter(i=>!v.elim.includes(i)).map(i=>`<div>${i+1}<small>${_(`${H[i]} için ${i+1} parmak`,`Finger für ${H[i]}`)}</small></div>`).join('')}</div><p style="margin-top:22px;color:var(--mut)">${_('Sayılan oy','Stimmen')}: <span class="cnt">${v.ov.total}</span></p></div></div>`;V._h=key;return}
   else{if(V._h!=='BARS'){V.innerHTML=`<div class="ov"><div><h2>${_('Seyircinin cevabı','Das sagt das Publikum')}</h2><div class="bars">${[0,1,2,3].map(i=>`<div class="bar"><span></span><i style="height:0"></i><b>${H[i]}</b></div>`).join('')}</div></div></div>`;V._h='BARS'}
    setTimeout(()=>V.querySelectorAll('.bar').forEach((b,i)=>{b.classList.toggle('off',v.elim.includes(i));$('i',b).style.height=v.ov.pct[i]*245/Math.max(50,...v.ov.pct)+'px';$('span',b).textContent=yz(v.ov.pct[i])}),60);return}}
  this.html(V,h)}
 dial(e,t){if(!e)return;$('span',e).textContent=Math.ceil(t.left);$('.fg',e).style.strokeDashoffset=703.7*(1-t.left/t.total);e.classList.toggle('low',t.left<=5)}
}

const qr=t=>{try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){return''}};
const uyan=()=>{let w;const f=()=>{if(navigator.wakeLock&&document.visibilityState==='visible')navigator.wakeLock.request('screen').then(x=>w=x).catch(()=>{})};f();document.addEventListener('visibilitychange',f)};
window.ML={get dil(){return dil},get para(){return pd},_,LOC,ic,dilSec,paraSec,kur,dilDug,yz,BC:'ekip-milyoner',PARA,BARAJ,H,$,tl,esc,LS,hash,IC,JN,Snd,TV,qr,uyan,amblem,sahne,pips};
})();
