import json,sys
k,res,mode=sys.argv[1],sys.argv[2],sys.argv[3]
truth=json.load(open('/home/claude/h/truth.json'))[k]
r=json.load(open(res));t0=r['t0']
on=[((o['tt']-t0)/1000,o.get('top'),o.get('exp') or []) for o in r['on']]
NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','H'];nm=lambda m:NN[m%12]+str(m//12-1) if m is not None else '-'
ok=0;used=set();miss=[]
for t,m in truth:
    c=[i for i,(tt,top,ex) in enumerate(on) if abs(tt-t-0.18)<0.35 and i not in used]
    hit=[i for i in c if (on[i][1] is not None and on[i][1]%12==m%12) or (mode=='exp' and any(e%12==m%12 for e in on[i][2]))]
    if hit:ok+=1;used.add(hit[0])
    else:miss.append(f"{t:.1f}{nm(m)}")
wrong=sum(1 for i,(tt,top,ex) in enumerate(on) if i not in used and top is not None)
print(f"{k} {mode:5s} Treffer {ok:2d}/{len(truth)} ({100*ok//len(truth)}%)  sonstige Meldungen {wrong:2d}  verpasst: {' '.join(miss)}")
