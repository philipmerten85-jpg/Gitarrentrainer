import sys,re
p=sys.argv[1];s=open(p).read()
def rep(a,b,c=1):
    global s
    n=s.count(a)
    assert n==c,(a[:90],n)
    s=s.replace(a,b)
core=open('/home/claude/work/chords.js').read().split("if(typeof module")[0]
rt=open('/home/claude/work/runtime.js').read()
first=rt.split('\n')
LET=[l for l in first if l.startswith('let pract=')][0]
RHY=[l for l in first if l.startswith('const RHY_MS')][0]
rt=rt.replace(LET+'\n','').replace(RHY+'\n','')
core=core+'\n'+LET+'\n'+RHY+'\n'

# ---------- CSS ----------
rep("#fret{display:block;width:calc(100% - 20px);height:96px;margin:8px 10px 0}",
"""#fret{display:block;width:calc(100% - 20px);height:96px;margin:8px 10px 0}
.practRow{display:none;gap:8px;align-items:center;padding:8px 14px 0;overflow-x:auto;scrollbar-width:none}
.practRow.on{display:flex}.practRow::-webkit-scrollbar{display:none}
.practRow .seg button{padding:7px 10px;font-size:13px;white-space:nowrap}
.practRow .chip{padding:7px 11px;font-size:13px;white-space:nowrap;flex-shrink:0}
#sub{position:absolute;left:10px;right:10px;bottom:30px;text-align:center;font-size:15px;line-height:1.35;color:#fff;pointer-events:none;opacity:0;transition:opacity .3s}
#sub span{background:rgba(15,13,12,.86);padding:6px 10px;border-radius:10px;display:inline-block;max-width:100%}
#sub.on{opacity:1}
.chGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.chGrid button{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 4px 4px;color:var(--text)}
.chGrid canvas{width:84px;height:96px;display:block;margin:0 auto}
.lp{border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px;background:var(--card)}
.lp h4{margin:0 0 2px;font-size:15px}.lp .chs{font-size:12px;color:var(--mute);margin-bottom:6px}
.lp .steps{display:flex;flex-wrap:wrap;gap:6px}.lp .steps button{font-size:12px;padding:6px 9px}
.lp .steps button.done{border-color:#3ddc84;color:#3ddc84}""")

# ---------- HTML ----------
rep("""    <div class="ctl">
      <button class="rb" id="playBtn\"""","""    <div class="practRow" id="practRow">
      <div class="seg" id="practSeg"><button data-p="all" class="on">🎸 Alles</button><button data-p="rhy">🥁 Rhythmus</button><button data-p="chords">✋ Akkorde</button></div>
      <button class="chip" id="demoBtn">▶ Vormachen</button>
      <button class="chip" id="learnBtn">🎓 Lernen</button>
    </div>
    <div class="ctl">
      <button class="rb" id="playBtn\"""")
rep("""      <div id="count"></div>""","""      <div id="count"></div>
      <div id="sub"><span></span></div>""")
rep("""      <label class="set"><div>Notennamen über den Tabs</div>""","""      <label class="set"><div>Akkorde als Blöcke<small>Wie bei Yousician: ein farbiger Block mit Name und Schlagrichtung statt einzelner Bünde</small></div><span class="sw"><input type="checkbox" id="chordBars" checked><span></span></span></label>
      <label class="set"><div>Notennamen über den Tabs</div>""")
rep("""    <div class="sec">Eigene Tabs</div>""","""    <div class="sec">Akkorde</div>
    <button class="item" id="chLexBtn"><span class="ic">🎼</span><span><b>Akkord-Lexikon</b><small>Alle Griffe ansehen, anhören und einzeln üben</small></span><span class="ch">›</span></button>
    <div class="sec">Eigene Tabs</div>""")

# ---------- Kern: Akkorde (vor den Übungen, weil die Übungen sie benutzen) ----------
rep("// ---------- Bausteine für Übungen ----------",core+"\n// ---------- Bausteine für Übungen ----------")

# parseSeq: [Em], [Em]d:0.5, x:0.5 (gedämpft)
rep("""  for(const t of seq.trim().split(/\\s+/)){
    const r=t.match(/^r(?::([\\d.]+))?$/);if(r){beat+=r[1]?+r[1]:1;continue;}""","""  for(const t of seq.trim().split(/\\s+/)){
    const r=t.match(/^r(?::([\\d.]+))?$/);if(r){beat+=r[1]?+r[1]:1;continue;}
    const cm=t.match(/^\\[([^\\]]+)\\]([du])?(?::([\\d.]+))?$/);
    if(cm){const sh=libShape(cm[1]);const d=cm[3]?+cm[3]:1;if(sh){const ns=sh.slice().sort((a,b)=>b.midi-a.midi);
        const e=mk(ns[0].s,ns[0].f,beat,d);e.alts=ns.slice(1).map(n=>({s:n.s,f:n.f,midi:n.midi,fg:n.fg}));e.fg=ns[0].fg;e.chord=cm[1];e.dir=cm[2]||strumDir(beat,2);out.push(e);}
      beat+=d;continue;}
    const xm=t.match(/^x([du])?(?::([\\d.]+))?$/);
    if(xm){const d=xm[2]?+xm[2]:1;const e=mk(2,0,beat,d);e.mute=true;e.dir=xm[1]||strumDir(beat,2);out.push(e);beat+=d;continue;}""")

# Übungen: Akkordwechsel + Strumming
rep("const CATS=['Technik','Legato','Slides','Tonleitern','Pentatonik','Arpeggien','Saitensprünge','Rhythmus','Fingerstyle','Riffs','Melodien'];",
"""const CATS=['Akkordwechsel','Strumming','Technik','Legato','Slides','Tonleitern','Pentatonik','Arpeggien','Saitensprünge','Rhythmus','Fingerstyle','Riffs','Melodien'];
// Akkordfolge mit Schlagmuster: pat = [[Dauer,'d'|'u'|'r'],…] für einen Takt, je Akkord 'bars' Takte
function strumSeq(chords,pat,bars=1,rounds=2){const o=[];for(let k=0;k<rounds;k++)for(const c of chords)for(let b=0;b<bars;b++)for(const [d,dir] of pat)o.push(dir==='r'?'r:'+d:(c==='x'?'x':'['+c+']')+dir+':'+d);return o.join(' ');}
const PAT={
  q:[[1,'d'],[1,'d'],[1,'d'],[1,'d']],
  e:[[.5,'d'],[.5,'u'],[.5,'d'],[.5,'u'],[.5,'d'],[.5,'u'],[.5,'d'],[.5,'u']],
  folk:[[1,'d'],[.5,'d'],[1,'u'],[.5,'u'],[.5,'d'],[.5,'u']],          // ↓ ↓↑ ↑↓↑ („Old Faithful“)
  pop:[[1,'d'],[1,'d'],[.5,'d'],[.5,'u'],[.5,'d'],[.5,'u']],           // ↓ ↓ ↓↑ ↓↑
  rock:[[1,'d'],[.5,'d'],[.5,'u'],[1,'d'],[.5,'d'],[.5,'u']],          // ↓ ↓↑ ↓ ↓↑
  half:[[2,'d'],[2,'d']],
  reg:[[.5,'r'],[.5,'d'],[.5,'r'],[.5,'d'],[.5,'r'],[.5,'d'],[.5,'r'],[.5,'d']],  // nur auf „und“
  ballad:[[1,'d'],[1,'d'],[.5,'u'],[.5,'u'],[.5,'d'],[.5,'u']]};
const omc=(a,b)=>{const o=[];for(let i=0;i<40;i++)o.push('['+a+']:2','['+b+']:2');return o.join(' ');};""")
rep("""const EXERCISES=[""","""const EXERCISES=[
  // Akkordwechsel: „One Minute Changes“ (nach JustinGuitar) – eine Minute so oft wie möglich wechseln, Ziel 60
  ...[['Em','Am'],['C','G'],['G','D'],['D','A'],['A','E'],['C','Am'],['Am','Dm'],['G','Em'],['C','Fmaj7'],['D','Em'],['E','Am'],['G','C']].map(([a,b])=>
    ({cat:'Akkordwechsel',ic:'⏱',name:'1-Minuten-Wechsel '+a+' ↔ '+b,sub:'So oft wie möglich in 60 s · Ziel: 60 Wechsel',bpm:60,omc:true,seq:omc(a,b)})),
  {cat:'Akkordwechsel',ic:'🎼',name:'Pop-Folge G – D – Em – C',sub:'Je Akkord 4 Schläge',bpm:70,seq:strumSeq(['G','D','Em','C'],PAT.q)},
  {cat:'Akkordwechsel',ic:'🎼',name:'Am – F – C – G',sub:'Je Akkord 4 Schläge',bpm:70,seq:strumSeq(['Am','Fmaj7','C','G'],PAT.q)},
  {cat:'Akkordwechsel',ic:'🎼',name:'50er-Folge C – Am – F – G',sub:'Mit Fmaj7 statt Barré',bpm:70,seq:strumSeq(['C','Am','Fmaj7','G'],PAT.q)},
  {cat:'Akkordwechsel',ic:'🎼',name:'Em – C – G – D',sub:'Viele Rock-/Popsongs',bpm:75,seq:strumSeq(['Em','C','G','D'],PAT.q)},
  {cat:'Akkordwechsel',ic:'🎼',name:'Blues in A: A7 – D7 – E7',sub:'12 Takte',bpm:80,seq:['A7','A7','A7','A7','D7','D7','A7','A7','E7','D7','A7','E7'].map(c=>'['+c+']:1 ['+c+']:1 ['+c+']:1 ['+c+']:1').join(' ')},
  {cat:'Akkordwechsel',ic:'🎼',name:'Hm (Barré) im Wechsel mit G und D',sub:'Erster Barré-Griff',bpm:60,seq:strumSeq(['D','Hm','G','A'],PAT.half)},
  // Strumming: nur Rhythmus (gedämpft) und mit Akkorden
  {cat:'Strumming',ic:'🥁',name:'Viertel gedämpft ↓ ↓ ↓ ↓',sub:'Saiten mit der Greifhand abdämpfen, nur Rhythmus',bpm:70,rhy:true,seq:strumSeq(['x'],PAT.q,4,1)},
  {cat:'Strumming',ic:'🥁',name:'Achtel gedämpft ↓↑↓↑',sub:'Hand pendelt gleichmäßig weiter',bpm:65,rhy:true,seq:strumSeq(['x'],PAT.e,4,1)},
  {cat:'Strumming',ic:'🥁',name:'Folk-Muster ↓ ↓↑ ↑↓↑ gedämpft',sub:'Das wichtigste Muster überhaupt – erst nur Rhythmus',bpm:60,rhy:true,seq:strumSeq(['x'],PAT.folk,4,1)},
  {cat:'Strumming',ic:'🎸',name:'Folk-Muster mit G – C – D – Em',sub:'↓ ↓↑ ↑↓↑ · je Akkord 1 Takt',bpm:65,rhy:true,seq:strumSeq(['G','C','D','Em'],PAT.folk)},
  {cat:'Strumming',ic:'🎸',name:'Pop-Muster ↓ ↓ ↓↑ ↓↑ mit Am – F – C – G',sub:'Je Akkord 1 Takt',bpm:70,rhy:true,seq:strumSeq(['Am','Fmaj7','C','G'],PAT.pop)},
  {cat:'Strumming',ic:'🎸',name:'Rock-Muster ↓ ↓↑ ↓ ↓↑ mit E – A – D',sub:'Je Akkord 2 Takte',bpm:80,rhy:true,seq:strumSeq(['E','A','D','A'],PAT.rock,2,1)},
  {cat:'Strumming',ic:'🎸',name:'Balladen-Muster mit C – G – Am – F',sub:'↓ ↓ ↑↑ ↓↑',bpm:66,rhy:true,seq:strumSeq(['C','G','Am','Fmaj7'],PAT.ballad)},
  {cat:'Strumming',ic:'🎸',name:'Achtel durchgehend mit Em – C – G – D',sub:'Gleichmäßig ↓↑ – Lautstärke halten',bpm:70,rhy:true,seq:strumSeq(['Em','C','G','D'],PAT.e)},
  {cat:'Strumming',ic:'🌴',name:'Offbeat (Reggae) nur auf „und“',sub:'Mit Am – Dm · zählen: 1 UND 2 UND',bpm:80,rhy:true,seq:strumSeq(['Am','Dm'],PAT.reg,2,2)},""")

# Übungs-Klick: Flags übernehmen
rep("""      b.onclick=()=>{curFree=ex;src='free';events=parseSeq(ex.seq);setBpm(ex.bpm);setMode(micOn?'wait':'tempo');reset();show('play');};lib.appendChild(b);});""",
"""      b.onclick=()=>{curFree=ex;src='free';pract=ex.rhy?'rhy':'all';events=parseSeq(ex.seq);setBpm(ex.bpm);setMode(ex.rhy||!micOn?'tempo':'wait');reset();show('play');};lib.appendChild(b);});""")
rep("""      const n=parseSeq(ex.seq).length,b=document.createElement('button');b.className='item';
      b.innerHTML='<span class="ic">'+ex.ic+'</span><span><b>'+ex.name+'</b><small>'+ex.sub+' · '+n+' Töne · '+ex.bpm+' BPM</small></span><span class="ch">›</span>';""",
"""      const n=parseSeq(ex.seq).length,b=document.createElement('button');b.className='item';
      b.innerHTML='<span class="ic">'+ex.ic+'</span><span><b>'+ex.name+'</b><small>'+ex.sub+(ex.omc?'':' · '+n+(ex.rhy?' Anschläge':' Töne')+' · '+ex.bpm+' BPM')+'</small></span><span class="ch">›</span>';""")

# ---------- reset(): Akkord-Spur berechnen, Übungsart anwenden ----------
rep("function reset(){\n","function reset(){\n  applyPract();\n")

# draw(): Platz für die Akkord-Spur
rep("const sm=H<240,top=sm?30:Math.max(44,H*.15),","const sm=H<240,hasCh=chordSegs.length>0&&pract!=='rhy'||pract==='rhy',top=(sm?30:Math.max(44,H*.15))+(hasCh?(sm?18:30):0),")
# Notennamen nicht bei Akkord-Blöcken
rep("    if(names){cx.fillStyle=cur?'#ffffff':'rgba(214,204,194,.85)';","    if(names&&!(ev.alts&&ev.alts.length>=2&&$('#chordBars').checked)&&!ev.mute){cx.fillStyle=cur?'#ffffff':'rgba(214,204,194,.85)';")
# Gem-Zeichnung: Akkord-Block / Rhythmus-Pfeil
rep("    gem(ev,y);if(ev.alts)for(const a of ev.alts)gem(a,Y(a.s));",
"""    if(pract==='rhy'||ev.mute){drawStrum(ev,x,Y,top,bot,nh,cur,i);continue;}
    if(ev.alts&&ev.alts.length>=2&&$('#chordBars').checked){drawChordBlock(ev,x,Y,nh,cur,i);continue;}
    gem(ev,y);if(ev.alts)for(const a of ev.alts)gem(a,Y(a.s));""")
# Akkord-Spur und Timing-Anzeige nach dem Zeichnen der Bünde (vor dem Saitennamen-Streifen)
rep("  cx.fillStyle='#1d1916';cx.fillRect(0,0,28,H);cx.strokeStyle='#3a322b';",
"""  drawChordLane(X,W,top,nh,sm,ppb);drawTiming(px,top,bot);
  cx.fillStyle='#1d1916';cx.fillRect(0,0,28,H);cx.strokeStyle='#3a322b';""")
# Gem-Schleife: im Rhythmus-Modus keine Saitenlinien-Bünde (Linien bleiben)
# Fretboard: Griffbilder statt Griffbrett, wenn Akkorde da sind
rep("function drawFret(){\n  if(!fv.offsetParent)return;\n  const r=fit(fv,fx),W=r.width,H=r.height;fx.clearRect(0,0,W,H);",
"function drawFret(){\n  if(!fv.offsetParent)return;\n  const r=fit(fv,fx),W=r.width,H=r.height;fx.clearRect(0,0,W,H);\n  if(chordSegs.length&&pract!=='rhy'){drawChordPanel(W,H);return;}")

# Rhythmus-Anschläge mitschreiben (jeder Anschlag, auch gedämpft)
rep("  if(on){lastOn=now;lastOnsetT=now;lastOnsetBeat=curBeat();onsetFlag=true;",
    "  if(on){lastOn=now;lastOnsetT=now;lastOnsetBeat=curBeat();onsetFlag=true;rLog.push({beat:curBeat()-micLat/1000*bpm/60,t:now});if(rLog.length>48)rLog.shift();")

# Tempo-Auswertung: Rhythmus nur nach Zeitpunkt, Vormachen spielt selbst
rep("""        const ev=events[i];if(ev.state!=='pending')continue;
        const wo=ev.beat-.45,wc=ev.beat+Math.min(.7,Math.max(.35,ev.dur*.85));
        if(b<wo)break;""","""        const ev=events[i];if(ev.state!=='pending')continue;
        if(demo){if(b>=ev.beat){ev.state='hit';strumEv(ev);idx=i+1;updHud();continue;}break;}
        const rw=RHY_MS/1000*bpm/60,rhy=pract==='rhy';
        const wo=rhy?ev.beat-rw-.02:ev.beat-.45,wc=rhy?ev.beat+rw:ev.beat+Math.min(.7,Math.max(.35,ev.dur*.85));
        if(b<wo)break;""")
rep("""          if(useOnset()){const r=onLog.find(r=>!r.used&&r.beat>=wo-.1&&r.beat<=wc&&onsetMatches(r,ev));""",
"""          if(rhy){const r=rLog.find(r=>!r.used&&Math.abs(r.beat-ev.beat)<=rw);if(r){r.used=true;ok=true;ev.off=Math.round((r.beat-ev.beat)*60000/bpm);noteOff(ev.off);}}
          else if(useOnset()){const r=onLog.find(r=>!r.used&&r.beat>=wo-.1&&r.beat<=wc&&onsetMatches(r,ev));""")
# ohne Mikro beim Vormachen nicht „pass“ setzen – demo vorher behandelt; Ende
rep("      const last=events[events.length-1];if(!last||b>last.beat+last.dur+1)finish();",
    "      const last=events[events.length-1];if(!last||b>last.beat+last.dur+(demo?1.5:1))finish();")
# Warten-Modus: Ein-Minuten-Wechsel nach 60 s beenden
rep("    if(mode==='wait'){\n      const ev=events[idx];","    if(mode==='wait'){\n      if(curFree&&curFree.omc&&src==='free'&&omcT&&now-omcT>60000){finish();requestAnimationFrame(tick);return;}\n      const ev=events[idx];")
# start(): Timer für 1-Minuten-Wechsel
rep("    else{curStart=performance.now();if(events[idx]&&$('#autoPlay').checked)pluck(events[idx].midi);}",
    "    else{curStart=performance.now();if(curFree&&curFree.omc&&src==='free'&&!omcT)omcT=performance.now();if(events[idx]&&$('#autoPlay').checked)pluck(events[idx].midi);}")

# finish(): Vormachen / Rhythmus / 1-Minuten-Wechsel
rep("""  finished=true;running=false;keepAwake(false);$('#startBtn').textContent='▶ Weiter';
  const btns=$('#shBtns');btns.innerHTML='';
  const add=(t,fn,pri)=>{const b=document.createElement('button');b.className='chip'+(pri?' pri':'');b.textContent=t;b.onclick=fn;btns.appendChild(b);};""",
"""  finished=true;running=false;keepAwake(false);$('#startBtn').textContent='▶ Weiter';
  const btns=$('#shBtns');btns.innerHTML='';
  const add=(t,fn,pri)=>{const b=document.createElement('button');b.className='chip'+(pri?' pri':'');b.textContent=t;b.onclick=fn;btns.appendChild(b);};
  if(demo){demo=false;subtitle('');$('#shRes').textContent='Jetzt du!';$('#shRes').style.color='var(--amber)';
    $('#shMsg').textContent='Spiel es nach – am besten Schritt für Schritt:';$('#shDet').textContent='';
    add('🥁 Erst Rhythmus',()=>{setPract('rhy');start();},true);if(chordSegs.length||baseEv.some(e=>e.alts&&e.alts.length>=2))add('✋ Akkordwechsel',()=>{setPract('chords');start();});add('🎸 Alles zusammen',()=>{setPract('all');start();});add('▶ Nochmal ansehen',()=>runDemo());
    $('#sheet').classList.add('on');updHud();return;}
  if(curFree&&curFree.omc&&src==='free'){const ch=Math.max(0,hits-1),secs=omcT?Math.min(60,(performance.now()-omcT)/1000):60;omcT=0;
    const best=store.get('gt-omc',{}),k=curFree.name,pb=best[k]||0;if(ch>pb){best[k]=ch;store.set('gt-omc',best);}
    $('#shRes').textContent=ch+' Wechsel';$('#shRes').style.color=ch>=60?'var(--green)':'var(--amber)';
    $('#shMsg').textContent=(secs<59?'in '+Math.round(secs)+' s · ':'')+(ch>=60?'Ziel erreicht! 🎉':'Ziel: 60 pro Minute')+(pb?' · Bestwert '+Math.max(pb,ch):'');
    $('#shDet').textContent=ch>pb&&pb?'Neuer Bestwert (+'+(ch-pb)+')':'Tipp: nicht schneller greifen, sondern alle Finger gleichzeitig setzen.';
    add('Nochmal',()=>{reset();start();},true);$('#sheet').classList.add('on');updHud();return;}""")
rep("""    const wr=events.filter(e=>e.wrong).length;$('#shDet').textContent=mode==='tempo'?bpm+' BPM':(micOn?(wr?wr+' Ton'+(wr>1?'e':'')+' mit Fehlgriff':'keine Fehlgriffe'):'');""",
"""    const wr=events.filter(e=>e.wrong).length;$('#shDet').textContent=mode==='tempo'?Math.round(bpm)+' BPM':(micOn?(wr?wr+' Ton'+(wr>1?'e':'')+' mit Fehlgriff':'keine Fehlgriffe'):'');
    if(pract==='rhy'&&micOn){$('#shMsg').textContent=hits+' von '+events.length+' Anschlägen im Takt';$('#shDet').textContent=timingSummary();}""")

# updHud: Zeile einblenden
rep("  $('#songCtl').classList.toggle('on',src==='song');","  $('#songCtl').classList.toggle('on',src==='song');\n  $('#practRow').classList.toggle('on',src!=='coach');$('#learnBtn').style.display=src==='song'?'':'none';\n  document.querySelectorAll('#practSeg button').forEach(b=>{b.classList.toggle('on',b.dataset.p===pract);if(b.dataset.p==='chords')b.style.display=chordSegs.length||(baseEv||[]).some(e=>e.alts&&e.alts.length>=2)?'':'none';});")

# Songs: beim Öffnen Übungsart zurücksetzen und Abschnitte nachladen
rep("  curFree={name:song.title};src='song';","  curFree={name:song.title};src='song';pract='all';ensureSecs(song);")
# makeSong: Abschnitte gleich beim Import
rep("    tracks:tracks.map(t=>({i:t.i,name:t.name,notes:t.notes})),bpm:c.bpm,","    secs:secsOf(score,c),tracks:tracks.map(t=>({i:t.i,name:t.name,notes:t.notes})),bpm:c.bpm,")
rep("  return {bpm:Math.round(ref),bars,nos,events:ev,tuning:tun,tuningStd};","  return {bpm:Math.round(ref),bars,nos,events:ev,tuning:tun,tuningStd,order};")
rep("requestAnimationFrame(tick);\n})();\n</script>",rt+"\nrequestAnimationFrame(tick);\n})();\n</script>")
# Lernpfad-Fortschritt am Ende jedes Durchgangs
rep("  $('#sheet').classList.add('on');updHud();renderMe();}","  if(src!=='coach'&&lpCtx){const pc2=events.length?Math.round(hits/events.length*100):0,nx=recordStep(pc2);add('🎓 Lernpfad',openLearn);if(nx){const S=STEPS.find(q=>q.k===nx);add('Weiter: '+S.t+' ›',()=>goStep(lpCtx.sec,lpCtx.key,nx),true);btns.prepend(btns.lastChild);}}\n  $('#sheet').classList.add('on');updHud();renderMe();}")
rep("  if(demo){demo=false;subtitle('');$('#shRes').textContent='Jetzt du!';","  if(demo){demo=false;subtitle('');const nx=lpCtx?recordStep(100):null;if(nx){const S=STEPS.find(q=>q.k===nx);add('Weiter: '+S.t+' ›',()=>goStep(lpCtx.sec,lpCtx.key,nx),true);}$('#shRes').textContent='Jetzt du!';")
open(p,'w').write(s)
print('ok')
