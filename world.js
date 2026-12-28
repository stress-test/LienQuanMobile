'use strict';
function world(canvas){
 const {put:P,tr:T,I,begin,end,project,actor}=renderer(canvas);
 const {H,clamp,laneX,alive,dist}=TV;
 const {sin,cos,PI}=Math, tau=2*PI;
 const ink='#10182c',dark='#182d49',gold='#e7ba6f',ice='#cefaff';
 const teamColor=['#43edff','#ff604b','#ffe06d'],banner=['#155aa8','#b72c41','#795794'];
 let now=0;
 function lobby(id,turn,t,small,zoom=0,strike=0,motion=0){
   now=t;const ratio=canvas.width/canvas.height;
   const portrait=ratio<.93;
   const distance=portrait?7.52-3.82*zoom:5.96-3.29*zoom+Math.max(0,1.57-ratio)*2.28;
   begin(0,1.89+.375*zoom,distance,0,portrait?.109-.016*zoom:.072-.027*zoom,portrait?.79:.675,t,true,portrait?0:-.023,small);
   const light=H[id].light;
   P('disk',I,0,-.162,0,4.22,.279,4.22,dark,1);
   P('disk',I,0,-.208,0,4.31,.053,4.31,gold,1);
   P('disk',I,0,-.031,0,3.8,.066,3.8,'#243853',1);
   P('disk',I,0,.006,0,2.48,.012,2.48,'#162940');
   for(const r of [2.45,2.56,3.66,4.14])P('line',I,0,.023,0,r,1,r,r===2.56?light:gold,2);
   P('disk',I,0,.024,0,1.28,.007,.832,ink);
   for(let j=0;j<32;j++){
     const a=T(I,0,0,0,j*tau/32+t*.048);
     P('box',a,0,.024,1.532,j%4===0?.143:.039,.02,j%4===0?.143:.133,j%4===0?light:gold,2,j%4===0?.785:0);
   }
   for(let j=0;j<44;j++){
     const a=j*3.87+t*.16,r=1.2+sin(j*14)*.716,y=(j*1.22+t*.245)%3.5;
     P('gem',I,r*cos(a),y,r*sin(a),.013,.032,.013,j%2?light:gold,2);
   }
   actor(id,0,pose(T,T(I,0,.012,0,turn+.049*sin(t*.82)),id,t,motion,strike,true));
   end();
 }
 function building(a,m,col){
   const core=a.type==='core',base=banner[a.team],n=core?6:4;
   for(const [y,r,h,color] of [[.094,3.31,.19,'#344659'],[.235,3.08,.12,'#687177'],[.34,2.83,.09,gold],[.5,2.66,.24,dark],[.66,2.55,.094,gold]]){
     P('tube',m,0,y,0,r,h,r,color,1);
   }
   P('taper',m,0,1.26,0,2.37,1.22,2.37,'#4c6077',1);
   P('taper',m,0,1.774,0,2.7,.45,2.7,base,1,0,PI);
   P('tube',m,0,1.969,0,2.646,.096,2.646,gold,1);
   P('tube',m,0,2.04,0,2.456,.082,2.456,dark);
   const orb=T(m,0,2.99+.089*sin(now*2),0,now*.57);
   P('gem',orb,0,0,0,.94,1.96,.94,base,1);
   P('gem',orb,0,.073,0,.668,1.991,.668,col,2,PI/6);
   for(let j=0;j<6;j++){
     const a=T(orb,0,0,0,j*tau/6);
     P('blade',a,0,-.189,.455,.181,.96,.078,col,2,0,.42);
     P('gem',a,0,.222,.625,.089,.294,.089,col,2);
   }
   P('line',m,0,2.65,0,2.01,.1,2.01,col,2,now,.38);
   for(let j=0;j<8;j++){
     const f=T(m,0,0,0,j*tau/8);
     P('blade',f,0,1.076,1.115,.414,1.494,.251,gold,1,0,-.216);
     P('blade',f,0,1.138,1.201,.236,1.086,.178,base,1,0,-.216);
     P('gem',f,0,1.071,1.294,.107,.34,.086,col,2);
     if(j%2===0){
       P('blade',f,0,2.31,1.14,.411,1.703,.326,gold,1,0,-.18);
       P('blade',f,0,2.268,1.216,.308,1.471,.246,base,1,0,-.18);
       P('blade',f,0,2.593,1.17,.108,1.062,.121,col,2,0,-.18);
     }
   }
   if(!core){
     // Crested pennants on the two sides of each tower.
     for(const sign of [-1,1]){
       const b=T(m,1.11*sign,1.65,0,0,0,-sign*.22);
       P('tube',b,sign*.26,0,0,.075,.855,.075,gold,1,0,0,PI/2);
       P('blade',b,sign*.34,-.515,.02,.473,1.18,.097,base,0,0,PI+.09*sin(now*2+sign));
       P('gem',b,sign*.34,-.39,0,.18,.474,.168,col,2);
     }
   }
   if(a.lock)P('ring',m,0,3.32,0,2.77,.1,2.77,gold,2,now,.37);
 }
 function smallUnit(a,m,c){
   const beast=a.type==='beast',base=beast?'#72548a':banner[a.team];
   const swing=a.moving?sin(now*12+a.id)*.434:0;
   if(beast){
     P('rock',m,0,.711,0,.873,.721,.714,'#493462',1);
     P('rock',m,0,.941,.241,.569,.613,.579,'#38234a');
     for(const s of [-1,1]){
       P('blade',m,s*.249,1.266,.164,.212,.809,.166,gold,1,0,-.38,-s*.457);
       P('orb',m,s*.432,.777,.081,.539,.537,.476,base);
       P('rock',m,s*.469,.431,.211,.426,.47,.49,base,1);
       P('orb',m,s*.219,.234,-.052,.394,.523,.547,ink);
       P('gem',m,s*.109,.955,.51,.159,.078,.075,c,2,0,0,s*.31);
       for(let j=0;j<3;j++)P('blade',m,s*(.339+.11*j),.219,.416,.072,.341,.159,gold,1,0,2.38);
     }
     P('gem',m,0,.637,.486,.227,.373,.112,c,2);return;
   }
   for(const s of [-1,1]){
     P('box',m,s*.13,.241,0,.186,.484,.253,ink,0,0,swing*s);
     P('rock',m,s*.337,.612,.069,.246,.378,.286,beast?gold:dark,1,0,-swing*s);
     if(beast)P('cone',m,s*.245,1.191,0,.179,.52,.21,gold,1,0,0,-s*.515);
   }
   P('taper',m,0,.519,0,.624,.419,.516,a.flash>0?ice:base,1);
   P('tube',m,0,.449,0,.628,.048,.504,gold,1);
   P('orb',m,0,.877,0,.563,.489,.541,ink,1);
   P('orb',m,0,.967,-.043,.619,.457,.566,base,1);
   for(const s of [-1,1]){
     P('orb',m,s*.28,.685,.074,.257,.26,.295,base,1);
     P('blade',m,s*.16,.981,.234,.094,.361,.104,gold,1,0,0,-s*.849);
     P('gem',m,s*.096,.881,.254,.113,.058,.038,c,2,0,0,s*.16);
   }
   P('blade',m,0,1.176,-.053,.118,.423,.345,base,1,0,-.9);
   if(a.range>5){
     P('tube',m,-.39,.701,.258,.048,.916,.055,gold,1,0,.256);
     P('gem',m,-.39,1.167,.394,.205,.324,.208,c,2);
   }else{
     P('blade',m,-.401,.795,.316,.158,.778,.094,ice,1,0,a.swing>0?1.51:.47);
     P('gem',m,.35,.572,.36,.433,.592,.165,gold,1);
     P('gem',m,.35,.577,.397,.351,.476,.189,base,1);
   }
 }
 const deco=[];let seed=9931;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<660;j++){
   const x=random()*98-49,z=random()*120-60;
   const bank=Math.min(Math.abs(x),Math.abs(Math.abs(x)-laneX(1,z))*(Math.abs(z)>34?.45:1));
   if(bank<5||Math.abs(z)<5||Math.hypot(x,Math.abs(z)-50)<10)continue;
   deco.push({x,z,r:random(),h:random(),type:j%5});
 }
 const grass=[];
 for(let i=0;i<950;i++){
   const x=random()*78-39,z=random()*95-47.5;
   const bank=Math.min(Math.abs(x),Math.abs(Math.abs(x)-laneX(1,z))*(Math.abs(z)>34?.45:1));
   if(bank>4.44&&Math.abs(z)>4.7)grass.push({x,z,r:random()});
 }
 function scenery(player,low){
   P('box',I,0,-.08,0,135,.16,148,'#295452',-1);
   if(!low){
     for(const a of grass){
       if(dist(a,player)>22)continue;
       const [x,y,depth]=project(a.x,0,a.z);
       if(x<-.04||x>1.04||depth<1.2)continue;
       const bush=T(I,a.x,0,a.z,a.r*10);
       for(let j=-1;j<2;j++)P('blade',bush,.133*j,.128,0,.176,.28+a.r*.34,.115,j?'#568344':'#9ac85b',0,0,-.22,-j*.65);
       if(a.r>.63)P('gem',bush,0,.44,0,.147,.158,.131,a.r>.85?'#ffe68b':'#d4adff',2);
     }
   }
   for(const x of [-30,0,30]){
     P('disk',I,x,.003,0,5.69,.005,5.69,'#466370');
     for(const width of [5.64,5.27,3.15])P('line',I,x,.009,0,width,1,width,gold,2);
     for(let j=0;j<8;j++){
       const b=T(I,x,0,0,j*PI/4);
       P('blade',b,0,.008,1.47,.52,j%2===0?1.97:1.23,.006,j%2===0?'#d5bd78':'#85c5cc',2,0,PI/2);
     }
   }
   for(let j=0;j<64;j++){
     const s=j*tau/64;
     P('rock',I,sin(s)*61,-1,cos(s)*73,17+7*cos(j),17+13*sin(j*13),20,'#47607c',0,j,.126,.17);
     P('rock',I,sin(s)*57,0,cos(s)*71,15,11+8*sin(j*13),19,'#456c74',0,-j);
   }
   for(let j=0;j<deco.length;j++){
     const a=deco[j],r=.64+a.r*1.18,[u,v,d]=project(a.x,1,a.z);
     if(d<-1||d>(low?35:56)||u<-.24||u>1.24||dist(a,player)<2.2||d<8)continue;
     const b=T(I,a.x,0,a.z,j);
     if(a.type<2){
       const h=1.26+a.h*2.7;
       if(low)P('tube',b,.29,.008,-.16,r*2.58,.012,r*2.16,'#123f38');
       P('taper',b,0,h*.402,0,.492,h*.832,.447,'#553e33',0,0,.056,.129);
       const palette=j%13===0?['#65355c','#a35080','#cb759c']:j%3===1?['#125444','#246554','#488a56']:['#194538','#356849','#72953e'];
       for(let k=0;k<(low?3:6);k++){
         const u=k*2.4+j,R=r*(.84-.113*k);
         const X=sin(u)*R,Y=h*(.618+.084*k),Z=cos(u)*R;
         if(k<3)P('taper',b,X*.43,Y*.746,Z*.43,.217,h*.54,.235,'#473831',0,u,.526);
         P('rock',b,X,Y,Z,r*(1.99-.134*k),r*(1.39-.066*k),r*1.82,palette[Math.floor(k*(low?1:.5))],4,u,.15*sin(j+k),.091*cos(k));
         if(!low&&k>2)P('orb',b,X-.112,Y+.414*r,Z,r*1.352,.603*r,r*1.403,palette[2],4,u);
       }
       if(!low&&j%3===0)for(let f=0;f<3;f++)P('rock',b,.621*cos(f*2),.231,.609*sin(f*2),1.218,.88,.948,palette[f],4);
     }else if(a.type===2){
       P('rock',b,0,.24,0,r*1.64,r*1.25,r*1.49,'#567272');
       P('rock',b,0,r*.645,0,r*1.165,r*.42,r*1.21,'#588b54');
     }else for(let k=-1;k<=1;k++)P('orb',b,k*.488,.263,.2*k,1.303,.73*r*(k?1:1.22),1.076,k?'#2a6753':'#74964c',4,0,0,-k*.365);
   }
   for(const l of [-30,0,30])for(const s of [-1,1]){
     for(let j=-2;j<=2;j++){
       P('box',I,l+s*4.33,.073,1.474*j,.62,.316,1.431,'#556170');
       P('box',I,l+s*4.33,.256,1.474*j,.606,.048,1.42,gold,1);
     }
   }
   for(const l of [-30,0,30])for(const s of [-1,1])for(const k of [-1,1]){
     const b=T(I,l+s*4.21,0,k*3.7);
     P('taper',b,0,.66,0,.761,1.32,.761,dark);
     P('tube',b,0,1.26,0,.695,.147,.695,gold,1);
     P('gem',b,0,1.677,0,.411,.816,.411,'#80ffef',2,now);
   }
 }
 const poses=new Map();
 function fight(g,player,cam,t,low){
   now=t;
   const R=cam.zoom,pitch=cam.pitch,yaw=cam.yaw;
   begin(cam.x-sin(yaw)*R*cos(pitch),1.56+sin(pitch)*R,cam.z+cos(yaw)*R*cos(pitch),yaw,pitch,.96,t,false,0,low);
   scenery(player,low);
   for(const a of g.units){
     if(!alive(a))continue;
     const [u,v,d]=project(a.x,1,a.z);
     if(d<1||d>65||u<-.32||u>1.32||v>1.54)continue;
     const c=teamColor[a.team],hero=a.type==='hero',structure=TV.structures(a);
     const size=a.boss?2.25:a.type==='beast'?1.44:a.type==='core'?1.57:1;
     let heading=a.angle,moving=+a.moving;
     if(hero){
       let prev=poses.get(a.id);
       if(!prev||prev.t>t||t-prev.t>.43||prev.h!==a.h)prev={angle:heading,motion:moving,t,h:a.h};
       const dt=t-prev.t;
       const delta=a.angle-prev.angle;
       prev.angle+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*18));
       prev.motion+=(moving-prev.motion)*(1-Math.exp(-dt*14));prev.t=t;
       heading=prev.angle;moving=prev.motion;poses.set(a.id,prev);
     }
     const m=T(I,a.x,0,a.z,PI-heading,0,0,size,size,size);
     if(low)P('tube',m,0,.009,0,hero?1.7:1.26,.014,hero?1.29:1,'#244346');
     if(a.id===player.target||hero||a.back>0)P('ring',m,0,.03,0,2.07,1,2.07,a===player?'#93ff87':a.id===player.target?'#ffe359':c,2);
     if(structure){
       const near=dist(a,player);
       if(a.team!==player.team&&!a.lock&&near<a.range+6)P('line',I,a.x,.028,a.z,a.range*2,1,a.range*2,'#ff694e',2);
       if(d<R-.7&&Math.abs(u-.5)<.26&&near<9)continue;
       building(a,m,c);
     }else if(hero){
       if(d<4.6&&a!==player&&Math.abs(u-.5)<.13)continue;
       actor(a.h,a===player||(!low&&d<16)?1:2,pose(T,m,a.h,t,moving,a.swing>0?1-Math.min(1,a.swing/.33):0),a.flash>.056);
       if(a.shield>0||a.back>0||a.buff>0)for(let j=0;j<3;j++)P('line',m,0,.4+j*.54+sin(t*6)*.16,0,2.29,1,2.29,a.buff>0?gold:ice,2,t+j,.3);
       if(a.stun>0)P('ring',m,0,2.81,0,.86,1,.86,'#ffe484',2,t*3,.26);
     }else smallUnit(a,m,c);
   }
   for(const e of g.events){
     const f=(g.t-e.t)/.43;
     if(f<0||f>1||['hit','kill','buff','break'].includes(e.kind))continue;
     if(e.kind==='ring'){
       P('ring',I,e.x2,.08,e.z2,2*f*e.value,.1,2*f*e.value,e.color,2);
       for(let k=0;k<12;k++)P('gem',I,e.x2+sin(k*tau/12)*f*e.value,.32,e.z2+cos(k*tau/12)*f*e.value,.19,(1-f)*2,.19,e.color,2);
     }else{
       for(let j=0;j<8;j++){
         const v=clamp(f*1.49-j*.034,0,1),q=e.kind==='slash'?.24:.145;
         P('gem',I,e.x+(e.x2-e.x)*v,1.1+sin(v*PI)*.52,e.z+(e.z2-e.z)*v,q,q*2,q,e.color,2);
       }
     }
   }
   end();
 }
 return {fight,lobby,project};
}
