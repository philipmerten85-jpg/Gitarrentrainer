// ---------- Akkorde: Namen erkennen, Griffbilder, Schlagrichtung, Akkord-Spur ----------
// Saiten im Griff-String: tiefe E → hohe e (wie in Akkordbüchern), x = nicht anschlagen. Finger: 0 = leer, 1 Zeige … 4 kleiner Finger
const RN=['C','C#','D','Eb','E','F','F#','G','Ab','A','B','H'];
const CHORD_LIB={
  'C':['x32010','032010'],'Cadd9':['x32033','021034'],'Cmaj7':['x32000','032000'],'C7':['x32310','032410'],
  'D':['xx0232','000132'],'Dm':['xx0231','000231'],'D7':['xx0212','000213'],'Dsus2':['xx0230','000130'],'Dsus4':['xx0233','000134'],'Dm7':['xx0211','000211'],
  'E':['022100','023100'],'Em':['022000','023000'],'E7':['020100','020100'],'Em7':['022030','023040'],'Esus4':['022200','023400'],
  'F':['133211','134211'],'Fmaj7':['xx3210','003210'],'Fm':['133111','134111'],
  'G':['320003','210003'],'G7':['320001','320001'],'G5':['355xxx','134000'],
  'A':['x02220','001230'],'Am':['x02210','002310'],'A7':['x02020','002030'],'Am7':['x02010','002010'],'Asus2':['x02200','001200'],'Asus4':['x02230','001240'],
  'H7':['x21202','021304'],'Hm':['x24432','013421'],'F#m':['244222','134111'],'B':['x13331','012341'],'C#m':['x46654','013421'],'Gm':['355333','134111'],
  'E5':['022xxx','013000'],'A5':['x022xx','001200'],'D5':['xx023x','000130']
};
const QUAL=[['',[0,4,7]],['m',[0,3,7]],['7',[0,4,7,10]],['m7',[0,3,7,10]],['maj7',[0,4,7,11]],['sus2',[0,2,7]],['sus4',[0,5,7]],
  ['5',[0,7]],['add9',[0,2,4,7]],['6',[0,4,7,9]],['m6',[0,3,7,9]],['dim',[0,3,6]],['7sus4',[0,5,7,10]],['aug',[0,4,8]]];
// Name aus Tonklassen + tiefstem Ton (Bass)
function nameChord(pcs,bass){
  const P=new Set(pcs);if(P.size<2)return null;let best=null;
  for(let r=0;r<12;r++){if(!P.has(r))continue;
    for(const [q,iv] of QUAL){const T=iv.map(i=>(r+i)%12);
      const hit=T.filter(t=>P.has(t)).length,miss=T.length-hit,extra=[...P].filter(p=>!T.includes(p)).length;
      if(miss>1||(miss===1&&!(q===''||q==='m'||q==='7'||q==='m7')))continue;   // nur die Quinte darf fehlen
      if(miss===1&&!P.has((r+7)%12)&&T.length===3)continue;
      const thirdMissing=(q===''||q==='m')&&!P.has(T[1]);if(thirdMissing)continue;
      let sc=hit*2-miss*2.5-extra*2.2+(r===bass?1.6:0)-(T.length-3)*.35-(q==='5'?.8:0)-(q==='aug'||q==='dim'?.6:0);
      if(!best||sc>best.sc)best={sc,root:r,q,name:RN[r]+q,extra,miss};}}
  return best;}
const simpleName=c=>String(c||'').replace(/add9$/,'').replace(/^([A-H][#b]?m?)6$/,'$1');
const longName=c=>{if(!c)return '';const m=c.match(/^([A-H][#b]?)(.*)$/);if(!m)return c;const r={'Eb':'Es','Ab':'As','B':'B','C#':'Cis','F#':'Fis','G#':'Gis'}[m[1]]||m[1];
  const q={'':'-Dur','m':'-Moll','7':'7','m7':'-Moll 7','maj7':' maj7','sus2':' sus2','sus4':' sus4','5':'5 (Powerchord)','add9':' add9','6':'6','m6':'-Moll 6','dim':' vermindert','7sus4':'7 sus4','aug':' übermäßig'}[m[2]];return r+(q!==undefined?q:m[2]);};
// Farbe je Grundton (wie bei Yousician: Nachbar-Akkorde gut unterscheidbar)
const CCOL=['#e8604c','#e07a3c','#f2a541','#d9c13a','#8bcf4a','#3fc47a','#33bfa8','#38a9d9','#4f84e8','#7a6ff0','#a865e0','#d45aa8'];
const chordCol=name=>{const c=nameChord?null:null;const m=String(name||'').match(/^([A-H][#b]?)/);const i=m?RN.indexOf(m[1]):-1;return i>=0?CCOL[(i*7)%12]:'#8a7d70';};
// Griff aus dem Lexikon in Noten umrechnen (s: 0 = hohe e … 5 = tiefe E)
function libShape(name){const L=CHORD_LIB[name];if(!L)return null;const fr=L[0].split(''),fg=L[1].split('');
  const out=[];for(let i=0;i<6;i++){if(fr[i]==='x')continue;const s=5-i,f=+fr[i];out.push({s,f,midi:[64,59,55,50,45,40][s]+f,fg:+fg[i]});}return out;}
// Schlagrichtung aus der Position im Takt: auf dem Schlag ab, dazwischen auf (bei Sechzehnteln: gerade Sechzehntel ab, ungerade auf)
function strumDir(beat,grid){const x=grid===4?Math.round(beat*4):Math.round(beat*2);return x%2===0?'d':'u';}
// Akkord-Spur eines Stücks: Abschnitte mit Name, Griff, Start/Ende (in Schlägen)
const fam0=n=>{const m=String(n).match(/^([A-H][#b]?)(.*)$/);if(!m)return n;const q=m[2];return m[1]+(/^m(?!aj)/.test(q)?'m':'');};
function chordTrack(evs,bars){
  if(!evs||!evs.length)return [];
  const isCh=e=>e.alts&&e.alts.length>=2;
  const nChord=evs.filter(isCh).length;
  // 16tel-Raster, wenn Akkordanschläge auf .25/.75 liegen
  const sixteenth=evs.some(e=>isCh(e)&&Math.abs(e.beat*2-Math.round(e.beat*2))>.1);
  const grid=sixteenth?4:2;
  const segs=[];const push=(b0,b1,pcs,bass,shape,ev)=>{const c=nameChord(pcs,bass);if(!c)return;
    const L=segs[segs.length-1];
    if(L&&L.name===c.name&&b0-L.b1<2.01){L.b1=Math.max(L.b1,b1);if(ev)L.evs.push(ev);if(shape&&shape.length>(L.shape||[]).length)L.shape=shape;return;}
    segs.push({name:c.name,b0,b1,shape,evs:ev?[ev]:[]});};
  // Je halben Takt (2 Schläge): Akkordanschläge einzeln benennen und nach Dauer abstimmen;
  // ohne Akkordanschläge (Zupfmuster/Arpeggio) alle Töne des Fensters zusammen benennen
  let w0=null,win=[];
  const flush=()=>{if(!win.length)return;const ch=win.filter(isCh);let pick=null;
    if(ch.length){const vote={};
      for(const e of ch){const ns=[e,...e.alts];e.dir=e.dir||strumDir(e.beat,grid);
        const c=nameChord(ns.map(n=>((n.midi%12)+12)%12),Math.min(...ns.map(n=>n.midi))%12);if(!c)continue;
        const k=c.name;(vote[k]=vote[k]||{w:0,e:null,n:0}).w+=Math.min(2,e.dur)+.3;vote[k].n++;if(!vote[k].e||ns.length>vote[k].e.alts.length+1)vote[k].e=e;}
      // Varianten desselben Grundakkords (Am / Am7) zusammenfassen: die häufigste gewinnt
      const ks=Object.keys(vote).sort((x,y)=>vote[y].w-vote[x].w);
      if(ks.length){const k=ks[0],e=vote[k].e,ns=[e,...e.alts];pick={name:k,shape:ns.map(n=>({s:n.s,f:n.f,midi:n.midi}))};}}
    if(!pick){const acc=[];win.forEach(e=>acc.push(e,...(e.alts||[])));const pcs=[...new Set(acc.map(n=>((n.midi%12)+12)%12))];
      // Zupfmuster: zweite Takthälfte gehört meist zum selben Akkord – passt sie mit der ersten zusammen, keinen neuen Akkord erfinden
      const L=segs[segs.length-1];
      if(L&&L.arp&&w0-L.b1<.01&&L.pcs){const all=[...new Set([...L.pcs,...pcs])],c2=nameChord(all,L.bass);
        const own=nameChord(pcs,Math.min(...acc.map(n=>n.midi))%12);
        if(c2&&fam0(c2.name)===fam0(L.name)&&!(own&&pcs.length>=3&&own.extra===0&&own.miss===0&&fam0(own.name)!==fam0(L.name))){L.b1=wEnd||w0+2;L.evs.push(...win);win=[];return;}}
      if(pcs.length>=3){const c=nameChord(pcs,Math.min(...acc.map(n=>n.midi))%12);
        if(c){const by={};acc.forEach(n=>{if(!(n.s in by)||n.midi<by[n.s].midi)by[n.s]=n;});pick={name:c.name,arp:true,pcs,bass:Math.min(...acc.map(n=>n.midi))%12,shape:Object.values(by).map(n=>({s:n.s,f:n.f,midi:n.midi}))};}}}
    if(pick){const L=segs[segs.length-1],b0=Math.max(w0,win[0].beat),b1=wEnd||w0+2;
      if(L&&L.name===pick.name&&b0-L.b1<2.01){L.b1=b1;L.evs.push(...win);}
      else segs.push({name:pick.name,b0,b1,shape:pick.shape,evs:[...win],arp:pick.arp,pcs:pick.pcs,bass:pick.bass});}
    win=[];};
  // Fenster = halber Takt (echte Taktgrenzen, auch 3/4 und 6/8)
  const B=bars&&bars.length?bars:null;let bi=0,wEnd=0;
  const winOf=b=>{if(!B){const w=Math.floor(b/2+1e-6)*2;return [w,w+2];}
    while(bi+1<B.length&&B[bi+1]<=b+1e-6)bi++;while(bi>0&&B[bi]>b+1e-6)bi--;
    const bs=B[bi],be=bi+1<B.length?B[bi+1]:bs+4,h=(be-bs)/2;return b<bs+h-1e-6?[bs,bs+h]:[bs+h,be];};
  for(const e of evs){if(isCh(e))e.dir=e.dir||strumDir(e.beat,grid);const [w,we]=winOf(e.beat);if(w!==w0){flush();w0=w;wEnd=we;}win.push(e);}
  flush();
  // Lücken (Pausen > 1 Takt) nicht überbrücken; Akkord gilt bis zum nächsten
  void push;
  // Varianten desselben Grundakkords hintereinander (Am → Am7, C → Cmaj7/Cadd9, D → Dsus4) zu einem Block zusammenfassen
  const fam=n=>{const m=String(n).match(/^([A-H][#b]?)(.*)$/);if(!m)return n;const q=m[2];return m[1]+(/^m(?!aj)/.test(q)?'m':q==='5'?'5':q==='dim'?'dim':'');};
  for(let i=1;i<segs.length;i++){const a=segs[i-1],b=segs[i];
    if(fam(a.name)===fam(b.name)&&b.b0-a.b1<.01){const keep=a.name.length<=b.name.length?a:b;a.name=keep.name;a.shape=keep.shape;a.b1=b.b1;a.evs.push(...b.evs);segs.splice(i,1);i--;}}
  // sehr kurze Einsprengsel (Durchgangstöne) dem Vorgänger zuschlagen
  for(let i=1;i<segs.length;i++)if(segs[i].b1-segs[i].b0<.6&&segs[i].evs.length<=1){segs[i-1].b1=segs[i].b1;segs.splice(i,1);i--;}
  for(let i=0;i+1<segs.length;i++)segs[i].b1=Math.max(segs[i].b1,segs[i+1].b0);
  segs.forEach(s=>{s.disp=simpleName(s.name);s.lib=libShape(s.disp)||libShape(s.name);s.long=longName(s.disp);});
  segs.grid=grid;return segs;}
// Griff für Anzeige: bevorzugt das Lexikon (mit Fingern), sonst die Töne aus dem Stück
function shapeFor(seg){return seg.lib||seg.shape||[];}
// Welche Finger bleiben beim Wechsel liegen? (gleiche Saite, gleicher Bund, gleicher Finger)
function changeTip(a,b){const A=libShape(a),B=libShape(b);if(!A||!B)return '';
  const FN=['','Zeigefinger','Mittelfinger','Ringfinger','kleiner Finger'];
  const keep=A.filter(x=>x.fg&&B.some(y=>y.s===x.s&&y.f===x.f&&y.fg===x.fg)).map(x=>FN[x.fg]);
  const slide=A.filter(x=>x.fg&&B.some(y=>y.fg===x.fg&&y.s===x.s&&y.f!==x.f)).map(x=>FN[x.fg]);
  if(keep.length)return keep.join(' und ')+(keep.length>1?' bleiben':' bleibt')+' liegen.';
  const same=A.filter(x=>x.fg).every(x=>B.some(y=>y.fg===x.fg&&y.f===x.f&&Math.abs(y.s-x.s)===1));
  if(same&&A.filter(x=>x.fg).length>=2)return 'Gleiche Form – alle Finger rutschen gemeinsam eine Saite weiter.';
  if(slide.length)return slide.join(' und ')+' bleib'+(slide.length>1?'en':'t')+' auf der Saite und rutsch'+(slide.length>1?'en':'t')+' nur.';
  return '';}
if(typeof module!=='undefined')module.exports={simpleName,nameChord,chordTrack,libShape,changeTip,longName,CHORD_LIB,strumDir};
