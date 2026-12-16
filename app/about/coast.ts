const { sin, cos, PI, min, max } = Math;
const ink = "#102c43", deep = "#224765", sea = "#507d9a", mist = "#a4bfcd", paper = "#e5eced";
const noise = (i: number) => {
  const n = sin(i * 45.12 + 3) * 9786.23;
  return n - Math.floor(n);
};

export function createCoast(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const grain = document.createElement("canvas");
  grain.width = grain.height = 240;
  const texture = grain.getContext("2d")!;
  const pixels = texture.createImageData(240,240);
  for (let i=0; i<pixels.data.length; i+=4) {
    const v = noise(i) > .5 ? 255 : 0;
    pixels.data.set([v,v,v,noise(i+1)*23],i);
  }
  texture.putImageData(pixels,0,0);
  const fiber = ctx.createPattern(grain,"repeat")!;
  let w=0, h=0, t=0, x=0, y=0, scale=1;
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
    if(fill) { ctx.fillStyle=fill; ctx.fill(path); }
    if(!stroke) return;
    ctx.strokeStyle=stroke;
    ctx.lineWidth=size;
    ctx.stroke(path);
    // A second, lighter graphite pass with imperfect registration.
    ctx.save();
    ctx.globalAlpha*=.46;
    ctx.translate(1.7,-1.1);
    ctx.transform(1,.003,-.004,1,0,0);
    ctx.lineWidth=size*.46;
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
    g.addColorStop(0,"#f6ffffac"); g.addColorStop(1,"#e5eced00");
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
  function party() {
    coast(true);
    for(let j=0;j<2;j++) {
      const start=h*(.1+j*.06);
      for(let i=0;i<38;i++) {
        const a=w*i/37, b=start+sin(i*PI/37+j)*h*.14;
        line(a,b,a+w/37,start+sin((i+1)*PI/37+j)*h*.14,ink,2);
        if(i%2) {
          line(a,b,a,b+11,ink,2); glow(a,b+15,17+5*sin(t*2+i));
          oval(a,b+15,4,6,paper);
        }
      }
    }
    for(let j=0;j<4;j++) {
      at(x+(j-1.5)*102*scale,y+135*scale,scale,.55*sin(t*.62+j),()=>{
        path("M0 0 L-125 -900 L140 -900Z",paper+"23","");
      });
    }
    // Silhouettes on two planes, with independent shoulders, elbows and wrists.
    for(let i=0;i<17;i++) {
      const k=i<10?.65:1;
      at(x+((i<10?i-5:i-13)*119)*scale,y+(i<10?114:181)*scale,k*scale,.08*sin(t*2+i),()=>{
        const c=i<10?deep:ink;
        const beat=sin(t*3+i);
        at(0,beat*8,1,.09*beat,()=>{
          path("M-48 330 Q-24 121 -47 39 Q-51 10 -13 2 L-11 -16 L11 -16 L13 3 Q57 10 47 47 Q31 133 56 330Z",c,c);
          oval(0,-35,23,31,c,c);
          if(i%2) path("M-22 -22 Q-39 -74 2 -70 Q34 -69 26 -26 L43 9 Q0 5 -14 -26Z",c,c);
          for(const side of [-1,1]) {
            at(side*36,29,1,side*(.63+.45*sin(t*2+i)),()=>{
              line(0,0,0,-75,c,21);
              at(0,-75,1,-side*(.73+.46*beat),()=>{
                line(0,0,0,-72,c,14);
                oval(0,-80,8,14,c);
                for(let j=-2;j<=2;j++) line(j*3,-86,j*5,-94-9*noise(j+i),c,3.1);
                line(-5,-60,5,-60,mist,2);
              });
            });
          }
          path("M-41 32 Q-25 93 -30 133 M-20 -44 Q-17 -65 7 -63","",mist+"87",1.6);
        });
      });
    }
  }
  function dine() {
    coast(true);
    ctx.fillStyle=deep; ctx.fillRect(0,y+134*scale,w,h);
    at(x,y,scale,0,()=>{
      path("M-1500 135 H1500 M-900 150 H1100","",ink,3);
      for(let i=0;i<50;i++) line(-440+noise(i)*780,158+i*4,-399+noise(i)*780,157+i*4,mist+"6c");
      path("M-205 149 V-3 C-206 -50 -179 -48 -179 -98 V-206 H-149 V-98 C-149 -50 -122 -51 -122 -3 V149 Q-160 159 -205 149Z",ink);
      path("M-204 -2 Q-170 6 -123 -2 V90 Q-170 98 -204 90Z",mist);
      path("M-190 -21 Q-189 -42 -172 -61 L-171 -188 M-155 -192 V-103 M-198 99 V134","",paper,3);
      hatch(-180,12,13,58);
      oval(-164,44,19,23,deep);
      for(const s of [-1,1]) {
        at(16+s*70,169,1,-s*(.065+.065*sin(t*1.6)),()=>{
          path("M-35 0 Q-5 -2 -3 -14 L-3 -101 C-60 -114 -50 -172 -34 -211 L34 -211 C50 -172 60 -114 3 -101 L3 -14 Q5 -2 35 0Z",paper+"39",paper,2.6);
          path("M-43 -158 Q0 -150 43 -158 C41 -88 -41 -88 -43 -158Z",ink);
          oval(0,-210,34,5,"",paper);
          path("M-34 -176 Q-45 -132 -19 -120 M32 -168 L30 -143","",paper,3);
        });
      }
      path("M153 154 V20 H200 V154Z",mist);
      hatch(181,24,6,111);
      glow(175,0,126+9*sin(5*t));
      at(175,18,1,.14*sin(t*5),()=>path("M0 0 C-21 -6 -4 -31 3 -48 Q25 -7 0 0",paper,paper));
      oval(5,237,209,39,mist,ink,3);
      oval(5,230,165,24,paper,deep);
      for(let i=0;i<7;i++) oval(-85+i*26,221+10*sin(i),25,12,i%2?sea:deep,ink);
    });
  }
  function underwater() {
    wash(0,h,"#92baca",ink);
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
    const drift=27*sin(t*.62), bob=16*sin(t*1.05);
    at(x+drift*scale,y+bob*scale,scale,.11+.056*cos(t),()=>{
      path("M194 43 L680 -55 L680 259Z",paper+"27","");
      for(const side of [-1,1]) {
        at(-45,side*10,1,side*.22*sin(3*t),()=>{
          path("M3 -23 Q-40 -21 -91 -9 L-91 9 Q-20 27 9 19Z",side<0?deep:ink);
          at(-86,0,1,-.29+.32*side*cos(3*t),()=>{
            path("M1 -10 Q-25 -17 -73 -4 L-86 -11 L-96 2 Q-84 14 -57 9 L0 10Z",ink);
            path("M-73 -5 Q-110 -2 -174 -28 L-180 11 Q-131 2 -73 8Z",mist);
            path("M-172 -20 L-96 -1 M-174 5 L-107 1","",deep,1.7);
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
      path("M61 -15 Q86 -17 110 29 L161 27 L162 42 Q112 57 98 49 L52 10",deep,ink,3);
      path("M65 -9 L106 38 L135 34","",mist,2);
      path("M154 24 H181 V47 H154Z M180 28 L198 22 V47 H180Z",ink);
      for(let i=0;i<19;i++) {
        const age=(t*.32+i*.173)%1;
        oval(152-100*age+sin(22*age+i)*13,-15-age*379,3+noise(i)*7,3+noise(i)*8,"",paper+"bf",1.6);
      }
    });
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
      light.addColorStop(0,"#f9ffffec");
      light.addColorStop(1,"#edfaff00");
      ctx.fillStyle=light;
      ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(640,-109);
      ctx.lineTo(640,103); ctx.lineTo(0,5); ctx.fill();
    });
    glow(0,-165,32+61*max(0,sin(angle))**6);
    oval(0,-165,8,8,paper);
    for(let i=0;i<22;i++) {
      const a=sin(i*23+t)*i;
      line(a-10,12+i*3,a+12,12+i*3,paper+"93",1.5);
    }
  }
  function stay() {
    coast(true);
    at(x-213*scale,y+39*scale,scale,0,lighthouse);
    // Recessed glazing behind cantilevered balcony slabs.
    at(x+89*scale,y+11*scale,scale,0,()=>{
      path("M-440 183 L-161 137 L229 126 L1100 228 V1000 H-1200Z",deep);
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
      for(let i=0;i<6;i++) line(-170-i*35,166+i*15,81,200+i*18,ink,1.5);
    });
    palm(x+248*scale,y+221*scale,scale*.86);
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

  const scenes=[party,dine,underwater,walk,stay,riding,pool];
  // Each tile flips around its vertical axis. Scroll position drives both
  // faces so reversing direction never restarts a transition.
  const outgoing=document.createElement("canvas");
  const incoming=document.createElement("canvas");
  function tiles(progress:number) {
    const cols=w<=h?5:9;
    const rows=max(3,Math.round(cols*h/w));
    ctx.save();
    ctx.resetTransform();
    ctx.fillStyle=ink;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
      const left=Math.round(canvas.width*col/cols);
      const top=Math.round(canvas.height*row/rows);
      const width=Math.round(canvas.width*(col+1)/cols)-left;
      const height=Math.round(canvas.height*(row+1)/rows)-top;
      const delay=.56*(col+row)/(cols+rows-2);
      const phase=min(1,max(0,(progress-delay)/.44));
      const flip=cos(PI*phase);
      const face=flip>0?outgoing:incoming;
      const size=width*Math.abs(flip);
      const a=left+(width-size)/2;
      if(size<.5) continue;
      ctx.drawImage(face,left,top,width,height,a,top,size,height);
      if(phase>0 && phase<1) {
        ctx.fillStyle=ink;
        ctx.globalAlpha=.52*sin(PI*phase);
        ctx.fillRect(a,top,size,height);
        ctx.globalAlpha=1;
      }
    }
    ctx.restore();
  }
  function draw(position:number,time:number) {
    const ratio=min(window.devicePixelRatio,1.75);
    if(w!==canvas.clientWidth || h!==canvas.clientHeight) {
      w=canvas.clientWidth; h=canvas.clientHeight;
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.lineJoin=ctx.lineCap="round";
    const portrait=w<=h;
    const render=(i:number)=>{
      t=time+position*1.6;
      const depth=position-i;
      scale=min(w/(portrait?685:1120),h/(portrait?1090:665))*(1+.05*depth);
      x=w*(portrait?.5:i%2?.326:.674)+depth*scale*48;
      y=h*(portrait?.38:.52);
      scenes[i]();
    };
    const i=Math.floor(position);
    const progress=min(1,max(0,(position-i-.34)/.32));
    if(progress===0 || progress===1) {
      render(i+progress);
    } else {
      for(const face of [outgoing,incoming]) {
        if(face.width!==canvas.width || face.height!==canvas.height) {
          face.width=canvas.width;
          face.height=canvas.height;
        }
        render(face===outgoing?i:i+1);
        face.getContext("2d")!.drawImage(canvas,0,0);
      }
      tiles(progress);
    }
    ctx.fillStyle=fiber; ctx.fillRect(0,0,w,h);
  }
  return {draw,dispose(){paths.clear(); outgoing.width=incoming.width=canvas.width=0;}};
}


