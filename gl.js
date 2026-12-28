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
 uniform mat3 view;
 uniform vec3 eye;
 uniform vec3 lens;
 out vec3 world;
 flat out vec4 tint;
 void main(){
   vec4 p=vec4(pos,1.);
   world=vec3(dot(p,ax),dot(p,ay),dot(p,az));
   vec3 c=view*(world-eye);
   gl_Position=vec4(c.xy*lens.xy+vec2(lens.z*c.z,0.),c.z*1.001-.16,c.z);
   tint=rgba;
 }`);
 shader(gl.FRAGMENT_SHADER,`
 uniform vec3 eye;
 uniform float time;
 uniform float stage;
 in vec3 world;
 flat in vec4 tint;
 out vec4 pixel;
 float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 // The river, three paved lanes and base boundaries use world coordinates.
 vec3 terrain(vec2 p){
   vec2 a=abs(p);
   float n=hash(floor(p*3.))+0.5*hash(floor(p*.85));
   float lane=min(a.x,abs(a.x-30.*clamp((49.-a.y)/15.,0.,1.))*(a.y>34.?.45:1.));
   float base=length(vec2(p.x,a.y-50.));
   vec3 grass=mix(vec3(.082,.29,.245),vec3(.24,.51,.28),n*.36+.26*sin(p.x*.54)*sin(p.y*.37)+.2);
   if(lane<4.3||base<9.){
     vec2 st=vec2(p.x*.74+step(.5,fract(p.y*.53))*.5,p.y*1.06);
     vec2 edge=abs(fract(st)-.5);
     float stone=hash(floor(st));
     vec3 road=mix(vec3(.33,.39,.41),vec3(.56,.57,.54),stone*.7+n*.2);
     road*=1.-.19*smoothstep(.44,.5,max(edge.x,edge.y));
     if(lane>3.85&&base>9.)road=vec3(.68,.58,.38);
     if(base<9.&&fract(base*.39)<.048)road=p.y>0.?vec3(.35,.94,1.):vec3(1.,.45,.25);
     return road;
   }
   float stream=a.y+.32*sin(.9*p.x)+.4*sin(p.x*1.7);
   if(stream<4.3){
     float t=sin(p.x*2.+p.y*13.+time*2.+sin(p.x*1.2+time)*3.);
     return mix(vec3(.065,.55,.65),vec3(.46,.95,.91),.16*n+.15*t+.37*step(3.75,stream)+.25*step(.965,t));
   }
   return grass;
 }
 void main(){
   vec3 n=normalize(cross(dFdx(world),dFdy(world)));
   vec3 v=normalize(eye-world);
   if(dot(n,v)<0.)n=-n;
   vec3 l=normalize(vec3(-.5,.87,.41));
   float light=max(0.,dot(n,l));
   float gloss=max(dot(n,normalize(l+v)),0.);
   float rim=pow(1.-max(0.,dot(n,v)),3.);
   vec3 col=tint.rgb;
   if(tint.w<-.5)col=terrain(world.xz);
   else if(tint.w<1.5){
     vec3 hemi=mix(vec3(.28,.30,.44),vec3(.64,.74,.88),n.y*.5+.5);
     col*=hemi+vec3(.75,.67,.53)*light;
     col+=mix(vec3(.07,.23,.27),vec3(.12,.36,.46),stage)*rim;
     col+=(.1+.65*tint.w)*pow(gloss,22.)*mix(vec3(.85,.95,1.),tint.rgb,.35);
     if(tint.w>.5)col+=tint.rgb*.46*pow(.5+.5*sin(n.y*12.+n.x*3.),3.);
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
 const U=Object.fromEntries(['eye','view','lens','stage','time'].map(k=>[k,loc(k)]));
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
 function begin(x,y,z,yaw,pitch,fov,time,stage,offset=0){
   ex=x;ey=y;ez=z;shift=offset;
   rx=cs(yaw);rz=sn(yaw);
   ux=sn(pitch)*rz;uy=cs(pitch);uz=-sn(pitch)*rx;
   fx=uy*rz;fy=-sn(pitch);fz=-uy*rx;
   ly=1/Math.tan(fov*.5);lx=ly*canvas.height/canvas.width;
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
 function end(){
   for(const {vao,inst,size,data,count} of Object.values(shapes)){
     if(!size)continue;
     gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,inst);
     gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,size*16),gl.DYNAMIC_DRAW);
     gl.drawArraysInstanced(gl.TRIANGLES,0,count,size);
   }
   for(const q of Object.values(shapes))q.size=0;
 }
 return {I,tr,put,begin,project,end};
}
