'use strict';
// Small trusted-LAN server. Static files and JSON live on the same origin.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {gzipSync}=require('node:zlib'),{randomBytes,randomInt}=require('node:crypto');
const TV=require('./arena.js');
const publicFiles=['index.html','arena.js','gl.js','forge.js','world.js','ui.js','style.css','heroes.webp','sky.webp','spells.webp'];
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function server(){
 const rooms=new Map();
 function remove(room,p){
   room.players.delete(p.token);
   if(room.game)room.game.units[p.slot].bot=true;
   if(room.players.size===0)rooms.delete(room.code);
 }
 function info(room,p){
   return {code:room.code,slot:p.slot,host:room.players.keys().next().value===p.token,
     people:[...room.players.values()].map(({slot,h})=>({slot,h}))};
 }
 function join(room,h){
   const taken=[...room.players.values()];
   const slot=[0,5,1,6,2,7,3,8,4,9].find(i=>!taken.some(p=>p.slot===i||p.h===h&&Math.floor(p.slot/5)===Math.floor(i/5)));
   if(slot===undefined)return null;
   const p={slot,h,token:randomBytes(24).toString('hex'),last:Date.now(),control:{}};
   room.players.set(p.token,p);
   return {...info(room,p),token:p.token};
 }
 const snapshot=g=>JSON.stringify({game:g},(k,v)=>{
   if(k==='credit'||k==='retreat'||k==='aggro')return;
   return typeof v==='number'?Math.round(v*1000)/1000:v;
 });
 const app=http.createServer(async(req,res)=>{
   res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
   function reply(data,code=200){
     res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));
   }
   const fail=(error,code=400)=>reply({error},code);
   try{
     const url=req.url.split('?')[0];
     if(req.method==='GET'){
       const file=url==='/'?'index.html':url.slice(1);
       if(!publicFiles.includes(file))return fail('Không tìm thấy',404);
       res.writeHead(200,{'Content-Type':types[file.split('.').pop()]});
       return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
     }
     if(req.method!=='POST'||!/^\/api\/(create|join|sync|leave)$/.test(url))return fail('Không tìm thấy',404);
     if(!req.headers['content-type']?.startsWith('application/json'))return fail('Cần JSON',415);
     if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return fail('Sai nguồn',403);
     let data='';for await(const chunk of req){data+=chunk;if(data.length>2048)return fail('Quá dài',413)}
     const b=JSON.parse(data),h=b.h;
     if(url==='/api/create'||url==='/api/join'){
       if(!Number.isInteger(h)||!TV.H[h])return fail('Tướng không hợp lệ');
       if(url==='/api/create'){
         if(rooms.size>=24)return fail('Máy chủ đã đầy',503);
         let code;do{code=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code));
         const room={code,players:new Map(),game:null};rooms.set(code,room);return reply(join(room,h));
       }
       const room=rooms.get(b.code);
       if(!room)return fail('Không tìm thấy phòng',404);
       if(room.game)return fail('Trận đấu đã bắt đầu');
       const joined=join(room,h);
       if(!joined)return fail(room.players.size>=10?'Phòng đã đầy':'Tướng đã được chọn. Hãy đổi tướng.');
       return reply(joined);
     }
     const room=rooms.get(b.code),p=room?.players.get(b.token);
     if(!p)return fail('Phòng đã đóng hoặc bạn đã mất kết nối',403);
     if(url==='/api/leave'){remove(room,p);return reply({ok:true})}
     p.last=Date.now();
     if(!room.game&&b.go===true&&room.players.keys().next().value===p.token){
       const picks=Array(10).fill(null);for(const player of room.players.values())picks[player.slot]=player.h;
       room.game=TV.make(picks);
     }
     if(!room.game)return reply(info(room,p));
     const c=b.control||{};
     const num=(x,max)=>Number.isFinite(x)?TV.clamp(x,-max,max):0;
     Object.assign(p.control,{x:num(c.x,1),z:num(c.z,1),yaw:num(c.yaw,10000),attack:c.attack===true,siege:c.siege===true});
     for(const [k,max] of [['skill',3],['buy',5]])if(Number.isInteger(c[k])&&c[k]>=0&&c[k]<=max)p.control[k]=c[k];
     room.raw??=snapshot(room.game);
     const zip=/\bgzip\b/.test(req.headers['accept-encoding']||'');
     if(zip){room.zip??=gzipSync(room.raw,{level:2});res.setHeader('Content-Encoding','gzip')}
     res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});res.end(zip?room.zip:room.raw);
   }catch{if(!res.headersSent)fail('Dữ liệu không hợp lệ');else res.end()}
 });
 const timer=setInterval(()=>{
   const time=Date.now();
   for(const room of rooms.values()){
     const inputs=[];
     for(const p of room.players.values()){
       if(time-p.last>20000){remove(room,p);continue}
       if(time-p.last>500)p.control={};
       inputs[p.slot]=p.control;
     }
     if(!room.game||room.game.winner>=0||!room.players.size)continue;
     TV.step(room.game,1/30,inputs);room.raw=room.zip=null;
     for(const p of room.players.values()){delete p.control.skill;delete p.control.buy}
   }
 },1000/30);
 app.on('close',()=>clearInterval(timer));return app;
}
module.exports=server;
if(require.main===module){
 const port=Number(process.env.PORT||8080);
 server().listen(port,process.env.HOST||'0.0.0.0',()=>{
   console.log('Thiên Vực · http://localhost:'+port);
   for(const list of Object.values(require('node:os').networkInterfaces()))for(const ip of list)if(!ip.internal&&ip.family==='IPv4')console.log('LAN · http://'+ip.address+':'+port);
 });
}
