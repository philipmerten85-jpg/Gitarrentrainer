import sys
p=sys.argv[1];s=open(p).read()
a="else if(onsetMatches(r,events[idx+1])){aheadT=r.t;}"
assert s.count(a)==1
# Wechselnde Töne (5-7-5-7): der eben getroffene Ton klingt noch nach und ist zugleich der übernächste Ton.
# Sein Nachklang darf nicht als „nächster Ton schon gespielt“ zählen – sonst werden beim nächsten Anschlag zwei Töne gutgeschrieben.
s=s.replace(a,"else if(onsetMatches(r,events[idx+1])&&!(lastHitPc!==null&&pc(events[idx+1].midi)===lastHitPc)&&!recent.slice(0,2).some(m=>pc(m)===pc(events[idx+1].midi))){aheadT=r.t;}")
open(p,'w').write(s)
