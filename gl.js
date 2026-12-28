// Tiny instanced WebGL 2 renderer. Affine transforms store three rows of four floats.
'use strict';
function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});
 if(!gl)throw Error('Thiết bị cần bật tăng tốc đồ họa và hỗ trợ WebGL 2.');
 const prog=gl.createProgram();
 function shader(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s);
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 ax;
 layout(location=2) in vec4 ay;
 layout(location=3) in vec4 az;
 layout(location=4) in vec4 rgba;

 layout(location=5) in vec3 normal;
 layout(location=6) in vec2 joint;
 uniform vec4 bones[60];
 uniform float rigged;
 uniform float time;
 uniform float sunPass;
 uniform vec3 pivot;
 uniform float extent;
 out vec3 lightPos;
 out vec3 N;
 out vec4 paint;
 out vec3 local;
 uniform mat3 view;
 uniform vec3 eye;
 uniform vec3 lens;
 out vec3 world;
 flat out vec4 tint;
 void main(){
   vec4 p=vec4(pos,1.);
   N=vec3(0.,1.,0.);
   local=pos;paint=rgba;
   if(rigged>.5){
     int j=int(joint.x)*3;
     vec4 r=bones[j],s=bones[j+1],t=bones[j+2];
     float w=joint.y;
     p.x+=.092*w*sin(2.4*time+pos.y*4.5+pos.x*1.4);
     p.z+=.067*w*sin(3.3*time+pos.x*5.-2.*pos.y);
     world=vec3(dot(p,r),dot(p,s),dot(p,t));
     N=vec3(dot(normal,r.xyz),dot(normal,s.xyz),dot(normal,t.xyz));
   }else world=vec3(dot(p,ax),dot(p,ay),dot(p,az));
   vec3 c=view*(world-eye);
   gl_Position=vec4(c.xy*lens.xy+vec2(lens.z*c.z,0.),c.z*1.001-.16,c.z);
   vec3 q=world-pivot;
   vec3 sun=normalize(vec3(-.75,1.,.52));
   vec3 side=normalize(vec3(.52,0.,.75));
   vec3 sh=vec3(dot(q,side),dot(q,cross(sun,side)),-dot(q,sun)*.65)/extent;
   lightPos=sh*.5+.5;
   if(sunPass>.5)gl_Position=vec4(sh,1.);
   tint=rgba;
 }`);
 shader(gl.FRAGMENT_SHADER,`
 uniform vec3 eye;
 uniform float time;
 uniform float sunPass;
 uniform highp sampler2D depthMap;
 in vec3 lightPos;
 uniform float stage;
 uniform float rigged;
 uniform float hit;
 in vec3 N;
 in vec4 paint;
 in vec3 local;
 in vec3 world;
 flat in vec4 tint;
 out vec4 pixel;
 float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float shade(){
   if(sunPass<-.5)return 1.;
   vec2 uv=lightPos.xy;
   float border=max(abs(uv.x-.5),abs(uv.y-.5));
   if(border>.497)return 1.;
   vec2 texel=vec2(1./1024.);
   float f=0.;
   float bias=mix(.00186,.00193,stage);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
     f+=step(texture(depthMap,uv+texel*vec2(i,j)).r,lightPos.z-bias);
   return min(1.,1.-(1.-smoothstep(.36,.49,border))*f/9.);
 }
 float noise(vec2 p){
   vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
              mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
 }
 // The river, three paved lanes and base boundaries use world coordinates.
 vec3 terrain(vec2 p){
   vec2 a=abs(p);
   float n=.72*noise(p*.47)+.32*noise(p*1.8)+.21*noise(p*6.1)+.12*noise(p*25.);
   float moss=noise(p*.74)+.28*noise(p*4.)+.1*noise(p*13.);
   float lane=min(a.x,abs(a.x-30.*clamp((49.-a.y)/15.,0.,1.))*(a.y>34.?.45:1.));
   float base=length(vec2(p.x,a.y-50.));
   vec3 grass=mix(vec3(.055,.208,.188),vec3(.42,.639,.285),smoothstep(.26,1.09,n));
   grass+=vec3(.062,.065,.014)*smoothstep(.61,.78,moss);
   lane+=.14*(n-.68);
   if(lane<4.3||base<9.){
     vec2 st=vec2(p.x*.63+step(.5,fract(p.y*.446))*.5,p.y*.892);
     st+=.024*vec2(noise(p*2.8),noise(p*3.2+.16));
     vec2 edge=abs(fract(st)-.5);
     float stone=hash(floor(st));
     vec3 road=mix(vec3(.284,.338,.365),vec3(.655,.688,.65),stone*.23+n*.58);
     float seam=max(edge.x,edge.y);
     road*=1.-.27*smoothstep(.47,.495,seam)+.095*smoothstep(.446,.471,seam);
     road+=.024*step(.974,noise(p*18.));
     if(lane>3.65&&base>9.)road=mix(road,grass,smoothstep(3.73,4.27,lane+moss*.33));
     if(abs(lane-3.52)<.073&&base>9.)road=mix(road,vec3(.92,.725,.407),.43);
     if(base<9.&&fract(base*.39)<.048)road=p.y>0.?vec3(.35,.94,1.):vec3(1.,.45,.25);
     return road;
   }
   float stream=a.y+.32*sin(.9*p.x)+.4*sin(p.x*1.7);
   if(stream<4.3){
     float surf=noise(p*vec2(.88,3.6)+vec2(-time*.69,time*.18));
     float eddy=noise(2.7*p+vec2(.5*time,.36*time));
     float t=sin(p.x*.7+p.y*12.+time*2.+6.*surf);
     vec3 water=mix(vec3(.029,.309,.497),vec3(.15,.826,.814),.64*surf+stream*.069);
     float foam=smoothstep(3.62,4.22,stream+.55*eddy);
     return mix(water,vec3(.77,1.,.983),clamp(.38*smoothstep(.868,1.,t)*surf+.85*foam+smoothstep(.73,.875,eddy)*.28,0.,1.));
   }
   return grass;
 }
 // Hand-painted material response: a cool sky, warm key and narrow light cards.
 vec3 portrait(vec3 n, vec3 v, vec3 l){
   vec3 albedo=paint.rgb;
   float kind=paint.a;
   float metal=1.-smoothstep(.02,.29,abs(kind-1.));
   float silk=1.-smoothstep(.01,.25,abs(kind-3.));
   float skin=1.-smoothstep(.01,.25,abs(kind-4.));
   float ndv=clamp(dot(n,v),0.,1.);
   float edge=pow(1.-ndv,2.35);
   vec3 r=reflect(-v,n);
   float key=dot(l,n);
   float ao=.88+.12*smoothstep(.0,1.5,world.y);
   vec3 illum=mix(vec3(.23,.255,.41),vec3(.92,.98,1.09),.45+.42*n.y);
   illum+=vec3(.61,.49,.38)*smoothstep(-.26,.65,key);
   illum+=vec3(.23,.14,.11)*skin;
   float sky=smoothstep(-.04,.42,r.y);
   float band=smoothstep(.015,.14,abs(r.y+.12*sin(4.*r.x)-.23));
   float strip=pow(max(0.,1.-abs(dot(r,normalize(vec3(.73,-.27,.35)))-.4)),22.);
   float gloss=pow(max(0.,dot(n,normalize(v+l))),35.);
   vec3 bounce=mix(vec3(.21,.20,.34),vec3(.86,.97,1.15),sky);
   bounce+=vec3(.71,.48,.26)*smoothstep(.18,.82,-r.y);
   vec3 color=albedo*mix(illum,bounce+.15+.43*max(key,0.),metal);
   color+=metal*(albedo*.45+.29)*(strip*.63+(1.-band)*.34);
   color+=gloss*vec3(1.,.88,.75)*(.055+.7*metal+.21*silk);
   color+=silk*(.25*pow(max(0.,sin(n.y*9.+1.2)),8.)+.15)*albedo;
   color*=ao;
   color+=edge*mix(vec3(.03,.12,.21),vec3(.35,.78,.94),smoothstep(-.1,.5,n.x-.32*n.z))*.86;
   color+=vec3(1.,.77,.42)*.54*pow(max(0.,dot(n,normalize(vec3(-1.,.8,-.76)))),5.);
   if(abs(kind-2.)<.1)color=albedo*(1.05+.21*sin(3.*time))+.42*pow(ndv,6.);
   if(abs(kind-5.)<.1)color=albedo;
   color=mix(color,min(color,vec3(.84))+.16*(1.-exp(-max(vec3(0.),color-.84)*3.9)),.91);
   return mix(color,vec3(1.,.86,.72),.62*hit);
 }
 void main(){
   if(sunPass>.5){pixel=vec4(1.);return;}
   vec3 n=normalize(cross(dFdx(world),dFdy(world)));
   vec3 v=normalize(eye-world);
   if(dot(n,v)<0.)n=-n;
   vec3 l=normalize(vec3(-.5,.87,.41));
   float light=max(0.,dot(n,l));
   float gloss=max(dot(n,normalize(l+v)),0.);
   float rim=pow(1.-max(0.,dot(n,v)),3.);
   vec3 col=tint.rgb;
   if(rigged>.5){
     n=normalize(N);if(dot(n,v)<0.)n=-n;
     col=portrait(n,v,l);
   }else if(tint.w<-.5)col=terrain(world.xz);
   else if(tint.w<1.5){
     vec3 hemi=mix(vec3(.28,.30,.44),vec3(.64,.74,.88),n.y*.5+.5);
     col*=hemi+vec3(.75,.67,.53)*light;
     col+=mix(vec3(.07,.23,.27),vec3(.12,.36,.46),stage)*rim;
     col+=(.1+.65*tint.w)*pow(gloss,22.)*mix(vec3(.85,.95,1.),tint.rgb,.35);
     if(tint.w>.5)col+=tint.rgb*.46*pow(.5+.5*sin(n.y*12.+n.x*3.),3.);
   }
   if(rigged<.5&&tint.w>3.5){
     float v0=noise(world.xz*4.+world.y)+noise(world.xy*9.)*.46;
     col=tint.rgb*(.64+.52*smoothstep(-.3,.72,dot(l,n))+.25*v0);
     col+=vec3(.064,.085,.022)*smoothstep(.75,.88,v0);
   }
   float visibility=shade();
   float luminous=rigged>.5?paint.a:tint.w;
   if(abs(luminous-2.)>.1&&luminous<4.9){
     vec3 ambient=mix(vec3(.51,.64,.79),vec3(.769,.812,.913),stage);
     col*=mix(ambient,vec3(1.),visibility);
   }
   if(stage<.5){
     float fog=smoothstep(17.,74.,distance(eye,world));
     col=mix(col,vec3(.70,.87,.92),fog*.97);
   }
   pixel=vec4(col,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc=k=>gl.getUniformLocation(prog,k);
 const U=Object.fromEntries(['sunPass','extent','pivot','eye','view','lens','stage','time','rigged','bones[0]','hit'].map(k=>[k,loc(k)]));
 const depth=gl.createTexture(),fbo=gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const param of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 const supportsShadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 let shadows=false;
 const shapes={},colors={};
 const tau=2*Math.PI,cs=Math.cos,sn=Math.sin;
 function mesh(key,vertices){
   let vao=gl.createVertexArray();gl.bindVertexArray(vao);
   const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
   const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);
   for(let j=1;j<=4;j++){
     gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,64,16*(j-1));gl.vertexAttribDivisor(j,1);
   }
   shapes[key]={vao,inst,count:vertices.length/3,data:new Float32Array(16*512),size:0};
 }
 // [height, x radius, z radius] rings. Geometry has unit overall width and height.
 function lathe(key,n,rows,phase=0){
   let vertices=[];
   function point(i,j){
     const [y,x,z=x]=rows[j],a=tau*i/n+phase;
     return [sn(a)*x,y,cs(a)*z];
   }
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
     const a=point(i,j-1),b=point(i+1,j-1),c=point(i+1,j),d=point(i,j);
     if(rows[j-1][1])vertices.push(...a,...b,...c);
     if(rows[j][1])vertices.push(...c,...d,...a);
   }
   mesh(key,vertices);
 }
 const round=(n,r=.5,t=r)=>[[-.5,0],[-.5,r],[.5,t],[.5,0]];
 lathe('box',4,round(4,Math.SQRT1_2),Math.PI/4);
 lathe('tube',10,round(10));lathe('taper',8,round(8,.5,.305));
 lathe('cone',7,[[-.5,0],[-.5,.5],[.5,0]]);
 lathe('gem',6,[[-.5,0],[.04,.5],[.5,0]]);
 lathe('orb',9,[[-.5,0],[-.36,.35],[-.12,.49],[.12,.49],[.36,.35],[.5,0]]);
 lathe('blade',4,[[-.5,0],[-.48,.32],[-.34,.5],[.27,.36],[.5,0]]);
 lathe('rock',7,[[-.5,0],[-.48,.37],[-.12,.52],[.32,.41],[.5,.18],[.5,0]],.33);
 lathe('disk',48,round(48));lathe('ring',64,[[0,.481],[0,.5]]);
 lathe('line',80,[[0,.496],[0,.5]]);
 const I=[1,0,0,0,0,1,0,0,0,0,1,0];
 // local scale followed by rotations around Z, X and Y.
 function tr(m,x=0,y=0,z=0,ay=0,ax=0,az=0,w=1,h=1,d=1){
   const c=cs(ay),s=sn(ay),b=cs(ax),e=sn(ax),f=cs(az),g=sn(az);
   const u=(c*f+s*e*g)*w,v=(-c*g+s*e*f)*h,r=s*b*d;
   const i=b*g*w,j=b*f*h,k=-e*d;
   const l=(-s*f+c*e*g)*w,o=(s*g+c*e*f)*h,p=c*b*d;
   const out=Array(12);
   for(let a=0;a<12;a+=4){
     const A=m[a],B=m[a+1],C=m[a+2];
     out[a]=A*u+B*i+C*l;out[a+1]=A*v+B*j+C*o;out[a+2]=A*r+B*k+C*p;out[a+3]=A*x+B*y+C*z+m[a+3];
   }
   return out;
 }
 function rgb(color){
   if(colors[color])return colors[color];
   const v=parseInt(color.slice(1),16);
   return colors[color]=[(v>>16)/255,((v>>8)&255)/255,(v&255)/255];
 }
 function put(key,m,x,y,z,w,h,d,color,mat=0,ay=0,ax=0,az=0){
   const q=shapes[key],off=q.size++*16;
   if(off>=q.data.length){const n=new Float32Array(off*2);n.set(q.data);q.data=n}
   q.data.set(tr(m,x,y,z,ay,ax,az,w,h,d),off);q.data.set(rgb(color),off+12);q.data[off+15]=mat;
 }
 let ex,ey,ez,rx,rz,ux,uy,uz,fx,fy,fz,lx,ly,shift;
 function begin(x,y,z,yaw,pitch,fov,time,stage,offset=0,eco=false){
   ex=x;ey=y;ez=z;shift=offset;
   rx=cs(yaw);rz=sn(yaw);
   ux=sn(pitch)*rz;uy=cs(pitch);uz=-sn(pitch)*rx;
   fx=uy*rz;fy=-sn(pitch);fz=-uy*rx;
   ly=1/Math.tan(fov*.5);lx=ly*canvas.height/canvas.width;
   shadows=supportsShadows&&!eco;
   gl.uniform1f(U.extent,stage?2.6:26);
   gl.uniform3f(U.pivot,stage?0:x+rz*14,stage?1.36:1,stage?0:z-rx*14);
   gl.uniform3f(U.eye,x,y,z);gl.uniform3f(U.lens,lx,ly,shift);
   gl.uniformMatrix3fv(U.view,false,[rx,ux,fx,0,uy,fy,rz,uz,fz]);
   gl.uniform1f(U.stage,+stage);gl.uniform1f(U.time,time);
   gl.viewport(0,0,canvas.width,canvas.height);
   if(stage)gl.clearColor(0,0,0,0);else gl.clearColor(.58,.79,.93,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 }
 function project(x,y,z){
   x-=ex;y-=ey;z-=ez;const depth=fx*x+fy*y+fz*z;
   return [(1+shift+(x*rx+z*rz)*lx/depth)*.5,(1-(x*ux+y*uy+z*uz)*ly/depth)*.5,depth];
 }
 // Each character uses one geometry buffer, including its weapon and costume.
 const models=new Map(),actors=[];
 function actor(id,lod,bones,hit=false){
   const key=id+16*lod;
   if(!models.has(key)){
     const data=forge(TV.H[id],lod);
     const vao=gl.createVertexArray(),buf=gl.createBuffer();
     gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
     gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
     for(const [index,width,offset] of [[0,3,0],[5,3,12],[4,4,24],[6,2,40]]){
       gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,width,gl.FLOAT,false,48,offset);
     }
     models.set(key,{vao,buf,count:data.length/12,used:0});
   }
   const model=models.get(key);
   model.used=++serial;
   actors.push({model,bones,hit});
 }
 let serial=0;
 function pass(sun){
   gl.uniform1f(U.sunPass,sun?1:shadows?0:-1);
   gl.uniform1f(U.rigged,0);
   for(const {vao,inst,size,data,count} of Object.values(shapes)){
     if(!size)continue;
     gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,inst);
     if(sun||!shadows)gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,size*16),gl.DYNAMIC_DRAW);
     gl.drawArraysInstanced(gl.TRIANGLES,0,count,size);
   }

   gl.uniform1f(U.rigged,1);
   for(const {model,bones,hit} of actors){
     gl.bindVertexArray(model.vao);
     gl.uniform4fv(U['bones[0]'],bones);
     gl.uniform1f(U.hit,+hit);
     gl.drawArrays(gl.TRIANGLES,0,model.count);
   }
 }
 function end(){
   if(shadows){
     gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
     gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);
     pass(true);
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
   }
   gl.bindTexture(gl.TEXTURE_2D,depth);pass(false);
   for(const q of Object.values(shapes))q.size=0;
   actors.length=0;
   // Retain all game LODs, only two large dressing-room meshes.
   const large=[...models.entries()].filter(([key])=>key<16).sort((a,b)=>b[1].used-a[1].used);
   for(const [key,item] of large.slice(2)){
     gl.deleteBuffer(item.buf);gl.deleteVertexArray(item.vao);models.delete(key);
   }
 }
 return {I,tr,put,begin,project,end,actor};
}
