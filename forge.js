'use strict';
// Hero sculpture. Positions, normals, dye, finish, joint and cloth weight are packed together.
// All dimensions use the same local units as the character rig in pose().
function forge(hero,lod=0){
 const {id:h,weapon:w,role}=hero,full=lod===0,near=lod<2;
 const lady=[1,2,5,10,11,13].includes(h),caster=w==='staff',titan=role===3,archer=w==='bow';
 const stone=h===3,dragon=h===15,lion=h===9,helm=h===0||h===6;
 const C=hero.color,L=hero.light,G=hero.metal,K='#0e1424',D='#222940',S='#bfd8e6',black='#090c18';
 const skin=h===5?'#b06b47':h===7?'#cb8761':lady?'#ffd1b7':'#dca17d';
 const hair=['#088ba2','#dee6ff','#b40f29','#54594a','#211736','#372121','#302331','#1d6b55','#e3f0ff','#97522d','#da387e','#42baab','#633721','#e5c9ff','#271d21','#15629a'][h];
 const {PI,sin,cos,sqrt}=Math,tau=2*PI;
 const rgb=c=>typeof c!=='string'?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
 const tone=(c,s)=>rgb(c).map(n=>Math.min(1,n*s));
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const norm=a=>{const k=Math.hypot(...a)||1;return [a[0]/k,a[1]/k,a[2]/k]};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const limit=[50000,18000,10000][lod]*36;
 const out=new Float32Array(limit);let at=0,joint=0,mirror=1,wind=0;
 const quality=(a,b,c)=>[a,b,c][lod];
 const nc=quality(18,10,6);
 const base=tone(C,.50),accent=tone(C,1.36),pale=tone(G,1.25);
 function vertex(p,n,c,m,dye=1){
   const u=wind*Math.min(1,Math.abs(p[1])*.8);
   out[at++]=p[0]*mirror;out[at++]=p[1];out[at++]=p[2];
   out[at++]=n[0]*mirror;out[at++]=n[1];out[at++]=n[2];
   out[at++]=c[0]*dye;out[at++]=c[1]*dye;out[at++]=c[2]*dye;
   out[at++]=m;out[at++]=joint;out[at++]=u;
 }
 function tri(a,b,c,color,mat,shade=1){
   const n=norm(cross(sub(b,a),sub(c,a)));const dye=rgb(color);
   vertex(a,n,dye,mat,shade);vertex(b,n,dye,mat,shade);vertex(c,n,dye,mat,shade);
 }
 function grid(rows,col,mat,wrap=true,facets=false,grade=null){
   const ny=rows.length,nx=rows[0].length,c=rgb(col);
   const normals=facets?null:rows.map((row,j)=>row.map((p,i)=>{
     const dx=sub(row[wrap?(i+1)%nx:Math.min(nx-1,i+1)],row[wrap?(i+nx-1)%nx:Math.max(0,i-1)]);
     const dy=sub(rows[Math.min(ny-1,j+1)][i],rows[Math.max(0,j-1)][i]);
     return norm(cross(dx,dy));
   }));
   const wr=(i,j)=>vertex(rows[j][i],normals[j][i],c,mat,grade?grade(i,j):1);
   for(let j=1;j<ny;j++)for(let i=0;i<nx-(wrap?0:1);i++){
     const b=(i+1)%nx;
     if(facets){
       const f=grade?grade(i,j):1;
       tri(rows[j-1][i],rows[j-1][b],rows[j][b],c,mat,f);
       tri(rows[j-1][i],rows[j][b],rows[j][i],c,mat,f);
     }else{wr(i,j-1);wr(b,j-1);wr(b,j);wr(b,j);wr(i,j);wr(i,j-1)}
   }
 }
 function spline(points,k){
   if(k<=1||points.length<3)return points;
   const samples=[];
   for(let i=0;i<points.length-1;i++){
     const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
     for(let j=0;j<k;j++){
       const t=j/k;
       samples.push(b.map((v,l)=>v+.5*t*(c[l]-a[l]+t*(2*a[l]-5*v+4*c[l]-d[l]+t*(3*(v-c[l])+d[l]-a[l])))));
     }
   }
   samples.push(points.at(-1));return samples;
 }
 // Height, lateral/depth radii, fore/aft offset, lateral offset, optional chevron drop.
 function form(rows,col,mat=0,count=nc,smooth=false,facets=false){
   const prof=spline(rows.map(([y,x,z=x,d=0,u=0,v=0])=>[y,x,z,d,u,v]),smooth&&full?2:1);
   const mesh=prof.map(([y,x,z,d,u,v])=>Array.from({length:count},(_,i)=>{
     const a=tau*i/count;
     return [u+sin(a)*Math.max(.0001,x),y-v*Math.pow(Math.max(0,cos(a)),4),d+cos(a)*Math.max(.0001,z)];
   }));
   grid(mesh,col,mat,true,facets,(i,j)=>.74+.26*Math.min(1,j*2/prof.length));
 }
 function oval(x,y,z,a,b,c,color,m=0,n=quality(12,8,5),facets=false){
   const k=facets?4:quality(8,5,3);
   form(Array.from({length:k+1},(_,j)=>{
     const ang=PI*(j/k-.5);return [y+b*sin(ang),a*cos(ang),c*cos(ang),z,x];
   }),color,m,n,false,facets);
 }
 // Taper a cross-section along a curved 3D centreline. The last columns are radii.
 function sweep(path,color,m=0,n=quality(8,5,4),steps=quality(3,1,1),facets=false){
   const seq=spline(path.map(([x,y,z,w,d=w])=>[x,y,z,w,d]),steps);
   const rows=seq.map(([x,y,z,w,d],j)=>{
     const t=norm(sub(seq[Math.min(j+1,seq.length-1)],seq[Math.max(j-1,0)]));
     const left=norm(cross(t,Math.abs(t[2])>.993?[0,1,0]:[0,0,1])),up=cross(left,t);
     return Array.from({length:n},(_,i)=>{
       const a=tau*i/n,r=sin(a)*Math.max(.00005,w),s=cos(a)*Math.max(.00005,d);
       return [x+r*left[0]+s*up[0],y+r*left[1]+s*up[1],z+r*left[2]+s*up[2]];
     });
   });
   grid(rows,color,m,true,facets,(i,j)=>.7+.29*sin(PI*j/seq.length)+.09*cos(i*5));
 }
 function thread(points,c=G,r=.007,finish=1){
   sweep(points.map(p=>[p[0],p[1],p[2],r]),c,finish,quality(6,4,3),quality(2,1,1));
 }
 function plate(points,center,c,finish=1,trim=null){
   const n=points.length;
   for(let j=0;j<n;j++){
     const a=points[j],b=points[(j+1)%n];tri(a,b,center,c,finish,.86+.13*sin(j*3.5));
     if(trim){
       const x=mix(a,center,.125),y=mix(b,center,.125);x[2]+=.002;y[2]+=.002;
       tri(a,b,x,trim,1);tri(b,x,y,trim,1);
     }
   }
 }
 function jewel(x,y,z,rx,ry,c=L,edged=true){
   const corners=[[x,y+ry,z],[x+rx,y,z],[x,y-ry,z],[x-rx,y,z]];
   plate(corners,[x,y,z+rx*.48],edged?G:c,edged?1:2);
   if(edged)plate(corners.map(p=>mix(p,[x,y,z+rx*.57],.28)),[x,y,z+rx*.88],c,2);
 }
 function both(fn){
   const prev=mirror;for(const s of [-1,1]){mirror=s;fn(s)}mirror=prev;
 }
 // Tailored underlayer, articulated cuirass and collar.
 const broad=titan?1.35:lady?.84:archer||role===4?.94:1.04;
 const waist=lady?.151:titan?.29:.208,pec=.334*broad;
 joint=0;
 form([[-.11,.11,.105],[-.075,.23,.14],[.07,.25,.178],[.185,waist,.14],[.21,.16,.105]],K,0,nc,true);
 joint=1;
 form([[-.22,waist,.14],[-.09,waist+.014,.145],[.047,waist,.136],[.21,pec*.84,.171],[.39,pec,.19],[.53,pec*1.03,.175],[.607,.21,.124],[.632,.104,.109]],caster?base:K,0,nc,true);
 form([[.45,.127,.122],[.585,.096,.091],[.744,.099,.089],[.825,.116,.101]],lady||h===12?skin:K,lady?4:0);
 if(lady){
   form([[-.066,.178,.146],[.12,.166,.132],[.26,.225,.166],[.363,.263,.204,.023],[.463,.26,.196,.021],[.538,.262,.141]],C,3,nc,true);
   for(let j=0;j<3;j++)form([[.019+j*.066,.171+j*.019,.14+j*.011,0,0,.04],[.032+j*.066,.177+j*.019,.144+j*.011,0,0,.04]],G,1);
   both(()=>{
     sweep([[.045,.089,.14,.014],[.16,.266,.15,.024],[.206,.418,.155,.043],[.177,.54,.113,.036],[.128,.59,.104,.017]],G,1);
     sweep([[0,.266,.196,.023],[.083,.346,.23,.023],[.177,.407,.197,.041],[.263,.512,.107,.002]],base,3);
     thread([[0,.272,.205],[.086,.353,.253],[.173,.424,.212],[.245,.508,.119]],pale,.009);
     thread([[0,.396,.249],[.077,.442,.242],[.155,.507,.17],[.113,.591,.13]],G,.01);
   });
   jewel(0,.356,.25,.045,.094);
 }else{
   for(let j=0;j<4;j++){
     const x=waist+j*(pec-waist)*.245,y=.004+j*.082;
     form([[y-.067,x,.152+j*.01,0,0,.053],[y-.02,x+.014,.17+j*.009,0,0,.05],[y+.066,x+.009,.167+j*.01,0,0,.079]],j%2?D:base,1);
     form([[y-.017,x+.015,.172+j*.009,0,0,.05],[y-.004,x+.016,.173+j*.009,0,0,.05]],j===2?G:accent,1);
   }
   form([[.26,.268,.204,.016,0,.091],[.33,pec,.213,.017,0,.056],[.469,pec+.03,.235,.008],[.554,pec,.207],[.596,.221,.129]],C,1,nc,true);
   both(()=>{
     const p=pec;
     plate([[0,.224,.238],[p*.65,.302,.193],[p*1.04,.456,.081],[p*.89,.593,.114],[p*.48,.535,.203],[0,.47,.264]],[p*.47,.424,.278],base,1,G);
     for(let i=0;i<(near?3:1);i++){
       const dy=i*.053;
       sweep([[.017,.295+dy,.274,.008],[p*.45,.354+dy,.294,.017],[p*.82,.432+dy,.218,.025],[p*1.02,.539+dy,.134,.001]],i===0?G:i===1?C:G,1,5,2,true);
     }
   });
   jewel(0,.373,.293,.078,.155);
 }
 form([[.522,.147,.146],[.584,.171,.162],[.638,.154,.142],[.649,.128,.109]],h===14?'#a92627':base,3);
 form([[.614,.171,.156],[.629,.175,.158]],G,1);
 // Broad belt, inset buckle and hinged hip guards.
 form([[-.096,waist+.046,.181],[-.056,waist+.052,.184],[.005,waist+.04,.163],[.033,waist+.023,.156]],K,0);
 for(const y of [-.086,.003])form([[y,waist+.055,y<0?.186:.167],[y+.014,waist+.052,y<0?.189:.168]],G,1);
 jewel(0,-.034,.186,.08,.094);
 both(()=>{
   for(let j=0;j<(near?3:1);j++){
     const x=waist+.039+j*.041,y=-.109-j*.13;
     plate([[x-.068,y+.067,.137],[x+.055,y+.082,.061],[x+.142,y-.099,.039],[x+.045,y-.213,.109],[x-.042,y-.072,.179]],[x+.049,y-.065,.17],j===1?C:base,1,G);
     if(near)thread([[x-.051,y+.055,.15],[x+.029,y-.062,.182],[x+.047,y-.181,.132]],G);
   }
 });
 // A tabard is attached at the belt rather than the thigh.
 joint=17;
 const skirt=caster?1.04:lady?.42:.555;
 if(!archer&&w!=='twin'&&h!==12){
   const skirtRows=[];
   for(let j=0;j<=8;j++){
     const t=j/8;skirtRows.push(Array.from({length:9},(_,i)=>{
       const u=i/4-1;
       return [u*(.124+sin(PI*t)*.026),-t*(skirt-.138*Math.abs(u)),.167+.057*t+.022*cos(u*4)];
     }));
   }
   wind=.19;grid(skirtRows,C,3,false,false,i=>i===0||i===8?.54:1);
   both(()=>thread(skirtRows.map(row=>row[8]),G,.009));
   thread(skirtRows.at(-1),G,.013);jewel(0,-.128,.206,.052,.086);
   wind=0;
 }
 if(caster){
   const rows=[];
   for(let j=0;j<=12;j++){
     const t=j/12;
     rows.push(Array.from({length:25},(_,i)=>{
       const a=.56+(tau-1.12)*i/24,r=waist+.088+.128*t+.13*t*t+.039*sin(a*9)*t;
       return [sin(a)*r,-t*(1.18-.218*Math.cos(a)-.058*Math.cos(a*8)),r*cos(a)-.117*t]; 
     }));
   }
   wind=.2;grid(rows,h===5?G:base,3,false,false,(i,j)=>.88+.115*sin(i*2)+.06*j/12);
   thread(rows[12],G,.021);thread(rows[11],accent,.012);
   for(const k of [0,24,6,18])thread(rows.map(r=>r[k]),G,.011);
   wind=0;
 }
 // Boots, tassets and tendon-shaped greaves.
 both(s=>{
   const b=s<0?3:6,f=titan?1.18:lady?.89:1;
   joint=b;
   form([[-.652,.079*f,.086],[-.579,.088*f,.103,.012],[-.486,.102*f,.102],[-.337,.124*f,.142],[-.197,.142*f,.145,.024],[-.047,.138*f,.136],[.09,.099*f,.107]],lady?D:K,0,nc,true);
   for(const j of [0,1]){
     const y=-.405+j*.085,r=.121*f+.012*j;
     form([[y,r,.132],[y+.018,r+.003,.136]],G,1);
   }
   if(!lady&&!caster)plate([[-.09,-.135,.119],[.081,-.072,.132],[.16,-.235,.065],[.076,-.432,.105],[-.032,-.36,.136]],[.051,-.236,.18],base,1,G);
   joint=b+1;
   form([[-.63,.072*f,.072],[-.496,.068*f,.075,-.008],[-.373,.081*f,.086,-.018],[-.219,.11*f,.115,-.021],[-.127,.115*f,.117],[-.022,.093*f,.094],[.049,.078,.076]],base,1,nc,true);
   form([[-.546,.079*f,.09],[-.499,.082*f,.084]],G,1);
   plate([[-.085,-.087,.095],[.093,-.077,.09],[.092,-.271,.054],[.024,-.504,.085],[-.063,-.446,.077],[-.09,-.24,.082]],[.013,-.215,.146],C,1,G);
   thread([[.005,-.086,.128],[.023,-.206,.148],[.019,-.334,.125],[.022,-.459,.107]],pale,.009);
   oval(0,0,.026,.115*f,.12,.126,base,1);
   plate([[-.121,.027,.084],[.041,.148,.147],[.137,.036,.051],[.102,-.065,.117],[0,-.169,.143],[-.092,-.085,.118]],[.003,.008,.193],G,1);
   jewel(.009,.017,.184,.049,.09,C,false);
   joint=b+2;
   form([[-.131,.102*f,.19,.092],[-.098,.111*f,.203,.094],[-.057,.105*f,.202,.097],[-.015,.099*f,.154,.048],[.026,.087*f,.096],[.073,.073,.077]],K,0,nc,true);
   form([[-.101,.113*f,.2,.105],[-.074,.111*f,.193,.11],[-.041,.106*f,.133,.157],[.011,.075*f,.073,.085]],C,1);
   form([[-.117,.109*f,.195,.095],[-.102,.112*f,.203,.099]],G,1);
 });
 // Separate clavicle, elbow, hand and weapon pivots.
 both(s=>{
   const b=s<0?9:12,rad=stone?1.52:titan?1.32:lady?.73:1;
   joint=b;
   form([[-.458,.074*rad,.076*rad],[-.348,.083*rad,.094*rad],[-.229,.106*rad,.105*rad,.012],[-.123,.118*rad,.119*rad],[.006,.137*rad,.124*rad],[.096,.096*rad,.116*rad]],lady?skin:K,lady?4:0,nc,true);
   for(const j of [0,1])form([[-.296+j*.072,.096*rad,.107*rad],[-.268+j*.072,.102*rad,.113*rad]],j?base:G,1);
   if(stone){
     for(let j=0;j<5;j++)oval(.126*sin(j*4),.05+.092*cos(j*4),cos(j*2.4)*.125,.152,.192,.153,j%2?C:'#445b49',0,6,true);
   }else{
     const wide=rad*(lady?.87:1);
     const layers=titan?3:lady?1:2;
     for(let j=0;j<layers;j++){
       const t=layers-1-j,depth=(.205-.028*t)*wide,start=-t*.085,dx=t*.044+.023;
       form([[start-.108,depth,.84*depth,0,dx],[start-.076,depth*1.1,depth,.0,dx],[start+.041,depth,depth*.99,.0,dx],[start+.143,depth*.64,depth*.61,-.014,dx],[start+.178,.002,.002,0,dx]],t%2?C:base,1,nc,true);
       form([[start-.112,depth*1.01,.87*depth,0,dx],[start-.082,depth*1.13,depth,.0,dx]],G,1);
     }
     const v=.213*wide;
     plate([[-.127,.095,v*.6],[.015,.162,v*.6],[.162,.081,v*.58],[.127,-.066,v*.9],[0,-.135,v],[-.079,-.072,v]],[.037,.049,v*1.13],C,1,G);
     jewel(.032,.022,v*1.15,.052,.088);
     if(!archer&&h!==12&&h!==14)for(let j=0;j<(lady?2:titan?5:3);j++){
       const z=.09-j*.078,x=.031+j*.045,y=.078-.03*j;
       const len=(lady?.23:.30)+.035*j;
       sweep([[x,y,z,.068,.049],[x+.118,y+.07,z-.018,.076,.058],[x+len*.78,y+.164,z-.047,.039,.023],[x+len,y+.288-j*.018,z-.117,.001,.001]],j%2?C:G,1,6,quality(3,2,1),true);
       if(near)thread([[x+.047,y+.013,z+.069],[x+.14,y+.084,z+.039],[x+len*.78,y+.16,z-.023],[x+len,y+.288-j*.018,z-.116]],j%2?G:pale,.007);
     }
   }
   joint=b+1;
   oval(0,0,0,.085*rad,.098,.098*rad,K);
   form([[-.441,.059*rad,.061*rad],[-.344,.069*rad,.07*rad],[-.238,.094*rad,.099*rad],[-.158,.115*rad,.113*rad],[-.061,.117*rad,.102*rad],[.006,.084*rad,.082*rad]],base,1,nc,true);
   for(const [y,r] of [[-.37,.074],[-.095,.119]])form([[y,r*rad,r*rad],[y+.027,(r+.006)*rad,(r+.006)*rad]],G,1);
   plate([[-.081,-.103,.076],[.012,.015,.119],[.12,-.083,.068],[.066,-.265,.082],[.013,-.346,.097],[-.042,-.291,.088]],[.018,-.147,.157],C,1,G);
   jewel(.019,-.136,.16,.033,.076);
   joint=b+2;
   if(stone||dragon){
     oval(0,-.067,.028,.191,.206,.194,C,1,7,stone);
     for(let j=0;j<4;j++){
       const x=(j-1.5)*.086;
       sweep([[x,-.042,.137,.061],[x,-.16,.178,.044],[x,-.278,.125,.038],[x,-.339,.049,.003]],G,1);
     }
     jewel(0,-.043,.201,.082,.132);
   }else{
     oval(0,-.072,.026,.074,.102,.088,K);
     for(let i=0;i<4;i++){
       const z=.081-i*.04;
       sweep([[.037,-.046,z,.02],[.052,-.111,z,.024],[.002,-.151,z,.022],[-.044,-.136,z,.016]],i%2?D:K,0,quality(7,4,3),quality(2,1,1));
     }
     sweep([[-.054,-.021,.007,.026],[-.078,-.079,.062,.033],[-.027,-.103,.091,.015]],G,1);
   }
 });
 // Split cape, silk folds and embroidered edges driven by the same vertex wind field.
 joint=18;wind=1;
 if(!stone&&!dragon){
   const nx=quality(32,18,9),ny=quality(20,12,6),len=caster?1.89:archer?1.02:role===4?.77:1.64;
   const cape=[];
   for(let j=0;j<=ny;j++){
     const v=j/ny;
     cape.push(Array.from({length:nx+1},(_,i)=>{
       const u=i/nx*2-1,g=Math.abs(u);
       return [u*(pec+.13+v*(caster?.49:.37)),.031-v*(len-g*.24-.094*cos(10*u)*v),-.103-.085*sin(v*PI)-v*v*.39+.133*u*u+.051*sin(13*u+v*2)*(v+.56)];
     }));
   }
   const cloak=h===0?'#063e66':h===14?'#ab172a':C;
   grid(cape,cloak,3,false,false,(i,j)=>.81+.18*cos(i/nx*26+j/ny*2)+.05*j/ny);
   thread(cape[ny],G,.018);if(near)thread(cape[ny-1],G,.006);
   both(()=>{
     thread(cape.map(row=>row[nx]),G,.017);
     if(near)thread(cape.map(row=>row[nx-1]),G,.006);
     const edge=cape.map(row=>row[Math.round(nx*.75)]);
     thread(edge.slice(1,Math.ceil(ny*.8)),h===0?L:tone(G,.7),.009);
     sweep([[0,.011,-.16,.04],[.155,-.172,-.242,.042],[.302,-.2,-.263,.019],[.446,-.085,-.073,.001]],G,1);
     thread([[0,-.789,-.37],[.111,-.513,-.301],[.236,-.424,-.29],[.359,-.29,-.236]],G,.013);
   });
   plate([[0,-.11,-.292],[.135,-.347,-.33],[0,-.724,-.393],[-.135,-.347,-.33]],[0,-.378,-.42],G,1);
   plate([[0,-.226,-.375],[.071,-.347,-.401],[0,-.557,-.42],[-.071,-.347,-.401]],[0,-.378,-.46],L,2);
 }else if(dragon){
   both(()=>{
     for(let i=0;i<6;i++){
       const x=.29+i*.055,y=.055-i*.096;
       sweep([[.23,-.204,-.06,.062],[x+.327,y+.147,-.26,.147,.071],[x+.652,y+.53-.072*i,-.564,.067,.031],[x+.762,y+.842-.169*i,-.703,.001]],i%2?G:C,1,6,2,true);
     }
   });
 }
 wind=0;
 if(caster||h===12||h===14){
   joint=1;
   if(h===14||h===12){
     const scarf=h===14?'#a1152c':'#d38c23';
     form([[.494,.192,.178],[.537,.193,.179],[.608,.149,.146],[.685,.125,.126]],scarf,3);
     wind=1;sweep([[.126,.56,-.064,.051],[.393,.561,-.304,.094],[.695,.374,-.344,.086],[.795,-.136,-.62,.001]],scarf,3);wind=0;
   }else if(h===5||h===8){
     const y=.86;
     for(let j=0;j<2;j++)thread(Array.from({length:41},(_,i)=>[sin(tau*i/40)*(.371+j*.06),y+cos(tau*i/40)*(.371+j*.06),-.317]),j?G:L,j?.012:.006,j?1:2);
     for(let i=0;i<20;i++){
       const a=tau*i/20;const len=i%2?.618:.494;
       sweep([[.414*sin(a),y+.414*cos(a),-.317,.017],[len*sin(a),y+len*cos(a),-.319,.001]],i%2?G:L,1,5,1,true);
     }
   }else if(h===2||h===11||h===13){
     both(()=>{
       wind=.47;
       for(let j=0;j<4;j++){
         const y=.523-.116*j,z=-.26-.028*j;
         sweep([[.151,y,z,.025],[.383,y+.021,z-.072,.073,.039],[.634-.05*j,y+.14,z-.087,.065,.031],[.69+j*.04,y+.343-.09*j,z-.119,.001]],j%2?C:G,1,6,2,true);
       }
       wind=0;
     });
   }
 }
 // Helms, sculpted faces, eyes, layered hair and headdresses.
 joint=2;
 if(helm||dragon||stone||lion){
   form([[-.153,.055,.114,.037],[-.095,.137,.133,.032],[.012,.16,.163,.012],[.14,.164,.17,-.012],[.23,.112,.118,-.017],[.269,.001,.001]],stone?'#485b50':lion?'#ae6f37':K,0,stone?8:nc,!stone,stone);
   const trim=h===6?'#cd3431':G;
   if(helm||dragon){
     form([[.087,.179,.18,-.014],[.175,.166,.164,-.018],[.25,.121,.137,-.019],[.282,.043,.053,-.019],[.294,.001,.001]],base,1,nc,true);
     plate([[0,.337,.068],[.063,.198,.136],[.034,.084,.193],[0,.029,.21],[-.034,.084,.193],[-.063,.198,.136]],[0,.179,.215],trim,1,pale);
     jewel(0,.165,.218,.021,.055,L,false);
   }
   both(s=>{
     if(lion){
       oval(.126,.159,.014,.079,.091,.05,hair,3);
       oval(.057,.032,.168,.052,.023,.021,'#6e3618');
       sweep([[.003,.078,.168,.024],[.057,.092,.14,.042],[.155,.12,.079,.049],[.209,.145,.005,.01]],hair,3);
       sweep([[.071,-.057,.166,.034],[.111,-.097,.13,.055],[.096,-.171,.104,.055],[.029,-.261,.113,.001]],G,3);
     }
     if(!stone&&!lion){
       const guard=[[.017,-.174,.164],[.122,-.111,.12],[.169,.027,.054],[.165,.081,.093],[.078,.015,.172],[.008,-.007,.193]];
       plate(guard,[.078,-.06,.174],base,1,trim);
       thread([[.013,-.17,.169],[.017,-.025,.198],[.156,.067,.12]],G,.01);
       plate([[0,.061,.206],[.073,.128,.17],[.165,.163,.088],[.244,.26,.006],[.151,.082,.129],[.051,.035,.199]],[.096,.113,.184],trim,1,pale);
       for(let i=0;i<3;i++)sweep([[.138,.071-i*.021,.065,.027],[.211,.128-i*.022,.016,.033],[.295-i*.027,.209-i*.024,-.087,.001]],i===1?C:G,1,5,2,true);
       if(h===6||dragon)sweep([[.129,.11,.018,.063],[.246,.208,-.044,.052],[.319,.349,-.153,.035],[.30,.51,-.223,.001]],G,1);
     }else if(stone){
       for(let j=0;j<3;j++)oval(.098,.17-j*.116,-.008,.114,.089,.168,j%2?C:'#647866',0,5,true);
       thread([[.031,.224,.123],[.123,.12,.17],[.046,.084,.179]],L,.01,2);
     }else{
       for(let i=0;i<9;i++){
         const a=PI*i/8;
         sweep([[.071*sin(a),.117*cos(a)+.046,-.041,.089],[.24*sin(a),.237*cos(a)+.071,-.07,.091],[.39*sin(a),.361*cos(a),-.124,.054],[.38*sin(a),.42*cos(a)-.16,-.241,.001]],tone(hair,.86+.04*i),3);
       }
       oval(.069,-.069,.155,.084,.065,.08,'#e8b969');
     }
     sweep([[.016,.019,.202,.003],[.064,.035,.184,.012],[.101,.056,.162,.008],[.136,.079,.131,.001]],L,2,6,2);
   });
   if(h===0){
     for(let i=-5;i<=5;i++){
       const x=i*.014,f=Math.abs(i)/5;
       wind=.57;
       sweep([[0,.227,0,.039],[x,.373-.079*f,-.134,.04],[x*1.35,.391-f*.117,-.357,.047],[x*2,.164-f*.161,-.549,.043],[x+.134,-.263-.117*f,-.582,.006]],i%2?hair:tone(hair,1.37),3);
     }wind=0;
   }
   if(dragon||lion){
     oval(0,-.046,.224,.064,.038,.044,lion?'#442120':K,0);
     if(dragon)oval(0,-.064,.192,.118,.058,.073,base,1,8,true);
     both(()=>sweep([[.101,-.087,.198,.023],[.094,-.143,.21,.019],[.073,-.181,.192,.001]],pale,1));
   }
 }else{
   const face=h===13?'#f2c4c1':skin;
   form([[-.136,.014,.052,.069],[-.119,.061,.09,.045],[-.084,.093,.119,.025],[-.024,.126,.138,.012],[.022,.133,.14,.012],[.058,.134,.135,.009],[.104,.14,.145,.005],[.167,.138,.141,-.009],[.222,.097,.104,-.011],[.243,.016,.027,-.021]],face,4,quality(30,16,9),true);
   sweep([[0,.069,.143,.006,.006],[0,.015,.151,.011,.007],[0,-.024,.164,.015,.014],[0,-.036,.154,.019,.006],[0,-.04,.146,.008,.004]],face,4);
   both(()=>{
     // Eye whites sit recessed behind the lids.
     oval(.057,.023,.14,.041,.018,.009,'#fff0e9',5,quality(14,8,5));
     oval(.055,.023,.15,.014,.016,.004,h===2?'#cc5e1f':h===5?'#934713':base,5,10);
     oval(.054,.026,.154,.008,.011,.003,K,5,8);
     oval(.049,.031,.158,.004,.004,.002,'#ffffff',5,6);
     sweep([[.017,.017,.156,.001],[.035,.037,.154,.003],[.066,.045,.151,.0048],[.09,.04,.144,.004],[.109,.047,.136,.0001]],'#281728',5,5);
     sweep([[.02,.061,.153,.002],[.057,.078,.148,.007],[.076,.081,.134,.005],[.111,.07,.112,.001]],tone(hair,.4),0,5);
     if(near)thread([[.026,.013,.151],[.046,.004,.151],[.07,.007,.148],[.094,.025,.143]],'#a15f58',.0018,5);
     oval(.132,0,-.004,.028,.054,.024,skin,4);
     if(h===7||h===13)sweep([[.124,-.026,.008,.036],[.172,.014,-.018,.034],[.272,.104,-.08,.001]],face,4);
     if(lady)jewel(.152,-.067,.021,.014,.051,L);
     sweep([[0,-.067,.151,.005],[.016,-.066,.149,.007],[.033,-.069,.142,.004],[.045,-.064,.131,.0004]],lady?'#ae4557':'#884541',4,6);
   });
   oval(0,-.076,.147,.026,.006,.004,lady?'#f08884':'#c78367',4);
   oval(0,.118,-.051,.164,.175,.16,hair,3);
   if(h===4||h===1){
     form([[-.158,.16,.156,-.088],[.028,.197,.177,-.057],[.152,.204,.179,-.033],[.274,.134,.133,-.018],[.328,.002,.003,-.044]],base,3,nc,true);
     both(()=>sweep([[0,.185,.164,.027],[.084,.167,.155,.027],[.157,.091,.093,.039],[.173,-.061,.052,.053],[.177,-.23,.015,.02]],C,3));
   }
   if(h===4||h===10){
     form([[-.16,.082,.101,.044],[-.101,.12,.13,.044],[-.026,.147,.151,.032],[.002,.143,.143,.036,0,.015]],base,1);
     both(()=>thread([[0,-.092,.179],[.077,-.031,.167],[.137,.001,.093]],G,.006));
   }
   // Fine hair tufts follow different splines around the skull.
   if(h===2||h===11||h===13){
     for(let j=-3;j<=3;j++){
       const x=j*.036;
       sweep([[x,.146,-.019,.061],[x,.054,-.146,.068],[x*.92,-.287,-.215,.101],[x*1.73,-.61,-.315,.081],[x*1.64+.13,-1.07+Math.abs(x),-.51,.002]],tone(hair,1+.16*cos(j*2)),3);
     }
   }
   const locks=quality(11,6,3);
   both(s=>{
     for(let j=0;j<locks;j++){
       const a=j/locks,f=sin(j*7.29+h),length=lady?.5+.41*a+.102*f:.131+.182*a;
       const x=.137+.082*a;
       const col=tone(hair,.72+.34*a+.132*f);
       const points=[[.018,.231,-.035,.034],[.121+.047*a,.167+.04*f,.097-.236*a,.053],[x,.034,.095-.32*a,.048],[x+.042*f,-length*.52,.126-.46*a,.046],[x+.081*a,-length*.84,.11-.589*a,.03],[x+.051*f+.034*s,-length,.174-.634*a,.0001]];
       if(!lady&&h!==8){for(const p of points)if(p[1]<0)p[1]*=.43;}
       if(h===10){points[0]=[.148,.197,-.114,.065];points[1]=[.256,.234,-.121,.062];points[2]=[.352,.05,-.174,.067];points[3]=[.394,-.241,-.243,.062]}
       wind=.27;sweep(points,col,3,quality(7,5,4),quality(3,2,1));wind=0;
     }
     for(let j=0;j<(near?5:2);j++){
       const z=.156-.006*j;
       sweep([[.019-.077*s,.232,-.043,.051],[.013+.019*j,.246,.082,.048],[.072+.011*j,.195,z,.032],[.136+.006*j,.092+j*.018,z-.046,.016],[.153,.011+j*.026,z-.079,.0001]],tone(hair,.91+.05*j),3);
     }
     if(h===8||h===14)for(let j=0;j<(near?6:3);j++){
       const x=.018*j;
       sweep([[x,-.078,.143-x*.24,.022],[x,-.126,.126,.032],[x*.88,-.165,.141,.023],[x*1.11,(h===8?-.423:-.208)+x,.113,.001]],hair,3);
     }
     if(h===13)sweep([[.108,.164,.067,.049],[.211,.203,-.01,.071],[.256,.351,-.092,.034],[.209,.495,-.13,.001]],base,1);
     if(h===12){
       oval(.084,.143,.151,.082,.071,.04,G,1,12);
       oval(.084,.143,.176,.064,.056,.023,'#592825',1,10);
     }
     if(h!==4&&h!==12&&h!==14){
       sweep([[0,.115,.17,.013],[.069,.144,.162,.016],[.14,.142,.12,.025],[.223,.234,.013,.001]],G,1);
       for(let i=0;i<3;i++)sweep([[.086,.126,.154,.012],[.138+i*.022,.165,.134-i*.015,.023],[.165+i*.037,.28-.02*i,.104-.04*i,.001]],i===1?C:G,1,5,2,true);
     }
   });
   if(![4,12,14].includes(h))jewel(0,.155,.197,.033,.072);
 }

 // Weapon-local Y is the blade axis. Mirrored hand rigs can carry a second blade.
 function weapon(left){
   joint=left?15:16;mirror=1;
   if(w==='rock'||w==='dragon'||(!left&&w!=='twin'))return;
   const blade=w==='sword'||w==='twin'||w==='katana',pole=caster||w==='hammer'||w==='axe';
   const n=w==='twin'?.84:w==='katana'?1.61:1.49;
   form([[pole?-.95:-.219,.028],[pole?-.9:-.206,.034],[pole?.86:.242,.033],[pole?.99:.273,.022]],K,0,9);
   for(let i=-2;i<=2;i++)form([[i*.079,.037],[i*.079+.018,.037]],G,1,9);
   if(blade){
     form([[-.351,.001],[-.262,.07],[-.21,.035]],G,1,7);
     const x=w==='katana'?.062:w==='twin'?.082:.13,bend=w==='katana'?.245:0;
     const bladePath=[[0,.194,0,x*.55,.027],[.017,.327,0,x,.046],[bend*.24,n*.716,0,x*.68,.035],[bend*.66,n*.936,0,x*.44,.022],[bend,n,0,.0001,.0001]];
     sweep(bladePath,S,1,4,1,true);
     sweep(bladePath.map(([u,y,z,r,b])=>[u,y,z,r*.59,b*1.21]),C,1,4,1,true);
     sweep(bladePath.map(([u,y,z,r,b])=>[u,y,z,r*.169,b*1.45]),L,2,4,1,true);
     both(()=>{
       sweep([[0,.213,.005,.043],[.134,.214,.002,.044],[.223,.286,0,.025],[.273,.379,0,.001]],G,1,6,2,true);
       sweep([[.017,.211,.022,.049],[.094,.32,.032,.035],[.05,.517,.026,.001]],G,1,6,2,true);
       if(full)thread([[.018,.164,.047],[.114,.155,.041],[.218,.231,.029],[.283,.34,.016]],pale,.008);
     });
     jewel(0,.23,.062,.063,.117);
   }else if(caster){
     form([[-1.097,.001],[-.86,.047],[-.74,.028],[.615,.023],[.768,.078],[.895,.023]],G,1,9);
     const count=[2,11].includes(h)?6:8;
     oval(0,1.087,0,.127,.194,.127,L,2,9,true);
     for(let j=0;j<count;j++){
       const a=tau*j/count,x=sin(a),y=cos(a);
       sweep([[x*.172,1.087+y*.172,0,.016],[x*.242,1.087+y*.242,0,.049],[x*.317+y*.056,1.087+y*.317-x*.056,0,.031],[x*.373+y*.155,1.087+y*.373-x*.155,0,.001]],j%2?C:G,1,5,2,true);
     }
     thread(Array.from({length:37},(_,i)=>[.255*cos(i*tau/36),1.087+.255*sin(i*tau/36),0]),G,.022);
   }else if(archer){
     both(s=>{
       const b=[[0,0,0,.035],[.136*s,.266,0,.067],[.118*s,.586,0,.048],[-.066*s,.844,0,.031],[-.265*s,1.03,0,.002]].map(([x,y,z,r])=>[x,y*s,z,r]);
       sweep(b,G,1);sweep(b.map(([x,y,z,r])=>[x+.021*s,y,.008,r*.77]),C,1);
       thread([[-.248*s,1.01*s,0],[-.281*s,0,0]],L,.005,2);
       for(let j=0;j<3;j++){
         const y=.319+.112*j;
         sweep([[.114*s,s*y,0,.017],[.19*s,s*(y+.049),0,.045],[.292*s,s*(y+.18),0,.001]],j%2?G:L,j%2?1:2,5,2,true);
       }
     });
     jewel(.023,0,.027,.072,.15);
   }else if(w==='rifle'){
     form([[-.511,.073],[-.421,.092],[-.111,.069],[.011,.085],[.55,.087],[.579,.073],[1.057,.038],[1.129,.062],[1.15,.069]],base,1);
     for(const y of [-.446,.043,.49,1.09])form([[y,.097],[y+.049,.097]],G,1);
     form([[.27,.047,.064,0,.123],[.578,.042,.053,0,.123]],G,1);
     thread([[0,.578,.068],[0,1.068,.043]],L,.013,2);
   }else{
     form([[.661,.072],[.736,.165],[.941,.132],[1.113,.071],[1.269,.001]],G,1);
     both(()=>{
       if(w==='axe'){
         plate([[0,.976,.009],[.351,1.314,.011],[.468,1.182,.027],[.48,.835,.052],[.338,.534,.032],[.267,.79,.061],[0,.814,.036]],[.293,.973,.154],S,1,G);
         thread([[.341,1.286,.018],[.46,1.111,.066],[.465,.821,.051],[.353,.562,.044]],L,.019,2);
       }else{
         sweep([[0,.91,0,.165],[.22,.91,0,.19],[.308,.91,0,.245],[.412,.91,0,.242],[.432,.91,0,.003]],G,1,8,1,true);
         sweep([[.102,.91,0,.208],[.263,.91,0,.236]],C,1,8,1,true);
       }
     });jewel(0,.923,.184,.107,.164);
   }
 }
 weapon(true);weapon(false);
 if(at>limit)throw Error('Hero mesh overflow');
 return out.subarray(0,at);
}
// Twenty attachment points. The leg pivots follow thigh, knee and ankle in order.
function pose(T,m,h,t,motion,strike,preview=false){
 const H=TV.H[h],w=H.weapon,lady=[1,2,5,10,11,13].includes(h),caster=w==='staff',titan=H.role===3,archer=w==='bow',gun=w==='rifle';
 const sin=Math.sin,cos=Math.cos,b=new Float32Array(240);
 function bone(i,p){b.set(p,i*12);return p}
 const phase=t*11.1+h*.74,run=motion,step=sin(phase)*run,relax=1-run;
 const breath=.015*sin(t*2.38+h),hit=sin(Math.PI*strike),cut=sin(Math.PI*strike*1.95)*hit;
 const wChest=titan?1.35:lady?.84:archer||H.role===4?.94:1.04;
 const weight=1.316-relax*(lady?.007:.044)-.088*run+.064*step*step-.073*hit;
 const pelvis=bone(0,T(m,.041*step,weight,0,.11*step-.096*relax,.05*run,.047*step));
 const chest=bone(1,T(pelvis,0,.223+breath,0,-.264*step+(caster?-.044:archer?.29:.034)*relax+(gun?-.24:0)+.94*cut,.199*run+.116*hit,.043*step));
 bone(2,T(chest,0,.811,.025,.139*step+.14*relax+.062*sin(t*1.13),-.102*run+.088+.018*sin(t*2.1),-.02*step));
 for(const s of [-1,1]){
   const i=s<0?3:6,p=phase+(s>0?Math.PI:0),bend=run*Math.max(0,cos(p+.65));
   const stride=-.744*step*s-.164-.23*bend+.192*s*relax;
   const thigh=bone(i,T(pelvis,s*(titan?.169:lady?.114:.136),0,.033*s,s*.106,stride,s*(.045+relax*(lady?.025:.125))));
   const calf=bone(i+1,T(thigh,0,-.59,0,0,.272+.782*bend+.29*run*Math.max(0,-sin(p))));
   const ankle=T(calf,0,-.59,0,.085*s,-stride-.272+.16*run-.6*bend);
   ankle[7]=Math.max(.14,ankle[7]-.026*relax);
   bone(i+2,ankle);
   const a=s<0?9:12,main=s<0;
   const swing=step*s*(main?.48:.76);
   const poseArm=relax*(main?(caster?.19:archer?.26:gun?.24:.15):(caster?.38:archer?.22:-.08));
   const lift=(main?hit*(archer||gun?1.04:1.32):hit*.32)+poseArm;
   const upper=bone(a,T(chest,s*(.345*wChest+.011),.534,0,main?-.166*hit:.026, .149+swing-lift,s*(.184+(!main&&caster?.34:0)+(titan?.114:0)+.056*relax+.019*sin(t*2.14)+hit*.15)));
   const elbow=bone(a+1,T(upper,0,-.436,0,0,-.47-.29*run-(main&&caster?.26:0)-(gun?.24:0)-(!main&&archer?.18:0),s*.042));
   const hand=bone(a+2,T(elbow,0,-.402,0));
   let az=-s*(caster?.48:archer?.43:gun?2.4:w==='twin'?2.09:2.24),ax=.42;
   if(gun){ax=.23;az=2.19-hit*.33};
   if(caster)ax=.77+hit*1.58;
   if(archer)ax=.34+hit*1.06;
   if(['hammer','axe'].includes(w)){az=-s*.755;ax=.35+hit*2.43}
   if(w==='sword'||w==='katana'||w==='twin'){az-=s*(-run*.39-hit*1.46);ax+=.59*run+hit*2.14}
   bone(main?15:16,T(hand,0,-.09,.042,archer?-.74:.11*s,ax,az));
 }
 bone(17,T(pelvis,0,.106,.05,0,-.06-run*.33));
 bone(18,T(chest,0,.568,-.198,0,.087+run*.53+.041*cos(t*2)));
 bone(19,m);
 return b;
}
if(typeof module!=='undefined')module.exports={forge,pose};
