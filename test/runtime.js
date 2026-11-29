
// =====================================================================================
// Akkorde lesbar, Strumming allein üben, Lernpfad je Songteil, Vormachen („Lernvideo“)
// =====================================================================================
let pract='all',baseEv=[],lastOut=null,chordSegs=[],rLog=[],demo=false,demoAbort=false,omcT=0,offs=[],lastOff=0,lastOffT=0,lpCtx=null;
const RHY_MS=150;   // ± so viele Millisekunden gilt ein Anschlag noch als im Takt
const FNAME=['','Zeigefinger','Mittelfinger','Ringfinger','kleiner Finger'];
const SNAME=['hohe e-Saite','H-Saite','G-Saite','D-Saite','A-Saite','tiefe E-Saite'];
function chordEventsOf(segs){const out=[];
  for(const sg of segs){const sh=(sg.lib||sg.shape||[]).slice().sort((a,b)=>b.midi-a.midi);if(sh.length<2)continue;
    const e=mk(sh[0].s,sh[0].f,sg.b0,Math.max(.5,Math.min(4,sg.b1-sg.b0)));e.alts=sh.slice(1).map(n=>({s:n.s,f:n.f,midi:n.midi,fg:n.fg}));e.fg=sh[0].fg;
    e.chord=sg.disp;e.cname=sg.disp;e.cfirst=true;e.dir='d';e.bar=sg.evs&&sg.evs[0]?sg.evs[0].bar:0;out.push(e);}
  return out;}
function applyPract(){
  if(events!==lastOut)baseEv=events;
  const bars=src==='song'&&song?song.bars:null;
  try{chordSegs=src==='coach'?[]:chordTrack(baseEv,bars);}catch(e){chordSegs=[];}
  chordSegs.forEach(sg=>{sg.evs.forEach((e,k)=>{e.cname=sg.disp;e.cfirst=k===0;});});
  baseEv.forEach(e=>{if(e.chord&&!e.cname)e.cname=e.chord;});
  if(pract==='chords'){const ce=chordEventsOf(chordSegs);events=ce.length?ce:baseEv;}else events=baseEv;
  if(pract==='rhy')events.forEach(e=>{if(!e.dir)e.dir=strumDir(e.beat,chordSegs.grid||2);});
  lastOut=events;rLog=[];offs=[];omcT=0;}
function setPract(p){demoAbort=true;demo=false;subtitle('');pract=p;events=baseEv;
  if(p==='rhy'&&mode!=='tempo')setMode('tempo');
  if(p==='chords'&&micOn&&mode!=='wait')setMode('wait');
  if(src==='song'&&song){baseBeat=song.bars[songFrom];}
  reset();updHud();}
$('#practSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(lpCtx)lpCtx=null;setPract(b.dataset.p);};

// ---------- Zeichnen ----------
function chordAt(b){let k=-1;for(let i=0;i<chordSegs.length;i++){if(chordSegs[i].b0<=b+.05)k=i;else break;}return k;}
function nowBeat(){return mode==='tempo'&&running?curBeat():(events[idx]?events[idx].beat:scrollBeat);}
function drawChordLane(X,W,top,nh,sm){
  if(!chordSegs.length)return;const y0=sm?15:18,h=sm?16:22,cur=chordAt(nowBeat());
  cx.textBaseline='middle';cx.textAlign='left';
  chordSegs.forEach((sg,i)=>{let x0=X(sg.b0),x1=X(sg.b1);if(x1<28||x0>W)return;x0=Math.max(30,x0);const w=x1-x0-3;if(w<6)return;
    const col=chordCol(sg.disp);cx.globalAlpha=i===cur?1:.55;cx.fillStyle=col;rr(cx,x0,y0,w,h,6);cx.fill();
    if(i===cur){cx.strokeStyle='#fff';cx.lineWidth=2;rr(cx,x0,y0,w,h,6);cx.stroke();}
    cx.globalAlpha=1;cx.fillStyle='#120e0b';cx.font='800 '+(sm?12:15)+'px Space Grotesk';
    const t=sg.disp,tw=cx.measureText(t).width;if(tw<w-6){cx.fillText(t,x0+6,y0+h/2+1);
      if(!sm&&w>tw+70){cx.font='600 11px Space Grotesk';cx.fillStyle='rgba(18,14,11,.75)';cx.fillText(sg.long,x0+12+tw,y0+h/2+1);}}});
  cx.textAlign='center';}
function arrow(x,y,len,up,col,lw){cx.strokeStyle=col;cx.fillStyle=col;cx.lineWidth=lw;const d=up?-1:1,y1=y-d*len/2,y2=y+d*len/2;
  cx.beginPath();cx.moveTo(x,y1);cx.lineTo(x,y2-d*lw*1.6);cx.stroke();
  cx.beginPath();cx.moveTo(x,y2);cx.lineTo(x-lw*2.2,y2-d*lw*3);cx.lineTo(x+lw*2.2,y2-d*lw*3);cx.closePath();cx.fill();}
function stateCol(ev,base){return ev.state==='hit'?'#3ddc84':ev.state==='miss'?'#5a4f47':ev.state==='skip'||ev.state==='pass'?'#4a423b':base;}
function drawChordBlock(ev,x,Y,nh,cur){
  const ss=[ev,...ev.alts].map(n=>n.s),y1=Y(Math.min(...ss))-nh/2,y2=Y(Math.max(...ss))+nh/2,w=Math.max(20,nh*.9);
  const col=stateCol(ev,chordCol(ev.cname||ev.chord||''));
  if(ev.dur>=.9){cx.fillStyle=col+'40';rr(cx,x,(y1+y2)/2-5,Math.max(0,ev.dur*+$('#zoom').value*(cv.getBoundingClientRect().width<500?.85:1)-6),10,5);cx.fill();}
  if(cur){cx.shadowColor=col;cx.shadowBlur=24;}
  cx.fillStyle=col;rr(cx,x-w/2,y1,w,y2-y1,w/2.4);cx.fill();cx.shadowBlur=0;
  if(cur){cx.strokeStyle='#fff';cx.lineWidth=3;rr(cx,x-w/2-4,y1-4,w+8,y2-y1+8,w/2.4+3);cx.stroke();}
  if(ev.state==='miss'||(ev.wrong&&ev.state!=='hit')){cx.strokeStyle='#ff5a5a';cx.lineWidth=2.5;rr(cx,x-w/2-2,y1-2,w+4,y2-y1+4,w/2.4+2);cx.stroke();}
  const dk='#120e0b';arrow(x,y1+16,14,ev.dir==='u',dk,2.4);
  if(ev.cfirst||cur){cx.save();cx.translate(x,(y1+y2)/2+8);cx.fillStyle=dk;cx.font='800 '+Math.min(15,w*.55)+'px Space Grotesk';cx.textAlign='center';cx.textBaseline='middle';
    const t=ev.cname||ev.chord||'';if(cx.measureText(t).width>w-4){cx.rotate(-Math.PI/2);}cx.fillText(t,0,0);cx.restore();}}
function drawStrum(ev,x,Y,top,bot,nh,cur){
  const y1=Y(.4),y2=Y(4.6),w=Math.max(22,nh*.95),base=ev.mute?'#9a8e83':(ev.cname?chordCol(ev.cname):'#ece6de'),col=stateCol(ev,base);
  if(cur){cx.shadowColor=col;cx.shadowBlur=22;}
  cx.fillStyle=col+(ev.state==='pending'?'38':'55');rr(cx,x-w/2,y1,w,y2-y1,w/2);cx.fill();cx.shadowBlur=0;
  if(cur){cx.strokeStyle='#fff';cx.lineWidth=2.5;rr(cx,x-w/2-3,y1-3,w+6,y2-y1+6,w/2+2);cx.stroke();}
  arrow(x,(y1+y2)/2,(y2-y1)*.62,ev.dir==='u',col,Math.max(3,w*.13));
  if(ev.mute){cx.fillStyle=col;cx.font='800 13px JetBrains Mono';cx.fillText('x',x,y2-8);}
  if(ev.state==='hit'&&ev.off!=null&&Math.abs(ev.off)>70){cx.fillStyle=ev.off<0?'#7cc4f2':'#f2a541';cx.font='700 10px JetBrains Mono';cx.fillText(ev.off<0?'früh':'spät',x,y1-8);}}
function drawTiming(px,top){
  if(pract!=='rhy'||!running)return;const age=performance.now()-lastOffT;if(age>1100)return;
  const a=Math.max(0,1-age/1100),ok=Math.abs(lastOff)<=70;cx.globalAlpha=a;cx.textAlign='left';cx.textBaseline='middle';
  cx.fillStyle=ok?'#3ddc84':lastOff<0?'#7cc4f2':'#f2a541';cx.font='800 15px Space Grotesk';
  cx.fillText(ok?'✓ im Takt':(lastOff<0?'◀ '+(-lastOff)+' ms zu früh':(lastOff)+' ms zu spät ▶'),px+18,top-14);cx.globalAlpha=1;cx.textAlign='center';}
function noteOff(ms){offs.push(ms);lastOff=ms;lastOffT=performance.now();}
function timingSummary(){if(!offs.length)return 'Keine Anschläge gehört – Mikro an?';
  const m=offs.reduce((a,b)=>a+b,0)/offs.length,sd=Math.sqrt(offs.reduce((a,b)=>a+(b-m)*(b-m),0)/offs.length),good=offs.filter(o=>Math.abs(o)<=70).length;
  let t=Math.round(100*good/offs.length)+' % genau im Takt · ';
  t+=Math.abs(m)<20?'kein Eilen, kein Schleppen 👍':m<0?'im Schnitt '+Math.round(-m)+' ms zu früh – du eilst':'im Schnitt '+Math.round(m)+' ms zu spät – du schleppst';
  if(sd>60)t+=' · noch ungleichmäßig: Hand im Achtel weiterpendeln lassen, auch wenn du nicht anschlägst';
  return t;}
// Griffbild (klassisch: tiefe E links, Bünde nach unten)
function drawDiag(c,x,y,w,h,shape,name,alpha,big){
  c.save();c.globalAlpha=alpha;const sh=shape||[],fr=sh.filter(n=>n.f>0).map(n=>n.f),mx=fr.length?Math.max(...fr):0,mn=fr.length?Math.min(...fr):1;
  const base=mx>4?mn:1,rows=4,top=y+(big?30:24),bh=h-(top-y)-4,rh=bh/rows,sw=w/5;
  c.fillStyle=chordCol(name);c.font='800 '+(big?17:14)+'px Space Grotesk';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(name,x+w/2,y+(big?15:12));
  c.strokeStyle='rgba(230,218,205,.7)';c.lineWidth=1;
  for(let i=0;i<6;i++){c.beginPath();c.moveTo(x+i*sw,top);c.lineTo(x+i*sw,top+bh);c.stroke();}
  for(let r=0;r<=rows;r++){c.lineWidth=r===0&&base===1?4:1;c.beginPath();c.moveTo(x,top+r*rh);c.lineTo(x+w,top+r*rh);c.stroke();}
  if(base>1){c.fillStyle='#bfb3a6';c.font='700 10px JetBrains Mono';c.textAlign='right';c.fillText(base+'fr',x-3,top+rh*.6);c.textAlign='center';}
  c.font='700 10px JetBrains Mono';c.textBaseline='middle';
  for(let s=0;s<6;s++){const n=sh.find(q=>q.s===s),cx0=x+(5-s)*sw;
    if(!n){c.fillStyle='#ff8a80';c.fillText('×',cx0,top-8);continue;}
    if(n.f===0){c.strokeStyle='#e6ddd3';c.lineWidth=1.4;c.beginPath();c.arc(cx0,top-8,3.6,0,7);c.stroke();continue;}}
  // Barré
  const b1=sh.filter(n=>n.fg===1&&n.f>0);if(b1.length>=2&&b1.every(n=>n.f===b1[0].f)){const ss=b1.map(n=>5-n.s),yy=top+(b1[0].f-base+.5)*rh;
    c.strokeStyle=FC[1];c.lineWidth=Math.min(12,rh*.62);c.lineCap='round';c.beginPath();c.moveTo(x+Math.min(...ss)*sw,yy);c.lineTo(x+Math.max(...ss)*sw,yy);c.stroke();c.lineCap='butt';}
  for(const n of sh){if(n.f<=0)continue;const cx0=x+(5-n.s)*sw,cy=top+(n.f-base+.5)*rh,r=Math.min(sw*.42,rh*.38);
    c.fillStyle=n.fg?FC[n.fg]:'#f2a541';c.beginPath();c.arc(cx0,cy,r,0,7);c.fill();
    if(n.fg){c.fillStyle=FT[n.fg];c.font='800 '+Math.round(r*1.2)+'px JetBrains Mono';c.fillText(n.fg,cx0,cy+.5);}}
  c.restore();}
function drawChordPanel(W,H){
  const i=chordAt(nowBeat());if(i<0&&chordSegs.length){}const k=Math.max(0,i);const a=chordSegs[k];if(!a)return;
  let j=k+1;while(j<chordSegs.length&&chordSegs[j].disp===a.disp)j++;const b=chordSegs[j];
  const dw=Math.min(66,H*.62),dh=H-6;
  fx.textAlign='left';fx.textBaseline='middle';fx.fillStyle='#a3968a';fx.font='700 10px JetBrains Mono';fx.fillText('JETZT',4,10);
  drawDiag(fx,22,2,dw,dh,shapeFor(a),a.disp,1,true);
  if(b){const bx=W-dw-12;fx.fillStyle='#a3968a';fx.font='700 10px JetBrains Mono';fx.textAlign='right';fx.fillText('GLEICH',bx-14,10);
    drawDiag(fx,bx,2,dw,dh,shapeFor(b),b.disp,.55,false);
    const tip=changeTip(a.disp,b.disp),mx=22+dw+16,mw=bx-14-mx;
    if(mw>60){fx.textAlign='center';fx.fillStyle='rgba(239,230,220,.85)';fx.font='600 12px Space Grotesk';
      const words=((a.long||a.disp)+' → '+(b.long||b.disp)+(tip?' · '+tip:'')).split(' ');let line='',ly=H/2-14;const lines=[];
      for(const w of words){const t=line?line+' '+w:w;if(fx.measureText(t).width>mw){lines.push(line);line=w;}else line=t;}lines.push(line);
      lines.slice(0,4).forEach((l,q)=>fx.fillText(l,mx+mw/2,ly+q*15));}}
  fx.textAlign='left';fx.textBaseline='alphabetic';}

// ---------- Klang: gezupfte Saite (Karplus-Strong), Anschlag über alle Saiten ----------
const PB={};
function pbuf(midi){if(PB[midi])return PB[midi];const f=cal.a4*Math.pow(2,(midi-69)/12),sr=ac.sampleRate,len=Math.floor(sr*1.8);
  const b=ac.createBuffer(1,len,sr),d=b.getChannelData(0),N=Math.max(2,Math.round(sr/f)),ring=new Float32Array(N);
  for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;let p=0;for(let i=0;i<len;i++){const nx=(p+1)%N,v=ring[p];ring[p]=.4985*(ring[p]+ring[nx]);d[i]=v*.5;p=nx;}
  return PB[midi]=b;}
function noteAt(midi,when,g){const s=ac.createBufferSource(),gn=ac.createGain();gn.gain.value=g;s.buffer=pbuf(midi);s.connect(gn).connect(ac.destination);s.start(when);}
function strumEv(ev,when){try{ensureAC();}catch(e){return}const t0=when||ac.currentTime+.01;
  if(ev.mute){const len=Math.floor(ac.sampleRate*.06),b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(len/5))*.5;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=ev.dir==='u'?2200:1400;s.buffer=b;s.connect(f).connect(ac.destination);s.start(t0);return;}
  const ns=[ev,...(ev.alts||[])].sort((a,b)=>a.midi-b.midi);if(ev.dir==='u')ns.reverse();
  const g=ns.length>2?.32:.7;ns.forEach((n,k)=>noteAt(n.midi,t0+k*.013,g*(ev.dir==='u'&&k>2?.6:1)));}
$('#playBtn').onclick=()=>{const ev=events[idx];if(!ev)return;if(ev.alts||ev.mute)strumEv(ev);else pluck(ev.midi);};

// ---------- Untertitel und Sprecher ----------
function subtitle(t){const el=$('#sub');if(!el)return;el.querySelector('span').textContent=t||'';el.classList.toggle('on',!!t);}
let deVoice=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();deVoice=vs.find(v=>/^de/i.test(v.lang)&&/anna|petra|helena|markus|yannick|google/i.test(v.name))||vs.find(v=>/^de/i.test(v.lang))||null;}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}catch(e){}
function speak(t){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res();}};
  const est=Math.min(14000,1200+t.length*70);setTimeout(fin,est+1500);
  try{if(!window.speechSynthesis||!store.get('gt-voice',true))return setTimeout(fin,Math.min(5000,900+t.length*45));
    const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';if(deVoice)u.voice=deVoice;u.rate=1.02;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);}catch(e){fin();}});}

// ---------- Lektion: Text aus dem Stück erzeugen ----------
function chordWords(name){const sh=libShape(name);if(!sh)return '';
  const fs=sh.filter(n=>n.f>0&&n.fg).sort((a,b)=>a.fg-b.fg),mut=[0,1,2,3,4,5].filter(s=>!sh.some(n=>n.s===s));
  const b1=sh.filter(n=>n.fg===1&&n.f>0);const barre=b1.length>=2;
  let t=longName(name)+': '+(barre?'Zeigefinger als Barré quer über den '+b1[0].f+'. Bund, ':'')+fs.filter(n=>!(barre&&n.fg===1)).map(n=>FNAME[n.fg]+' '+n.f+'. Bund '+SNAME[n.s].replace('hohe ','hohe ').replace('tiefe ','tiefe ')).join(', ')+'.';
  if(mut.length)t+=' '+(mut.includes(5)&&mut.includes(4)?'Die beiden tiefsten Saiten':mut.includes(5)?'Die tiefe E-Saite':'Die '+SNAME[mut[0]])+' nicht anschlagen.';
  return t;}
function strumWords(){const ch=baseEv.filter(e=>(e.alts&&e.alts.length>=2)||e.mute);if(ch.length<3)return null;
  const bars=src==='song'&&song?song.bars:null,b0=ch[0].beat;let bs=0,be=4;
  if(bars){let i=0;while(i+1<bars.length&&bars[i+1]<=b0+1e-6)i++;bs=bars[i];be=i+1<bars.length?bars[i+1]:bs+4;}else{bs=Math.floor(b0/4)*4;be=bs+4;}
  const inBar=ch.filter(e=>e.beat>=bs-1e-6&&e.beat<be-1e-6);if(!inBar.length)return null;
  const cnt=[],dirs=[];inBar.forEach(e=>{const r=e.beat-bs,k=Math.floor(r+1e-6),f=r-k;cnt.push(f<.1?String(k+1):f>.4&&f<.6?'und':'e');dirs.push(e.dir==='u'?'auf':'ab');});
  return {count:cnt.join(' – '),dirs:dirs.join(', '),arrows:inBar.map(e=>e.dir==='u'?'↑':'↓').join(' ')};}
function partName(){if(src!=='song'||!song)return curFree?curFree.name:'Übung';const s=(song.secs||[]).find(x=>x.from===songFrom&&x.to===songTo);
  return s?s.name:'Takt '+(songFrom+1)+' bis '+(songTo+1);}
function lessonScript(){
  const L=[],nm=partName(),seq=[];chordSegs.forEach(s=>{if(seq[seq.length-1]!==s.disp)seq.push(s.disp);});
  const uniq=[...new Set(seq)];const sp=Math.round(bpm);
  L.push(nm+'. '+(uniq.length?'Hier brauchst du '+(uniq.length===1?'nur einen Akkord: ':uniq.length+' Akkorde: ')+uniq.map(longName).join(', ').replace(/, ([^,]*)$/,' und $1')+'.':'Dieser Teil besteht aus Einzeltönen – achte auf die Fingerfarben.'));
  uniq.slice(0,4).forEach(c=>{const w=chordWords(c);if(w)L.push(w);});
  if(seq.length>1)L.push('Reihenfolge: '+seq.slice(0,8).map(longName).join(', dann ')+(seq.length>8?' und so weiter':'')+'.');
  const tips=[];for(let i=0;i+1<seq.length&&tips.length<2;i++){const t=changeTip(seq[i],seq[i+1]);if(t&&!tips.some(x=>x.includes(seq[i]+' nach '+seq[i+1])))tips.push('Von '+longName(seq[i])+' nach '+longName(seq[i+1])+': '+t);}
  L.push(...tips);
  const sw=strumWords();if(sw)L.push('Schlagmuster: '+sw.dirs+'. Zähl dazu: '+sw.count+'. Die Hand pendelt immer weiter – auch wenn du nicht anschlägst.');
  L.push('Ich spiele es dir jetzt bei '+sp+' Schlägen pro Minute vor. Erst vier Klicks zum Einzählen.');
  return L;}
async function runDemo(){
  if(running&&!paused)start();finished=false;$('#sheet').classList.remove('on');try{ensureAC();}catch(e){}
  demoAbort=false;const lines=lessonScript();
  for(const l of lines){if(demoAbort)return;subtitle(l);await speak(l);}
  if(demoAbort)return;subtitle('');
  setMode('tempo');reset();demo=true;start();}
$('#demoBtn').onclick=()=>{if(demo||(!demoAbort&&$('#sub').classList.contains('on'))){demoAbort=true;demo=false;try{speechSynthesis.cancel();}catch(e){}subtitle('');if(running&&!paused)start();return;}runDemo();};
{const rb=$('#resetBtn'),o=rb.onclick;rb.onclick=()=>{demoAbort=true;demo=false;try{speechSynthesis.cancel();}catch(e){}subtitle('');o();};}

// ---------- Akkord-Lexikon ----------
const LEX=['Em','Am','C','G','D','E','A','Dm','Fmaj7','F','Hm','E7','A7','D7','G7','H7','C7','Em7','Am7','Dm7','Cadd9','Dsus2','Dsus4','Asus2','Asus4','Cmaj7','F#m','E5','A5'];
function openChordLex(){$('#mTitle').textContent='Akkord-Lexikon';$('#mSub').textContent='Antippen = anhören und üben · Farben = Finger (gelb Zeige-, lila Mittel-, blau Ring-, rot kleiner Finger)';
  const b=$('#mBody');b.innerHTML='<div class="chGrid"></div>';const g=b.firstChild;
  LEX.forEach(n=>{const bt=document.createElement('button'),c=document.createElement('canvas');bt.appendChild(c);
    const s=document.createElement('div');s.style.cssText='font-size:11px;color:var(--mute);margin-top:2px';s.textContent=longName(n);bt.appendChild(s);g.appendChild(bt);
    requestAnimationFrame(()=>{const r=fit(c,c.getContext('2d'));drawDiag(c.getContext('2d'),14,2,r.width-26,r.height-4,libShape(n),n,1,true);});
    bt.onclick=()=>{closeModal();const e0=parseSeq('['+n+']:1')[0];strumEv(e0);
      curFree={name:'Akkord '+n};src='free';pract='all';events=parseSeq(Array(8).fill('['+n+']:2').join(' '));setBpm(60);setMode(micOn?'wait':'tempo');reset();show('play');
      subtitle(chordWords(n));setTimeout(()=>subtitle(''),7000);};});
  $('#modal').classList.add('on');}
$('#chLexBtn').onclick=openChordLex;

// ---------- Abschnitte (Intro, Strophe …) aus der Guitar-Pro-Datei ----------
function secsOf(score,c){const order=c.order||[],mbs=score.masterBars,out=[];
  order.forEach((mi,k)=>{const sc=mbs[mi]&&mbs[mi].section;if(sc){const nm=(sc.text||sc.marker||'').trim()||'Teil';const L=out[out.length-1];if(!(L&&L.from===k))out.push({name:nm,from:k});}});
  if(out.length&&out[0].from>0)out.unshift({name:'Anfang',from:0});
  if(!out.length)return null;
  out.forEach((s,i)=>s.to=(i+1<out.length?out[i+1].from:order.length)-1);return out;}
function chunkSecs(sg){const n=sg.bars.length,out=[];for(let i=0;i<n;i+=8)out.push({name:'Teil '+(out.length+1),from:i,to:Math.min(n,i+8)-1});return out;}
async function ensureSecs(sg){if(!sg||sg.secs)return;
  try{const f=await idb.get(sg.id);if(f){const at=await loadAT(),score=at.importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(f.buf),new at.Settings());
      const c=convertTrack(score,sg.ti||0);if(c.bars.length===sg.bars.length)sg.secs=secsOf(score,c);}}catch(e){}
  if(!sg.secs)sg.secs=chunkSecs(sg);saveSongs();}

// ---------- Lernpfad je Songteil ----------
const STEPS=[{k:'demo',ic:'▶',t:'Vormachen'},{k:'chords',ic:'✋',t:'Akkordwechsel'},{k:'rhy',ic:'🥁',t:'Rhythmus'},{k:'slow',ic:'🐢',t:'Zusammen 75 %'},{k:'full',ic:'🎸',t:'Originaltempo'}];
function secChords(sec){const ev=song.events.filter(e=>e.bar>=sec.from&&e.bar<=sec.to);const segs=chordTrack(ev,song.bars),seq=[];segs.forEach(s=>{if(seq[seq.length-1]!==s.disp)seq.push(s.disp);});return seq;}
function openLearn(){if(!song)return;const secs=song.secs||chunkSecs(song);
  $('#mTitle').textContent='🎓 '+song.title+' lernen';$('#mSub').textContent='Teil für Teil: erst zusehen, dann Akkorde, dann nur Rhythmus, dann langsam zusammen, dann im Originaltempo.';
  const b=$('#mBody');b.innerHTML='';const seen={};
  secs.forEach((sec,si)=>{const key=sec.name+'#'+sec.from;
    if(seen[sec.name]&&seen[sec.name].len===sec.to-sec.from){/* Wiederholung desselben Teils kompakt */}
    seen[sec.name]={len:sec.to-sec.from};
    const chs=secChords(sec),hasCh=chs.length>0,lp=(song.lp||{})[key]||{};
    const d=document.createElement('div');d.className='lp';
    d.innerHTML='<h4></h4><div class="chs"></div><div class="steps"></div>';
    d.querySelector('h4').textContent=sec.name+'  ·  Takt '+(sec.from+1)+'–'+(sec.to+1);
    d.querySelector('.chs').textContent=hasCh?chs.slice(0,10).join(' – ')+(chs.length>10?' …':''):'Einzeltöne / Riff';
    const st=d.querySelector('.steps');
    STEPS.forEach(S=>{if(S.k==='chords'&&!hasCh)return;const bt=document.createElement('button');bt.className='chip'+(lp[S.k]>=80||(S.k==='demo'&&lp.demo)?' done':'');
      bt.textContent=S.ic+' '+S.t+(lp[S.k]&&S.k!=='demo'?' '+lp[S.k]+'%':'');bt.onclick=()=>{closeModal();goStep(sec,key,S.k);};st.appendChild(bt);});
    b.appendChild(d);});
  $('#modal').classList.add('on');}
function goStep(sec,key,k){lpCtx={key,step:k,sec};
  $('#barFrom').value=sec.from+1;$('#barTo').value=sec.to+1;$('#songLoop').checked=false;
  $('#spd').value=k==='full'?'1':k==='slow'||k==='rhy'?'0.75':'1';
  pract=k==='rhy'?'rhy':k==='chords'?'chords':'all';
  setMode(k==='chords'&&micOn?'wait':'tempo');applySong();updHud();
  if(k==='demo'){$('#spd').value='0.75';applySong();runDemo();return;}
  const hint={chords:'Akkordwechsel: Die App wartet bei jedem neuen Akkord, bis du ihn anschlägst.',rhy:'Nur Rhythmus: Saiten mit der Greifhand abdämpfen und den Pfeilen folgen. Tippe auf Start.',slow:'Langsam zusammen (75 %). Tippe auf Start.',full:'Originaltempo – los geht’s! Tippe auf Start.'}[k];
  subtitle(hint);setTimeout(()=>subtitle(''),4500);}
$('#learnBtn').onclick=openLearn;
function recordStep(pct){if(!lpCtx||src!=='song'||!song)return null;song.lp=song.lp||{};const r=song.lp[lpCtx.key]=song.lp[lpCtx.key]||{};
  if(lpCtx.step==='demo')r.demo=1;else r[lpCtx.step]=Math.max(r[lpCtx.step]||0,pct);saveSongs();
  const order=STEPS.map(s=>s.k).filter(k=>k!=='chords'||chordSegs.length||secChords(lpCtx.sec).length);const i=order.indexOf(lpCtx.step);
  return pct>=80&&i+1<order.length?order[i+1]:null;}
