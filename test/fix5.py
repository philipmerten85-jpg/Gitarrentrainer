import sys
p=sys.argv[1];s=open(p).read()
def rep(a,b,c=1):
    global s; assert s.count(a)==c,(a[:80],s.count(a)); s=s.replace(a,b)
old="else if(r.top!==null&&!ev.wrong&&!ev.tech&&!related(r.top,ev.midi)&&pc(r.top)!==pc(ev.midi)&&(!playLvl||(r.peak||0)>=.35*playLvl)){ev.wrong=1;flash('bad');}"
new="else if(r.top!==null&&!ev.wrong&&!ev.tech&&!wrongPend&&clearWrong(r,ev)){wrongPend={i:idx,t:now};}"
rep(old,new)
# Fehlgriff erst nach 400 ms bestätigen – kommt in der Zeit der richtige Ton, war es nur ein Geräusch vor dem Anschlag
rep("let wrongCand=null,recent=[],","let wrongPend=null,wrongCand=null,recent=[],")
rep("const useOnset=()=>!$('#simpleDet').checked;",
"""const useOnset=()=>!$('#simpleDet').checked;
// Ist dieser Anschlag ein echter Fehlgriff? Nur wenn er kräftig ist, nicht vom vorigen Ton nachklingt
// (auch nicht als dessen Oberton: Oktave, Duodezime, Doppeloktave, große Terz darüber) und nicht nur einen Halbton daneben liegt
// (Bund-/Saitengeräusch beim Greifen). Mitschwingende leere Saiten (v. a. tiefes E) erzeugen sonst Schein-Töne.
function clearWrong(r,ev){const m=r.top;
  if(related(m,ev.midi)||pc(m)===pc(ev.midi))return false;
  if(ev.alts&&ev.alts.some(a=>related(m,a.midi)||pc(m)===pc(a.midi)))return false;
  if(playLvl&&(r.peak||0)<.5*playLvl)return false;
  if(Math.abs(m-ev.midi)===1&&(!playLvl||(r.peak||0)<playLvl))return false;
  const ring=recent.slice(0,3);   // eben gespielte Töne (klingen nach)
  for(const q of ring){const d=m-q;if(pc(m)===pc(q)||[12,19,24,28,31,36].includes(d))return false;}
  if((r.notes||[]).some(n=>recent.slice(0,2).some(q=>pc(n)===pc(q))))return false;
  return true;}""")
# Bestätigung im Takt-Loop (Warten-Modus, Anschlag-Erkennung)
rep("        const ringing=recent.some(m=>pc(m)===pc(ev.midi));",
"""        if(wrongPend){if(wrongPend.i!==idx)wrongPend=null;else if(now-wrongPend.t>400){const e2=events[idx];if(e2&&!e2.wrong){e2.wrong=1;flash('bad');}wrongPend=null;}}
        const ringing=recent.some(m=>pc(m)===pc(ev.midi));""")
# Grundton-Anteil des lautesten Tons mitgeben (Schein-Töne aus Obertönen mitschwingender Saiten haben keinen eigenen Grundton)
rep("const r={t:P.t,beat:P.beat,notes:weak?[]:win.map(x=>x.m),exp:ex,top:weak?null:win[0].m,peak:P.peak,weak};",
    "const r={t:P.t,beat:P.beat,notes:weak?[]:win.map(x=>x.m),exp:ex,top:weak?null:win[0].m,peak:P.peak,weak,h1:(()=>{const f=fOf(win[0].m);let mx=0;for(let h=1;h<=6;h++)mx=Math.max(mx,pk(P.acc,h*f*Math.sqrt(1+.00008*h*h)));return mx>0?pk(P.acc,f)/mx:0;})()};")
rep("  if(playLvl&&(r.peak||0)<.5*playLvl)return false;",
    "  if(playLvl&&(r.peak||0)<.5*playLvl)return false;\n  if(m>=48&&r.h1!=null&&r.h1<.25)return false;   // ab C3 muss der Grundton des falschen Tons selbst klingen")
open(p,'w').write(s)
