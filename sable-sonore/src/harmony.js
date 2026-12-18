// The two scales describe a moment, never a diagnosis. No fixed "ideal" score.
const HARMONY_KEY='feebelette.harmonie.v1';
const FEELINGS={home:'En harmonie',near:'Plus proche',same:'Sans changement',away:'Plus loin'};
const MAX_NOTES=60,DAY=86400000;
function isMoment(m){
 return Array.isArray(m)&&m.length===2&&m.every(n=>Number.isInteger(n)&&n>=1&&n<=5)
}
function isNote(n){
 if(!n||!Number.isFinite(n.at)||n.at<0||n.at>8640000000000000||!isMoment(n.after))return false;
 if(n.kind==='anchor')return true;
 return n.kind==='session'&&isMoment(n.before)&&Object.hasOwn(FEELINGS,n.verdict)
   &&valid(n.settings)&&typeof n.mixed==='boolean'
}
function proximity(a,b){
 return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
}
function harmonySamples(notes,now=Date.now()){
 return notes.filter(n=>now-n.at<=90*DAY&&(n.kind==='anchor'||n.verdict==='home')).map(n=>n.after)
}
function matchMoment(notes,moment,now=Date.now()){
 const samples=harmonySamples(notes,now);
 const matches=samples.filter(m=>proximity(m,moment)===0).length;
 if(matches)return {kind:'exact',count:matches};
 const near=samples.filter(m=>proximity(m,moment)===1).length;
 return {kind:near?'near':samples.length?'new':'empty',count:near}
}
function recipe(o){return [o.auto?'auto':o.tone,o.duration,o.breath].join('/')}
function advice(notes,moment,current,now=Date.now()){
 // Compare reproducible sessions in the same or a neighbouring cell only.
 const pool=new Map();
 for(const n of notes){
  if(n.kind!=='session'||n.mixed||!n.settings.volume||now-n.at>90*DAY)continue;
  const d=proximity(n.before,moment);
  if(d>1)continue;
  const k=recipe(n.settings);
  const a=pool.get(k)||{good:0,total:0,sum:0,weight:0,latest:n.verdict,settings:n.settings,exact:0};
  const weight=(d===0?1:.5)*Math.pow(.5,Math.max(0,now-n.at)/(30*DAY));
  a.total++;a.weight+=weight;
  if(n.verdict==='home'||n.verdict==='near'){a.good++;if(d===0)a.exact++}
  a.sum+=weight*({home:1,near:.65,same:0,away:-1.35})[n.verdict];
  pool.set(k,a)
 }
 const rated=[...pool.values()].filter(a=>a.latest!=='away'&&a.good>0&&a.sum>0);
 const score=a=>a.sum/(a.weight+.8);
 rated.sort((a,b)=>score(b)-score(a));
 if(rated.length){
  const best=rated[0];
  return {source:'personal',good:best.good,total:best.total,exact:best.exact,
   settings:{...best.settings,volume:current.volume}}
 }
 const here=pool.get(recipe(current));
 if(here&&(here.latest==='away'||here.sum<=0)){
  const trials=!current.auto&&SOUNDS[current.tone].group?Object.keys(SOUNDS[current.tone].options):PATH;
  const trial=trials.map(tone=>({...current,auto:false,tone})).find(o=>!pool.has(recipe(o)));
  if(trial)return {source:'trial',settings:trial};
  return {source:'manual',settings:{...current}}
 }
 return {source:'current',settings:{...current}}
}
function readNotes(storage){
 const list=JSON.parse(storage.getItem(HARMONY_KEY)||'[]');
 return Array.isArray(list)?list.filter(isNote).sort((a,b)=>b.at-a.at).slice(0,MAX_NOTES):[]
}
