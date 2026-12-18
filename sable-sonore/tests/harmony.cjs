const assert=require('node:assert/strict');
const fs=require('node:fs');
const {advice,readNotes,matchMoment,valid,START}=Function(['engine','harmony'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+'\n return {advice,readNotes,matchMoment,valid,START}')();
const day=86400000,t=Date.now(),state=[2,4],base={...START,tone:'ra',volume:12};
const note={at:t,kind:'session',before:state,after:[4,2],verdict:'home',mixed:false,settings:{...START,volume:65}};
const anchor={at:t,kind:'anchor',after:[1,1]};
const suggest=(notes,x=state)=>advice(notes,x,base,t);
assert.equal(suggest([]).source,'current');
assert.equal(matchMoment([],state).kind,'empty');
assert.equal(matchMoment([anchor,note],[1,1]).kind,'exact');
assert.equal(matchMoment([anchor,note],[4,2]).kind,'exact');
assert.equal(matchMoment([anchor,note],[4,1]).kind,'near');
assert.equal(matchMoment([anchor,note],[3,3]).kind,'new');
assert.equal(matchMoment([{...note,verdict:'near'}],note.after).kind,'empty');
assert.equal(suggest([note]).source,'personal');
assert.equal(suggest([note]).settings.volume,12);
assert.equal(suggest([note]).settings.tone,'djed');
assert.equal(suggest([note],[3,4]).source,'personal');
assert.equal(suggest([note],[4,4]).source,'current');
for(const change of [{mixed:true},{settings:{...START,volume:0}},{at:t-91*day},{verdict:'same'},{verdict:'away'}]){
 assert.notEqual(suggest([{...note,...change}]).source,'personal')
}
assert.equal(suggest([{...note,verdict:'away'},note,note,note]).source,'current');
assert.equal(suggest([{...note,settings:base,verdict:'away'}]).source,'trial');
assert.equal(suggest([{...note,settings:base},note]).settings.tone,'ra');
assert.equal(suggest([note,{...note,at:t-day,settings:base}]).settings.tone,'djed');
assert.equal(suggest([{...note,at:t-75*day},{...note,settings:base,at:t-day}]).settings.tone,'ra');
assert.equal(suggest([{...note,settings:{...START,auto:true}},{...note,settings:{...base,auto:true}}]).total,2);
assert.equal(suggest([{...note,settings:{...START,duration:30}},note]).total,1);
assert.deepEqual(readNotes({getItem:()=>JSON.stringify([{},null,note,anchor,{...note,after:[0,0]}])}),[note,anchor]);
assert.equal(readNotes({getItem:()=>JSON.stringify(Array(77).fill(note))}).length,60);
console.log("Tests du suivi, des suggestions et de la mémoire réussis.");
