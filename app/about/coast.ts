const { sin, cos, PI, min, max } = Math;
// Duotone: graphite navy through slate blue to cool grey and paper white.
const ink = "#17222e", deep = "#2f4a63", sea = "#6a8197", mist = "#aeb6bd", paper = "#e8e6e0";
const noise = (i: number) => {
  const n = sin(i * 45.12 + 3) * 9786.23;
  return n - Math.floor(n);
};

export function createCoast(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  // Paper: speckled tooth, short fibres and soft mottling.
  const grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  const texture = grain.getContext("2d")!;
  const pixels = texture.createImageData(256,256);
  for (let i=0; i<pixels.data.length; i+=4) {
    const v = noise(i) > .5 ? 255 : 0;
    pixels.data.set([v,v,v,noise(i+1)*28],i);
  }
  texture.putImageData(pixels,0,0);
  texture.lineCap = "round";
  for (let i=0; i<260; i++) {
    const a = 12+noise(i+7)*232, b = 12+noise(i+19)*232, turn = noise(i+31)*PI*2, len = 3+noise(i+43)*9;
    texture.strokeStyle = i%2 ? "#ffffff" : ink;
    texture.globalAlpha = .05+noise(i+55)*.09;
    texture.lineWidth = .5+noise(i+67)*.6;
    texture.beginPath();
    texture.moveTo(a,b);
    texture.quadraticCurveTo(a+cos(turn+.6)*len*.6,b+sin(turn+.6)*len*.6,a+cos(turn)*len,b+sin(turn)*len);
    texture.stroke();
  }
  texture.globalAlpha = 1;
  for (let i=0; i<16; i++) {
    const a = 40+noise(i+80)*176, b = 40+noise(i+90)*176, r = 20+noise(i+100)*30;
    const blot = texture.createRadialGradient(a,b,0,a,b,r);
    blot.addColorStop(0, i%2 ? "#ffffff0d" : "#17222e0d");
    blot.addColorStop(1, "#17222e00");
    texture.fillStyle = blot;
    texture.fillRect(a-r,b-r,2*r,2*r);
  }
  const fiber = ctx.createPattern(grain,"repeat")!;
  // Loose diagonal graphite hatching laid over opaque fills as minimal shading.
  const hatchTile = document.createElement("canvas");
  hatchTile.width = hatchTile.height = 48;
  const hatching = hatchTile.getContext("2d")!;
  hatching.strokeStyle = ink;
  hatching.lineCap = "round";
  for (let i=0; i<8; i++) for (const shift of [-48,0,48]) {
    const a = i*6+noise(i)*3+shift;
    hatching.globalAlpha = .05+.08*noise(i+9);
    hatching.lineWidth = .6+noise(i+5)*.7;
    hatching.beginPath(); hatching.moveTo(a-24,48); hatching.lineTo(a+24,0); hatching.stroke();
  }
  const shade = ctx.createPattern(hatchTile,"repeat")!;
  let w=0, h=0, t=0, x=0, y=0, scale=1;
  // Lines "boil" a few times a second, like redrawn frames of hand animation.
  let boil=0, marks=0;
  const paths = new Map<string,Path2D>();
  function at(a:number,b:number,s:number,angle:number,draw:()=>void) {
    ctx.save();
    ctx.translate(a,b);
    ctx.rotate(angle);
    ctx.scale(s,s);
    draw();
    ctx.restore();
  }
  function pen(path:Path2D,fill:string,stroke:string,size:number) {
    const k=++marks;
    const jx=noise(k*3.1+boil*17.7)-.5, jy=noise(k*5.7+boil*9.3)-.5;
    if(fill) {
      ctx.fillStyle=fill; ctx.fill(path);
      if(fill.length===7) { ctx.fillStyle=shade; ctx.fill(path); }
    }
    if(!stroke) return;
    ctx.strokeStyle=stroke;
    // Main pencil line, nudged a little on every boil frame.
    ctx.save();
    ctx.translate(jx*1.3,jy*1.3);
    ctx.lineWidth=size*(.8+.4*noise(k+boil*3));
    ctx.stroke(path);
    ctx.restore();
    // A looser, broken construction line that skips on the paper's tooth.
    ctx.save();
    ctx.globalAlpha*=.5;
    ctx.translate(1.6+jy*2.6,-1.1+jx*2.6);
    ctx.transform(1,.004*jx,-.005*jy,1,0,0);
    ctx.setLineDash([14+28*noise(k),2+5*noise(k+1)]);
    ctx.lineDashOffset=k*7+boil*11;
    ctx.lineWidth=size*.48;
    ctx.stroke(path);
    ctx.restore();
  }
  function path(d:string,fill="",stroke=ink,size=2) {
    if(!paths.has(d)) paths.set(d,new Path2D(d));
    pen(paths.get(d)!,fill,stroke,size);
  }
  function oval(a:number,b:number,rx:number,ry:number,fill:string,stroke="",size=1.4) {
    const p=new Path2D();
    p.ellipse(a,b,rx,ry,0,0,PI*2);
    pen(p,fill,stroke,size);
  }
  function line(a:number,b:number,c:number,d:number,color:string,size=1) {
    ctx.strokeStyle=color; ctx.lineWidth=size;
    ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke();
  }
  function wash(top:number,bottom:number,a:string,b:string) {
    const g=ctx.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,a); g.addColorStop(1,b);
    ctx.fillStyle=g; ctx.fillRect(0,top,w,bottom-top);
  }
  function glow(a:number,b:number,r:number) {
    const g=ctx.createRadialGradient(a,b,0,a,b,r);
    g.addColorStop(0,"#f3f1ebac"); g.addColorStop(1,"#e8e6e000");
    ctx.fillStyle=g; ctx.fillRect(a-r,b-r,2*r,2*r);
  }
  function hatch(a:number,b:number,n:number,len:number,color=ink+"77") {
    for(let i=0;i<n;i++) {
      const l=len*(.32+.68*noise(i));
      line(a+i*4,b+noise(i+2)*5,a+i*4-l*.45,b+l,color,.85);
    }
  }
  function water(start:number,end:number) {
    wash(start,end,sea,deep);
    for(let i=0;i<310;i++) {
      const k=noise(i), a=w*noise(i+302)+12*sin(t+i), b=start+k*(end-start);
      const len=(6+noise(i+44)*75)*(.4+k);
      line(a,b,a+len,b+sin(i)*2,i%3?paper+"68":ink+"55",.5+noise(i+6)*2);
    }
  }
  function coast(night=false) {
    wash(0,h,night?ink:sea,night?sea:paper);
    const horizon=y+15*scale;
    const sun=x+scale*137;
    glow(sun,horizon-108*scale,285*scale);
    oval(sun,horizon-108*scale,63*scale,63*scale,paper);
    for(let i=0;i<70;i++) {
      const a=noise(i)*w, b=noise(i+130)*horizon;
      if(night) oval(a,b,1.4,1.4,paper+"aa");
      else line(a,b,a+noise(i+12)*200,b-3,paper+"69",1.2);
    }
    for(let j=0;j<2;j++) {
      ctx.beginPath(); ctx.moveTo(0,horizon);
      for(let a=0;a<w+20;a+=12) {
        ctx.lineTo(a,horizon-(1+sin(a*.009+j*4))*(19+12*sin(a*.025)+noise(a+j)*6));
      }
      ctx.lineTo(w,horizon); ctx.fillStyle=j?deep+"9c":sea+"aa"; ctx.fill();
    }
    water(horizon,h);
    for(let i=0;i<68;i++) {
      const a=sun+sin(i*32+t)*noise(i)*96,b=horizon+i*3;
      line(a,b,a+noise(i)*55,b,paper+"a8",1.4);
    }
    if(!night) for(let i=0;i<5;i++) {
      at(x+(-245+48*i+27*sin(.5*t))*scale,horizon-(115+noise(i)*120)*scale,scale*(.55+noise(i)),.13,()=>{
        ctx.scale(1,.65+.34*sin(t*3+i));
        path("M-18 -5 Q-8 -10 0 2 Q6 -8 19 -6 Q6 -5 0 6 Q-9 -6 -18 -5",ink,ink,1);
      });
    }
  }
  function palm(a:number,b:number,s:number) {
    at(a,b,s,0,()=>{
      path("M-20 10 Q-14 -185 62 -352 L74 -350 Q12 -180 14 13Z",ink);
      for(let i=0;i<20;i++) line(4+i*i*.15,-i*17,12+i*i*.15,-i*17-3,mist+"88",1);
      at(65,-346,1,sin(t)*.035,()=>{
        for(let i=0;i<10;i++) {
          at(0,0,.68+noise(i)*.47,-1.12+(i%5)*.55,()=>{
            if(i>4) ctx.scale(-1,1);
            path("M0 0 Q95 -94 200 26 Q118 -28 0 0",deep,ink,2);
            for(let j=1;j<30;j++) {
              const k=j/30;
              const b=-170*k*(1-k)+24*k*k;
              line(187*k,b,187*k+22,b+(17+noise(j)*35)*(1-k*.56),ink,3);
            }
          });
        }
      });
    });
  }
  function dancer(id:number) {
    const phase=t*3.45+id*1.73;
    const sway=sin(phase), step=cos(phase);
    const groove=sin(phase*.5+id);
    // Draw tapered limbs along the joint axis without caching moving paths.
    function limb(x:number,y:number,u:number,v:number,r:number,end:number,color:string) {
      const len=Math.hypot(u-x,v-y);
      at(x,y,1,Math.atan2(v-y,u-x),()=>{
        const p=new Path2D();
        p.moveTo(0,-r);
        p.quadraticCurveTo(len*.42,-r-1,len,-end);
        p.arc(len,0,end,-PI/2,PI/2);
        p.bezierCurveTo(len*.65,end,len*.36,r+2,0,r);
        p.arc(0,0,r,PI/2,PI*1.5);
        pen(p,color,ink,1.3);
      });
    }
    const woman=id%2===0;
    const shirt=[paper,sea,mist,paper,deep][id%5];
    const skin=id%3===0?mist:paper;
    const hipX=12*sway, hipY=-123+4*cos(phase*2);
    const dress=woman && id%3!==1;
    oval(0,1,47,5,ink+"90");
    for(const side of [-1,1]) {
      const lift=max(0,side*step)**3;
      const foot=side*(23+7*lift);
      const ankle=-8-12*lift;
      const knee=(foot+hipX)*.5+side*5+8*step;
      const bend=(hipY+ankle)*.5+4;
      const legs=dress?skin:deep;
      limb(knee,bend,foot,ankle,dress?6:10,dress?3.5:7,legs);
      limb(hipX+side*10,hipY,knee,bend,12,dress?6:10,legs);
      if(!dress) {
        line(hipX+side*16,hipY+6,knee+side*6,bend-3,sea,1.5);
        line(knee+side*6,bend,foot+side*4,ankle,sea,1.2);
      }
      at(foot,ankle,1,side*.16*lift,()=>{
        ctx.scale(side,1);
        path("M-7 -4 L5 -4 Q10 0 18 2 L20 7 H-7Z",ink);
        line(-6,6,18,6,paper,2.3);
      });
    }
    at(hipX,hipY,1,.13*sway,()=>{
      if(woman) {
        at(-7,-102,.86,.24*step,()=>{
          if(id%3===0) path("M3 0 C-36 -32 -17 40 -54 33 C-11 60 -9 8 3 0Z",ink);
          else if(id%3===2) path("M-8 3 Q-22 33 -29 47 Q3 57 29 38 L22 0Z",ink);
          else oval(1,-18,11,10,ink);
          path("M-10 -4 Q-15 15 -24 27","",sea,1);
        });
      }
      for(const side of [-1,1]) {
        const raised=(id+side+2)%3!==0;
        const angle=phase+side*.75;
        const reach=raised ? .55+.37*sin(angle)+.2*groove:-.88+.22*cos(angle);
        const elbow=side*(19+36*cos(reach));
        const elbowY=-71-36*sin(reach);
        const tilt=raised ? .48*cos(angle)+.28*groove:-2.45+.42*sin(angle);
        const hand=elbow+side*33*sin(tilt);
        const handY=elbowY-33*cos(tilt);
        limb(side*19,-71,elbow,elbowY,woman?6:9,5,woman?skin:shirt);
        limb(elbow,elbowY,hand,handY,5,3,skin);
        at(hand,handY,1,side*tilt+.18*cos(angle),()=>{
          ctx.scale(side,1);
          path("M-3 1 L-7 -7 Q-7 -10 -4 -7 L-3 -6 L-4 -15 Q-3 -17 -2 -15 L0 -9 L1 -16 Q3 -18 3 -14 L5 -8 Q6 -4 3 1Z",skin,ink,1);
          line(-3,2,3,2,deep,2);
        });
      }
      path("M-7 -99 L-8 -79 L-17 -75 L0 -61 L15 -76 L7 -81 L6 -97Z",skin);
      path(woman?"M-22 -77 L-10 -81 Q0 -62 11 -81 L21 -76 Q27 -55 15 -31 L22 0 H-22 L-15 -32Z":"M-28 -74 L-10 -81 L0 -71 L10 -81 L28 -74 L23 -35 L27 3 L-26 3Z",shirt);
      if(dress) {
        at(0,-22,1,-.19*step,()=>{
          path("M-15 -4 C-25 9 -21 31 -46 57 Q-28 51 -15 61 T14 62 Q28 54 43 57 Q23 31 15 -4Z",shirt);
          path("M-8 2 Q-10 34 -26 55 Q-8 43 -8 2 M7 4 Q8 46 23 57Z",deep+"66","");
        });
      }
      path("M-14 -54 L-10 -34 L9 -29 M-13 -17 L-16 -4","",deep+"85",1.4);
      if(woman) line(-15,-24,15,-24,ink,3);
      if(!woman) path("M-11 -81 L-5 -65 L0 -72 L6 -65 L11 -81 M0 -71 V-23","",ink,1.4);
      at(0,-100,.84,-.12*sway+.17*groove,()=>{
        if(id%2) ctx.scale(-1,1);
        path("M-15 -9 Q-11 -24 8 -17 Q17 -13 15 -2 L17 4 L14 5 Q11 20 3 19 L-10 12 L-15 3Z",skin,ink,1.7);
        oval(-13,2,3,5,skin,ink,1);
        path(woman?"M-15 3 Q-27 -17 -8 -22 Q10 -30 18 -8 Q8 -8 1 -15 Q-6 -6 -11 -5 L-11 13Z":"M-14 2 L-20 -13 L-15 -12 L-18 -20 L-9 -18 Q8 -29 19 -15 L15 -8 L-5 -11 L-11 2Z",ink);
        path("M-4 -3 L1 -4 M9 -4 L13 -3 M5 0 L7 5 H4 M0 9 Q5 13 10 8","",ink,1.2);
        oval(-1,0,1.2,1.1,ink); oval(11,0,1.1,1.1,ink);
        if(woman) oval(-13,9,2.6,4,"",paper,1.4);
        else if(id%3===0) path("M-10 6 Q4 18 13 7 Q9 25 -2 17Z",ink);
        path("M-14 -12 Q-7 -21 4 -19","",sea,1.7);
      });
    });
  }

  function party() {
    const floor=y+56*scale;
    wash(0,floor,ink,deep);
    wash(floor,h,sea,ink);
    const rhythm=t*3.45;
    for(let i=-13;i<=13;i++) {
      line(x+i*69*scale,floor,x+i*240*scale,h,mist+"80",1.4);
      line(x+i*128*scale,0,x+i*69*scale,y-186*scale,sea,1.7);
    }
    for(let i=0;i<14;i++) {
      const b=floor+i*i*6*scale;
      if(b<h) line(0,b,w,b,mist+"80",1.3);
    }
    at(x,y,scale,0,()=>{
      // Ceiling truss, recessed LED panels and moving lights.
      path("M-1800 -195 H1800 V-169 H-1800Z",ink);
      for(let i=-18;i<18;i++) {
        const a=i*45;
        line(a,-193,a+22,-171,sea,2);
        line(a+22,-171,a+45,-193,sea,2);
        line(a,-152,a,34,ink,3);
        if(Math.abs(i)>4) line(a+4,-144,a+4,24,sea,2);
      }
      for(let j=-2;j<=2;j++) {
        const a=j*145;
        at(a,-167,1,.59*sin(t*.93+j*1.72),()=>{
          path("M-10 11 L-114 344 H113 L10 11Z",paper+"29","");
          path("M-18 -3 H18 L13 20 H-13Z",ink);
          oval(0,20,13,4,paper);
          glow(0,22,38);
        });
      }
      for(let i=-31;i<=31;i++) {
        const b=-124+6*sin(t+i);
        oval(i*13,b,1.9,1.9,paper+"bb");
      }
      for(const side of [-1,1]) {
        at(side*213,-28,1,0,()=>{
          path("M-44 -82 H44 V81 H-44Z",ink);
          for(const b of [-44,29]) {
            oval(0,b,32,32,deep,sea,3);
            oval(0,b,25,25,ink,mist,1);
            oval(0,b,11+2*sin(rhythm),11+2*sin(rhythm),sea,ink);
          }
        });
      }
      // DJ with headphones behind the mixing desk.
      at(0,-107+3*sin(rhythm),1,.07*sin(rhythm),()=>{
        path("M-49 61 L-42 26 L-14 14 H15 L41 26 L51 61Z",ink);
        path("M-17 16 L0 40 L16 16",mist);
        oval(0,-3,16,21,mist,ink);
        path("M-18 -3 Q-22 -32 5 -26 Q21 -25 16 -8 L-6 -12Z M-14 -4 H14 V2 H-14Z",ink);
        path("M-20 0 Q-24 -32 0 -32 Q24 -32 20 0","",paper,3);
        for(const side of [-1,1]) oval(side*19,0,5,10,sea,ink,2);
        path("M-36 34 L-45 6 L-21 0","",ink,12);
        line(-26,0,-20,-1,mist,7);
      });
      path("M-153 -56 H153 V48 H-153Z",ink);
      line(-152,-56,152,-56,paper,3);
      for(let i=-18;i<=18;i++) {
        const a=i*8;
        line(a,13,a,-10-26*sin(rhythm+i*.7)**2,i%3?mist:sea,4);
      }
      for(let i=0;i<100;i++) {
        const a=noise(i)*860-430+8*sin(t+i);
        const b=(noise(i+133)*420+t*26)%420-230;
        line(a,b,a+4*sin(i+t),b+4*cos(i+t),paper+"b8",1.6);
      }
      for(let i=0;i<10;i++) {
        at((i-4.5)*101,89,.61,0,()=>dancer(i+5));
      }
      for(let i=0;i<5;i++) {
        const size=[.94,1.09,1.07,1.12,.98][i];
        at((i-2)*119,210-13*Math.abs(i-2),size,0,()=>dancer(i));
      }
    });
  }
  function restaurant() {
    wash(0,h,ink,sea);
    wash(y+4*scale,h,deep,ink);
    at(x,y,scale,0,()=>{
      for(let i=-10;i<=10;i++) {
        line(i*134,5,i*370,870,sea,1.3);
        at(i*195,-7,1,0,()=>{
          path("M-85 0 V-154 A85 85 0 0 1 85 -154 V0Z",deep,mist,2);
          path("M-74 0 V-154 A74 74 0 0 1 74 -154 V0Z",ink,sea,3);
          for(let j=-2;j<=2;j++) line(j*28,-198+7*j*j,j*28,-6,deep,3);
          for(let j=0;j<18;j++) {
            const a=noise(j+i*18)*134-67;
            oval(a,-34-noise(j+20)*95,1.7,1.7,mist);
          }
          line(-73,-145,73,-145,deep,4);
          line(97,-800,97,-191,ink,3);
          glow(97,-182,75);
          path("M76 -180 L86 -208 H108 L118 -180Z",mist);
          oval(97,-180,20,4,paper);
        });
      }
      for(let i=0;i<12;i++) line(-2000,i*i*7,2000,i*i*7,sea,1);
      // Guests seated at smaller tables along the back wall.
      for(let i=-5;i<=6;i++) at(i*183,-60,.86,0,()=>{
        for(const side of [-1,1]) {
          at(side*52,0,1,.08*sin(t*2+i+side),()=>{
            path("M-21 70 V-2 Q-17 -22 2 -19 Q24 -18 25 16 V70Z",ink);
            oval(0,-32,12,16,mist,ink);
            path("M-13 -29 Q-17 -51 0 -51 Q16 -51 14 -37 L4 -41Z",ink);
            if(side===1) oval(11,-39,8,9,ink);
            line(0,-4,-side*29,9,sea,8);
          });
        }
        path("M-48 9 H48 L56 74 Q0 83 -56 74Z",sea);
        oval(0,9,48,10,mist,ink);
        line(0,8,0,-14,paper,3);
        glow(0,-16,19);
      });
      // Counter-swing the legs while keeping each serving tray level.
      for(let n=0;n<2;n++) {
        const travel=(t*55+n*425)%850;
        at(travel-425,-26,.86,0,()=>{
          ctx.globalAlpha=min(1,travel/95,(850-travel)/95);
          const step=sin(travel*.069);
          for(const leg of [-1,1]) {
            line(leg*6,-74,leg*24*step,-6,ink,12);
            line(leg*24*step,-4,leg*24*step+11,-4,ink,7);
          }
          at(0,-80+2*step*step,1,0,()=>{
            path("M-20 10 L-23 -46 L-7 -56 H8 L22 -46 L16 10Z",paper);
            path("M-19 6 L-18 -49 L0 -17 L18 -49 L16 6Z M-8 -54 L8 -47 V-54 L-8 -47Z",ink);
            oval(0,-73,13,17,mist,ink);
            path("M-13 -68 Q-19 -97 4 -92 L16 -82 L-3 -80Z",ink);
            path("M-18 -42 L-29 -14 L-9 -3 M17 -42 L30 -19 L54 -47","",ink,13);
            path("M-18 -42 L-29 -14 L-9 -3 M17 -42 L30 -19 L54 -47","",paper,8);
            path("M34 -51 A23 21 0 0 1 80 -51Z",mist);
            oval(57,-74,3,3,paper);
            line(26,-50,89,-50,paper,4);
          });
        });
      }
    });
  }

  function diner(id:number,toast:number) {
    const woman=id===0 || id===2;
    const jacket=[deep,ink,sea,deep][id];
    const skin=id===0 || id===3?mist:paper;
    const nod=.055*sin(t*2+id)+toast*.09;
    path("M-42 128 L-53 28 Q-53 5 -34 5 H-9 V123Z",sea,ink,3);
    if(id===0 || id===3) path("M-40 124 L-48 225 M14 124 L31 220","",ink,7);
    path("M-30 107 L-26 36 Q-22 21 -7 19 L13 24 Q28 30 30 108Z",jacket);
    path("M-10 1 L-9 25 L9 39 L14 27 L9 7Z",skin);
    if(!woman) {
      path("M-10 20 L17 70 L18 29 L10 24 L7 35Z",paper);
      path("M-17 27 L-21 45 L-11 49 L-16 53 L13 82","",mist,1.5);
    }
    at(0,0,1,nod,()=>{
      if(woman) {
        path("M-9 -24 Q-30 -21 -24 4 Q-21 20 -39 48 Q-7 49 -1 19 L5 -20Z",ink);
        if(id===2) oval(-21,-19,11,12,ink);
      }
      path("M-15 3 Q-23 -24 -1 -26 Q19 -27 18 -6 L23 0 L18 3 Q18 19 6 18 L-7 11Z",skin);
      path(woman?"M-16 11 Q-35 -14 -13 -27 Q9 -38 19 -16 L7 -21 Q5 -9 -8 -4 L-11 14Z":"M-15 6 L-21 -14 L-15 -16 L-20 -22 Q6 -38 22 -24 L16 -15 L-4 -17 L-8 3Z",ink);
      path("M5 -9 L13 -10 M7 -5 L12 -4 M9 6 Q12 10 17 6","",ink,1.6);
      path("M-18 -12 Q-10 -25 5 -23","",sea,2);
      if(woman) oval(-9,8,2.5,5,"",paper,1.8);
      if(id===3) path("M-6 3 Q6 17 17 9 Q13 25 -3 13Z",ink);
    });
    // At the top of the toast the two glass rims meet halfway across the pair.
    const handX=45+19*toast, handY=69-47*toast;
    const elbowX=12+13*toast, elbowY=84-19*toast;
    for(const [color,width] of [[ink,19],[woman?skin:jacket,14]] as const) {
      line(-12,38,elbowX,elbowY,color,width);
      line(elbowX,elbowY,handX,handY,color,width-3);
    }
    line(-16,41,elbowX-4,elbowY,mist,1.5);
    at(handX,handY,1,.18*toast,()=>{
      path("M-10 13 H10 M0 13 V-12 C-16 -14 -13 -31 -10 -39 H10 C13 -31 16 -14 0 -12",paper+"50",paper,2);
      path("M-11 -27 Q0 -24 11 -27 Q10 -14 0 -13 Q-11 -15 -11 -27Z",ink,ink,1);
      oval(0,-39,10,2,"",paper,1.3);
      line(-8,-34,-8,-29,paper,1.6);
    });
    oval(handX-2,handY,7,6,skin,ink,1.5);
  }

  function dine() {
    restaurant();
    at(x,y,scale,0,()=>{
      oval(0,220,301,32,ink+"99");
      for(let pair=0;pair<2;pair++) {
        const toast=min(1,max(0,.57+.62*sin(t*1.85-pair*.58)));
        const center=pair?151:-151;
        for(let j=0;j<2;j++) {
          const side=j?1:-1;
          at(center+side*81,-44,1,0,()=>{
            ctx.scale(-side,1);
            diner(pair*2+j,toast);
          });
        }
        if(toast>.94) at(center,-66,1,0,()=>{
          path("M-6 -8 L-13 -17 M0 -10 V-23 M6 -8 L13 -17","",paper,2);
          glow(0,0,28);
        });
      }
      path("M-229 95 H229 L247 185 Q241 213 157 222 L125 218 Q-11 246 -162 218 Q-241 210 -248 182Z",mist,ink,3);
      for(let j=-6;j<=6;j++) {
        const a=j*36;
        line(a,135,a*1.09,224-j*j*1.03,sea,2);
        line(a+5,142,a*1.09+7,219-j*j,paper,2);
      }
      oval(0,91,231,64,paper,ink,3);
      oval(0,91,219,58,"",sea,1);
      for(const side of [-1,1]) for(const front of [-1,1]) {
        at(side*(front>0?153:88),front>0?104:59,1,0,()=>{
          oval(0,0,41,12,mist,ink);
          oval(0,-2,32,8,paper,sea);
          for(let i=-2;i<=2;i++) oval(i*8,-4+sin(i)*2,8,4,i%2?sea:deep);
          line(45,-10,48,10,ink,2);
          line(-46,-8,-48,11,ink,2);
        });
      }
      oval(0,94,24,6,deep);
      path("M-9 91 V36 H9 V91Z",mist);
      line(-4,40,-4,87,paper,3);
      glow(0,24,77+5*sin(t*6));
      at(0,35,1,.15*sin(t*5),()=>path("M0 0 Q-14 -6 0 -26 Q13 -7 0 0",paper,paper));
    });
  }
  function underwater() {
    wash(0,h,"#9fb0bf",ink);
    glow(x+120*scale,0,h*.65);
    for(let i=0;i<12;i++) at(noise(i)*w,0,h/760,.19+.13*sin(t*.38+i),()=>{
      path("M0 0 H39 L75 765 H-90Z",paper+"12","");
    });
    for(let i=0;i<90;i++) {
      const a=noise(i)*w,b=noise(i+80)*h;
      if(i<36) line(a,b*.09,a+noise(i+1)*93,b*.09+3,paper+"82",1.8);
      oval(a+7*sin(t+i),b+12*cos(t*.5+i),1.45,1.45,paper+"aa");
    }
    for(let i=0;i<18;i++) {
      at((noise(i)*w+21*t)%(w+160)-80,h*.68+sin(i)*48+9*cos(t+i),scale*(.3+noise(i+3)*.55),.13*sin(t*2+i),()=>{
        path("M-27 0 Q6 -25 36 0 Q5 19 -27 0 L-44 -14 L-41 15Z",deep,ink,1.4);
        oval(21,-2,1.8,1.8,paper);
        path("M11 -8 Q4 0 12 8","",mist);
      });
    }
    for(let i=0;i<34;i++) at(noise(i)*w,h,scale*(.31+.64*noise(i+24)),.24*sin(i+t*.6),()=>{
      path("M0 0 Q-51 -90 -24 -177 Q-26 -116 3 -95 Q0 -185 42 -225 Q17 -156 23 -119 Q38 -152 62 -150 Q13 -103 20 0Z",i%3?ink:deep);
    });
    // A smaller photographer follows above the torch diver.
    at(x+(-83+18*sin(t*.51))*scale,y+(-169+9*cos(t))*scale,scale*.66,.25,()=>diver(true));
    at(x+27*sin(t*.62)*scale,y+16*sin(t*1.05)*scale,scale,.08+.045*cos(t),()=>diver(false));
    at(x+(239+29*cos(t*.42))*scale,y+(-87+14*sin(t*.84))*scale,scale*.94,.12,()=>turtle(t));
    at(x+(210+38*cos(t*.39))*scale,y+(100+12*cos(t*.78))*scale,scale*.67,-.13,()=>turtle(t+2));
  }

  function turtle(time:number) {
    const stroke=sin(time*1.65);
    at(-24,-9,1,.42*stroke,()=>{
      path("M-4 2 Q-17 -36 24 -47 Q9 -23 12 4Z",deep,ink,2);
    });
    path("M31 1 Q58 -16 63 -1 Q51 11 35 10Z",deep,ink,2);
    path("M-29 -3 Q-60 -16 -62 -1 Q-61 12 -32 10Z",mist,ink,2);
    oval(-53,-3,3,3,ink);
    path("M-61 3 L-52 5","",deep,1.5);
    path("M-42 1 Q-14 -47 47 2 Q12 25 -42 8Z",deep,ink,2.5);
    path("M-41 2 Q-7 12 46 2 Q15 24 -41 8Z",mist,ink,1.7);
    path("M-32 -7 L-16 -4 L-7 -15 L11 -12 L20 -3 L31 -6 M-16 -4 L-12 5 M20 -3 L17 5","",mist,1.6);
    at(-25,5,1,.54*stroke,()=>{
      path("M-7 -2 C-13 17 4 38 39 43 Q16 24 12 5 Q7 -6 -7 -2Z",sea,ink,2);
      path("M-2 5 Q2 24 25 36 M4 8 L11 14","",mist,1.8);
    });
  }

  function diver(camera:boolean) {
    if(!camera) path("M194 43 L680 -55 L680 259Z",paper+"27","");
    // Alternate hip strokes, with knee flexion and a trailing fin blade.
    for(const side of [-1,1]) {
      const phase=t*(camera?2.2:2.65)+(side<0?PI:0)+(camera?1:0);
      const suit=side<0?deep:ink;
      at(-51,side*9,1,.09*side+.21*sin(phase),()=>{
        path("M8 -17 Q-30 -24 -86 -11 A12 12 0 0 0 -86 12 Q-27 22 8 14Z",suit,ink,2);
        at(-85,0,1,.26+.23*sin(phase-1.2),()=>{
          path("M5 -10 Q-23 -17 -47 -10 L-75 -6 L-76 7 Q-38 8 -10 12 Q8 13 5 -10Z",suit,ink,2);
          path("M-8 -7 Q-23 -11 -48 -6","",sea,2);
          at(-72,0,1,-.28+.17*sin(phase-2),()=>{
            path("M6 -7 Q-7 -10 -27 -5 L-30 7 Q-9 12 6 7Z",ink);
            path("M-17 -6 Q-53 -5 -99 -17 L-104 13 Q-60 4 -17 7Z",mist,ink,2);
            path("M-96 -11 Q-61 -3 -27 -2 M-97 7 L-29 3","",deep,2);
          });
        });
      });
    }
    path("M-68 -25 Q14 -63 82 -39 Q119 -20 99 17 Q46 43 -67 22Z",ink);
    path("M-41 -33 L-47 -60 Q-40 -83 44 -78 Q68 -77 70 -56 L66 -42Z",mist,ink,3);
    hatch(-33,-70,23,24);
    path("M-14 -77 L-17 -39 M44 -78 L43 -40 M-54 -19 L-47 24","",deep,8);
    path("M-39 -66 L36 -71 M-34 13 Q-6 23 36 16","",paper,2);
    path("M88 -27 Q88 -69 128 -63 Q154 -62 155 -23 L138 -1 L107 -1Z",ink);
    path("M119 -46 L153 -50 L157 -31 L138 -28 L123 -33Z",mist,ink,3);
    path("M126 -42 L147 -46 M103 -51 Q112 -61 129 -57","",paper,2.6);
    oval(149,-12,10,9,deep,ink);
    path("M55 -65 C104 -103 54 61 149 -12","",ink,5);
    if(camera) {
      path("M56 -13 Q78 -16 108 24 L168 -4 L176 12 Q119 53 99 46 L52 10Z",deep,ink,3);
      path("M66 -6 L106 34 L157 9","",mist,3);
      // Underwater housing, viewfinder, lens port and grip.
      path("M164 -35 H179 L184 -43 H204 L210 -35 H220 V11 H164Z",ink,mist,2);
      path("M219 -30 H234 Q254 -12 234 6 H219Z",sea,ink,3);
      path("M225 -30 V6 M239 -21 Q245 -12 239 -5","",paper,3);
      path("M173 -26 H200 V-9 H173Z",sea,mist,2);
      oval(210,-24,3,3,paper);
      oval(171,4,12,10,deep,ink,3);
    } else {
      path("M61 -15 Q86 -17 110 29 L161 27 L162 42 Q112 57 98 49 L52 10",deep,ink,3);
      path("M65 -9 L106 38 L135 34","",mist,2);
      path("M154 24 H181 V47 H154Z M180 28 L198 22 V47 H180Z",ink);
    }
    for(let i=0;i<19;i++) {
      const age=(t*.32+i*.173)%1;
      oval(152-100*age+sin(22*age+i)*13,-15-age*379,3+noise(i)*7,3+noise(i)*8,"",paper+"bf",1.6);
    }
  }
  function beach() {
    coast();
    const bank=y+102*scale;
    wash(bank,h,paper,mist);
    for(let i=0;i<250;i++) {
      const a=noise(i)*w,b=bank+noise(i+250)*(h-bank);
      line(a,b,a+noise(i)*23,b-2,deep+"59");
    }
    ctx.beginPath();
    ctx.moveTo(0,bank-22);
    for(let i=0;i<w+5;i+=4) {
      const b=bank+12*sin(i*.014+t)+5*cos(i*.024+t);
      ctx.lineTo(i,b+noise(i)*2);
    }
    ctx.lineTo(w,bank-22);
    ctx.fillStyle=deep;
    ctx.fill();
  }
  function walk() {
    beach();
    palm(x-255*scale,y+150*scale,1.29*scale);
    for(const side of [-1,1]) {
      const phase=t*3+side;
      const a=x+(side*47+63*sin(t*.39))*scale;
      at(a,y+178*scale,scale*(side>0?.91:1),0,()=>{
        for(let i=0;i<9;i++) oval(-58-i*41,7+10*(i%2)+i*5,11,4,sea+"98");
        ctx.translate(0,-4*Math.abs(sin(phase)));
        for(const j of [-1,1]) {
          at(0,-101,1,j*.38*sin(phase),()=>{
            path("M-12 0 L-8 51 L-5 101 L15 101 L6 94 L9 51 L14 0Z",ink);
          });
        }
        path(side>0?"M-10 -195 Q-33 -181 -16 -149 L-45 -62 Q-4 -53 39 -69 L16 -147 L24 -183 L11 -195Z":"M-13 -198 L-33 -183 L-22 -153 L-21 -87 L25 -88 L22 -150 L31 -183 L12 -198Z",deep);
        oval(0,-214,16,22,ink);
        if(side>0) path("M8 -230 Q-31 -245 -33 -211 L-59 -174 Q-21 -175 -8 -204Z",ink);
        path("M-14 -183 L-15 -132 M-10 -119 L-20 -87","",mist);
        for(const j of [-1,1]) at(j*23,-178,1,j===-side?side*.32:.27*sin(phase),()=>line(0,0,0,73,ink,11));
      });
    }
  }
  function lighthouse() {
    const angle=t*1.13;
    path("M-100 6 L-77 -6 L-55 -4 L-40 -16 L23 -19 L46 -7 L77 -4 L95 8Z",ink);
    path("M-29 -10 L-16 -142 H16 L29 -10Z",paper);
    path("M-21 -94 H21 L24 -64 H-24Z",deep);
    path("M5 -142 H16 L29 -10 H12Z",sea+"88","");
    path("M-7 -11 V-33 Q0 -42 7 -33 V-11 M-4 -112 V-126 H4 V-112Z",ink);
    path("M-23 -143 H23 L18 -136 H-18Z M-16 -144 V-177 H16 V-144Z",deep);
    path("M-21 -178 L0 -193 L21 -178Z M0 -194 V-205",ink);
    for(let j=-3;j<=3;j++) line(j*8,-143,j*8,-156,ink,1.5);
    line(-24,-156,24,-156,ink,2);
    at(0,-165,1,0,()=>{
      ctx.scale(cos(angle),1);
      const light=ctx.createLinearGradient(0,0,640,0);
      light.addColorStop(0,"#f4f2ecec");
      light.addColorStop(1,"#f4f2ec00");
      ctx.fillStyle=light;
      ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(640,-109);
      ctx.lineTo(640,103); ctx.lineTo(0,5); ctx.fill();
    });
    glow(0,-165,32+61*max(0,sin(angle))**6);
    oval(0,-165,8,8,paper);
  }
  function lighthouseBeach() {
    beach();
    at(x,y+149*scale,scale*1.63,0,()=>{
      path("M-78 3 L-195 40 L-139 38 L59 4Z",deep+"55","");
      lighthouse();
      path("M-109 8 Q-75 2 -37 7 T106 6 L88 12 H-100Z",paper,"");
      for(let i=0;i<55;i++) {
        const a=210*noise(i)-105,b=7+noise(i+18)*10;
        line(a,b,a+noise(i+5)*9,b-1,deep+"73",.8);
      }
    });
    for(const side of [-1,1]) {
      at(x+side*182*scale,y+186*scale,scale,0,()=>{
        for(let i=0;i<24;i++) {
          const a=noise(i)*58,b=noise(i+8)*14;
          line(a,b,a+7*sin(t+i)+14,b-12-noise(i+21)*46,deep,1.8);
        }
      });
    }
  }
  function stay() {
    coast(true);
    // Look inland from just above the swell.
    const shore=y+(92+3*sin(t*.85))*scale;
    wash(shore-66*scale,shore,paper,mist);
    palm(x-208*scale,shore-39*scale,scale*.54);
    palm(x+144*scale,shore-46*scale,scale*.43);
    at(x,shore-167*scale,scale*.77,0,()=>{
      path("M-157 145 V-192 L71 -231 L164 -196 V142 L74 173Z",mist);
      path("M71 -231 L164 -196 V142 L71 173Z",sea);
      for(let floor=0;floor<5;floor++) {
        const level=165-floor*65;
        const slope=(level-6)*.16;
        ctx.save();
        ctx.translate(0,level);
        ctx.transform(1,slope/235,0,1,0,0);
        path("M-152 -60 H52 V-7 H-152Z",ink);
        for(let j=0;j<6;j++) {
          const a=-146+j*32;
          const lit=noise(j+floor*7)>.64;
          ctx.fillStyle=lit?mist:deep;
          ctx.fillRect(a,-56,29,48);
          line(a+3,-16,a+18,-52,lit?paper:sea,2);
          if(lit) line(a+10,-54,a+10,-9,paper,3);
        }
        path("M-176 -34 H63 V-9 H-176Z",sea+"89",ink,1.3);
        for(let j=0;j<11;j++) line(-175+23*j,-34,-175+23*j,-10,ink,1.3);
        path("M-180 -11 H69 V1 H-180Z",paper);
        ctx.restore();
        at(70,level+slope*.3,1,0,()=>{
          ctx.transform(1,-slope/90,0,1,0,0);
          path("M0 -59 H94 V-5 H0Z",deep);
          for(let j=0;j<5;j++) line(10+j*18,-54,10+j*18,-9,sea,6);
          path("M0 -34 H102 V-8 H0Z",mist+"60",ink,1.3);
          path("M0 -11 H105 V1 H0Z",mist);
        });
      }
      path("M-182 -190 L69 -240 L179 -199 L179 -186 L70 -224 L-182 -175Z",paper);
      path("M48 -218 L73 -224 V176 L48 174Z",paper);
      path("M-148 151 L72 176 L178 146 V157 L73 193 L-148 162Z",mist);
      hatch(-114,171,52,18);
    });
    palm(x+192*scale,shore-24*scale,scale*.64);
    water(shore,h);
    for(let i=0;i<125;i++) {
      const k=noise(i),a=x+(noise(i+81)*270-135+9*sin(t+i))*scale;
      const b=shore+k*k*167*scale;
      line(a,b,a+(8+noise(i+2)*32)*scale,b,i%4?ink+"55":paper+"99",2*scale);
    }
    for(let j=0;j<4;j++) {
      ctx.beginPath();
      for(let a=0;a<=w+5;a+=5) {
        const wave=sin(a*.017+t+j)+.42*cos(a*.04-t+j);
        ctx.lineTo(a,shore+(j*j*18+wave*(2+j*2))*scale);
      }
      ctx.strokeStyle=j?paper+"85":paper;
      ctx.lineWidth=(j+2)*scale;
      ctx.stroke();
    }
  }
  function riding() {
    beach();
    const beat=t*6.7;
    const lift=10*(1+sin(beat-.4));
    const ground=154+lift;
    const pitch=.045*sin(beat+.4);
    at(x+22*scale*sin(.49*t),y+(23-lift)*scale,scale*.95,0,()=>{
      oval(-7,ground,182-lift,8,deep+"53");
      for(let j=0;j<43;j++) {
        const a=360-(t*310+noise(j)*800)%800;
        const b=ground+noise(j+77)*70-29;
        line(a,b,a+noise(j+9)*54,b-2,sea+"77",1.5);
      }
      // Hooves travel back during stance and fold up on the recovery arc.
      // Solve the intermediate joint from the hip and hoof positions.
      function leg(front:boolean,near:boolean) {
        const phase=beat+(front?0:2.92)+(near?0:.91);
        const a=front?84:-105;
        const b=10+a*pitch;
        const dx=85*cos(phase)+(front?7:-10);
        const recovery=max(0,-sin(phase));
        const dy=ground-b-11-59*recovery-18*cos(phase)**2;
        const distance=Math.hypot(dx,dy);
        const bend=Math.sqrt(max(0,88**2-distance**2/4))*(front?1:-1);
        const kneeX=dx/2+dy*bend/distance;
        const kneeY=dy/2-dx*bend/distance;
        const shade=near?deep:ink;
        at(a,b,1,Math.atan2(-kneeX,kneeY),()=>{
          ctx.scale(1,Math.hypot(kneeX,kneeY)/88);
          path(front?"M-22 -15 Q-27 9 -14 42 L-8 87 Q2 99 9 87 L13 53 Q27 9 25 -16Z":"M-31 -21 Q-29 17 -13 32 Q-18 58 -8 90 L9 90 Q8 75 20 51 Q36 23 33 -12Z",shade);
          if(near) path("M-14 2 Q-13 25 -5 39 L-3 75","",sea,3);
        });
        at(a+kneeX,b+kneeY,1,Math.atan2(kneeX-dx,dy-kneeY),()=>{
          ctx.scale(1,Math.hypot(dx-kneeX,dy-kneeY)/88);
          path("M-8 -6 Q-13 3 -7 17 L-5 61 Q-12 71 -5 79 L4 88 H14 L6 72 L6 21 Q12 0 8 -6",shade);
          path("M-6 61 L6 61 L6 72 L12 85 H4 L-6 76Z",near?mist:sea);
          path("M0 81 L12 80 L24 91 Q17 98 -1 95Z",ink);
        });
        if(sin(phase)>.55) for(let i=0;i<11;i++) {
          const u=noise(i);
          oval(a+dx-u*65,ground-24*sin(PI*u)*sin(phase),1.5,2,paper);
        }
      }
      leg(false,false);
      leg(true,false);
      at(0,0,1,pitch,()=>{
        at(-135,-26,1,.12*sin(beat),()=>{
          path("M3 -6 C-60 -36 -75 18 -157 -7 Q-129 20 -83 12 L-118 28 Q-71 27 -35 13 Q-16 8 -5 26Z",ink);
          for(let i=0;i<8;i++) {
            ctx.beginPath(); ctx.moveTo(-8,i-4);
            ctx.bezierCurveTo(-62,-28+i*4,-78,26+i*3,-163+noise(i)*57,12*sin(beat+i*.5)+i*2);
            ctx.strokeStyle=i%3?ink:sea; ctx.lineWidth=1.4; ctx.stroke();
          }
        });
        path("M-144 23 C-171 -22 -134 -64 -83 -52 Q-25 -32 34 -51 C67 -55 81 -83 112 -113 Q145 -137 164 -110 L145 -78 C127 -51 138 -14 117 21 Q100 48 69 38 C15 58 -32 48 -77 33 Q-125 51 -144 23Z",deep,ink,3);
        path("M-141 -23 Q-129 -52 -94 -45 Q-120 -40 -129 -16 L-132 0Z M-56 30 Q-17 39 35 31 Q-2 54 -56 30 M86 -51 L135 -105 Q104 -52 111 -28Z",sea,"");
        hatch(-63,11,20,23);
        path("M-122 25 Q-78 15 -84 -28 M64 19 Q51 -11 88 -33 M-62 -37 Q0 -25 43 -46","",ink,2);
        at(94,-74,1,.079*sin(beat+.8),()=>{
          path("M-63 23 Q-14 4 -1 -37 L-26 -36 Q-8 -45 11 -47 L-4 -56 Q35 -54 63 -41 L42 -21 L26 -24 L-7 12Z",ink);
          path("M-7 -7 Q27 -57 57 -45 L57 -68 L71 -49 L79 -68 L79 -43 Q93 -34 94 -18 L128 10 Q132 24 119 28 Q110 33 99 21 L72 8 Q47 11 44 -9 L18 38",deep,ink,3);
          path("M75 -39 Q83 -28 89 -17 L122 12 L113 13 L81 -13Z",mist,"");
          path("M-25 -4 Q2 -10 27 -42 M-8 -30 Q21 -46 41 -44 M51 -15 Q51 0 69 1","",sea,2);
          oval(78,-23,6,4,ink);
          oval(80,-24,1.6,1.6,paper);
          oval(117,13,4,2.8,ink);
          path("M61 -46 L100 17 L113 4 M58 -33 L87 -30 M106 20 L121 23","",ink,3);
          oval(99,17,4,4,"",mist);
        });
        path("M-67 -46 Q-10 -28 45 -58 L32 1 Q-11 16 -60 -4Z",ink);
        path("M-60 -37 L-53 -8 Q-14 9 28 -6 L37 -46 M29 0 L27 41","",mist,2);
      });
      leg(false,true);
      leg(true,true);
      at(-9,-48+4*cos(beat),1,.25+.048*cos(beat),()=>{
        path("M-19 -88 Q-29 -58 -18 -30 L-29 -1 Q-12 13 22 2 L10 -37 L20 -67 Q20 -89 -2 -95Z",mist);
        path("M-19 -84 L-5 -42 L-17 -13 M-19 -6 L12 -7","",sea,3);
        path("M-10 -94 L-12 -114 Q4 -133 17 -115 L21 -104 L17 -102 L14 -94 L5 -95 L1 -88Z",mist);
        path("M-18 -110 Q-22 -138 4 -132 Q16 -130 19 -116 L29 -112Z M-16 -115 Q-44 -123 -72 -88 Q-45 -97 -19 -101Z",ink);
        path("M-10 -78 L18 -42 L66 -45","",ink,15);
        path("M-10 -78 L18 -42 L66 -45","",mist,10);
        path("M-24 -6 Q-11 22 36 23 L24 73 L50 75 L36 63 L56 15 Q20 -7 9 -9Z",ink);
        path("M-14 1 L42 18 L32 54","",sea,3);
        path("M21 70 L25 80 H51","",mist,2);
      });
      ctx.beginPath(); ctx.moveTo(68,-75);
      ctx.quadraticCurveTo(144,-18,193,-57+8*sin(beat+.8));
      ctx.strokeStyle=ink; ctx.lineWidth=2.4; ctx.stroke();
    });
  }
  function pool() {
    coast();
    const edge=y-52*scale;
    water(edge,h);
    line(0,edge,w,edge,paper,8);
    palm(x+241*scale,edge,scale*.92);
    at(x,y,scale,0,()=>{
      for(const a of [-210,-161]) at(a,0,1,0,()=>{
        path("M0 -68 V-135 C0 -190 45 -166 45 -123 V38","",ink,13);
        path("M0 -68 V-135 C0 -190 45 -166 45 -123 V38","",mist,7);
      });
      for(let i=0;i<3;i++) line(-165,i*25-22,-116,i*25-22,ink,5);
      for(let i=0;i<6;i++) {
        const r=(t*.24+i/6)%1;
        oval(8,128,146+r*195,38+r*56,"",paper+"79",1.35);
      }
      at(12+29*cos(t*.78),102+6*sin(t*2),1,.039*sin(t),()=>{
        oval(0,27,151,38,ink+"83");
        oval(0,0,147,48,mist,ink,3);
        oval(0,-14,146,45,paper,ink,2);
        oval(0,-14,84,21,sea,ink,3);
        for(const side of [-1,1]) {
          ctx.save(); ctx.scale(side,1);
          path("M62 1 L104 18 L102 34 L59 44 L32 5Z M62 -29 L103 -46 L73 -54 L36 -33Z",deep);
          ctx.restore();
        }
        hatch(-31,32,15,12);
      });
      at(173+21*sin(t),31+6*cos(t*2),1,t*.31,()=>{
        oval(0,0,53,53,paper,ink,3);
        for(let i=0;i<3;i++) at(0,0,1,i*PI*2/3,()=>path("M0 0 Q6 -39 39 -35 Q56 -18 52 1 Q31 -16 0 0",sea));
        oval(0,0,8,8,ink);
      });
    });
  }

  const scenes=[stay,dine,underwater,walk,party,riding,pool,lighthouseBeach];
  // Scene changes are drawn in: a pencil scribbles the next scene over the
  // last one in back-and-forth strokes. Scroll position drives the pencil, so
  // reversing direction rubs the drawing back out instead of restarting it.
  const outgoing=document.createElement("canvas");
  const incoming=document.createElement("canvas");
  const mask=document.createElement("canvas");
  function sketch(progress:number,ratio:number) {
    const m=mask.getContext("2d")!;
    m.setTransform(1,0,0,1,0,0);
    m.globalCompositeOperation="source-over";
    m.clearRect(0,0,mask.width,mask.height);
    m.setTransform(ratio,0,0,ratio,0,0);
    m.lineCap=m.lineJoin="round";
    const rows=w<=h?8:6, band=h/rows, segments=rows+2;
    const corner=(k:number):[number,number]=>[k%2?w+band:-band,(k-1)*band+(noise(k+40)-.5)*band*.4];
    const reach=progress*segments, whole=Math.floor(reach);
    const points:[number,number][]=[];
    for(let k=0;k<=whole;k++) points.push(corner(k));
    if(whole<segments) {
      const [a,b]=corner(whole), [c,d]=corner(whole+1), f=reach-whole;
      points.push([a+(c-a)*f,b+(d-b)*f]);
    }
    m.strokeStyle="#000";
    for(const [offset,width] of [[0,2.1],[.6,1.25],[-.6,1.2]]) {
      m.lineWidth=band*width;
      m.beginPath();
      points.forEach(([a,b],i)=>{
        const lift=offset*band+(noise(i*3+offset*7)-.5)*band*.3;
        if(i) m.lineTo(a,b+lift); else m.moveTo(a,b+lift);
      });
      m.stroke();
    }
    m.globalCompositeOperation="source-in";
    m.setTransform(1,0,0,1,0,0);
    m.drawImage(incoming,0,0);
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(outgoing,0,0);
    ctx.drawImage(mask,0,0);
    ctx.restore();
    // Graphite strokes trail the tip of the moving pencil.
    const [c,d]=points[points.length-1], [a,b]=points[points.length-2];
    ctx.save();
    ctx.strokeStyle=ink;
    for(let i=0;i<9;i++) {
      const lift=(i/8-.5)*band*2.1, from=.55+.4*noise(i+boil);
      ctx.globalAlpha=.16+.3*noise(i*2+boil);
      ctx.lineWidth=.7+noise(i+3)*1.8;
      ctx.beginPath();
      ctx.moveTo(a+(c-a)*from,b+(d-b)*from+lift);
      ctx.lineTo(c,d+lift+(noise(i+boil*5)-.5)*6);
      ctx.stroke();
    }
    ctx.restore();
  }
  function atmosphere() {
    // Cinematic vignette with a soft key light from the upper right.
    const key=ctx.createRadialGradient(w*.72,h*.18,0,w*.72,h*.18,max(w,h)*.6);
    key.addColorStop(0,"#f3f1eb24"); key.addColorStop(1,"#f3f1eb00");
    ctx.fillStyle=key; ctx.fillRect(0,0,w,h);
    const edge=ctx.createRadialGradient(w*.5,h*.48,min(w,h)*.32,w*.5,h*.5,max(w,h)*.78);
    edge.addColorStop(0,ink+"00"); edge.addColorStop(1,ink+"99");
    ctx.fillStyle=edge; ctx.fillRect(0,0,w,h);
  }
  function draw(position:number,time:number) {
    const ratio=min(window.devicePixelRatio,1.75);
    if(w!==canvas.clientWidth || h!==canvas.clientHeight) {
      w=canvas.clientWidth; h=canvas.clientHeight;
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.lineJoin=ctx.lineCap="round";
    boil=Math.floor(time*8);
    const portrait=w<=h;
    const render=(i:number)=>{
      marks=0;
      t=time+position*1.6;
      const depth=position-i;
      scale=min(w/(portrait?685:1120),h/(portrait?1090:665))*(1+.05*depth);
      x=w*(portrait?.5:i%2?.326:.674)+depth*scale*48;
      y=h*(portrait?.38:.52);
      scenes[i]();
    };
    const i=Math.floor(position);
    const progress=min(1,max(0,(position-i-.3)/.4));
    if(progress===0 || progress===1) {
      render(i+progress);
    } else {
      for(const face of [outgoing,incoming,mask]) {
        if(face.width!==canvas.width || face.height!==canvas.height) {
          face.width=canvas.width;
          face.height=canvas.height;
        }
      }
      for(const face of [outgoing,incoming]) {
        render(face===outgoing?i:i+1);
        face.getContext("2d")!.drawImage(canvas,0,0);
      }
      sketch(progress,ratio);
    }
    atmosphere();
    ctx.fillStyle=fiber; ctx.fillRect(0,0,w,h);
  }
  return {draw,dispose(){paths.clear(); outgoing.width=incoming.width=mask.width=canvas.width=0;}};
}
