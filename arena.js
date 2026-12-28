/* Simulation shared by single player and the authoritative room server. Units are metres. */
'use strict';
const TV = (() => {
const roles = ['Đấu sĩ','Xạ thủ','Pháp sư','Đỡ đòn','Sát thủ','Trợ thủ'];
// Base health, power, attack radius, movement, basic attack period
const stats = [[980,80,3.5,7.3,.72],[710,66,12,7.2,.60],[735,65,10,7,.86],
  [1320,66,3.7,6.4,.86],[770,93,3.3,8,.62],[860,57,9,7,.78]];
// Effect, cooldown, icon, description. Damage scales with the current attack power.
const magic = {
  dash:[5,'dash','Lướt 6 m theo hướng di chuyển, chém quanh điểm đến và nhận lá chắn.'],
  wave:[4,'slash','Chém một vùng hình quạt trước mặt, gây 200% công và làm chậm.'],
  solar:[22,'sun','Giáng kiếm quanh bản thân, gây 370% công và choáng 1,2 giây.'],
  fan:[4,'fan','Bắn nhiều mũi tên theo hình quạt, làm chậm kẻ địch trong 15 m.'],
  blink:[6,'wind','Dịch chuyển 5 m theo hướng di chuyển và tăng tốc đánh trong 3 giây.'],
  freeze:[21,'snow','Đóng băng quanh mục tiêu trong 1,7 giây và gây 290% công.'],
  nova:[5,'fire','Kích nổ phép tại mục tiêu trong 14 m, gây 220% công trong vùng.'],
  ward:[8,'shield','Nhận lá chắn bằng 26% máu tối đa và tăng tốc chạy trong 3 giây.'],
  meteor:[23,'meteor','Triệu hồi thiên thạch tại mục tiêu, gây 450% công trong bán kính 7 m.'],
  slam:[5,'hammer','Nện xuống đất gây 210% công và choáng 0,7 giây trong 5 m.'],
  pull:[8,'vortex','Kéo đối thủ trong 8 m lại gần, gây 130% công.'],
  wall:[22,'shield','Bọc giáp cho đồng minh trong 10 m và làm choáng kẻ địch xung quanh.'],
  stab:[5,'dagger','Áp sát mục tiêu trong 10 m và đâm gây 210% công.'],
  spin:[5,'vortex','Xoay vũ khí trong 5 m, gây 190% công và hút máu.'],
  execute:[19,'dagger','Kết liễu mục tiêu trong 9 m, gây thêm 25% lượng máu đã mất.'],
  heal:[7,'heart','Hồi cho đồng minh trong 10 m một lượng máu bằng 240% công.'],
  ray:[4,'star','Phóng một luồng sáng xuyên thẳng trong 16 m, gây 210% công.'],
  life:[24,'heart','Hồi 35% máu tối đa cho đồng đội trong 16 m và tăng tốc đánh.'],
  rage:[20,'fire','Cường hóa tốc đánh và tăng tốc chạy trong 7 giây, hồi 25% máu.'],
  trap:[6,'snow','Trói chân mục tiêu trong 1 giây và gây 150% công.'],
  snipe:[18,'aim','Bắn chính xác một mục tiêu cách tối đa 22 m, gây 510% công.'],
  jump:[7,'dash','Nhảy đến mục tiêu trong 9 m, gây 170% công và làm chậm xung quanh.'],
  rain:[19,'fan','Bão tên phủ vùng rộng 8 m quanh mục tiêu, gây 340% công và làm chậm.'],
  shout:[7,'horn','Hất lùi và làm chậm kẻ địch trong 7 m, hồi 12% máu.']
};
const H = [
  ['Thiên Vũ','Kỵ sĩ bình minh',0,'#19e6ef','#165495','#ecc078','sword','dash:Phong bộ|wave:Trảm nguyệt|solar:Thiên quang'],
  ['Lam Tuyết','Cung thủ băng nguyên',1,'#96edff','#3b74bf','#e7f4ff','bow','fan:Tản băng|blink:Ảnh tuyết|freeze:Băng ngục'],
  ['Hỏa Ly','Sứ giả tàn tro',2,'#ff7a36','#af2438','#ffb450','staff','nova:Hỏa ấn|ward:Áo lửa|meteor:Hồng hoang'],
  ['Thạch Vệ','Linh hồn đại ngàn',3,'#bfff70','#347254','#dea35d','rock','slam:Địa chấn|pull:Rễ trói|wall:Thành lũy'],
  ['Dạ Ảnh','Lữ khách hư vô',4,'#ca80ff','#5635ac','#b7afe4','twin','stab:Ảnh kích|spin:Tử luân|execute:Đoạt mệnh'],
  ['Nhật An','Tư tế mặt trời',5,'#ffdf61','#f2da9f','#ffb849','staff','ray:Vệt nắng|heal:Ban phước|life:Phục sinh lực'],
  ['Xích Quỷ','Đao khách dung nham',0,'#ff4135','#822839','#ea9153','katana','wave:Quỷ trảm|jump:Phá trận|rage:Cuồng nộ'],
  ['Diệp Phong','Thợ săn rừng thiêng',1,'#61ffa3','#197550','#e7ce71','bow','trap:Gai độc|fan:Xuyên lá|rain:Mưa gai'],
  ['Lôi Ông','Bậc thầy sấm sét',2,'#86bdff','#4349b8','#dceeff','staff','ray:Điện quang|trap:Tĩnh điện|solar:Thiên lôi'],
  ['Kim Sư','Lãnh chúa hoàng sa',3,'#ffcb4d','#a95428','#ffd681','hammer','jump:Vồ mồi|shout:Sư hống|solar:Vương quyền'],
  ['Đào Kiếm','Vũ công cánh hoa',4,'#ff86bd','#ae316d','#fcd4e0','twin','spin:Hoa vũ|dash:Phi yến|rage:Loạn hoa'],
  ['Hải Âm','Tiếng hát thủy triều',5,'#4fffe1','#168994','#cefff3','staff','heal:Suối nguồn|shout:Sóng đẩy|freeze:Triều dâng'],
  ['Đồng Sa','Xạ thủ hoàng hôn',1,'#ffbf48','#996439','#f0c270','rifle','ray:Đạn pháo|blink:Lộn né|snipe:Điểm huyệt'],
  ['Tử Hà','Nữ vương tinh vân',2,'#f59cff','#7827b6','#fff3ff','staff','pull:Hố đen|nova:Tinh nổ|rain:Tinh vân'],
  ['Thiết Lĩnh','Chiến tướng biên ải',0,'#ff704c','#923438','#c7d6e5','axe','slam:Phá giáp|ward:Thép đỏ|execute:Đoạn tuyệt'],
  ['Long Băng','Rồng xanh cổ đại',3,'#53e9ff','#2355ab','#d1f6ff','dragon','wave:Long tức|shout:Long ngâm|wall:Hộ giới']
].map(([name,title,role,light,color,metal,weapon,set],id)=>({
  id,name,title,role,light,color,metal,weapon,stats:stats[role],skills:set.split('|').map(v=>{
    const [kind,label]=v.split(':'),[time,icon,tip]=magic[kind];return {kind,label,time,icon,tip};
  })
}));
// Basic attack passives. Structures do not count towards their triggers.
const passives=[
 ['Hộ quang','shield','Mỗi đòn đánh thứ ba tạo lá chắn bằng 9% máu tối đa trong 3 giây.'],
 ['Sương giá','snow','Mũi tên thứ ba làm chậm mục tiêu trong 1,5 giây.'],
 ['Tàn lửa','fire','Mỗi đòn thứ ba thiêu đốt mục tiêu, gây thêm 65% công.'],
 ['Đá sống','heart','Mỗi đòn đánh hồi 1,6% máu tối đa.'],
 ['Săn đêm','dagger','Đòn đánh gây thêm 24% sát thương lên mục tiêu còn dưới 40% máu.'],
 ['Thánh ca','sun','Mỗi đòn thứ ba hồi 110% công cho đồng đội thấp máu nhất trong 10 m.'],
 ['Huyết ấn','slash','Khi còn dưới nửa máu, đòn đánh gây thêm 25% sát thương.'],
 ['Lá bay','wind','Mỗi đòn thứ ba cho bạn tăng tốc chạy trong 1,6 giây.'],
 ['Nạp điện','star','Mỗi đòn đánh giảm 0,5 giây hồi chiêu Điện quang.'],
 ['Vuốt vàng','hammer','Mỗi đòn thứ tư làm choáng mục tiêu trong 0,6 giây.'],
 ['Cánh hồng','vortex','Mỗi đòn thứ tư giúp bạn tăng tốc đánh trong 1 giây.'],
 ['Giọt triều','heart','Đòn đánh giảm 0,45 giây hồi chiêu Suối nguồn.'],
 ['Đạn đồng','aim','Mỗi viên thứ tư gây thêm 85% công.'],
 ['Hấp lực','vortex','Mỗi đòn thứ ba hút máu bằng 120% công.'],
 ['Bất khuất','shield','Khi còn dưới 35% máu, đòn đánh hồi 45% công.'],
 ['Vảy băng','snow','Mỗi đòn thứ tư nhận lá chắn bằng 10% máu và làm chậm địch trong 1 giây.']
];
H.forEach((h,i)=>{const [label,icon,tip]=passives[i];h.passive={label,icon,tip}});
const items=[
  ['Kiếm sao','sword',380,'+26 công',26,0,0,0],['Giáp đá','shield',320,'+340 máu',0,340,0,0],
  ['Hài gió','wind',290,'+1,4 tốc chạy',0,0,1.4,0],['Cung trăng','fan',460,'+30% tốc đánh',0,0,0,.3],
  ['Lưỡi liềm','dagger',620,'+38 công, hút 10% máu',38,0,0,0],['Tim rồng','heart',690,'+500 máu, +14 công',14,500,0,0]
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const laneX=(lane,z)=>lane*30*clamp((49-Math.abs(z))/15,0,1);
const side=t=>1-2*t;
const spawn=(a,i)=>{a.x=[-2.35,-6.5,-4.55,4.55,6.5][i%5];a.z=side(a.team)*45};
const name=a=>a.type==='hero'?H[a.h].name:a.type==='core'?'Tinh thạch':a.type==='tower'?'Trụ':a.type==='beast'?(a.boss?'Cự linh':'Hộ vệ'):'Lính';
const structures=a=>a.type==='tower'||a.type==='core';
const alive=a=>a&&a.hp>0;
const look=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
function make(picks=[0]){
  const g={t:0,id:1,units:[],scores:[0,0],winner:-1,wave:0,events:[],seq:0};
  let ids=Array.from({length:H.length},(_,i)=>i).filter(i=>!picks.includes(i));
  // Preserve predictable lanes and spread roles across AI slots.
  for(let i=0;i<10;i++){
    const team=+(i>=5),p=picks[i],role=[0,1,5,3,2,0,1,5,3,2][i];
    const h=p??ids.find(k=>H[k].role===role)??ids[0];ids=ids.filter(k=>k!==h);
    const [hp,atk,range,speed,period]=H[h].stats;
    const a=add(g,'hero',team,0,0,hp,atk,range,period);
    Object.assign(a,{h,lane:[0,-1,-1,1,1][i%5],speed,slot:i,bot:p==null,
      gold:300,xp:0,lvl:1,cd:[0,0,0,0],bag:[],k:0,d:0,ass:0,credit:{},lifeSteal:0,
      shield:0,shieldTime:0,boost:0,rapid:0,back:0,dead:0,retreat:false,buff:0});
    spawn(a,i);
  }
  for(let t=0;t<2;t++){
    add(g,'core',t,0,side(t)*50,3100,155,11,1.13);
    for(let l=-1;l<=1;l++)for(let k=0;k<3;k++){
      const z=side(t)*[15,28,39][k];const a=add(g,'tower',t,laneX(l,z),z,1380+170*k,127,10,1.14);
      Object.assign(a,{lane:l,rank:k});
    }
  }
  for(const x of [-15,15])for(const z of [-19,0,19]){
    const boss=z===0&&x>0;
    const a=add(g,'beast',2,x,z,boss?2250:660,boss?94:49,3.8,.95);
    Object.assign(a,{boss,ox:x,oz:z,speed:4.8,dead:0});
  }
  protect(g);return g;
}
function add(g,type,team,x,z,hp,atk,range,period){
  let a={id:g.id++,type,team,x,z,hp,max:hp,atk,range,period,wait:0,angle:team?Math.PI:0,
    slow:0,stun:0,moving:false,flash:0,swing:0,target:0};
  g.units.push(a);return a;
}
function event(g,kind,a,b=a,value=0,color){
  g.events.push({seq:++g.seq,kind,t:g.t,x:a.x,z:a.z,x2:b.x,z2:b.z,from:a.id,to:b.id,value,color:color||H[a.h]?.light||(a.team?'#ff705b':'#52eaff')});
}
function protect(g){
  for(const t of [0,1]){
    const towers=g.units.filter(a=>a.type==='tower'&&a.team===t&&alive(a));
    for(const a of towers)a.lock=towers.some(b=>a.lane===b.lane&&a.rank>b.rank);
    g.units.find(a=>a.type==='core'&&a.team===t).lock=[-1,0,1].every(l=>towers.some(b=>b.lane===l));
  }
}
function buy(a,id){
  const it=items[id];if(!it||a.bag.includes(id)||a.gold<it[2]||a.bag.length>=6)return false;
  a.gold-=it[2];a.bag.push(id);a.atk+=it[4];a.max+=it[5];if(alive(a))a.hp+=it[5];a.speed+=it[6];a.period/=1+it[7];
  if(id===4)a.lifeSteal=.1;return true;
}
function heal(a,n){if(alive(a))a.hp=Math.min(a.hp+n,a.max)}
function award(a,gold,xp){
  a.gold+=gold;a.xp+=xp;
  while(a.lvl<15&&a.xp>=100+30*a.lvl){
    a.xp-=100+30*a.lvl;a.lvl++;a.max+=78;a.atk+=7;heal(a,105);
  }
}
function hurt(g,a,b,dmg){
  if(!alive(b)||b.lock||g.winner!==-1)return;
  if(structures(b))dmg*=a.type==='minion'?1.15:.72;
  if(a.buff>0)dmg*=1.22;
  if(b.shield>0){let s=Math.min(b.shield,dmg);b.shield-=s;dmg-=s}
  b.hp=Math.max(0,b.hp-dmg);b.flash=.13;b.back=0;
  if(b.type==='beast')b.aggro=a.id;
  if(a.type==='hero'){
    if(b.type==='hero')b.credit[a.slot]=g.t;
    if(a.lifeSteal&&!structures(b))heal(a,dmg*a.lifeSteal);
  }
  if(a.type==='hero'||b.type==='hero')event(g,'hit',a,b,Math.round(dmg));
  if(b.hp>0)return;
  b.moving=false;
  const heroes=g.units.slice(0,10);
  if(b.type==='hero'){
    b.hits=0;b.dead=6+b.lvl*.85;b.d++;b.shield=0;b.boost=b.rapid=b.buff=b.stun=0;
    const helpers=heroes.filter(h=>g.t-b.credit[h.slot]<7).sort((m,n)=>b.credit[n.slot]-b.credit[m.slot]);
    const killer=a.type==='hero'?a:helpers[0];
    if(killer){killer.k++;award(killer,190,150)}
    helpers.filter(h=>h!==killer).forEach(h=>{h.ass++;award(h,78,76)});
    if(killer||a.team<2)g.scores[killer?.team??a.team]++;
    b.credit={};event(g,'kill',killer||a,b);return;
  }
  if(structures(b)){
    protect(g);event(g,'break',a,b);if(b.type==='core')g.winner=1-b.team;
    heroes.filter(h=>h.team!==b.team).forEach(h=>award(h,95,90));return;
  }
  if(b.type==='beast'){
    b.dead=b.boss?55:32;b.aggro=0;
    if(a.type==='hero'){
      if(b.boss)heroes.filter(h=>h.team===a.team).forEach(h=>{h.buff=42;award(h,155,125)});
      else {award(a,110,125);a.buff=25;heal(a,a.max*.18)}
      event(g,'buff',a,b);
    }
  }else heroes.filter(h=>h.team===a.team&&alive(h)&&dist(h,b)<16).forEach(h=>award(h,h===a?54:32,44));
}
function walk(a,angle,d){
  a.x=clamp(a.x+Math.sin(angle)*d,-40,40);a.z=clamp(a.z-Math.cos(angle)*d,-55,55);
}
function aim(g,a,r,skills=false,moveAngle=a.angle,siege=false){
  let best,score=Infinity;
  for(const b of g.units){
    if(!alive(b)||a.team===b.team||b.lock||(skills&&structures(b)))continue;
    if(b.team===2&&(a.type!=='hero'||a.bot))continue;
    const d=dist(a,b);if(d>r)continue;
    let s=d;if(siege&&structures(b))s-=40;
    if(a.type==='hero')s+=2*(1-Math.cos(look(a,b)-moveAngle))+(b.type==='hero'?-4:b.team===2?1:0);
    else if(structures(a)&&b.type==='minion')s-=12;
    if(s<score){best=b;score=s}
  }
  return best;
}
function cast(g,a,i,dir){
  if(a.cd[i]>0||a.stun>0||!alive(a))return false;
  if(i===3){a.back=a.back?0:4;return true}
  const {kind:k,time}=H[a.h].skills[i],r=({stab:10,execute:9,trap:13,snipe:22,jump:9})[k]||14;
  const b=aim(g,a,r,true,dir);
  if(!b&&['stab','execute','trap','snipe','jump','nova','freeze','rain','meteor'].includes(k))return false;
  a.cd[i]=time*(1-.012*(a.lvl-1));a.back=0;a.swing=.38;
  const face=b?look(a,b):dir;
  a.angle=face;
  const ring=(p,rad)=>event(g,'ring',a,p,rad);
  const around=(p,rad,m,stun=0,slow=0,extra,cone=0)=>{
    ring(p,rad);
    for(const u of g.units){
      if(!alive(u)||structures(u)||u.team===a.team||dist(p,u)>rad)continue;
      if(cone&&Math.cos(look(a,u)-face)<cone)continue;
      u.stun=Math.max(u.stun,stun);u.slow=Math.max(u.slow,slow);
      hurt(g,a,u,a.atk*m);if(extra)extra(u);
    }
  };
  const group=(rad,fn)=>{ring(a,rad);for(const u of g.units.slice(0,10))if(u.team===a.team&&alive(u)&&dist(a,u)<=rad)fn(u)};
  const protect=(u,m)=>{u.shield=u.max*m;u.shieldTime=4};
  switch(k){
    case 'dash':case 'blink':
      event(g,'trail',a,{x:a.x+Math.sin(dir)*6,z:a.z-Math.cos(dir)*6});walk(a,dir,k==='dash'?6:5);
      if(k==='dash'){around(a,4,1.6);protect(a,.13)}else {a.rapid=3;ring(a,2)} break;
    case 'stab':case 'jump':
      event(g,'trail',a,b);walk(a,face,Math.max(0,dist(a,b)-1.5));
      if(k==='stab')hurt(g,a,b,a.atk*2.1);else around(a,4,1.7,0,2);break;
    case 'wave':around(a,7,2,0,2,null,.1);break;
    case 'fan':around(a,15,1.7,0,2,null,.64);break;
    case 'solar':around(a,7,3.7,1.2);break;
    case 'slam':around(a,5,2.1,.7);break;
    case 'spin':around(a,5,1.9,0,0,()=>heal(a,a.atk*.45));break;
    case 'shout':around(a,7,1.5,0,2,u=>walk(u,look(a,u),3));heal(a,a.max*.12);break;
    case 'pull':around(a,8,1.3,0,1,u=>walk(u,look(u,a),Math.max(0,dist(u,a)-2)));break;
    case 'nova':case 'rain':case 'freeze':case 'meteor':
      event(g,'bolt',a,b);
      if(k==='nova')around(b,4,2.2);
      if(k==='rain')around(b,8,3.4,0,2.5);
      if(k==='freeze')around(b,5,2.9,1.7);
      if(k==='meteor')around(b,7,4.5);break;
    case 'ward':protect(a,.26);a.boost=3;ring(a,3);break;
    case 'wall':group(10,u=>protect(u,.28));around(a,6,1.3,1.35);break;
    case 'heal':group(10,u=>heal(u,a.atk*2.4));break;
    case 'life':group(16,u=>{heal(u,u.max*.35);u.rapid=4});break;
    case 'rage':a.rapid=a.boost=7;heal(a,a.max*.25);ring(a,3);break;
    case 'trap':case 'snipe':case 'execute':
      event(g,'bolt',a,b);if(k==='trap')b.stun=1;
      hurt(g,a,b,k==='trap'?a.atk*1.5:k==='snipe'?a.atk*5.1:a.atk*2.8+(b.max-b.hp)*.25);break;
    case 'ray':
      event(g,'trail',a,{x:a.x+16*Math.sin(face),z:a.z-16*Math.cos(face)});
      for(const u of g.units)if(u.team!==a.team&&alive(u)&&!structures(u)&&dist(a,u)<=16&&Math.cos(look(a,u)-face)>0&&Math.abs(Math.sin(look(a,u)-face))*dist(a,u)<2)hurt(g,a,u,a.atk*2.1);
  }
  return true;
}
function attack(g,a,b){
  if(!alive(b)||a.wait>0||dist(a,b)>a.range||b.lock)return;
  a.wait=a.period/(a.rapid>0?1.65:1);a.angle=look(a,b);a.swing=.29;a.back=0;
  let power=a.atk;
  if(a.type==='hero'&&!structures(b)){
    a.hits=(a.hits||0)+1;const third=a.hits%3===0,fourth=a.hits%4===0;
    switch(a.h){
      case 0:case 15:
        if(a.h===0?third:fourth){
          a.shield=Math.max(a.shield,a.max*(a.h===0?.09:.1));a.shieldTime=Math.max(a.shieldTime,3);
          if(a.h===15)b.slow=Math.max(b.slow,1);
        }break;
      case 1:if(third)b.slow=Math.max(b.slow,1.5);break;
      case 2:if(third)power*=1.65;break;
      case 3:heal(a,a.max*.016);break;
      case 4:if(b.hp<.4*b.max)power*=1.24;break;
      case 5:if(third){
        const ally=g.units.slice(0,10).filter(u=>u.team===a.team&&alive(u)&&dist(u,a)<=10).sort((u,v)=>u.hp/u.max-v.hp/v.max)[0];
        if(ally){heal(ally,a.atk*1.1);event(g,'ring',a,ally,2)}
      }break;
      case 6:if(a.hp<.5*a.max)power*=1.25;break;
      case 7:if(third)a.boost=Math.max(a.boost,1.6);break;
      case 8:case 11:a.cd[0]=Math.max(0,a.cd[0]-(a.h===8?.5:.45));break;
      case 9:if(fourth)b.stun=Math.max(b.stun,.6);break;
      case 10:if(fourth)a.rapid=Math.max(a.rapid,1);break;
      case 12:if(fourth)power*=1.85;break;
      case 13:if(third)heal(a,a.atk*1.2);break;
      case 14:if(a.hp<.35*a.max)heal(a,a.atk*.45);break;
    }
  }
  event(g,a.range>5?'bolt':'slash',a,b);
  hurt(g,a,b,power);
}
function advance(a,b,dt,factor=1){
  const l=dist(a,b);if(l<.05)return;
  a.angle=look(a,b);a.moving=true;
  walk(a,a.angle,Math.min(l,dt*a.speed*(a.slow>0?.52:1)*(a.boost>0?1.4:1)*factor));
}
function robot(g,a,dt){
  if(a.type==='beast'){
    const home={x:a.ox,z:a.oz},b=g.units.find(u=>u.id===a.aggro);
    if(!alive(b)||dist(a,home)>9||dist(b,home)>13){a.aggro=0;advance(a,home,dt);heal(a,dt*65);return}
    if(dist(a,b)>a.range)advance(a,b,dt);else attack(g,a,b);return;
  }
  const hero=a.type==='hero',sign=side(a.team);
  if(hero){
    for(const j of (H[a.h].role===3?[1,0,5,2,4,3]:[0,1,3,2,4,5]))if(!a.bag.includes(j)){buy(a,j);break}
    if(a.hp<a.max*.19)a.retreat=true;
    if(a.retreat&&a.hp<a.max*.8){advance(a,{x:0,z:sign*49},dt);return}
    a.retreat=false;
  }
  let b=aim(g,a,Math.max(12,a.range+1));
  if(b){
    const d=dist(a,b);
    if(hero&&!structures(b)){
      for(const i of [2,0,1]){
        if(a.cd[i]>0||i===2&&b.type!=='hero')continue;
        const kind=H[a.h].skills[i].kind;
        if(d>({dash:9,blink:4,jump:9,stab:10,spin:5,slam:5,solar:7,wave:7,pull:8,shout:7,wall:6}[kind]||14))continue;
        if(['ward','heal','life','blink'].includes(kind)&&a.hp>a.max*.78)continue;
        if(cast(g,a,i,look(a,b)))break;
      }
    }
    if(!alive(b))return;
    if(d>a.range*.94)advance(a,b,dt);attack(g,a,b);return;
  }
  let z=sign*Math.max(-50,sign*a.z-3);
  advance(a,{x:laneX(a.lane,z),z},dt);
}
function step(g,dt,controls=[]){
  if(g.winner!==-1)return;
  g.t+=dt;g.events=g.events.filter(e=>g.t-e.t<1.3);
  if(g.t>=g.wave*16){
    for(const t of [0,1])for(let l=-1;l<=1;l++)for(let j=0;j<3;j++){
      const z=side(t)*(43+j*1.55),r=j===2;
      const m=add(g,'minion',t,laneX(l,z)+(j-1)*.8,z,(r?165:240)+10*g.wave,32+3*g.wave,r?7:2.3,1.05);
      m.speed=5;m.lane=l;
    }
    g.wave++;
  }
  for(const a of g.units){
    const hero=a.type==='hero',c=controls[a.slot]||{};
    if(hero)for(let j=0;j<4;j++)a.cd[j]=Math.max(0,a.cd[j]-dt);
    if(!alive(a)){
      if(a.dead>0&&(a.dead-=dt)<=0){
        if(hero)spawn(a,a.slot);else {a.x=a.ox;a.z=a.oz}
        a.dead=0;a.hp=a.max;a.retreat=false;a.slow=0;a.target=0;a.angle=a.team?Math.PI:0;
      }
      continue;
    }
    a.moving=false;
    for(const f of ['wait','slow','stun','flash','swing'])if(a[f]>0)a[f]=Math.max(0,a[f]-dt);
    if(hero){
      for(const f of ['buff','rapid','boost','shieldTime'])if(a[f]>0)a[f]=Math.max(0,a[f]-dt);
      if(a.shieldTime<=0)a.shield=0;
      if(Math.hypot(a.x,a.z-side(a.team)*49)<8)heal(a,a.max*.2*dt);
      award(a,dt*4,dt*3);
      if(Number.isInteger(c.buy))buy(a,c.buy);
    }
    if(a.stun>0){a.target=0;continue}
    if(structures(a)){if(a.wait<=0)attack(g,a,aim(g,a,a.range));continue}
    if(!hero||a.bot){robot(g,a,dt);continue}
    const x=c.x||0,z=c.z||0,d=Math.hypot(x,z),dir=d>.08?Math.atan2(x,-z):c.yaw??a.angle;
    if(d>.08){advance(a,{x:a.x+x*10,z:a.z+z*10},dt,Math.min(1,d));a.back=0}
    if(Number.isInteger(c.skill)&&c.skill>=0&&c.skill<4)cast(g,a,c.skill,dir);
    const target=aim(g,a,a.range,false,c.yaw??dir,c.siege);a.target=target?.id||0;
    if((c.attack||c.siege)&&target)attack(g,a,target);
    if(a.back>0&&(a.back-=dt)<=0){spawn(a,a.slot);a.back=0;event(g,'ring',a,a,4)}
  }
  // Resolve short-range overlaps without trapping a unit against a building.
  for(const a of g.units){
    if(!alive(a)||structures(a))continue;
    for(const b of g.units){
      if(a===b||!alive(b))continue;
      const min=structures(b)?(b.type==='core'?2.15:1.57):a.type==='minion'?.82:1.17;
      if(Math.abs(a.x-b.x)>min||Math.abs(a.z-b.z)>min)continue;
      const d=dist(a,b);if(d<min)walk(a,d?look(b,a):a.id,(min-d)*(structures(b)?1:.45));
    }
  }
  g.units=g.units.filter(a=>a.type!=='minion'||alive(a));
}
return {H,roles,items,make,step,cast,buy,aim,alive,structures,side,laneX,look,dist,clamp,name};
})();
if(typeof module!=='undefined')module.exports=TV;
