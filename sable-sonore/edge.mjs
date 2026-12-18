// Four independent ribbons along the physical screen edges.
// The still dust and the diffused light are rasterized only when the view changes size.
const {sin,cos,PI,pow,min,max} = Math;
const tau=2*PI;
const mint='#16edc6', ice='#bffffd', pearl='#fffbee', sun='#ffb45c';
function tile(w,h) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}
function haze(g,x,y,w,h,tint,opacity) {
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,tint);
  grad.addColorStop(.24,tint+'86');
  grad.addColorStop(.58,tint+'23');
  grad.addColorStop(1,tint+'00');
  g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha=opacity;
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
function makeStar(tint) {
  const g=tile(384,160);
  g.translate(192,80);g.globalCompositeOperation='lighter';
  haze(g,0,0,125,66,tint,.44);
  haze(g,0,0,180,4,tint,.68);
  haze(g,0,0,29,25,tint,.95);
  haze(g,0,0,5,50,pearl,.47);
  g.fillStyle=pearl;
  g.beginPath();g.moveTo(-92,0);
  g.quadraticCurveTo(-3,-1,0,-29);g.quadraticCurveTo(3,-1,92,0);
  g.quadraticCurveTo(3,1,0,29);g.quadraticCurveTo(-3,1,-92,0);g.fill();
  g.beginPath();g.arc(0,0,6,0,tau);g.fill();
  return g.canvas;
}
function sparkle(g,s,x,y,r,alpha,turn=false) {
  g.save();g.translate(x,y);
  if(turn)g.rotate(PI/2);
  g.globalAlpha=alpha;
  g.drawImage(s,-r,-r*5/12,r*2,r*5/6);
  g.restore();
}
function bank(side,depth) {
  const k=side*1.73+.22;
  return (u,phase=0) => {
    const a=phase+k;
    return depth*(.138+.076*sin(u*10+a)+.045*cos(u*18-1.6*a)+.019*sin(u*31+.8*a))
      *(.66+.34*sin(PI*u));
  };
}
function sideFrame(g,i,w,h) {
  if(i===1)g.translate(w,0);
  if(i===2)g.translate(w,h);
  if(i===3)g.translate(0,h);
  g.rotate(i*PI/2);
}

export class EdgeLight {
  constructor(canvas) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.sprites=[makeStar(mint),makeStar(sun),makeStar(ice)];
  }
  resize(w,h,dpr) {
    if(this.w===w&&this.h===h&&this.dpr===dpr)return;
    this.w=w;this.h=h;this.dpr=dpr;
    const g=tile(this.canvas.width=Math.round(w*dpr),this.canvas.height=Math.round(h*dpr));
    this.dust=g.canvas;
    g.scale(dpr,dpr);g.globalCompositeOperation='lighter';
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.last=-1;
    this.depth=min(174,max(66,min(w,h)*.217));
    const d=this.depth;
    let seed=84621;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const normal=()=>random()+random()+random()+random()-2;
    this.sides=[];
    const scale=min(1.48,max(.78,min(w,h)/460));
    for(let i=0;i<4;i++){
      const len=i%2?h:w;
      const path=bank(i,d);
      this.sides.push({len,path});
      g.save();sideFrame(g,i,w,h);
      const tint=u=>sin(u*8.6+1.7*i)>.44?sun:mint;
      // Light sources are outside the glass, their glow spills inward.
      for(let j=0;j<7;j++){
        const u=(j+.26+random()*.5)/7;
        haze(g,len*u,-d*.1,len*.36,d*(.7+random()*.75),tint(u),.095+random()*.08);
      }
      // A set of fine curved filaments fades in and out of denser grains.
      for(let j=0;j<33;j++){
        const delta=normal()*.44;
        g.lineWidth=(.28+random()*.47)*scale;
        g.globalAlpha=.024+random()*.068;
        const col=g.createLinearGradient(0,0,len,0);
        for(let l=0;l<=10;l++)col.addColorStop(l/10,l%3===0?'#99ffee00':tint(l/10));
        g.strokeStyle=col;g.beginPath();
        for(let x=0;x<=len+2;x+=2){
          const u=x/len;
          const y=path(u,delta)+d*delta*(.075+.13*sin(u*14+i))+.7*sin(u*35+j);
          g.lineTo(x,y);
        }
        g.stroke();
      }
      const n=Math.floor(len*6.9/scale);
      for(let j=0;j<n;j++){
        const u=random(),x=u*len;
        const spread=pow(random(),3);
        const y=path(u,normal()*.27)+normal()*d*(.046+.53*spread);
        const radius=(.25+pow(random(),4)*1.6)*scale;
        g.globalAlpha=(.22+.78*random())*(1-.5*spread)*(.68+.32*sin(u*19+i));
        g.fillStyle=j%3===0?pearl:j%5===0?ice:tint(u);
        g.fillRect(x,y,radius,radius);
        if(j%19===0)sparkle(g,this.sprites[j%3],x,y,(3+random()*11)*scale,.29+random()*.61);
      }
      // Stars scattered toward the centre give the frame depth.
      for(let j=0;j<len*.87;j++){
        const x=random()*len,y=d*(.13+random()**2*1.6);
        const radius=(.35+random()**3*1.1)*scale;
        g.globalAlpha=.08+random()*.48;g.fillStyle=j%3?ice:sun;
        g.fillRect(x,y,radius,radius);
        if(j%67===0)sparkle(g,this.sprites[j%3],x,y,scale*(9+14*random()),.63);
      }
      g.restore();
    }
  }
  draw(t,breath,depth='wide') {
    const still=depth==='fixed';
    const {ctx:g,w,h,depth:d}=this;
    if(!w||!h)return;
    const time=still?0:t;
    if(this.last===time&&this.mode===depth)return;
    this.last=time;this.mode=depth;
    const b=still ? .5 : depth==='soft' ? .26+.48*breath : breath;
    // Keep individual stars visible even at the trough. Only the perimeter
    // expands and contracts. Never oscillate at an audio carrier frequency.
    this.canvas.style.opacity=String(.53+.47*b);
    g.clearRect(0,0,w,h);
    g.save();g.globalCompositeOperation='lighter';
    g.globalAlpha=.7+b*.3;
    g.drawImage(this.dust,0,0,w,h);
    for(let side=0;side<4;side++){
      const {len,path}=this.sides[side];
      g.save();sideFrame(g,side,w,h);
      const direction=side%2?-1:1;
      const k=side*1.83;
      // A soft second bank of colour travels inward as the sound swells.
      const crest=d*(.26+.78*b);
      for(let j=0;j<5;j++){
        const u=(j+.5+.22*sin(k+j*3+time*.21))/5;
        haze(g,len*u,-d*.04,len*.33,crest,(j+side)%3===1?sun:mint,.05+.34*b);
      }
      for(let j=0;j<3;j++){
        // Slow outside flares and their thin reflected rays.
        const u=(j+.51+.38*sin(time*.18+k+j*2.7))/3;
        const x=len*u, power=.30+.53*b+.13*sin(time*.64+j*2.1+k);
        const col=(j+side)%3;
        haze(g,x,-3,d*1.15,d*.79,col===1?sun:mint,.28*power);
        sparkle(g,this.sprites[col],x,-1.7,d*(.59+power*1.08),power);
        sparkle(g,this.sprites[col],x,2.4,d*.78,power*.76,true);
      }
      // A few hundred individual migrating specks on each edge.
      for(let j=0;j<len*.42;j++){
        const u=(j*.61803399+direction*time*(.007+(j%8)*.001)+1024)%1;
        const x=u*len, y=path(u,.28*sin(time*.19+k))*(.82+.6*b)+d*.16*sin(47*j+time*.42)*cos(j*15.3);
        const a=.5+.5*sin(j*4.74+time*(.54+.03*(j%12)));
        g.globalAlpha=.17+.78*a*a;g.fillStyle=j%6?pearl:mint;
        g.fillRect(x,y,.9+a,.6+a);
        if(j%21===0)sparkle(g,this.sprites[j%3],x,y,d*(.09+.13*a),.38+.51*a);
      }
      // Bright heads with tapering, curved tails. No flashes or hard resets.
      const count=Math.max(2,Math.round(len/360));
      for(let j=0;j<count;j++){
        const u0=(direction*time*(.037+.003*(side%3))+j/count+.137+k+1024)%1;
        const ramp=min(1,u0*14,(1-u0)*14),phase=.23*sin(time*.29+k+j);
        const colour=(j+side)%3;
        const length=min(145,d*1.4);
        for(let l=55;l>=0;l--){
          const a=1-l/56,u=u0-direction*l*length/(56*len);
          if(u<0||u>1)continue;
          const x=len*u,y=path(u,phase)+sin(l*.49+time+j)*(1-a)*d*.04;
          const r=.38+1.38*a*a;
          g.globalAlpha=ramp*a*a*.83;g.fillStyle=colour===1?sun:ice;
          g.fillRect(x-r*1.3,y-r*.61,r*2.6,r*1.22);
          if(l%4===0)sparkle(g,this.sprites[colour],x,y,12*a,.37*ramp*a);
          if(!l)sparkle(g,this.sprites[colour],x,y,d*(.49+.18*b),ramp*.97);
        }
      }
      g.restore();
    }
    g.restore();
  }
}
