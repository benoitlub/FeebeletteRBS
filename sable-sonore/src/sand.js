function createSand(canvas,space){
 const ctx=canvas.getContext('2d'), {sin,cos,PI,abs,pow}=Math,tau=2*PI;
 const less=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=()=>window.innerWidth<=760;
 let seed=3814;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const gauss=()=>1.68*(rand()+rand()+rand()+rand()-2);
 let w,h,r,dpr,outer,lines,fig,old,which='djed',change=-1e5,last=-1e5;
 function layer(width,height,paint){
  const el=document.createElement('canvas');el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
  const c=el.getContext('2d');c.scale(dpr,dpr);c.translate(width/2,height/2);
  paint(c);return el
 }
 function aura(c,x,y,size,color){
  let g=c.createRadialGradient(x,y,0,x,y,size);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
 }
 function star(c,x,y,size){
  c.save();c.translate(x,y);
  aura(c,0,0,size*2.7,'#ffb14d66');c.fillStyle='#ffedb9';c.beginPath();
  for(let j=0;j<4;j++){
   c.moveTo(0,-size);c.quadraticCurveTo(0,0,size,0);c.lineTo(0,0);c.rotate(PI/2)
  }
  c.fill();c.restore()
 }
 function field(c){
  seed=614;
  const colors=['#8cfff9','#a1bcb8','#f2ca8b'];
  for(let i=0;i<1700;i++){
   let x=(rand()-.5)*w,y=(rand()-.5)*h,a=rand();
   c.globalAlpha=pow(a,2)*.7*Math.max(0,1-pow(2*y/h,4));c.fillStyle=colors[i%3];
   c.fillRect(x,y,rand()*1.25+.4,rand()*1.25+.4)
  }
  c.globalAlpha=1;
  for(let s of [-1,1]){
   star(c,r*1.14*s,.57*r*s,3.8);star(c,r*1.47*s,-.69*r*s,2.2);
   aura(c,s*r*.84,0,r*.91,'#2cbdbb25')
  }
  aura(c,0,0,r*1.2,'#0e66683b');
 }
 function tide(c){
  seed=717;
  const span=w*.5,scale=Math.max(.56,r/218);
  c.globalCompositeOperation='lighter';
  for(let s of [-1,1]){
   c.save();c.scale(s,1);
   const env=x=>Math.min(1,Math.max(0,(x/r-.5)*2.1))*Math.min(1,(span-x)/(.5*r));
   function wave(x,b,f){
    let u=x/r;
    return r*(.19*sin(u*4.65+b*1.5+f*.9+s*.7)+.095*cos(u*6.8-b+s*2.1)+b*.18)*(.95+.22*sin(u*4))
   }
   for(let j=0;j<92;j++){
    const b=(j%46)/22.5-1,f=j<46?0:1;
    const g=c.createLinearGradient(0,0,span,0);
    g.addColorStop(0,'transparent');g.addColorStop(.8*r/span,'#62ece618');g.addColorStop((span+r*.8)/2/span,f?'#70c6cb26':'#44eee633');g.addColorStop(1,'transparent');
    c.strokeStyle=g;c.lineWidth=.5*scale;c.beginPath();
    for(let x=r*.45;x<span;x+=2)c.lineTo(x,wave(x,b,f));
    c.stroke()
   }
   for(let i=0;i<10800;i++){
    const x=r*.48+rand()*(span-r*.48),b=rand()*2-1;
    const y=wave(x,b,i%2)+r*gauss()*(.008+.06*rand()**3),l=(.4+rand()**3*1.16)*scale;
    c.globalAlpha=env(x)*(.14+rand()**2*.63);
    c.fillStyle=i%8?'#58d4ce':'#f6c37e';c.fillRect(x,y,l,l)
   }
   c.restore()
  }
 }
 function glyph(key){
  seed=6082;
  const side=r*2.44;
  return layer(side,side,c=>{
   const scale=Math.max(.40,r/221);
   c.scale(r,r);
   c.fillStyle='#061d20';c.beginPath();c.arc(0,0,.945,0,tau);c.fill();
   aura(c,0,0,1.08,'#16727652');aura(c,0,0,.76,'#e58e2d27');
   c.globalCompositeOperation='lighter';
   function ring(rad,color,width,dash=[]){
    c.strokeStyle=color;c.lineWidth=width/r;c.setLineDash(dash);c.beginPath();c.arc(0,0,rad,0,tau);c.stroke();c.setLineDash([])
   }
   ring(1,'#eeca836c',.7);ring(.968,'#acfff541',.7,[1/r,4/r]);ring(.914,'#f8cb6c70',.6);
   for(let i=0;i<120;i++){
    c.strokeStyle=i%5?'#edc57150':'#f5cb859b';c.lineWidth=(i%5?.55:1)/r;
    c.beginPath();c.moveTo(.988,0);c.lineTo(i%5?.978:.95,0);c.stroke();c.rotate(tau/120)
   }
   for(let i=0;i<8;i++){
    if(i%2===0)star(c,0,-1,.037);else{
     c.fillStyle='#f8c575';c.beginPath();c.arc(0,-1,.009,0,tau);c.fill()
    }
    c.rotate(PI/4)
   }
   // The patterns are drawn from curves, not a reconstruction of any apparatus.
   const colors=['#ffc262','#f7a94b','#fedf92','#ffca78','#ffebbb','#9beee2'];
   function dot(x,y,alpha,size,tint){
    const l=size*scale/r;
    c.globalAlpha=alpha;c.fillStyle=colors[tint];c.fillRect(x,y,l,l)
   }
   for(let j=0;j<18500;j++){
    const a=rand()*tau,k=j%3;
    const radius=k===0?.85+gauss()*.038:k===1?.753+.076*sin(12*a+sin(6*a)*2)+.052*cos(18*a)+gauss()*.018:Math.sqrt(rand())*.93;
    dot(radius*cos(a),radius*sin(a),(.09+rand()*.45)*(k===2?.55:1),.47+rand()*1.05,k===1?5:j%5)
   }
   for(let j=0;j<20200;j++){
    const t=rand(),u=rand(),s=rand()<.5?1:-1,q=t*tau;
    let x,y,b=rand(),cool=false;
    const family=SOUNDS[key].group;
    if(family==='bowl'){
     if(u<.55){
      const theta=PI*t,rad=.58+.085*b;
      x=rad*cos(theta);y=rad*sin(theta)*.82-.14
     }else{
      const k=Math.floor(b*4);x=(.62-.087*k)*cos(q);y=-.14-.145*k+.088*sin(q)
     }
     cool=u>.67
    }else if(family==='hum'){
     const rad=.5+.16*cos(6*q)+.07*b;
     x=rad*cos(q);y=rad*sin(q);
     if(u<.21){x=.115*cos(q);y=.337*sin(q);cool=true}
    }else if(family==='rose'){
     const rad=.11+.55*Math.abs(sin(q*3.5))+.06*b;
     x=rad*cos(q);y=rad*sin(q);cool=u<.37
    }else if(family==='spring'){
     const rad=.64+.08*b;
     x=rad*.73*sin(q)*(.74-.32*cos(q));y=-rad*cos(q);
     if(u<.26){x=.68*sin(q);y=.46+.12*cos(q)+b*.081;cool=true}
    }else if(family==='piano'){
     x=(t-.5)*1.38;
     const k=Math.floor(b*5);
     y=(.2+.08*k)*sin(7*x+.76*k)*cos(x*2.15);
     cool=k===1||k===4
    }else if(key==='djed'){
     if(u<.70){
      const k=Math.floor(rand()*13),v=(k+t)/13;
      const width=.125+.232*pow(sin(v*PI),.9);
      y=(v-.5)*1.43;
      x=s*width*pow(sin(t*PI),.69)*(.38+.62*pow(b,.43));
      y+=.029*sin(PI*t)*cos(3*x)+.06*sin(x*7);
     }else if(u<.88){
      y=1.42*(t-.5);x=s*(.043+.014*cos(58*y)+.015*sin(8*y))*(b+.25)
     }else{
      y=1.43*(t-.5);x=s*(.08+.39*sin(t*PI)+.028*sin(31*y)+b*.07);cool=true
     }
     x+=.045*sin(y*7)+.025*cos(y*13)
    }else if(key==='sa'){
     if(u<.67){
      const rad=.87+.22*b;
      x=rad*.48*sin(q)*(.82+.24*cos(q));y=rad*(-.268-.43*cos(q))
     }else if(u<.88){
      y=.13+.55*t;x=s*(.044+.20*t+.065*sin(t*PI))*(.62+.49*b)
     }else{y=.115+Math.floor(rand()*4)*.049+.014*cos(t*PI);x=.428*(t-.5)}
     x+=.025*sin(10*y);y+=.038*sin(x*8)
    }else if(key==='ra'){
     let rad=u<.37?.525+.052*Math.floor(rand()*4)+.011*sin(q*12):u<.55?.157+.025*Math.floor(rand()*3):u<.89?.388+.107*cos(12*q+b*.7):.073*Math.sqrt(rand());
     x=rad*cos(q);y=rad*sin(q);cool=u>.55&&u<.89
    }else{
     const rad=.34+.067*cos(q*12+2*b)+.036*b;
     x=s*(.244+rad*cos(q));y=1.31*rad*sin(q);
     if(u<.23){x=.249*sin(q)*(.7+b*.3);y=.695*cos(q)}else cool=s<0
    }
    const noise=.005+.044*rand()**3;
    dot(x+gauss()*noise,y+gauss()*noise,.25+rand()*.71,.48+1.49*rand()**2,cool?5:j%5)
   }
   c.globalAlpha=1;
   for(let i=0;i<12;i++){
    let a=rand()*tau,d=.53+rand()*.37;
    star(c,cos(a)*d,sin(a)*d,.008+.01*rand())
   }
  })
 }
 function resize(){
  let box=space.getBoundingClientRect();
  r=Math.min(box.height*.453,box.width*.439);
  w=mobile()?innerWidth:Math.min(innerWidth,2*(box.x+box.width*.5));h=box.height;
  dpr=Math.min(devicePixelRatio||1,2.25,1750/w);
  canvas.style.width=w+'px';canvas.style.height=h+'px';
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  outer=layer(w,h,field);lines=layer(w,h,tide);old=null;fig=glyph(which);last=-1e5;
  paint(performance.now(),which,0,false)
 }
 function paint(ms,key,breathing,running){
  if(!w)return;
  if(which!==key){old=fig;fig=glyph(key);which=key;change=ms;last=0;
   canvas.setAttribute('aria-label','Sable sonore · '+SOUNDS[key].label)}
  const step=less.matches?1:Math.min(1,(ms-change)/1300);
  if(ms-last<1000/(running||step<1?30:14))return;
  if(less.matches&&last>0&&step===1&&!old)return;
  last=ms;
  const t=less.matches?0:ms*.001;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  ctx.drawImage(outer,0,0,w,h);
  const drift=.016*h*sin(.82*t);
  ctx.drawImage(lines,0,drift,w,h);
  ctx.translate(w/2,h/2);
  const z=less.matches?1:running?.89+.14*breathing:.982+.009*sin(t*.71);
  ctx.scale(z,z);
  if(old&&step<1){
   ctx.save();ctx.globalAlpha=1-step;ctx.rotate(.31*step);ctx.scale(1-.12*step,1-.12*step);
   ctx.drawImage(old,-r*1.22,-r*1.22,r*2.44,r*2.44);ctx.restore()
  }else old=null;
  ctx.globalAlpha=step;ctx.rotate(-.27*(1-step));
  ctx.drawImage(fig,-r*1.22,-r*1.22,r*2.44,r*2.44);
  ctx.globalAlpha=1;
  if(!less.matches){
   const scatter=sin(step*PI);
   ctx.globalCompositeOperation='lighter';
   for(let j=0;j<560;j++){
    const a=j*6.904+t*(.024+(j%8)*.005),radius=(.81+.086*sin(.64*t+j*7.32)+.28*scatter*cos(3*j))*r;
    const size=.6+(j%5)*.23;ctx.fillStyle=j%3?'#ffc475aa':'#70dbd87d';
    ctx.fillRect(radius*cos(a),radius*sin(a),size,size)
   }
   ctx.globalCompositeOperation='source-over'
  }
 }
 resize();new ResizeObserver(resize).observe(space);less.addEventListener('change',resize);
 return paint
}
