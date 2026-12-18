const assert=require('node:assert/strict'),fs=require('node:fs');
const {GUIDES,SOUNDS,soundBuffer,valid,START,recipe,advice,RATE}=Function(['engine','sessions','synthesis','harmony'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n')+'\n return {GUIDES,SOUNDS,soundBuffer,valid,START,recipe,advice,RATE}')();
const ctx={createBuffer:(c,n,s)=>{let buf=[new Float32Array(n),new Float32Array(n)];return {getChannelData:k=>buf[k],duration:n/s}}};
function spectrum(a,hz,offset,length){
 let s=0,c=0;for(let i=offset;i<offset+length;i++){
  const phi=i*2*Math.PI*hz/RATE;s+=a[i]*Math.sin(phi);c+=a[i]*Math.cos(phi)
 }
 return Math.hypot(s,c)*2/length
}
const keys=Object.keys(SOUNDS).filter(n=>SOUNDS[n].group);
const config=keys.map(tone=>({...START,tone,duration:SOUNDS[tone].duration,breath:SOUNDS[tone].breath}));
assert(config.every(valid));assert.equal(new Set(config.map(recipe)).size,keys.length);
for(const o of config){
 const key=o.tone;let t=Date.now();
 const buf=soundBuffer(ctx,key);
 const single={kind:'session',verdict:'home',mixed:false,at:t,before:[2,4],after:[3,2],settings:o};
 assert.equal(advice([single],[2,4],START).settings.tone,key);
 if(!buf){assert.equal(key,'bare');continue}
 const L=buf.getChannelData(0),R=buf.getChannelData(1);
 let peak=0,sum=0;
 for(const arr of [L,R])for(const x of arr){peak=Math.max(peak,Math.abs(x));sum+=x*x}
 const rms=Math.sqrt(sum/(2*L.length));
 console.log(key,buf.duration,peak.toFixed(3),rms.toFixed(3),'boundaries',Math.abs(L[0]-L.at(-1)).toFixed(4),Date.now()-t);
 assert(Number.isFinite(rms)&&rms>.015&&peak<2);
 if(key==='bowl'){
  for(const f of [482.61,489.29,773.15,1102.56])assert(spectrum(L,f,1000,2*RATE)>.02);
  assert(buf.duration===50)
 }
 if(key==='hum'||key==='air'){
  assert(spectrum(L,329.63,0,RATE)>.06);assert(spectrum(L,246.94,4*RATE,RATE)>.06)
 }
}
