import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import http from 'node:http';
const dir=await mkdtemp(join(tmpdir(),'rbs-browser-'));
const server=http.createServer(async(req,res)=>{if(req.url!=='/'){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':'text/html'}).end(await readFile(new URL('../../index.html',import.meta.url)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=spawn(process.env.CHROMIUM || 'chromium',['--headless','--no-sandbox','--disable-dev-shm-usage','--mute-audio','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let socket;
try{
  let port;
  for(let i=0;i<200;i++){try{port=Number((await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{await sleep(100)}}
  const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
  let id=0;const pending=new Map(),errors=[];
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text)};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}))});
  const evaluate=async (expression,userGesture=false)=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  async function waitFor(fn,label){const end=Date.now()+15000;while(Date.now()<end){try{if(await fn())return}catch{}await sleep(100)}throw Error('Timeout '+label)}
  await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__cameraRequests=[];window.__gains=[];
    if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async constraints=>{window.__cameraRequests.push(constraints);throw new DOMException('Denied by QA','NotAllowedError')}});
    const old=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(value,...args){window.__gains.push(value);return old.call(this,value,...args)};
  `});
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await waitFor(()=>evaluate("document.readyState==='complete' && document.querySelector('#play')!==null"),'app loaded');
  await sleep(600);
  assert.equal(await evaluate('window.__cameraRequests.length'),0);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.volume')).display!=='none'"),true);
  assert.equal(await evaluate("document.querySelector('#level').value"),'25');
  await evaluate("[...document.querySelectorAll('dialog[open] button')].find(x=>x.textContent==='Passer')?.click()",true);
  await waitFor(()=>evaluate("document.querySelector('dialog[open]')===null"),'intro dismissed');
  await evaluate("document.querySelector('#play').click()",true);
  await waitFor(()=>evaluate("window.__gains.length>0"),'actual WebAudio gain');
  assert.ok(await evaluate("window.__gains.includes(0.24*(.25)**1.35)"));
  await waitFor(()=>evaluate("document.querySelector('#aurora').open"),'immersion');
  await waitFor(()=>evaluate("window.__cameraRequests.length===1"),'consented camera request stub');
  assert.deepEqual(await evaluate('window.__cameraRequests[0].audio'),false);
  await evaluate("document.querySelector('#aurora').close()");
  await evaluate("document.querySelector('#level').value=50;document.querySelector('#level').dispatchEvent(new Event('input',{bubbles:true}))");
  assert.ok(await evaluate("window.__gains.includes(.24*(.5)**1.35)"));
  await evaluate("document.querySelector('#mute').click()");
  assert.equal(await evaluate("window.__gains.at(-1)"),0);
  assert.equal(await evaluate("document.querySelector('#level').value"),'0');
  await evaluate("document.querySelector('#mute').click()");
  assert.equal(await evaluate("window.__gains.at(-1)"),.24*(.5)**1.35);
  await evaluate("document.querySelector('#stop').click()");
  assert.deepEqual(errors,[]);
  console.log('Chromium portrait 390x844 OK: no landing camera request; permission simulated only in immersion; real WebAudio gain at 25%, 50%, mute zero, unmute; no runtime errors.');
}finally{socket?.close();browser.kill();server.close();await sleep(300);await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
