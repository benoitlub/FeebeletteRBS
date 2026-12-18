// Run from any directory after build_v2.py.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { INTRO } from '../intro.mjs';
import { SableSession } from '../session.mjs';
import { mountV2 } from '../v2.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url));
const original = read('dist/index.html').toString();
const integrated = read('../index.html').toString();
const expected = ['bowl', 'hum', 'rose', 'spring', 'piano'];
assert.equal(INTRO.length,4);
assert.equal(typeof SableSession,'function');
assert.equal(typeof mountV2,'function');

function idsForEffects(page){
  return ['effects','wallOK','startLamp','handOn','tryHand','edgeChoices'].every(id=>page.includes('id="'+id+'"'));
}
for (const page of [original, integrated]) {
  const script = page.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(script);
  new Script(script[1]); // Parse the full offline script, including stitched modules.
  assert.doesNotMatch(page, /<(?:script|img|audio|video|source|iframe)\b[^>]*\bsrc\s*=|<link\b[^>]*stylesheet/i);
  if(page===original)assert.doesNotMatch(script[1], /getUserMedia/);
  else {
    assert.equal((script[1].match(/getUserMedia\(/g)||[]).length,1);
    assert.ok(script[1].includes("facingMode:{exact:'environment'}"));
    assert.ok(script[1].includes("audio:false"));
    assert.doesNotMatch(script[1],/MediaRecorder|ImageCapture|takePhoto\(/);
    assert.ok(idsForEffects(page));
  }
  assert.doesNotMatch(script[1], /\bimport\s+(?:\{|\()/);
  for (const font of ['cormorant','dm']) {
    assert.ok(page.includes(read('src/'+font+'.woff').toString('base64')));
  }
  for (const name of ['Cormorant','DMSans']) {
    assert.ok(page.includes(read('src/'+name+'-LICENSE.txt').toString().replace(/\r\n?/g, '\n')));
  }
  const ids = [...page.slice(0,script.index).matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [,id] of page.slice(0,script.index).matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(id),id);
  const config = ['engine','sessions'].map(n=>read('src/'+n+'.js').toString());
  for (const file of config) assert.ok(script[1].includes(file));
  const {GUIDES,SOUNDS}=Function(config.join('\n')+'\nreturn {GUIDES,SOUNDS}')();
  assert.deepEqual(Object.keys(GUIDES),expected);
  assert.equal(Object.keys(SOUNDS).length,14);
  for(const [key,guide] of Object.entries(GUIDES)){
    assert.equal(guide.duration,key==='spring'?240:300);
    assert.ok(guide.refs.length);
    assert.ok(ids.includes('i-'+guide.icon));
    for (const variant of Object.keys(guide.options)) assert.equal(SOUNDS[variant].group,key);
  }
}
assert.ok(!original.includes('mountV2()'));
assert.ok(integrated.includes('view.showModal()'));
assert.ok(integrated.includes('entrance=artwork.animate('));
assert.ok(integrated.includes('#aurora.quiet .lightFoot'));
assert.ok(!integrated.includes('if(aurora.open){paintLight(t,pattern,b);return}'));
assert.ok(integrated.includes('const v2Frame = mountV2();'));
for (const part of ['showIntro','HapticChannel','LivingGlyph','LiquidLight','EdgeLight','RotasLamp','mountEffects']) {
  assert.ok(integrated.includes('const '+part+' = (()=>{'));
}
console.log('OK · Deux lecteurs autonomes, cinq micro-séances, dix configurations, SVG, polices et modules.');
