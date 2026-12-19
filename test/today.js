
// =====================================================================================
// „Heute üben“: fertige Tagesübung (ca. 22 Min) aus 5 Blöcken, wechselt täglich, mit Serie
// =====================================================================================
const DAYMS=864e5,dayNo=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/DAYMS);};
const rot=(arr,k)=>arr.length?arr[((k%arr.length)+arr.length)%arr.length]:null;
let sessTag=null;   // läuft gerade ein Block aus der Tagesübung?
function lastSong(){const id=store.get('gt-lastSong',null);return songs.find(s=>s.id===id)||songs[songs.length-1]||null;}
// nächster offener Schritt im Lernpfad des Songs
function songNext(sg){const secs=sg.secs||chunkSecs(sg);
  for(const sec of secs){const key=sec.name+'#'+sec.from,lp=(sg.lp||{})[key]||{};let hasCh=true;
    try{const ev=sg.events.filter(e=>e.bar>=sec.from&&e.bar<=sec.to);hasCh=chordTrack(ev,sg.bars).length>0;}catch(e){}
    for(const S of STEPS){if(S.k==='chords'&&!hasCh)continue;const done=S.k==='demo'?lp.demo:lp[S.k]>=80;if(!done)return {sec,key,step:S.k,label:sec.name+' · '+S.t};}}
  const sec=secs[0];return sec?{sec,key:sec.name+'#'+sec.from,step:'full',label:'Ganzer Song · Originaltempo',whole:true}:null;}
function planFor(){
  const n=dayNo(),EX=EXERCISES,pick=c=>EX.filter(e=>e.cat===c);
  const warm=rot([...pick('Technik'),...pick('Legato')],n),
        tech=null,
        strum=rot(pick('Strumming'),n),
        omcE=rot(EX.filter(e=>e.omc),n),
        sg=lastSong();
  const B=[
    {k:'warm',ic:'🔥',t:'Aufwärmen',min:3,ex:warm&&warm.name,sub:warm?warm.name:''},
    {k:'coach',ic:'🎯',t:'Technik mit dem Coach',min:5,sub:'Level '+(prof.level+1)+' · passt sich dir an'},
    {k:'strum',ic:'🥁',t:'Rhythmus',min:5,ex:strum&&strum.name,sub:strum?strum.name:''},
    {k:'omc',ic:'⏱',t:'Akkordwechsel',min:2,ex:omcE&&omcE.name,sub:omcE?omcE.name.replace('1-Minuten-Wechsel ',''):''}];
  if(sg){const nx=songNext(sg);B.push({k:'song',ic:'🎸',t:'Song: '+sg.title,min:7,song:sg.id,sub:nx?nx.label:''});}
  else{const m=rot(pick('Melodien'),n);B.push({k:'mel',ic:'🎵',t:'Melodie',min:7,ex:m&&m.name,sub:(m?m.name:'')+' · Tipp: Song importieren'});}
  return {d:today(),blocks:B.map(b=>({...b,done:false,secs:0}))};}
function getPlan(){let p=store.get('gt-today',null);if(!p||p.d!==today()){p=planFor();store.set('gt-today',p);}return p;}
function savePlan(p){store.set('gt-today',p);}
const sessDays=()=>store.get('gt-sessdays',{});
function sessStreak(){const D=sessDays(),d=new Date(),k=()=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  if(!D[k()])d.setDate(d.getDate()-1);let n=0;while(D[k()]&&n<3650){n++;d.setDate(d.getDate()-1);}return n;}
function runBlock(i){const p=getPlan(),b=p.blocks[i];if(!b)return;closeModal();lpCtx=null;
  p.cur=i;savePlan(p);sessTag={i,t0:Date.now(),k:b.k};
  if(b.k==='coach'){src='coach';show('coach');newCoachRound();updHud();todayBar();return;}
  if(b.k==='song'){const sg=songs.find(s=>s.id===b.song);if(sg){openSong(sg.id);const nx=songNext(sg);if(nx&&!nx.whole)goStep(nx.sec,nx.key,nx.step);sessTag.name=sg.title;todayBar();return;}}
  const ex=EXERCISES.find(e=>e.name===b.ex);if(!ex)return;
  curFree=ex;src='free';pract=ex.rhy?'rhy':'all';events=parseSeq(ex.seq);
  const lad=store.get('gt-exbpm',{})[ex.name];setBpm(lad||ex.bpm);setMode(ex.rhy||!micOn?'tempo':(b.k==='omc'?'wait':'wait'));reset();show('play');
  sessTag.name=ex.name;todayBar();}
function inSess(){if(!sessTag)return false;const p=getPlan();if(p.cur!==sessTag.i)return false;
  if(sessTag.k==='coach')return src==='coach';if(sessTag.k==='song')return src==='song'&&curFree&&curFree.name===sessTag.name;return src==='free'&&curFree&&curFree.name===sessTag.name;}
function fmtMin(s){const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0');}
// nach jedem Durchgang: Block abhaken, „Weiter“ anbieten
function sessAfter(){
  if(!inSess())return;const p=getPlan(),b=p.blocks[sessTag.i];const el=(Date.now()-sessTag.t0)/1000;
  b.secs=Math.max(b.secs||0,el);b.done=true;
  // im Tempo gut gelaufen → beim nächsten Mal etwas schneller (Übungen)
  if(curFree&&src==='free'&&mode==='tempo'&&!curFree.omc&&events.length){const pc=hits/events.length;const L=store.get('gt-exbpm',{});
    if(pc>=.9){L[curFree.name]=Math.round(bpm)+5;store.set('gt-exbpm',L);}}
  const next=p.blocks.findIndex((x,j)=>!x.done&&j!==sessTag.i);
  const allDone=p.blocks.every(x=>x.done);savePlan(p);
  const btns=$('#shBtns'),add=(t,fn,pri,first)=>{const bt=document.createElement('button');bt.className='chip'+(pri?' pri':'');bt.textContent=t;bt.onclick=fn;first?btns.prepend(bt):btns.appendChild(bt);};
  const left=Math.max(0,b.min*60-el);
  if(allDone&&!sessDays()[today()]){const D=sessDays();D[today()]=Math.round(p.blocks.reduce((a,x)=>a+(x.secs||0),0)/60);store.set('gt-sessdays',D);
    $('#shDet').textContent=($('#shDet').textContent?$('#shDet').textContent+' · ':'')+'🎉 Tagesübung geschafft! Serie: '+sessStreak()+' Tag'+(sessStreak()===1?'':'e');}
  else $('#shDet').textContent=($('#shDet').textContent?$('#shDet').textContent+' · ':'')+'Heute '+p.blocks.filter(x=>x.done).length+'/'+p.blocks.length+(left>20?' · noch '+Math.ceil(left/60)+' Min in diesem Block':'');
  if(next>=0){const nb=p.blocks[next];add((left>20?'':'')+'Weiter: '+nb.t+' ›',()=>{$('#sheet').classList.remove('on');runBlock(next);},true,true);}
  else add('📅 Heute',openToday,false,false);
  todayBar();}
{const f0=finish;finish=function(){f0();try{sessAfter();}catch(e){}};}
// Plan-Fenster
function weekDots(){const D=sessDays(),d=new Date(),wd=(d.getDay()+6)%7,out=[];d.setDate(d.getDate()-wd);
  for(let i=0;i<7;i++){const k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),isT=k===today();
    out.push('<div style="text-align:center;flex:1"><div style="font-size:11px;color:var(--mute)">'+['Mo','Di','Mi','Do','Fr','Sa','So'][i]+'</div><div style="margin:4px auto 0;width:24px;height:24px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:13px;'+(D[k]?'background:var(--green);color:#0f0d0c;font-weight:800':isT?'border:2px solid var(--amber)':'background:var(--card)')+'">'+(D[k]?'✓':'')+'</div></div>');d.setDate(d.getDate()+1);}
  return '<div style="display:flex;gap:4px;margin:2px 0 14px">'+out.join('')+'</div>';}
function openToday(){const p=getPlan(),tot=p.blocks.reduce((a,b)=>a+b.min,0),done=p.blocks.filter(b=>b.done).length,st=sessStreak();
  $('#mTitle').textContent='📅 Heute üben';$('#mSub').textContent='ca. '+tot+' Minuten · '+(done===p.blocks.length?'heute geschafft 🎉':done+' von '+p.blocks.length+' Blöcken')+(st?' · 🔥 '+st+' Tag'+(st===1?'':'e')+' in Folge':'');
  const m=$('#mBody');m.innerHTML=weekDots();
  p.blocks.forEach((b,i)=>{const bt=document.createElement('button');bt.className='item';
    bt.innerHTML='<span class="ic">'+(b.done?'✅':b.ic)+'</span><span><b></b><small></small></span><span class="ch" style="font-family:var(--mono);font-size:12px">'+(b.done?fmtMin(b.secs||0):b.min+' Min')+'</span>';
    bt.querySelector('b').textContent=(i+1)+'. '+b.t;bt.querySelector('small').textContent=b.sub||'';bt.onclick=()=>runBlock(i);m.appendChild(bt);});
  const nx=p.blocks.findIndex(b=>!b.done),go=document.createElement('button');go.className='btn pri';go.style.cssText='width:100%;margin-top:10px';
  go.textContent=nx<0?'✓ Fertig für heute – nochmal von vorn?':nx===0?'▶ Los geht’s':'▶ Weiter mit Block '+(nx+1);
  go.onclick=()=>{if(nx<0){p.blocks.forEach(b=>b.done=false);savePlan(p);runBlock(0);}else runBlock(nx);};m.appendChild(go);
  const tip=document.createElement('div');tip.style.cssText='font-size:12px;color:var(--mute);margin-top:10px;line-height:1.45';
  tip.textContent='Jeden Tag andere Übungen. Wenn eine Rhythmus-Übung im Tempo zu 90 % sitzt, startet sie beim nächsten Mal 5 BPM schneller. Der Song-Block macht im Lernpfad deines zuletzt geübten Songs weiter.';m.appendChild(tip);
  $('#modal').classList.add('on');}
// schmale Leiste über der Anzeige
function todayBar(){const el=$('#todayBar');if(!el)return;const p=getPlan(),done=p.blocks.filter(b=>b.done).length,all=done===p.blocks.length,st=sessStreak();
  const act=inSess();el.style.display=(src==='coach'||act)&&!(running&&!paused)?'flex':'none';
  el.innerHTML=act?'<b>📅 Heute '+(sessTag.i+1)+'/'+p.blocks.length+'</b><span>'+p.blocks[sessTag.i].t+'</span><i>Plan ›</i>'
    :all?'<b>✅ Heute geschafft</b><span>'+(st?'🔥 '+st+' Tag'+(st===1?'':'e')+' in Folge':'')+'</span><i>Plan ›</i>'
    :'<b>📅 Heute üben</b><span>'+(done?done+'/'+p.blocks.length+' erledigt':'ca. '+p.blocks.reduce((a,b)=>a+b.min,0)+' Min, fertig zusammengestellt')+(st?' · 🔥 '+st:'')+'</span><i>'+(done?'Weiter ›':'Start ›')+'</i>';}
$('#todayBar').onclick=openToday;
$('#goalChip').onclick=openToday;
{const u0=updHud;updHud=function(){u0();try{todayBar();}catch(e){}};}
{const o0=openSong;openSong=function(id){store.set('gt-lastSong',id);return o0(id);};}
todayBar();
