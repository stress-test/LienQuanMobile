'use strict';
function world(canvas){
 const {put:P,tr:T,I,begin,end,project}=renderer(canvas);
 const {H,clamp,laneX,alive,dist}=TV;
 const {sin,cos,PI}=Math, tau=2*PI;
 const ink='#10182c',dark='#182d49',gold='#e7ba6f',ice='#cefaff';
 const teamColor=['#43edff','#ff604b','#ffe06d'],banner=['#155aa8','#b72c41','#795794'];
 let now=0;
 function avatar(m,h,run,attack,preview,flash){
   const hero=H[h],w=hero.weapon,heavy=hero.role===3,robed=w==='staff',twin=w==='twin';
   const G=flash?'#fff5da':hero.metal,C=flash?'#ffa482':hero.color,L=hero.light;
   const rhythm=now*11,step=run?sin(rhythm):0,breath=.016*sin(now*2+h);
   const bob=breath+Math.abs(step)*.07;
   const hip=T(m,0,1.08+bob,0,step*.13);
   const chest=T(hip,0,.04,0,-step*.3-attack*.85,run?.17:0,0,heavy?1.21:1,1,heavy?1.15:1);
   // articulated legs, greaves and boots
   for(const s of [-1,1]){
     const thigh=T(hip,.155*s,-.016,s*.042,.15*s,-step*s*.69-.1,.15*s);
     const knee=T(thigh,0,-.49,0,0,.16+Math.max(0,-step*s)*.76);
     P('taper',thigh,0,-.22,0,.278,.56,.31,ink,0,0,PI);
     P('tube',thigh,0,-.32,0,.289,.083,.32,G,1);
     P('taper',knee,0,-.214,0,.294,.472,.315,C,1,0,PI);
     P('gem',knee,0,-.023,.12,.28,.365,.177,G,1);
     P('gem',knee,0,-.011,.203,.127,.17,.05,L,2);
     P('box',knee,0,-.45,.082,.246,.207,.386,ink);
     P('taper',knee,0,-.425,.195,.278,.164,.292,G,1);
     P('blade',knee,0,-.22,.148,.107,.4,.077,G,1,0,PI);
   }
   if(h===15||h===13){
     for(const s of [-1,1]){
       const wing=T(chest,.312*s,.686,-.229,s*(.45+sin(now*2)*.18));
       for(let j=0;j<5;j++)P('blade',wing,s*(.29+j*.104),.179-j*.137,-j*.086,.407,1.25-j*.092,.166,j%2?C:G,1,0,-.48,-s*(.55+.22*j));
     }
   }
   if(h===5||h===8){
     const ring=T(chest,0,1.01,-.4);
     P('ring',ring,0,0,0,1.08,.05,1.08,L,2,0,PI/2);
     for(let j=0;j<12;j++)P('gem',ring,.546*cos(j*PI/6),.546*sin(j*PI/6),0,.043,.176,.053,G,1,0,0,j*PI/6-PI/2);
   }
   // Split cape with individually animated panels and metallic piping.
   for(let j=-2;j<=2;j++){
     const cape=T(chest,j*.138,.61,-.228,0,.26+(run?.56:0)+.07*sin(now*2+j*.4),j*.122);
     const length=(robed?1.65:1.43)-Math.abs(j)*.096;
     P('taper',cape,0,-length/2,0,.505,length,.086,j===0?dark:C);
     P('box',cape,0,-length+.04,-.026,.427,.054,.076,G,1);
     if(Math.abs(j)===2)P('box',cape,j*.078,-length/2,-.027,.04,length,.04,G,1);
     if(!j){
       P('gem',cape,0,-.57,-.081,.334,.755,.105,G,1);
       P('gem',cape,0,-.57,-.136,.174,.46,.054,L,2);
     }
   }
   P('taper',chest,0,.279,0,.755,.718,.501,ink,0,0,PI);
   P('taper',chest,0,.537,0,.88,.407,.58,C,1,0,PI);
   for(let k=0;k<3;k++)P('taper',chest,0,.15+k*.109,.061,.55+k*.035,.157,.4,k===0?G:dark,1,0,PI);
   P('tube',chest,0,.042,0,.607,.126,.46,G,1);
   P('gem',chest,0,.042,.255,.243,.246,.127,L,2);
   P('tube',chest,0,.722,0,.53,.111,.505,G,1);
   for(const s of [-1,1]){
     P('gem',chest,.177*s,.539,.226,.49,.285,.253,C,1,0,0,s*.28);
     P('blade',chest,.199*s,.57,.327,.116,.478,.086,G,1,0,0,-s*1.03);
     P('taper',chest,.301*s,-.1,0,.289,.471,.46,C,1,0,0,s*.3);
     P('blade',chest,.351*s,-.124,.2,.147,.463,.102,G,1,0,PI,-s*.21);
   }
   P('gem',chest,0,.499,.324,.217,.381,.13,G,1);
   P('gem',chest,0,.52,.384,.119,.237,.079,L,2);
   for(const s of [-1,1]){
     const main=s===-1;
     const arm=T(chest,.425*s,.655,0,0,step*s*.58+(main?attack*1.12:0)-.03,.21*s+breath);
     const elbow=T(arm,0,-.374,0,0,main?-.49-attack*.6:-.38,.071*s);
     const hand=T(elbow,0,-.357,.034);
     P('tube',arm,0,-.214,0,.214,.44,.216,ink);
     P('rock',arm,0,0,0,.486,.397,.528,G,1);
     P('rock',arm,.022*s,.046,0,.454,.389,.52,C,1);
     P('gem',arm,.015*s,.033,.261,.21,.23,.084,L,2);
     for(let j=0;j<(heavy?3:2);j++)P('blade',arm,s*(.13+j*.055),.156-j*.074,-j*.084,.154,.441+j*.045,.125,j?C:G,1,0,-.45,-s*.79);
     P('taper',elbow,0,-.147,0,.291,.339,.307,C,1,0,PI);
     P('tube',elbow,0,-.067,0,.315,.073,.322,G,1);
     P('orb',hand,0,0,0,.224,.266,.231,ink);
     if(w==='rock'||w==='dragon'){
       P('rock',hand,0,-.015,0,.452,.486,.461,C,1);P('gem',hand,0,0,.214,.247,.315,.111,L,2);continue;
     }
     if(!main&&!twin)continue;
     const weapon=T(hand,0,0,0,.18*s,.57-attack*1.3,s*.18);
     if(robed){
       P('tube',weapon,0,.126,0,.058,2.136,.058,G,1);
       P('gem',weapon,0,1.36+.046*sin(3*now),0,.344,.63,.333,L,2,now);
       P('ring',weapon,0,1.36,0,.682,.03,.682,G,1,now,PI/2);
       for(const v of [-1,1])P('blade',weapon,v*.147,1.062,0,.138,.652,.132,G,1,0,0,-v*.567);
     }else if(w==='bow'){
       for(const v of [-1,1]){
         P('blade',weapon,0,.421*v,.176,.186,.992,.149,G,1,0,v>0?.33:PI-.33);
         P('blade',weapon,0,.44*v,.207,.084,.93,.15,L,2,0,v>0?.33:PI-.33);
       }
       P('box',weapon,0,0,.31,.015,1.75,.015,L,2);
     }else if(w==='rifle'){
       P('tube',weapon,0,0,.46,.172,1.58,.172,G,1,0,PI/2);P('box',weapon,0,.04,.29,.236,.291,.731,C,1);
       P('tube',weapon,0,0,1.22,.21,.179,.21,ink,1,0,PI/2);P('tube',weapon,0,0,1.316,.159,.05,.159,L,2,0,PI/2);
     }else if(w==='hammer'||w==='axe'){
       P('tube',weapon,0,.251,0,.081,1.62,.081,G,1);
       P('box',weapon,0,.932,0,.688,.433,.393,C,1);
       for(const v of [-1,1])P('gem',weapon,v*.318,.929,0,.308,w==='axe'?.89:.65,.494,G,1);
       P('gem',weapon,0,.92,.21,.245,.321,.119,L,2);
     }else{
       const len=twin?.81:1.32;
       const b=T(hand,0,0,0,0,.48+attack*2.06,s*.72);
       P('tube',b,0,0,0,.068,.441,.068,ink);
       P('gem',b,0,.211,0,.146,.208,.121,G,1);
       P('blade',b,0,-.198,0,.144,.61,.15,G,1,0,0,PI/2);
       P('blade',b,0,-.196-len/2,0,w==='katana'?.169:.326,len,.133,ice,1,0,PI);
       P('blade',b,0,-.182-len*.45,.022,.153,len*.95,.173,L,2,0,PI);
       P('gem',b,0,-.22,.073,.144,.283,.128,G,1);
     }
   }
   // Sculpted visors, masks, horns, hair and crests.
   const head=T(chest,0,.996,0,step*.19+sin(now*.75)*.074,-.043,0,1.06,1.06,1.06);
   const mask=[0,3,4,6,9,15].includes(h),hair=['#048899','#dfe9ff','#f33626',C,C,'#f9e9b8',ink,'#229369','#e2edff','#b56127','#fd79ba','#40ddcb','#603b24','#ebedff','#2d2633',C][h];
   P('orb',head,0,.032,-.04,.56,.602,.527,mask?C:hair,mask?1:0);
   P('rock',head,0,-.041,.071,.418,.464,.392,mask?ink:h===5?'#945741':'#e7a57e');
   for(const s of [-1,1]){
     P('gem',head,s*.093,-.009,.272,.137,.055,.059,mask?L:ink,2,0,0,s*.24);
     if(!mask){
       P('gem',head,s*.092,-.018,.299,.05,.042,.018,L,2);
       P('blade',head,s*.125,.174,.161,.11,.316,.145,hair,0,0,-.3,-s*.72);
     }
     P('blade',head,s*.153,.075,.199,.097,.38,.121,G,1,0,0,-s*1.11);
     P('blade',head,s*.191,-.076,.152,.134,.39,.134,mask?G:hair,1,0,PI,-s*.32);
     if(h!==12&&h!==14){
       const long=[6,13,15].includes(h);
       P('blade',head,s*.266,.168,-.046,.115,long?.69:.446,.139,G,1,0,-.57,-s*.56);
       if(preview||h===0)P('blade',head,s*.299,.086,-.074,.092,.308,.115,G,1,0,-.8,-s*.87);
     }
     if(h===9)P('orb',head,s*.202,-.088,.03,.44,.66,.49,hair);
     if(h===10||robed||w==='bow')P('taper',head,s*.201,-.23,-.203,.246,.842,.26,hair,0,0,.39,s*.22);
     if(h===12)P('tube',head,.119*s,.095,.219,.179,.118,.182,G,1,0,PI/2);
   }
   if(!mask&&h!==10&&h!==14)P('gem',head,0,-.125,.251,.117,.017,.02,'#9b3e4c');
   if(h===15||h===9){
     P('rock',head,0,-.115,.267,.286,.193,.265,C);
     P('box',head,0,-.063,.39,.149,.081,.049,ink);
     for(const s of [-1,1])P('cone',head,s*.116,-.176,.319,.054,.154,.072,ice,1,0,PI);
   }else if(mask||h===10||h===14)P('gem',head,0,-.153,.222,.297,.326,.158,h===0?G:C,1);
   if(h===0||h===6||h===15){
     P('blade',head,0,.108,.221,.159,.468,.134,G,1);
     P('gem',head,0,.213,.25,.076,.164,.074,L,2);
     for(let j=0;j<5;j++)P('gem',head,0,.361-j*.035,-.064-j*.106,.153,.317,.457,j%2?hair:C,0,0,-.146-j*.22);
   }else if(h===8||h===9||h===14)P('cone',head,0,-.274,.155,.331,.354,.264,hair,0,0,PI);
   else P('gem',head,0,.124,.224,.109,.22,.087,L,2);
 }
 function lobby(id,turn,t,small){
   now=t;const ratio=canvas.width/canvas.height;
   const portrait=ratio<.93;
   begin(0,1.82,portrait?6.75:5.65,0,portrait?.099:.089,portrait?.79:.702,t,true,portrait?0:-.023);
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
   avatar(T(I,0,.012,0,turn+.084*sin(t*.82)),id,false,0,true,false);
   end();
 }
 function building(a,m,col){
   const core=a.type==='core',base=banner[a.team],n=core?6:4;
   P('tube',m,0,.173,0,3.08,.34,3.08,dark);
   P('tube',m,0,.351,0,2.79,.083,2.79,gold,1);
   P('taper',m,0,1,0,2.35,1.24,2.35,'#607585');
   P('tube',m,0,1.63,0,1.929,.212,1.929,base,1);
   P('tube',m,0,1.79,0,2.124,.14,2.124,gold,1);
   P('gem',m,0,2.84+.146*sin(now*2),0,1.13,2.09,1.13,col,2,now);
   for(let j=0;j<n;j++){
     const f=T(m,0,0,0,j*tau/n);
     P('blade',f,0,1.89,.959,.41,2.464,.392,gold,1,0,.117);
     P('gem',f,0,1.63,1.119,.223,.721,.194,col,2);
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
   const swing=a.moving?sin(now*12+a.id)*.332:0;
   for(const s of [-1,1]){
     P('box',m,s*.13,.241,0,.186,.484,.253,ink,0,0,swing*s);
     P('rock',m,s*.337,.612,.069,.246,.378,.286,beast?gold:dark,1,0,-swing*s);
     if(beast)P('cone',m,s*.245,1.191,0,.179,.52,.21,gold,1,0,0,-s*.515);
   }
   P('taper',m,0,.524,0,.626,.559,.567,a.flash>0?ice:base);
   P('orb',m,0,.916,0,.57,.502,.55,base,1);
   P('box',m,0,.898,.241,.373,.09,.067,c,2);
   if(!beast){
     P('cone',m,0,1.156,0,.673,.398,.673,a.range>5?base:gold,1);
     P('blade',m,-.399,.81,.292,.122,.736,.114,c,2,0,a.swing>0?1.51:.47);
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
     P('cone',I,sin(s)*60,-1,cos(s)*73,18+7*cos(j),20+14*sin(j*13),20,'#617e95');
   }
   for(let j=0;j<deco.length;j++){
     const a=deco[j],r=.64+a.r*1.18,[u,v,d]=project(a.x,1,a.z);
     if(d<-1||d>(low?35:56)||u<-.24||u>1.24||dist(a,player)<2.2||d<8)continue;
     const b=T(I,a.x,0,a.z,j);
     if(a.type<2){
       const h=1.26+a.h*2.7;
       P('tube',b,.29,.008,-.16,r*2.58,.012,r*2.16,'#123f38');
       P('tube',b,0,h*.251,0,.316,h*.54,.316,'#614944');
       for(let k=0;k<3;k++)P('cone',b,0,h*(.56+.26*k),0,(2.43-.43*k)*r,h*.76,(2.43-.43*k)*r,['#134a47','#1c7155','#449358'][k]);
     }else if(a.type===2){
       P('rock',b,0,.24,0,r*1.64,r*1.25,r*1.49,'#567272');
       P('rock',b,0,r*.645,0,r*1.165,r*.42,r*1.21,'#588b54');
     }else for(let k=-1;k<=1;k++)P('gem',b,k*.42,.31,.2*k,.869,r*(k?1:1.51),.943,k?'#357345':'#6ba54a',0,0,0,-k*.365);
   }
   for(const l of [-30,0,30])for(const s of [-1,1])for(const k of [-1,1]){
     const b=T(I,l+s*4.21,0,k*3.7);
     P('taper',b,0,.66,0,.761,1.32,.761,dark);
     P('tube',b,0,1.26,0,.695,.147,.695,gold,1);
     P('gem',b,0,1.677,0,.411,.816,.411,'#80ffef',2,now);
   }
 }
 function fight(g,player,cam,t,low){
   now=t;
   const R=cam.zoom,pitch=cam.pitch,yaw=cam.yaw;
   begin(cam.x-sin(yaw)*R*cos(pitch),1.19+sin(pitch)*R,cam.z+cos(yaw)*R*cos(pitch),yaw,pitch,.98,t,false);
   scenery(player,low);
   for(const a of g.units){
     if(!alive(a))continue;
     const [u,v,d]=project(a.x,1,a.z);
     if(d<1||d>65||u<-.32||u>1.32||v>1.54)continue;
     const c=teamColor[a.team],hero=a.type==='hero',structure=TV.structures(a);
     const size=a.boss?2.25:a.type==='beast'?1.44:a.type==='core'?1.57:1;
     const m=T(I,a.x,0,a.z,PI-a.angle,0,0,size,size,size);
     P('tube',m,0,.009,0,hero?1.7:1.26,.014,hero?1.29:1,'#244346');
     if(a.id===player.target||hero||a.back>0)P('ring',m,0,.03,0,2.07,1,2.07,a===player?'#93ff87':a.id===player.target?'#ffe359':c,2);
     if(structure){
       const near=dist(a,player);
       if(a.team!==player.team&&!a.lock&&near<a.range+6)P('line',I,a.x,.028,a.z,a.range*2,1,a.range*2,'#ff694e',2);
       if(d<R-.7&&Math.abs(u-.5)<.26&&near<9)continue;
       building(a,m,c);
     }else if(hero){
       if(d<4.6&&a!==player&&Math.abs(u-.5)<.13)continue;
       if(d<29||!low)avatar(m,a.h,a.moving,Math.min(1,a.swing*4),false,a.flash>.056);
       else smallUnit(a,T(m,0,0,0,0,0,0,1.5,1.5,1.5),H[a.h].light);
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
