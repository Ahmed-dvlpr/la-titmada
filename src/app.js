{
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ART_URL=location.origin+location.pathname;
const WIN=3, QSEC=10, RV_POINT=2200, RV_MISS=2800;
const CATS=[
['gen','🧠','معلومات عامة'],['quran','📖','القرآن الكريم'],['prophets','🐋','قصص الأنبياء'],['ahl','🤲','أهل البيت'],
['hist','🏛️','التاريخ'],['geo','🌍','الجغرافيا'],['flags','🏳️','دولة وعلم'],['kw','🇰🇼','الكويت'],
['sci','🔬','العلوم'],['animals','🦁','عالم الحيوانات'],['football','⚽','كرة القدم'],['sports','🏅','الرياضة العامة'],
['anime','🍥','الأنمي'],['games','🎮','ألعاب الفيديو'],['letters','🔤','الحروف'],['who','🕵️','من أنا؟'],
['riddles','🧩','الألغاز'],['link','🔗','الرابط المشترك'],['year','📅','في أي عام؟'],['emoji','😀','الرموز التعبيرية']];
const CI={};CATS.forEach((c,i)=>CI[c[0]]=i);
const PROMPT={flags:'علم أي دولة هذا؟',who:'من أنا؟',emoji:'ماذا تعني هذه الرموز؟',link:'ما الرابط المشترك؟'};
const COLORS=['#e5484d','#3e7bfa','#f5c518','#2fbf71','#a35ee8','#ff8c42','#ec4fa7','#19c3d6'];
const MAP=JSON.parse(document.getElementById('mapdata').textContent);
const LIDS=Object.keys(MAP.lands);
const LI={};LIDS.forEach((id,i)=>LI[id]=i);
const NB=LIDS.map(()=>[]);
MAP.adj.forEach(([a,b])=>{NB[LI[a]].push(LI[b]);NB[LI[b]].push(LI[a])});
// ---------- question bank ----------
const BANK={};
{let cur=null;for(const ln of document.getElementById('bank').textContent.split('\n')){const l=ln.trim();if(!l)continue;if(l[0]==='#'){cur=l.slice(1);BANK[cur]=[];continue}const p=l.split('|');if(p.length<3||!cur)continue;BANK[cur].push({d:p[0],q:p[1],a:p.slice(2).join('|'),id:cur+':'+hash(p[1])})}}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
// ---------- old flags (drawn) ----------
function star(cx,cy,r,fill,rot=0){let p=[];for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2+rot,rr=i%2?r*.4:r;p.push((cx+rr*Math.cos(a)).toFixed(2)+','+(cy+rr*Math.sin(a)).toFixed(2))}return `<polygon points="${p.join(' ')}" fill="${fill}"/>`}
const tri=(a,b,c)=>`<rect width="30" height="6.67" fill="${a}"/><rect y="6.67" width="30" height="6.67" fill="${b}"/><rect y="13.33" width="30" height="6.67" fill="${c}"/>`;
const OLD={
ussr:`<rect width="30" height="20" fill="#cc0000"/>${star(5.2,2.6,1.2,'none')}<polygon points="5.2,1.3 5.6,2.3 6.6,2.4 5.8,3 6.1,4 5.2,3.4 4.3,4 4.6,3 3.8,2.4 4.8,2.3" fill="none" stroke="#ffd700" stroke-width=".35"/><path d="M3.4 7.6a2.6 2.6 0 1 0 3.8-2.4" fill="none" stroke="#ffd700" stroke-width=".8"/><path d="M3.6 5.6l3.4 3.6" stroke="#ffd700" stroke-width=".8"/><path d="M3 5.2l1.4 1.2" stroke="#ffd700" stroke-width="1.3"/>`,
libya77:`<rect width="30" height="20" fill="#239e46"/>`,
yugo:tri('#0c4076','#fff','#c6363c')+star(15,10,5,'#c6363c')+`<polygon points="15,4.6 16.3,8.4 20.2,8.4 17,10.8 18.2,14.6 15,12.2 11.8,14.6 13,10.8 9.8,8.4 13.7,8.4" fill="none" stroke="#f4c430" stroke-width=".5"/>`,
egking:`<rect width="30" height="20" fill="#0a7a2b"/><circle cx="13" cy="10" r="5.5" fill="#fff"/><circle cx="14.6" cy="10" r="4.6" fill="#0a7a2b"/>${star(16.2,7.3,1.1,'#fff')}${star(17.4,10,1.1,'#fff')}${star(16.2,12.7,1.1,'#fff')}`,
syemen:tri('#ce1126','#fff','#000')+`<polygon points="0,0 11,10 0,20" fill="#3c9be8"/>${star(3.8,10,2.2,'#ce1126')}`,
nyemen:tri('#ce1126','#fff','#000')+star(15,10,2.6,'#0a7a2b'),
gdr:tri('#000','#dd0000','#ffce00')+`<circle cx="15" cy="10" r="4" fill="#ffce00" stroke="#b8860b" stroke-width=".6"/><path d="M13 12l4-4M13.5 8.6l3 3" stroke="#000" stroke-width=".8"/>`,
iraq63:tri('#ce1126','#fff','#000')+star(9.5,10,2.4,'#007a3d')+star(15,10,2.4,'#007a3d')+star(20.5,10,2.4,'#007a3d'),
zaire:`<rect width="30" height="20" fill="#00843d"/><circle cx="15" cy="10" r="6" fill="#fcd116"/><path d="M14 15.5v-6h2v6z" fill="#7a4a1d"/><path d="M15 4.8c2 2 1.6 3.6 0 4.7c-1.6-1.1-2-2.7 0-4.7z" fill="#ce1126"/>`,
kwold:`<rect width="30" height="20" fill="#b10f2e"/><text x="15" y="12.6" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="Cairo,serif">كويت</text>`,
sudan56:tri('#0072c6','#fcd116','#007229'),
svn:`<rect width="30" height="20" fill="#ffcd00"/><rect y="7" width="30" height="1.3" fill="#da251d"/><rect y="9.35" width="30" height="1.3" fill="#da251d"/><rect y="11.7" width="30" height="1.3" fill="#da251d"/>`};
const flagEmoji=cc=>cc.toUpperCase().replace(/./g,c=>String.fromCodePoint(127397+c.charCodeAt(0)));
function qVisual(q,cat){ // html for the question body on display (no answer)
  if(q.q.startsWith('@@'))return `<div class="qflag"><svg viewBox="0 0 30 20">${OLD[q.q.slice(2)]||''}</svg></div>`;
  if(q.q.startsWith('@'))return `<div class="qflag">${flagEmoji(q.q.slice(1))}</div>`;
  if(cat==='emoji')return `<div class="qem">${esc(q.q)}</div>`;
  if(cat==='who')return q.q.split('؛').map((c,i)=>`<div class="clue" data-i="${i}">${esc(c.trim())}</div>`).join('');
  return `<div class="qt">${esc(q.q)}</div>`;
}
// ---------- sound ----------
let AC=null;
function audio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function tone(f,d=.12,type='sine',v=.2,when=0,slide=0){if(!AC)return;try{const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={
tick:(last)=>tone(last?1100:800,.05,'square',last?.14:.06),
point:()=>{tone(880,.12,'triangle',.25);tone(1320,.25,'triangle',.25,.1)},
miss:()=>{tone(220,.35,'sawtooth',.15,0,140)},
attack:()=>{tone(90,.4,'sine',.5,0,40);tone(180,.25,'square',.1,.05,90)},
win:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.28,'triangle',.25,i*.13));tone(1046,.7,'triangle',.2,.55)},
elim:()=>{tone(60,1.2,'sawtooth',.4,0,30);tone(400,1,'square',.12,.1,60);[784,659,523,392].forEach((f,i)=>tone(f,.3,'triangle',.18,.4+i*.18))},
champ:()=>{[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.3,'triangle',.25,i*.15))}};
// ---------- helpers ----------
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function catOfLand(G,li){const own=G.o[li];if(own>=0&&G.cap[own]===li){return G.r%2===1?G.p[own].cc:(G.ec[own]??G.p[own].cc)}return G.c[li]}
function targets(G,pi){const out=[];for(let i=0;i<LIDS.length;i++){const o=G.o[i];if(o===pi||o<0)continue;if(G.r===1&&G.cap[o]===i)continue;if(NB[i].some(n=>G.o[n]===pi))out.push(i)}return out}
const alive=G=>G.p.map((p,i)=>i).filter(i=>G.p[i].al);
const landCount=(G,pi)=>G.o.filter(o=>o===pi).length;
// ---------- map rendering ----------
function mapSVG(G,opt={}){
  const W=MAP.W,H=MAP.H;let s=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="${opt.align||'xMidYMid'} meet" role="img" aria-label="خريطة اللعبة"><defs><radialGradient id="seaG" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#1a5f9a"/><stop offset="1" stop-color="#0a2748"/></radialGradient><filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="raise" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#000" flood-opacity=".6"/></filter><pattern id="waves" width="40" height="16" patternUnits="userSpaceOnUse"><path d="M0 8q10-6 20 0t20 0" fill="none" stroke="#ffffff" stroke-opacity=".05" stroke-width="1.5"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#seaG)"/><rect width="${W}" height="${H}" fill="url(#waves)"/>`;
  s+=MAP.masses.map(d=>`<path d="${d}" fill="#e9d9a6" stroke="#bfe3ff" stroke-width="5" stroke-opacity=".35"/>`).join('');
  s+=MAP.sea.map(a=>`<line class="sea" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}"/>`).join('');
  const cur=opt.cur??-1, tg=new Set(opt.targets||[]);
  const caps=new Set(G?G.cap.filter(x=>x>=0):[]);
  let top='';
  LIDS.forEach((id,i)=>{const L=MAP.lands[id];const own=G?G.o[i]:-1;const fill=own>=0?G.p[own].col:'#8a7fb8';
    let cls='land';if(opt.targets&&tg.has(i))cls+=' tgt';
    if(own===cur&&cur>=0)cls+=' mine';
    const p=`<path class="${cls}" data-l="${i}" d="${L.d}" fill="${fill}"/>`;
    if(caps.has(i))top+=`<g filter="url(#raise)" transform="translate(0,-4)">${p}</g><path class="glow" d="${L.d}"/><path d="${L.d}" fill="none" stroke="#fff6c9" stroke-width="1.6" transform="translate(0,-4)" pointer-events="none"/>`;
    else s+=p;});
  s+=top;
  if(opt.sel>=0&&opt.sel!=null)s+=`<path class="selring" d="${MAP.lands[LIDS[opt.sel]].d}"/>`;
  if(G)LIDS.forEach((id,i)=>{const L=MAP.lands[id];const c=CATS[CI[catOfLand(G,i)]];const own=G.o[i];const cap=caps.has(i);const y=L.y-(cap?4:0);
    s+=`<g class="lbl">${cap?`<text class="em" x="${L.x}" y="${y-25}" font-size="16">👑</text>`:''}<text class="em" x="${L.x}" y="${y-5}" font-size="19">${c[1]}</text><text class="cn" x="${L.x}" y="${y+8}">${esc(c[2])}</text><text class="on" x="${L.x}" y="${y+21}">${own>=0?esc(G.p[own].n):''}</text></g>`});
  return s+'</svg>';
}
// ---------- game state (display is the authority) ----------
let G=null, ROLE=null, ROOM=null, NR=null, LOCALJ=false, lastRender='', judgeSeen=0;
const timers={};
function newGame(players,cats){
  const n=players.length;const order=shuffle(LIDS.map((_,i)=>i));const o=new Array(LIDS.length).fill(-1);
  const base=Math.floor(LIDS.length/n);let k=0;for(let p=0;p<n;p++)for(let j=0;j<base;j++)o[order[k++]]=p;
  const lucky=shuffle([...Array(n).keys()]);let li=0;while(k<order.length)o[order[k++]]=lucky[li++%n];
  const cl=[];while(cl.length<LIDS.length)cl.push(...shuffle(cats.slice()));const c=shuffle(cl.slice(0,LIDS.length));
  const cap=players.map((_,p)=>{const mine=o.map((x,i)=>x===p?i:-1).filter(i=>i>=0);return mine[rnd(mine.length)]});
  return {v:1,code:String(1000+rnd(9000)),p:players.map(p=>({n:p.n,col:p.col,cc:p.cc,al:true})),cats,o,c,cap,ec:{},r:1,t:0,att:0,ph:'lobby',sel:-1,cb:null,used:{},ack:0,msg:null,start:Date.now()};
}
function save(){if(G)store.set('ltt-game',G)}
function pickQ(cat){
  const seen=new Set(store.get('ltt-seen',[]));
  const tryCats=[cat,...shuffle(G.cats.filter(c=>c!==cat))];
  for(const c of tryCats){const pool=(BANK[c]||[]).filter(q=>!G.used[q.id]);if(!pool.length)continue;
    const fresh=pool.filter(q=>!seen.has(q.id));const use=fresh.length?fresh:pool;
    const r=Math.random(),want=r<.4?'e':r<.75?'m':'h';const byD=use.filter(q=>q.d===want);const q=(byD.length?byD:use)[rnd((byD.length?byD:use).length)];
    G.used[q.id]=1;seen.add(q.id);store.set('ltt-seen',[...seen].slice(-3000));return {q:q.q,a:q.a,cat:c,id:q.id};}
  return {q:'نفدت الأسئلة! اسأل سؤالاً من عندك',a:'حسب تقدير الحكم',cat};
}
function nextQ(){const cb=G.cb;cb.q=pickQ(cb.cat);cb.qn++;cb.end=Date.now()+QSEC*1000;cb.rv=null;G.ph='q';}
function reveal(who){const cb=G.cb;if(G.ph!=='q')return;cb.rv={who,at:Date.now()};if(who===0||who===1){cb.sc[who]++;cb.hist.push(who);SFX.point()}else SFX.miss();G.ph='rv';cb.rvEnd=Date.now()+(who===0||who===1?RV_POINT:RV_MISS);}
function finishCombat(){
  const cb=G.cb;const win=cb.sc[0]>=WIN?0:1;const A=cb.a,D=cb.d,L=cb.l;const res={win,taken:[],elim:null};
  if(win===0){G.o[L]=A;res.taken=[L];if(G.cap[D]===L)res.elim=eliminate(D,A);}
  else{const S=new Set();const st=NB[L].filter(n=>G.o[n]===A);const seen=new Set(st);
    while(st.length){const x=st.pop();if(G.r===1&&G.cap[A]===x)continue;S.add(x);for(const n of NB[x])if(G.o[n]===A&&!seen.has(n)){seen.add(n);st.push(n)}}
    for(const x of S)G.o[x]=D;res.taken=[...S];if(S.has(G.cap[A]))res.elim=eliminate(A,D);}
  cb.res=res;G.ph='res';G.att++;SFX.win();
}
function eliminate(loser,by){for(let i=0;i<G.o.length;i++)if(G.o[i]===loser)G.o[i]=by;G.cap[loser]=-1;G.p[loser].al=false;return {loser,by}}
function advanceTurn(){const n=G.p.length;let i=G.t;for(let s=0;s<n;s++){const j=(i+1+s)%n;if(G.p[j].al){if(j<=G.t)newRound();G.t=j;break}}G.att=0;G.sel=-1;G.ph='turn';}
function newRound(){G.r++;G.ec={};if(G.r%2===0)G.p.forEach((p,i)=>{G.ec[i]=G.cats[rnd(G.cats.length)]});}
function act(cmd){ // apply a judge command on the display
  if(!G)return;const t=cmd.t;
  if(cmd.s){if(cmd.s<=G.ack)return;G.ack=cmd.s}
  audio();
  if(t==='start'&&G.ph==='lobby'){G.ph='turn';}
  else if(t==='sel'&&G.ph==='turn'){if(targets(G,G.t).includes(cmd.l))G.sel=cmd.l;}
  else if(t==='attack'&&G.ph==='turn'&&G.sel>=0){const L=G.sel;G.cb={a:G.t,d:G.o[L],l:L,cat:catOfLand(G,L),sc:[0,0],hist:[],qn:0,q:null};G.ph='intro';SFX.attack();}
  else if(t==='cancel'&&G.ph==='intro'){G.cb=null;G.ph='turn';}
  else if(t==='go'&&G.ph==='intro'){nextQ();}
  else if(t==='pt'&&G.ph==='q'){reveal(cmd.w);}
  else if(t==='pass'&&G.ph==='q'){reveal('pass');}
  else if(t==='undo'&&G.cb&&(G.ph==='q'||G.ph==='rv')&&G.cb.hist.length){const w=G.cb.hist.pop();G.cb.sc[w]--;if(G.ph==='rv'){G.cb.rv.who='undo';}}
  else if(t==='cont'&&G.ph==='res'){const e=G.cb.res.elim;if(e){G.ph='elim';SFX.elim();}else afterCombat();}
  else if(t==='cont'&&G.ph==='elim'){afterCombat();}
  else if(t==='end'&&G.ph==='turn'){if(G.att>0||!targets(G,G.t).length)advanceTurn();}
  else if(t==='new'&&G.ph==='over'){localStorage.removeItem('ltt-game');location.hash='';location.reload();return}
  commit();
}
function afterCombat(){const al=alive(G);G.cb=null;G.sel=-1;if(al.length<=1){G.ph='over';G.winner=al[0];SFX.champ();return}if(!G.p[G.t].al){advanceTurn();return}G.ph='turn';}
function tickDisplay(){
  if(!G)return;const now=Date.now();
  if(G.ph==='q'){const left=Math.ceil((G.cb.end-now)/1000);if(left!==timers.lastLeft){timers.lastLeft=left;if(left<=5&&left>0)SFX.tick(left<=3)}
    if(now>=G.cb.end){reveal('time');commit();return}}
  if(G.ph==='rv'&&now>=G.cb.rvEnd){if(G.cb.sc[0]>=WIN||G.cb.sc[1]>=WIN)finishCombat();else nextQ();commit();return}
  updLive();
}
// compact state for the judge (fits the 4 KiB message limit)
function pack(){const g=G;const cb=g.cb?{a:g.cb.a,d:g.cb.d,l:g.cb.l,cat:g.cb.cat,sc:g.cb.sc,qn:g.cb.qn,q:g.cb.q,left:g.ph==='q'?Math.max(0,g.cb.end-Date.now()):0,rv:g.cb.rv?g.cb.rv.who:null,res:g.cb.res||null,h:g.cb.hist.length}:null;
  return {p:g.p,o:g.o.join(','),c:g.c.map(x=>CI[x]).join(','),cap:g.cap,ec:g.ec,r:g.r,t:g.t,att:g.att,ph:g.ph,sel:g.sel,cb,ack:g.ack,code:g.code,cats:g.cats,w:g.winner}}
function unpack(s){return {...s,o:s.o.split(',').map(Number),c:s.c.split(',').map(x=>CATS[+x][0]),winner:s.w}}
function commit(){save();renderDisplay();broadcast();if(LOCALJ)renderJudge(G)}
function broadcast(){if(NR&&G){try{NR.emit('state',pack())}catch(e){}}}
// ---------- display rendering ----------
function fitStage(){const st=$('#stage');if(!st||st.classList.contains('hide'))return;const w=innerWidth,h=innerHeight;const rot=h>w;const W=rot?h:w,H=rot?w:h;
  st.style.width=W+'px';st.style.height=H+'px';st.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'none';st.style.setProperty('--u',(H/100)+'px');document.body.classList.toggle('rot',rot)}
addEventListener('resize',()=>setTimeout(fitStage,60));addEventListener('orientationchange',()=>setTimeout(fitStage,250));
function renderDisplay(){
  if(!G)return;$('#landing').classList.add('hide');$('#setup').classList.add('hide');$('#stage').classList.remove('hide');fitStage();
  const cur=G.t;
  const tg=G.ph==='turn'?targets(G,cur):null;
  $('#mapbox').innerHTML=mapSVG(G,{align:'xMaxYMid',cur:G.ph==='turn'||G.ph==='intro'?cur:-1,targets:G.ph==='turn'&&G.sel<0?tg:null,sel:G.sel});
  $('#tround').textContent='الجولة '+G.r+(G.r===1?' · العواصم محمية':G.r%2===0?' · عواصم بفئة عشوائية':'');
  $('#tjudge').textContent=LOCALJ?'🎙️ الحكم على هذا الجهاز':(judgeSeen&&Date.now()-judgeSeen<15000?'🎙️ الحكم متصل':'🎙️ بانتظار الحكم · الرمز '+G.code);
  $('#rail').innerHTML=G.p.map((p,i)=>`<div class="pc ${i===cur&&G.ph!=='over'?'cur':''} ${p.al?'':'dead'}"><span class="dot" style="background:${p.col}"></span><b>${esc(p.n)}</b><span class="n">${landCount(G,i)}</span><span class="capc">${p.al?'👑 '+CATS[CI[G.r%2===1?p.cc:(G.ec[i]||p.cc)]][1]+' '+esc(CATS[CI[G.r%2===1?p.cc:(G.ec[i]||p.cc)]][2]):'خرج من اللعبة'}</span></div>`).join('');
  const P=G.p[cur];let b='';
  if(G.ph==='lobby')b='بانتظار الحكم ليبدأ اللعبة';
  else if(G.ph==='turn')b=G.sel>=0?`<span class="who" style="color:${P.col}">${esc(P.n)}</span> سيهاجم أرض ${CATS[CI[catOfLand(G,G.sel)]][1]} ${esc(CATS[CI[catOfLand(G,G.sel)]][2])} التي يملكها <b style="color:${G.p[G.o[G.sel]].col}">${esc(G.p[G.o[G.sel]].n)}</b>`:`دور <span class="who" style="color:${P.col}">${esc(P.n)}</span> · ${G.att?'هجمات هذا الدور: '+G.att+' · يمكنه الهجوم مجدداً أو إنهاء الدور':'يجب أن يهاجم أرضاً مجاورة واحدة على الأقل'}`;
  $('#banner').innerHTML=b;
  renderOverlay();
}
function sideHTML(i,role,sc,k){const p=G.p[i];return `<div class="side" id="side${k}" style="border-color:${p.col};box-shadow:0 0 30px ${p.col}55"><div class="role">${role}</div><div class="nm" style="color:${p.col}">${esc(p.n)}</div><div class="pts">${[0,1,2].map(j=>`<i class="${j<sc?'on':''}"></i>`).join('')}</div></div>`}
function renderOverlay(){
  const ov=$('#ov');const ph=G.ph;const cb=G.cb;
  if(ph==='lobby'){ov.classList.remove('hide');const url=ART_URL+'#judge-'+G.code;
    ov.innerHTML=`<h2 class="disp" style="font-size:calc(var(--u)*6);color:var(--gold)">امسح الرمز لتصبح الحكم</h2><p class="muted" style="margin:calc(var(--u)*1) 0;font-size:calc(var(--u)*3)">افتح الكاميرا في جوال الحكم وامسح الرمز، أو افتح رابط اللعبة واكتب الرمز</p><div class="qrbox">${qrSVG(url)}</div><div class="code">${G.code}</div><div class="row" style="justify-content:center;margin-top:calc(var(--u)*1)"><button class="ghost" id="useLocal" style="min-height:0;padding:calc(var(--u)*1) calc(var(--u)*2);font-size:calc(var(--u)*3)">الحكم على نفس هذا الجهاز</button></div><p class="muted" style="font-size:calc(var(--u)*2.8);margin:calc(var(--u)*.6) 0 0" id="syncNote">${NR?'المزامنة جاهزة':'جارٍ تجهيز المزامنة…'}</p>`;
    $('#useLocal').onclick=()=>{LOCALJ=true;mountLocalJudge();commit()};return}
  if(ph==='turn'){ov.classList.add('hide');ov.innerHTML='';return}
  ov.classList.remove('hide');if(ph!=='res'&&ph!=='over')ov.dataset.ph='';
  const c=CATS[CI[cb?cb.cat:'gen']];
  if(ph==='intro'){ov.innerHTML=`<div class="catchip">${c[1]} ${esc(c[2])}</div><div class="vs" style="margin-top:calc(var(--u)*3)">${sideHTML(cb.a,'المهاجم ⚔️',0,0)}<div class="vsx">ضد</div>${sideHTML(cb.d,'المدافع 🛡️',0,1)}</div><p class="muted" style="margin-top:calc(var(--u)*2);font-size:calc(var(--u)*3)">أول من يصل إلى ${WIN} إجابات صحيحة يفوز · ${QSEC} ثوانٍ لكل سؤال</p><h3 class="disp" style="font-size:calc(var(--u)*5);margin-top:calc(var(--u)*1)">الحكم يبدأ المواجهة…</h3>`;return}
  if(ph==='q'||ph==='rv'){
    const key=ph+cb.qn+'|'+cb.sc+'|'+(cb.rv&&cb.rv.who);
    if(ov.dataset.k!==key){const prev=ov.dataset.k;ov.dataset.k=key;
      const qc=cb.q.cat!==cb.cat?CATS[CI[cb.q.cat]]:null;
      ov.innerHTML=`<div class="vs">${sideHTML(cb.a,'المهاجم',cb.sc[0],0)}<div class="col" style="align-items:center"><div class="timer" id="tmr"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="#3a2f80" stroke-width="5"/><circle id="tarc" cx="20" cy="20" r="17" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round" stroke-dasharray="106.8" stroke-dashoffset="0"/></svg><div class="tn" id="tnum">10</div></div><div class="catchip" style="font-size:calc(var(--u)*2.8)">${c[1]} ${esc(c[2])}</div></div>${sideHTML(cb.d,'المدافع',cb.sc[1],1)}</div>
      <div class="qbox">${qc?`<div class="muted" style="font-size:calc(var(--u)*2.6)">نفدت أسئلة الفئة، السؤال من ${qc[1]} ${esc(qc[2])}</div>`:''}${PROMPT[cb.q.cat]?`<div class="muted" style="font-size:calc(var(--u)*3.6);font-weight:700">${PROMPT[cb.q.cat]}</div>`:''}${qVisual(cb.q,cb.q.cat)}
      ${ph==='rv'?`<div class="ans ${cb.rv.who===0||cb.rv.who===1?'':'no'}">${cb.rv.who===0||cb.rv.who===1?'✔ نقطة لـ'+esc(G.p[cb.rv.who?cb.d:cb.a].n)+' · ':cb.rv.who==='pass'?'تم تمرير السؤال · ':cb.rv.who==='time'?'انتهى الوقت · ':''}الإجابة: ${esc(cb.q.a)}</div>`:''}</div>`;
      if(ph==='rv'&&(cb.rv.who===0||cb.rv.who===1)){const el=$('#side'+cb.rv.who);el&&el.classList.add('flash')}
    }
    updLive();return}
  if(ph==='res'){const r=cb.res;const w=r.win===0?cb.a:cb.d;ov.dataset.k='';
    ov.innerHTML=`<div class="catchip">${c[1]} ${esc(c[2])}</div><div class="muted" style="font-size:calc(var(--u)*4);margin-top:calc(var(--u)*1)">الفائز بالمواجهة</div><div class="winner" style="color:${G.p[w].col}">${esc(G.p[w].n)}</div><div class="vs" style="max-width:80%;margin-top:calc(var(--u)*1)">${sideHTML(cb.a,'المهاجم',cb.sc[0],0)}<div class="vsx" style="font-size:calc(var(--u)*7)">${cb.sc[0]} - ${cb.sc[1]}</div>${sideHTML(cb.d,'المدافع',cb.sc[1],1)}</div><p style="font-size:calc(var(--u)*4);font-weight:800;margin-top:calc(var(--u)*1.5)">${r.win===0?'استولى على الأرض المهاجَمة':'صدّ الهجوم واستولى على '+r.taken.length+' '+(r.taken.length===1?'أرض':'أراضٍ')+' متصلة من المهاجم'}</p>`;if(ov.dataset.ph!=='res'){ov.dataset.ph='res';confetti(G.p[w].col)}return}
  if(ph==='elim'){const e=cb.res.elim;ov.innerHTML=`<div style="font-size:calc(var(--u)*14)">💥👑</div><div class="elim">${esc(G.p[e.loser].n)} خرج من اللعبة!</div><p style="font-size:calc(var(--u)*4.5);font-weight:800">سقطت العاصمة، و<b style="color:${G.p[e.by].col}">${esc(G.p[e.by].n)}</b> استولى على كل أراضيه</p>`;return}
  if(ph==='over'){const w=G.winner;ov.innerHTML=`<div style="font-size:calc(var(--u)*15)">🏆</div><div class="muted" style="font-size:calc(var(--u)*4.5)">بطل العالم</div><div class="winner" style="color:${G.p[w].col}">${esc(G.p[w].n)}</div><p style="font-size:calc(var(--u)*4)">سيطر على الخريطة كاملة في ${G.r} ${G.r>10?'جولة':'جولات'}</p>`;if(ov.dataset.ph!=='over'){ov.dataset.ph='over';confetti(G.p[w].col);confetti('#ffc83d')}}
}
function updLive(){ // timer + progressive clues on display
  if(!G||!G.cb||(G.ph!=='q'&&G.ph!=='rv'))return;const cb=G.cb;
  const left=G.ph==='q'?Math.max(0,cb.end-Date.now()):0;const tn=$('#tnum'),ta=$('#tarc');
  if(tn){tn.textContent=Math.ceil(left/1000);ta.setAttribute('stroke-dashoffset',(106.8*(1-left/(QSEC*1000))).toFixed(1));ta.setAttribute('stroke',left<3500?'#ff5a5f':'#ffc83d')}
  const el=QSEC*1000-left;document.querySelectorAll('#ov .clue').forEach(c=>{if(G.ph==='rv'||el>=(+c.dataset.i)*3300)c.classList.add('on')});
}
function confetti(col){const box=document.createElement('div');box.className='confetti';for(let i=0;i<70;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.background=i%3?col:'#fff';s.style.animationDelay=(Math.random()*.8)+'s';s.style.animationDuration=(2+Math.random()*1.5)+'s';box.appendChild(s)}document.body.appendChild(box);setTimeout(()=>box.remove(),4200)}
function qrSVG(text){try{const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){return '<p style="color:#000">'+esc(text)+'</p>'}}
// ---------- judge ----------
let JS=null,jseq=Date.now()%1e6*10,pend=null,jSel=-1;
function send(cmd){
  if(LOCALJ){act(cmd);return}
  cmd.s=++jseq;pend=cmd;emitCmd();
}
function emitCmd(){if(pend&&NR){NR.emit('cmd',pend).catch(()=>{})}}
setInterval(()=>{if(pend&&JS&&JS.ack>=pend.s)pend=null;if(pend)emitCmd()},900);
function renderJudge(S){
  if(LOCALJ&&S){S=unpack(pack());S._end=Date.now()+(S.cb?S.cb.left:0)}
  const box=LOCALJ?$('#jbody'):$('#judge');if(!box)return;
  if(!S){box.innerHTML=`<div class="jcard center"><h3 class="disp" style="font-size:28px">في انتظار شاشة العرض…</h3><p class="muted">تأكد أن شاشة العرض مفتوحة على نفس اللعبة. الرمز: ${esc(JCODE||'')}</p><p class="small muted">يجري الاتصال تلقائياً…</p></div>`;return}
  const P=S.p[S.t];let h='';const head=`<div class="jh"><b class="disp" style="font-size:24px;color:var(--gold)">🎙️ الحكم</b><span class="pill">الجولة ${S.r}</span></div>`;
  if(S.ph==='lobby'){h=`<div class="jcard center"><p>اللاعبون: ${S.p.map(p=>`<b style="color:${p.col}">${esc(p.n)}</b>`).join('، ')}</p><button class="gold big" data-c="start">ابدأ اللعبة</button></div>`}
  else if(S.ph==='turn'){const tg=targets(S,S.t);const sel=S.sel;
    h=`<div class="jcard"><div class="row"><span class="dot" style="width:16px;height:16px;border-radius:50%;background:${P.col};display:inline-block"></span><b style="font-size:22px">دور ${esc(P.n)}</b><span class="muted small">هجمات: ${S.att}</span></div>
    <p class="small muted" style="margin:6px 0">اختر الأرض التي يهاجمها (من الخريطة أو القائمة)</p>
    <div class="jmap" id="jmap">${mapSVG(S,{cur:S.t,targets:tg,sel})}</div>
    <div class="tl" style="margin-top:8px">${tg.length?tg.map(i=>{const c=CATS[CI[catOfLand(S,i)]];const o=S.o[i];return `<button class="ti ${i===sel?'on':''}" data-sel="${i}"><span class="e">${c[1]}</span><span>${esc(c[2])} <span class="muted small">${S.cap[o]===i?'👑 عاصمة':''}</span></span><b style="color:${S.p[o].col}">${esc(S.p[o].n)}</b></button>`}).join(''):'<p class="muted">لا توجد أراضٍ يمكن مهاجمتها الآن</p>'}</div>
    <button class="gold big" style="margin-top:10px" data-c="attack" ${sel<0?'disabled':''}>⚔️ هجوم!</button>
    <button class="ghost big" style="margin-top:8px" data-c="end" ${S.att>0||!tg.length?'':'disabled'}>إنهاء الدور</button></div>`}
  else if(S.ph==='intro'){const cb=S.cb;const c=CATS[CI[cb.cat]];h=`<div class="jcard center"><div class="catchip">${c[1]} ${esc(c[2])}</div><p style="font-size:22px;margin:12px 0"><b style="color:${S.p[cb.a].col}">${esc(S.p[cb.a].n)}</b> ضد <b style="color:${S.p[cb.d].col}">${esc(S.p[cb.d].n)}</b></p><button class="gold big" data-c="go">ابدأ الأسئلة</button><button class="ghost big" style="margin-top:8px" data-c="cancel">إلغاء الهجوم</button></div>`}
  else if(S.ph==='q'||S.ph==='rv'){const cb=S.cb;const q=cb.q;
    const qtxt=q.q.startsWith('@@')?'(علم قديم)':q.q.startsWith('@')?flagEmoji(q.q.slice(1))+' (علم)':q.q;
    h=`<div class="jcard"><div class="row" style="justify-content:space-between"><span class="pill">السؤال ${cb.qn}</span><span class="pill" id="jt">${S.ph==='q'?Math.ceil(cb.left/1000):'—'}</span><span class="pill">${cb.sc[0]} - ${cb.sc[1]}</span></div>
    <p style="font-size:18px;font-weight:700;margin:10px 0 6px">${esc(qtxt).replace(/؛/g,' ← ')}</p><div class="jans">✔ ${esc(q.a)}</div></div>
    <div class="row" style="margin-top:10px;flex-wrap:nowrap">${[0,1].map(w=>{const pi=w?cb.d:cb.a;return `<button class="pb grow" style="background:${S.p[pi].col}" data-pt="${w}" ${S.ph!=='q'?'disabled':''}>${esc(S.p[pi].n)}<br><span style="font-size:16px">${cb.sc[w]} / ${WIN}</span></button>`}).join('')}</div>
    <button class="ghost big" style="margin-top:10px" data-c="pass" ${S.ph!=='q'?'disabled':''}>⏭️ تمرير السؤال (لا أحد يعرف)</button>
    <button class="danger" style="margin-top:10px;width:100%" data-c="undo" ${cb.h?'':'disabled'}>↩️ تراجع عن آخر نقطة</button>
    ${S.ph==='rv'?'<p class="center muted">السؤال التالي خلال لحظات…</p>':''}`}
  else if(S.ph==='res'){const cb=S.cb;const w=cb.res.win?cb.d:cb.a;h=`<div class="jcard center"><p class="muted">الفائز</p><h3 class="disp" style="font-size:40px;color:${S.p[w].col}">${esc(S.p[w].n)}</h3><p>${cb.sc[0]} - ${cb.sc[1]}</p><button class="gold big" data-c="cont">متابعة</button></div>`}
  else if(S.ph==='elim'){const e=S.cb.res.elim;h=`<div class="jcard center"><h3 class="disp" style="font-size:32px;color:var(--bad)">${esc(S.p[e.loser].n)} خرج!</h3><button class="gold big" data-c="cont">متابعة</button></div>`}
  else if(S.ph==='over'){h=`<div class="jcard center"><div style="font-size:60px">🏆</div><h3 class="disp" style="font-size:40px;color:${S.p[S.winner].col}">${esc(S.p[S.winner].n)}</h3><button class="gold big" data-c="new">لعبة جديدة</button></div>`}
  const html=head+h;if(html!==box.dataset.h){box.dataset.h=html;box.innerHTML=html}
  const jt=box.querySelector('#jt');if(jt&&S.ph==='q'){const left=Math.max(0,S._end-Date.now());jt.textContent=Math.ceil(left/1000)}
}
function judgeClick(e){const b=e.target.closest('[data-c],[data-pt],[data-sel],[data-l]');if(!b||b.disabled)return;
  const S=LOCALJ?G:JS;if(!S)return;
  if(b.dataset.c)send({t:b.dataset.c});
  else if(b.dataset.pt!=null)send({t:'pt',w:+b.dataset.pt});
  else if(b.dataset.sel!=null)send({t:'sel',l:+b.dataset.sel});
  else if(b.dataset.l!=null&&b.closest('#jmap')){const l=+b.dataset.l;if(S.ph==='turn'&&targets(S,S.t).includes(l))send({t:'sel',l})}}
function mountLocalJudge(){if($('#localJ'))return;const d=document.createElement('div');d.id='localJ';d.innerHTML='<button class="jfold" id="jfold">لوحة الحكم ▾ (اضغط للتصغير)</button><div id="jbody"></div>';document.body.appendChild(d);$('#jfold').onclick=()=>d.classList.toggle('min');$('#jbody').addEventListener('click',judgeClick)}
// ---------- room / sync ----------
let JCODE=null;
// PeerJS sync: display hosts a peer id from the game code, judge connects to it
const PID=c=>'lattatamada-kw-'+c;
function peerOpts(){return window.LTT_PEER||{debug:0}}
function hostRoom(code,onFail){return new Promise(res=>{if(!window.Peer){res(null);return}
  const hs={},conns=new Set();let pr;let done=false;
  const api={emit:(t,d)=>{for(const c of conns)if(c.open)try{c.send({topic:t,data:d})}catch(e){}return Promise.resolve()},on:(t,f)=>{(hs[t]=hs[t]||[]).push(f)},peer:()=>pr};
  const start=()=>{pr=new Peer(PID(code),peerOpts());
    pr.on('open',()=>{if(!done){done=true;res(api)}});
    pr.on('connection',c=>{c.on('open',()=>{conns.add(c);(hs.hello||[]).forEach(f=>f({data:{},sameTab:false}))});c.on('data',m=>{if(m&&m.topic)(hs[m.topic]||[]).forEach(f=>f({data:m.data,sameTab:false}))});c.on('close',()=>conns.delete(c));c.on('error',()=>conns.delete(c))});
    pr.on('disconnected',()=>{try{pr.reconnect()}catch(e){}});
    pr.on('error',e=>{if(e.type==='unavailable-id'&&!done){done=true;res('taken')}else if(!done&&e.type!=='peer-unavailable'){done=true;res(null)}});};
  start();setTimeout(()=>{if(!done){done=true;res(null)}},15000)})}
function joinRoomP(code,onState){if(!window.Peer)return null;const hs={};let conn=null,pr=new Peer(peerOpts());
  const api={emit:(t,d)=>{if(conn&&conn.open){conn.send({topic:t,data:d});return Promise.resolve()}return Promise.reject({code:'offline'})},on:(t,f)=>{(hs[t]=hs[t]||[]).push(f)},open:()=>!!(conn&&conn.open)};
  const connect=()=>{if(pr.destroyed)return;if(pr.disconnected){try{pr.reconnect()}catch(e){}}conn=pr.connect(PID(code),{reliable:true});
    conn.on('open',()=>{api.emit('hello',{})});conn.on('data',m=>{if(m&&m.topic)(hs[m.topic]||[]).forEach(f=>f({data:m.data,sameTab:false}))});conn.on('close',()=>setTimeout(connect,1500));};
  pr.on('open',connect);pr.on('error',e=>{if(e.type==='peer-unavailable')setTimeout(connect,2500)});pr.on('disconnected',()=>{try{pr.reconnect()}catch(e){}});
  setInterval(()=>{if(!api.open()&&pr.open&&(!conn||!conn.open))connect()},6000);
  return api}
async function startDisplaySync(){
  const n0=$('#syncNote');if(n0)n0.textContent='جارٍ تجهيز الاتصال…';
  let r=await hostRoom(G.code);let tries=0;
  while(r==='taken'&&tries++<5){G.code=String(1000+rnd(9000));save();renderDisplay();r=await hostRoom(G.code)}
  NR=r&&r!=='taken'?r:null;const n=$('#syncNote');
  if(!NR){if(n)n.textContent='تعذر الاتصال بالإنترنت للمزامنة، استخدم «الحكم على نفس هذا الجهاز»';return}
  if(n)n.textContent='جاهز، امسح الرمز من جوال الحكم';
  NR.on('cmd',m=>{judgeSeen=Date.now();if(m.data&&typeof m.data.t==='string')act(m.data)});
  NR.on('hello',m=>{judgeSeen=Date.now();broadcast();renderDisplay()});
  setInterval(broadcast,2000);broadcast();
}
async function startJudge(code){
  ROLE='judge';JCODE=code;$('#landing').classList.add('hide');$('#judgeWrap').classList.remove('hide');renderJudge(null);
  $('#judge').addEventListener('click',judgeClick);
  NR=joinRoomP(code);
  if(!NR){$('#judge').innerHTML=`<div class="jcard center"><h3 class="disp" style="font-size:26px">تعذر الاتصال</h3><p class="muted">تأكد من اتصال الإنترنت ثم أعد تحميل الصفحة.</p></div>`;return}
  NR.on('state',m=>{if(!m.data)return;try{JS=unpack(m.data);JS._end=Date.now()+(JS.cb?JS.cb.left:0);if(pend&&JS.ack>=pend.s)pend=null;renderJudge(JS)}catch(e){}});
  setInterval(()=>{if(JS&&JS.ph==='q')renderJudge(JS)},250);
}
// ---------- setup flow ----------
let setup={players:[],cats:CATS.map(c=>c[0]),step:0};
function defaultPlayers(){return [0,1,2].map(i=>({n:'',col:COLORS[i],cc:CATS[rnd(CATS.length)][0]}))}
function renderSetup(){
  $('#landing').classList.add('hide');$('#setup').classList.remove('hide');const st=setup.step;const box=$('#setupBody');
  $('#steps').innerHTML=[0,1,2].map(i=>`<span class="${i<=st?'on':''}"></span>`).join('');
  if(st===0){box.innerHTML=`<h2 class="disp" style="font-size:34px">اللاعبون</h2><p class="muted">من 3 إلى 6 لاعبين. اضغط على الدائرة لتغيير اللون.</p>${setup.players.map((p,i)=>`<div class="prow"><button class="sw" data-sw="${i}" style="background:${p.col}" aria-label="تغيير اللون"></button><input data-pn="${i}" maxlength="14" placeholder="اسم اللاعب ${i+1}" value="${esc(p.n)}"><button class="x" data-rm="${i}" ${setup.players.length<=3?'disabled':''} aria-label="حذف">✕</button></div>`).join('')}<button class="ghost" id="addP" ${setup.players.length>=6?'disabled':''}>+ إضافة لاعب</button><button class="gold big" style="margin-top:16px" id="nx0">التالي: الفئات</button>`;
    box.querySelectorAll('[data-pn]').forEach(el=>el.oninput=()=>setup.players[+el.dataset.pn].n=el.value.trim());
    box.querySelectorAll('[data-sw]').forEach(el=>el.onclick=()=>{const p=setup.players[+el.dataset.sw];const used=setup.players.map(x=>x.col);let k=COLORS.indexOf(p.col);for(let s=1;s<=COLORS.length;s++){const c=COLORS[(k+s)%COLORS.length];if(!used.includes(c)){p.col=c;break}}renderSetup()});
    box.querySelectorAll('[data-rm]').forEach(el=>el.onclick=()=>{setup.players.splice(+el.dataset.rm,1);renderSetup()});
    $('#addP').onclick=()=>{const used=setup.players.map(x=>x.col);setup.players.push({n:'',col:COLORS.find(c=>!used.includes(c)),cc:CATS[rnd(CATS.length)][0]});renderSetup()};
    $('#nx0').onclick=()=>{setup.players.forEach((p,i)=>{if(!p.n)p.n='لاعب '+(i+1)});const names=setup.players.map(p=>p.n);if(new Set(names).size!==names.length){toast('كل لاعب يحتاج اسماً مختلفاً');return}setup.step=1;renderSetup()};}
  else if(st===1){box.innerHTML=`<h2 class="disp" style="font-size:34px">الفئات</h2><p class="muted">كل الفئات مختارة. ألغِ ما لا تريده (يجب أن تبقى 4 على الأقل).</p><div class="cats">${CATS.map(c=>`<button class="cat ${setup.cats.includes(c[0])?'on':''}" data-cat="${c[0]}"><span class="e">${c[1]}</span><span>${esc(c[2])}</span></button>`).join('')}</div><div class="row" style="margin-top:16px"><button class="ghost grow" id="bk1">رجوع</button><button class="gold grow" id="nx1">التالي: العواصم</button></div>`;
    box.querySelectorAll('[data-cat]').forEach(el=>el.onclick=()=>{const k=el.dataset.cat;if(setup.cats.includes(k)){if(setup.cats.length<=4){toast('أبقِ 4 فئات على الأقل');return}setup.cats=setup.cats.filter(x=>x!==k)}else setup.cats.push(k);renderSetup()});
    $('#bk1').onclick=()=>{setup.step=0;renderSetup()};$('#nx1').onclick=()=>{setup.players.forEach(p=>{if(!setup.cats.includes(p.cc))p.cc=setup.cats[rnd(setup.cats.length)]});setup.step=2;renderSetup()};}
  else{box.innerHTML=`<h2 class="disp" style="font-size:34px">فئة العاصمة 👑</h2><p class="muted">كل لاعب يختار فئة عاصمته. في الجولات الفردية تُستخدم فئته، وفي الجولات الزوجية فئة عشوائية. العواصم محمية في الجولة الأولى.</p>${setup.players.map((p,i)=>`<div class="row" style="margin-bottom:10px"><span style="width:16px;height:16px;border-radius:50%;background:${p.col}"></span><b style="width:110px">${esc(p.n)}</b><select class="grow" data-cc="${i}">${setup.cats.map(k=>`<option value="${k}" ${p.cc===k?'selected':''}>${CATS[CI[k]][1]} ${esc(CATS[CI[k]][2])}</option>`).join('')}</select></div>`).join('')}<div class="row" style="margin-top:16px"><button class="ghost grow" id="bk2">رجوع</button><button class="gold grow" id="go">ابدأ واعرض رمز الحكم</button></div>`;
    box.querySelectorAll('[data-cc]').forEach(el=>el.onchange=()=>setup.players[+el.dataset.cc].cc=el.value);
    $('#bk2').onclick=()=>{setup.step=1;renderSetup()};
    $('#go').onclick=()=>{audio();G=newGame(setup.players,setup.cats.slice());ROLE='display';save();commit();startDisplaySync()};}
}
function resume(){G=store.get('ltt-game',null);if(!G)return;ROLE='display';audio();if(G.ph==='q'){G.cb.end=Date.now()+QSEC*1000}if(G.ph==='rv')G.cb.rvEnd=Date.now()+1000;commit();startDisplaySync()}
// ---------- boot ----------
function boot(){
  const h=location.hash.match(/^#judge-(\d{4})$/);
  if(h){startJudge(h[1]);return}
  const saved=store.get('ltt-game',null);
  if(saved&&saved.ph!=='over'){$('#resumeBtn').classList.remove('hide');$('#resumeBtn').textContent='استئناف اللعبة السابقة ('+saved.p.map(p=>p.n).join('، ')+')'}
  $('#newBtn').onclick=()=>{audio();setup={players:defaultPlayers(),cats:CATS.map(c=>c[0]),step:0};renderSetup()};
  $('#resumeBtn').onclick=resume;
  $('#joinBtn').onclick=()=>{const c=$('#jcode').value.trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));if(!/^\d{4}$/.test(c)){toast('اكتب الرمز المكوّن من 4 أرقام');return}location.hash='judge-'+c;startJudge(c)};
  $('#nb').textContent=Object.values(BANK).reduce((a,b)=>a+b.length,0);
}
document.addEventListener('click',()=>audio(),{once:true});
setInterval(()=>{if(ROLE==='display')tickDisplay();if(LOCALJ&&G&&G.ph==='q')renderJudge(G)},150);
setInterval(()=>{if(ROLE==='display'&&G&&G.ph!=='q'&&G.ph!=='rv')renderDisplay()},5000);
window.__ltt={get G(){return G},act,BANK,targets,LIDS};
boot();
}
