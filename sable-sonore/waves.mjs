// Transparent visual layer; draw before LivingGlyph on a separate canvas.
export class LiquidLight {
  constructor(canvas,{grains=1200}={}){
    this.canvas=canvas;this.g=canvas.getContext('2d');this.time=0;
    this.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
    this.grains=Array.from({length:grains},()=>({u:Math.random(),v:Math.random()-.5,layer:Math.floor(Math.random()*5),r:Math.random()}));
  }
  draw({dt=1/60,breath=.5,immersion=0}={}){
    const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
    if(!this.reduced)this.time+=Math.min(.05,Math.max(0,dt));
    const t=this.time,g=this.g,w=this.canvas.width,h=this.canvas.height,s=Math.min(w,h),b=clamp(breath),m=clamp(immersion);
    if(!w||!h)return;
    const wave=(u,l)=>h*.47+s*(.075*Math.sin(u*7+l*.6+t*.35)+.035*Math.sin(u*15-l*.4-t*.22))*(.8+.4*b)+(l-2)*s*.018;
    g.clearRect(0,0,w,h);g.save();g.globalCompositeOperation='screen';
    for(let l=0;l<5;l++){
      const grad=g.createLinearGradient(0,0,w,0);
      grad.addColorStop(0,'rgba(24,128,135,0)');grad.addColorStop(.24,'rgba(32,166,156,.22)');grad.addColorStop(.52,'rgba(151,240,217,.35)');grad.addColorStop(.8,'rgba(45,180,158,.18)');grad.addColorStop(1,'rgba(24,128,135,0)');
      for(let k=0;k<4;k++){
        g.beginPath();for(let i=0;i<=100;i++){const u=i/100,x=u*w,y=wave(u,l);if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}
        g.strokeStyle=grad;g.globalAlpha=(.45+.35*m)/(k+1);g.lineWidth=s*(.002+k*.012);g.stroke();
      }
    }
    for(const p of this.grains){
      const u=(p.u+t*(.006+p.layer*.002))%1,x=u*w,y=wave(u,p.layer)+p.v*s*.065;
      g.globalAlpha=(.12+.55*p.r)*Math.sin(Math.PI*u)*(.65+.35*m);
      g.fillStyle=p.r>.94?'#fff5dc':p.r>.7?'#8cf2da':'#37b6a8';
      g.beginPath();g.arc(x,y,(.35+p.r*1.1)*s/450,0,Math.PI*2);g.fill();
    }
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9+t*.065;
      const pos=q=>[w/2+Math.cos(q)*w*.49,h/2+Math.sin(q)*h*.49];
      for(let k=18;k>=0;k--){
        const [x,y]=pos(a-k*.009),f=1-k/19;
        g.globalAlpha=m*f*f*.6;g.fillStyle=k===0?'#fff8e6':'#75e8d0';
        g.beginPath();g.arc(x,y,s/450*(.5+f*2),0,Math.PI*2);g.fill();
      }
    }
    g.restore();
  }
}
