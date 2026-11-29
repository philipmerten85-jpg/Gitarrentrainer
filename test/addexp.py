import sys
p=sys.argv[1];s=open(p).read()
a="function expTargets(){const out=[];"
assert s.count(a)==1
s=s.replace(a,"function expTargets(){if(window.__expAt&&window.__t0){const ft=(performance.now()-window.__t0)/1000-.18;return window.__expAt.filter(([t,m])=>ft>t-1.2&&ft<t+.6).map(([t,m])=>({m,s:null}));}const out=[];")
open(p,'w').write(s)
