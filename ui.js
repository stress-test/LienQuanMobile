'use strict';
(()=>{
const $=id=>document.getElementById(id),{H,roles,items,clamp,dist,alive,structures}=TV;
const icons={
 tower:'M4 21h16M6 21l1-10-2-2V3h3v3h3V3h2v3h3V3h3v6l-2 2 1 10M7 11h10M11 20v-5h2v5',
 sword:'M4 20l4-4m-4-3 7 7m-4-4L16 4l5-1-1 5-12 9',
 slash:'M3 20C11 19 20 13 21 3 16 11 9 12 3 13l4 2-4 5ZM5 8l5-2',
 dash:'M2 8h7M1 12h5m-3 4h4M10 20 21 9l-7 1 2-7L6 14l7-1-3 7Z',
 sun:'M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3m0-16-3 3M7 17l-3 3M12 6l5 6-5 6-5-6Z',
 fan:'M4 19 19 4m-5 0h5v5M4 19 8 3 4 6m4-3 2 4M4 19l17-4-4-3m4 3-3 4',
 wind:'M2 8h11c5 0 3-7 0-5M5 12h13c5 0 4-6 1-5M2 16h10c5 0 4 7 0 5',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2',
 fire:'M11 2c0 6-7 7-7 13a8 8 0 0 0 16 0c0-5-3-7-3-7l-1 4c-3-3-2-6-5-10ZM9 20c-2-4 3-5 3-8 1 4 5 4 3 8',
 shield:'M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM12 6v12M7 9h10',
 meteor:'M10 7 21 2l-5 11m-3-4 5-5M4 20a6 6 0 1 1 9-9 6 6 0 1 1-9 9Z',
 hammer:'M2 20 12 10m-5-4 5-4 10 10-4 5Z',
 vortex:'M20 8c-3-8-16-5-17 3S14 24 19 17s-5-13-10-8 2 10 5 5',
 dagger:'M2 22 9 15m-4-4 8 8M8 13Q9 6 22 2 19 13 11 16',
 heart:'M12 21 3 12C-2 4 8 1 12 7c4-6 14-3 9 5Z',
 star:'M12 1 15 9l7 3-7 3-3 8-3-8-7-3 7-3Z',
 aim:'M12 2v6m0 8v6M2 12h6m8 0h6M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0',
 horn:'M5 20 3 11l8 2 9-10q2 17-15 17ZM6 11l1-6m2 6 3-6',
 home:'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
 help:'M8 8a4 4 0 1 1 6 3c-2 1-2 2-2 4m0 4v.2',
 settings:'M4 6h6m4 0h6M4 12h11m4 0h1M4 18h1m4 0h11M10 4v4h4V4Zm5 6v4h4v-4ZM5 16v4h4v-4Z',
 sound:'M3 9h4l5-5v16l-5-5H3Zm13-2q5 5 0 10m3-13q8 8 0 16',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 friends:'M8 11a4 4 0 1 1 0-8 4 4 0 1 1 0 8M2 21v-3q0-5 6-5t6 5v3m1-17q7 3 0 7m2 3q5 1 5 7',
 coin:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M12 6l4 6-4 6-4-6Z',
 camera:'M3 7h12v11H3ZM15 11l6-4v11l-6-4Z',
 pause:'M8 5v14m8-14v14'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const pos=id=>(id%4)*100/3+'% '+Math.floor(id/4)*100/3+'%';
const art={dash:0,slash:1,sun:2,fan:3,wind:4,snow:5,fire:6,shield:7,meteor:8,hammer:9,vortex:10,dagger:11,heart:12,star:13,aim:14,horn:15};
const spell=k=>art[k]==null?icon(k):'<em class="spell" style="--pos:'+pos(art[k])+'"></em>';
let inspect=0,inspectTo=0,runDemo=0,runGoal=0,poseTime=-1;
function inspectLabel(){
 $('inspect').textContent=inspectTo>.1?'Toàn thân':'Cận cảnh';
 $('run').textContent=runGoal?'Đứng yên':'Chạy thử';
}
$('inspect').onclick=()=>{inspectTo=inspectTo>.1?0:.91;inspectLabel()};
$('run').onclick=()=>{runGoal=1-runGoal;inspectTo=0;inspectLabel()};
function perform(){poseTime=performance.now()*.001;beep(260,.18,.038,'triangle')}
$('pose').onclick=perform;
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':');
const keys=['q','e','r','b'],cv=$('scene'),over=$('overlay'),ctx=over.getContext('2d'),mp=$('map').getContext('2d');
let chosen=0,turn=-.27,current=null,me=0,sim=null,dialog='',pressed={},sticks=[0,0],pending={},held=false,siege=false,match=null,session=null;
let cam={},aimYaw=0,graphics,muted=false,low=matchMedia('(pointer:coarse)').matches,scale=1;
let last=performance.now(),acc=0,lastEvent=0,tipTimer,damage=[],soundCtx,lastTick=0,shake=0;
const now=()=>current.units[me];
function beep(freq=470,length=.09,vol=.045,wave='sine'){
 if(muted)return;
 try{
   soundCtx??=new AudioContext();const c=soundCtx,o=c.createOscillator(),v=c.createGain();
   if(c.state==='suspended')c.resume();
   o.type=wave;o.frequency.setValueAtTime(freq,c.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.42,c.currentTime+length);
   v.gain.setValueAtTime(vol,c.currentTime);v.gain.exponentialRampToValueAtTime(.0001,c.currentTime+length);
   o.connect(v);v.connect(c.destination);o.start();o.stop(c.currentTime+length);
 }catch{}
}
function toast(txt,time=1800){
 clearTimeout(tipTimer);$('toast').textContent=txt;$('toast').hidden=false;
 tipTimer=setTimeout(()=>$('toast').hidden=true,time);
}
function reset(){pressed={};held=false;siege=false;$('siege').classList.remove('down');sticks=[0,0];pending={};$('joy').firstElementChild.style.transform='none';$('hit').classList.remove('down')}
function open(type,html,lock=false){
 reset();dialog=type;$('content').innerHTML=html;$('modal').hidden=false;$('close').hidden=lock;
}
function close(){
 if(dialog==='room'&&session)leaveRoom();
 dialog='';$('modal').hidden=true;
}
$('close').onclick=close;
$('modal').onclick=e=>{if(e.target===$('modal')&&!$('close').hidden)close()};
function resize(){
 scale=Math.min(devicePixelRatio||1,low?1:1.6,Math.sqrt((low?850000:2300000)/(innerWidth*innerHeight)));
 cv.width=over.width=Math.round(innerWidth*scale);cv.height=over.height=Math.round(innerHeight*scale);
 ctx.setTransform(scale,0,0,scale,0,0);
}
window.addEventListener('resize',resize);resize();
function roster(){
 const role=+$('filter').value;
 $('roster').innerHTML=H.filter(h=>role<0||h.role===role).map(h=>'<button class="portrait '+(chosen===h.id?'selected':'')+'" aria-label="'+h.name+'" title="'+h.name+' · '+roles[h.role]+'" style="--pos:'+pos(h.id)+'" data-id="'+h.id+'"></button>').join('');
 for(const el of $('roster').children)el.onclick=()=>{beep(540);select(+el.dataset.id)};
}
function showTip(i){
 const h=H[chosen],s=h.skills[i]||h.passive;
 Array.from($('abilities').children).forEach((el,j)=>el.classList.toggle('on',i===j));
 $('tip').innerHTML='<strong>'+s.label+'<small>'+(i===3?'Nội tại':keys[i].toUpperCase()+' · '+s.time+' giây')+'</small></strong>'+s.tip;
}
function select(id){
 chosen=id;turn=-.395;poseTime=-1;roster();const h=H[id],s=h.stats;
 document.body.style.setProperty('--tint',h.light);
 $('heroName').textContent=h.name;$('title').textContent=h.title;
 $('role').innerHTML=icon(['sword','aim','star','shield','dagger','heart'][h.role])+roles[h.role];
 $('stats').innerHTML=['Sát thương','Chống chịu','Cơ động'].map((label,i)=>'<div class="stat">'+label+'<i style="--n:'+([Math.round(s[1]/10),Math.round(s[0]/135),Math.round((s[3]-5)*3.2)][i]*10)+'%"></i></div>').join('');
 $('abilities').innerHTML=[...h.skills,h.passive].map(s=>'<button class="skill" aria-label="'+s.label+'">'+spell(s.icon)+'</button>').join('');
 Array.from($('abilities').children).forEach((el,i)=>el.onclick=()=>{showTip(i);if(i<3)perform()});showTip(0);
}
$('filter').innerHTML+=roles.map((r,i)=>'<option value="'+i+'">'+r+'</option>').join('');
$('filter').onchange=()=>{const role=+$('filter').value;select(role<0?chosen:H.find(h=>h.role===role).id)};
for(const [id,k] of Object.entries({help:'help',setup:'settings',sound:'sound',pause:'pause',zoom:'camera',focus:'aim'}))$(id).innerHTML=icon(k);
$('room').innerHTML=icon('friends')+'Phòng bạn bè';$('play').innerHTML=icon('sword')+'VÀO TRẬN';
function mute(){muted=!muted;$('sound').innerHTML=icon(muted?'mute':'sound');beep()}
$('sound').onclick=mute;
function help(){
 open('help','<h2>Cách chơi</h2><p>Đi cùng lính, phá ba trụ trên cùng một đường rồi đánh vỡ tinh thạch đối phương. Viền vàng trên trụ báo lá chắn chưa hạ. Vòng đỏ là tầm bắn của trụ địch.</p><p><b>Máy tính</b> · WASD để chạy. Kéo chuột để xoay camera, cuộn để thu phóng. Giữ Space hoặc chuột trái để đánh. Giữ F để ưu tiên phá trụ. Dùng Q, E, R để tung chiêu và B để biến về.</p><p><b>Điện thoại</b> · Xoay ngang, dùng cần trái để chạy, vuốt phần trống để nhìn, giữ nút kiếm để đánh, nút trụ để ưu tiên công trình. Chiêu thức tự chọn mục tiêu trong tầm.</p><p><b>Nội tại</b> · '+H[chosen].passive.label+' · '+H[chosen].passive.tip+'</p><p><b>Mẹo</b> · Bấm vàng để mua đồ, bấm tỉ số để xem đội hình. Hạ Cự linh ở sông để tăng 22% sát thương cho cả đội trong 42 giây. Biến về và đứng gần tinh thạch để hồi máu.</p><button class="gold" id="ok">Đã hiểu</button>');$('ok').onclick=close;
}
$('help').onclick=help;
function settings(){
 open('settings','<h2>'+(current?(session?'Trận đang diễn ra':'Tạm dừng'):'Cài đặt')+'</h2><button class="sub" id="quality">Đồ họa · '+(low?'Tiết kiệm':'Chi tiết')+'</button><button class="sub" id="toggle">Âm thanh · '+(muted?'Tắt':'Bật')+'</button><button class="sub" id="guide">Hướng dẫn</button>'+(document.fullscreenEnabled?'<button class="sub" id="full">Đổi chế độ toàn màn hình</button>':'')+(current?'<button class="sub" id="exit">Rời trận</button>':'')+'<button class="gold" id="ok">'+(current?'Tiếp tục':'Xong')+'</button>');
 $('quality').onclick=()=>{low=!low;resize();settings()};$('toggle').onclick=()=>{mute();settings()};$('guide').onclick=help;
 if($('full'))$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Thiết bị chưa hỗ trợ'))};
 if(current)$('exit').onclick=()=>{open('exit','<h2>Rời trận?</h2><p>'+(session?'Bot sẽ thay bạn.':'Trận hiện tại sẽ kết thúc.')+'</p><div class="flex"><button class="sub" id="cancel">Quay lại</button><button class="gold" id="sure">Rời trận</button></div>');$('cancel').onclick=close;$('sure').onclick=lobby};
 $('ok').onclick=close;
}
$('pause').onclick=$('setup').onclick=settings;
function shop(){
 const a=now();open('shop','<h2>Trang bị · '+Math.floor(a.gold)+' vàng</h2><div>'+items.map(([label,k,cost,tip],i)=>'<button class="gear" data-id="'+i+'" '+(a.bag.includes(i)||cost>a.gold?'disabled':'')+'>'+icon(k)+'<span>'+label+'<small>'+tip+'</small></span><b>'+(a.bag.includes(i)?'Đã mua':cost+' vàng')+'</b></button>').join('')+'</div><p>Mỗi món mua một lần. Nhấn phím P để đóng.</p>');
 document.querySelectorAll('.gear').forEach(b=>b.onclick=()=>{
   if(session)pending.buy=+b.dataset.id;else TV.buy(a,+b.dataset.id);
   beep(810);dialog='';$('modal').hidden=true;
 });
}
$('shop').onclick=shop;
function board(end=false){
 const a=now();
 let html='<h2>'+(end?(current.winner===a.team?'Chiến thắng':'Thất bại'):'Bảng điểm')+' · '+clock(current.t)+'</h2>';
 for(const t of [a.team,1-a.team]){
   html+='<p><b>'+(t===a.team?'Đội bạn':'Đối thủ')+' · '+current.scores[t]+'</b> &nbsp; Hạ gục / Nằm xuống / Hỗ trợ</p>';
   for(const u of current.units.slice(t*5,t*5+5))html+='<div class="row '+(a===u?'self':'')+'"><i class="mini" style="--pos:'+pos(u.h)+'"></i><span>'+TV.name(u)+(a===u?' · Bạn':u.bot?' · AI':'')+'</span><span>Cấp '+u.lvl+'</span><span>'+u.k+' / '+u.d+' / '+u.ass+'</span></div>';
 }
 open(end?'end':'board',html+(end?'<button class="gold" id="again">Về sảnh</button>':''),end);
 if(end)$('again').onclick=lobby;
}
$('score').onclick=()=>board();
function focus(){aimYaw=now().team?Math.PI:0;cam.pitch=.52}
$('focus').onclick=focus;
$('zoom').onclick=()=>{cam.zoom=cam.zoom>12?8.55:16;cam.pitch=cam.zoom>12?1.02:.52};
function lobby(){
 if(session)leaveRoom();close();reset();document.body.classList.remove('playing');$('hud').hidden=true;$('lobby').hidden=false;
 $('toast').hidden=true;current=null;sim=null;match=null;resize();
}
function start(g,slot){
 dialog='';$('modal').hidden=true;reset();current=g;me=slot;sim=session?null:g;
 $('lobby').hidden=true;$('hud').hidden=false;document.body.classList.add('playing');
 const a=now();aimYaw=a.team?Math.PI:0;cam={x:a.x,z:a.z,pitch:.52,yaw:aimYaw,zoom:8.55};
 $('face').style.setProperty('--pos',pos(a.h));
 keys.forEach((k,i)=>{
   const s=H[a.h].skills[i]||{icon:'home',label:'Biến về',tip:'Đứng yên 4 giây để trở về căn cứ.'};
   $(k).title=s.label+' · '+s.tip;$(k).setAttribute('aria-label',s.label);
   $(k).innerHTML=spell(s.icon)+'<i></i><span>'+k.toUpperCase()+'</span>';
 });
 $('siege').innerHTML=icon('tower')+'<span>F</span>';$('hit').innerHTML=icon('sword')+'<span>Space</span>';acc=0;lastEvent=0;damage=[];lastTick=0;shake=0;
 last=performance.now();beep(350,.29);toast('Theo lính phá trụ và đánh vỡ tinh thạch địch',3100);
}
$('play').onclick=()=>start(TV.make([chosen]),0);
const joy=$('joy');let finger=null,drag=null;
function stick(e){
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,lim=r.width*.36;
 const mag=Math.max(lim,Math.hypot(x,y));sticks=[x/mag,y/mag];joy.firstElementChild.style.transform='translate('+sticks[0]*lim+'px,'+sticks[1]*lim+'px)';
}
joy.onpointerdown=e=>{if(finger!=null)return;finger=e.pointerId;joy.setPointerCapture(finger);stick(e)};
joy.onpointermove=e=>{if(e.pointerId===finger)stick(e)};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{if(e.pointerId===finger){finger=null;sticks=[0,0];joy.firstElementChild.style.transform='none'}};
cv.onpointerdown=e=>{if(drag)return;cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId};if(current&&e.pointerType==='mouse'&&e.button===0)held=true};
cv.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(current){aimYaw+=dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,.17,1.26)}else turn+=dx*.012;
};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;held=false}};
cv.onwheel=e=>{if(current)cam.zoom=clamp(cam.zoom+e.deltaY*.009,5.6,21);else{inspectTo=clamp(inspectTo-e.deltaY*.0015,0,1);inspectLabel()}};
cv.oncontextmenu=e=>e.preventDefault();
function skill(i){
 if(!current||dialog||!alive(now())||now().stun>0||now().cd[i]>0)return;
 pending.skill=i;
}
keys.forEach((k,i)=>$(k).onpointerdown=()=>skill(i));
$('siege').onpointerdown=e=>{siege=true;$('siege').setPointerCapture(e.pointerId);$('siege').classList.add('down')};
$('siege').onpointerup=$('siege').onpointercancel=$('siege').onlostpointercapture=()=>{siege=false;$('siege').classList.remove('down')};
$('hit').onpointerdown=e=>{held=true;$('hit').setPointerCapture(e.pointerId);$('hit').classList.add('down')};
$('hit').onpointerup=$('hit').onpointercancel=$('hit').onlostpointercapture=()=>{held=false;$('hit').classList.remove('down')};
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||!current)return;
 const k=e.key.toLowerCase();
 if(['tab',' ','escape'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='escape'){if(dialog){if(!$('close').hidden)close()}else settings();return}
 if(k==='p'){if(!dialog)shop();else if(dialog==='shop')close();return}
 if(k==='tab'){if(!dialog)board();return}
 if(dialog)return;
 pressed[k]=true;if(keys.includes(k))skill(keys.indexOf(k));if(k==='c')focus();if(k==='v')$('zoom').click();
});
window.addEventListener('keyup',e=>{pressed[e.key.toLowerCase()]=false;if(e.key==='Tab'&&dialog==='board')close()});
window.addEventListener('blur',()=>{reset();drag=null;finger=null});
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&current&&!session&&!dialog)settings()});
function controls(){
 const x=sticks[0]+(pressed.d?1:0)-(pressed.a?1:0),z=sticks[1]+(pressed.s?1:0)-(pressed.w?1:0);
 const c=Math.cos(aimYaw),s=Math.sin(aimYaw);
 const data={x:c*x-s*z,z:s*x+c*z,attack:held||!!pressed[' '],siege:siege||!!pressed.f,yaw:aimYaw,...pending};pending={};return data;
}
function minimap(g,p){
 const sign=TV.side(p.team);
 mp.setTransform(1,0,0,1,0,0);mp.clearRect(0,0,320,320);
 mp.translate(160,160);mp.scale(2.73*sign,2.73*sign);
 mp.fillStyle='#2786a5aa';mp.fillRect(-43,-4,86,8);
 mp.lineCap='round';mp.lineWidth=4;mp.strokeStyle='#85adb567';
 for(let j=-1;j<=1;j++){mp.beginPath();mp.moveTo(0,49);mp.lineTo(j*30,34);mp.lineTo(j*30,-34);mp.lineTo(0,-49);mp.stroke()}
 for(const a of g.units){
   if(!alive(a))continue;
   mp.fillStyle=a===p?'#fff28b':a.team===2?'#efb562':a.team===p.team?'#54eaff':'#ff5b67';
   if(structures(a)){const r=a.type==='core'?3.7:2.3;mp.fillRect(a.x-r,a.z-r,2*r,2*r);continue}
   mp.beginPath();mp.arc(a.x,a.z,a.type==='hero'?3.4:a.boss?2.6:1.28,0,Math.PI*2);mp.fill();
   if(a.type==='hero'){mp.strokeStyle='#061628';mp.lineWidth=.85;mp.stroke()}
 }
 mp.save();mp.translate(p.x,p.z);mp.rotate(cam.yaw);mp.beginPath();mp.moveTo(0,-9);mp.lineTo(3,-4);mp.lineTo(-3,-4);mp.fillStyle='#fffacf';mp.fill();mp.restore();
}
function textLabel(str,x,y,size,color){
 ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#071929bd';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y);
}
function hud(g,p,dt){
 const width=innerWidth,height=innerHeight,k=clamp(height/750,.74,1.4);
 ctx.clearRect(0,0,width,height);
 const labels=[];
 let danger=false;
 for(const a of g.units){
   if(!alive(a))continue;
   const hero=a.type==='hero',tower=structures(a),d=dist(a,p);
   if(tower&&a.team!==p.team&&!a.lock&&d<a.range)danger=true;
   if(d>(tower?28:hero?24:15))continue;
   let [x,y,z]=graphics.project(a.x,tower?(a.type==='core'?6.36:4.21):hero?3.12:a.boss?3.52:1.81,a.z);
   if(z<2||x<-.1||x>1.1||y<0||y>1.05)continue;
   x*=width;y*=height;
   const w=(tower?86:hero?73:39)*k,h=(tower||hero?6:4)*k;
   for(const q of labels)if(Math.abs(q.x-x)<w*.9&&Math.abs(q.y-y)<22*k)y=q.y-22*k;
   labels.push({x,y});
   ctx.fillStyle='#051321e6';ctx.fillRect(x-w/2-1,y-1,w+2,h+2);
   ctx.fillStyle=a===p?'#64ff9d':a.team===p.team?'#58caff':a.team===2?'#ffbf41':'#ff575e';ctx.fillRect(x-w/2,y,w*a.hp/a.max,h);
   if(a.shield>0){ctx.fillStyle='#ffeeae';ctx.fillRect(x-w/2,y+h,w*a.shield/a.max,3)}
   if(hero||tower||a.boss)textLabel((hero?a.lvl+'  ':'')+(a===p?'Bạn':TV.name(a))+(a.lock?'  ◆':''),x,y-4*k,13*k,a===p?'#ceffdf':a.lock?'#ffdf8a':'#fff');
 }
 for(const e of g.events)if(e.seq>lastEvent){
    lastEvent=e.seq;
    if(e.kind==='hit'&&(e.to===p.id||e.from===p.id)){
      damage.push(e);if(e.to===p.id){beep(105,.076,.031,'triangle');shake=.12}else beep(205,.06,.036,'triangle');
    }
    if(e.from===p.id&&e.kind==='ring')beep(730,.25,.04,'triangle');
    if(e.kind==='buff'&&e.from===p.id)toast('Nhận sức mạnh Cự linh · +22% sát thương');
    const b=g.units.find(u=>u.id===e.to),a=g.units.find(u=>u.id===e.from);
    if(e.kind==='kill'&&a&&b)toast(TV.name(a)+'  ⚔  '+TV.name(b),1500);
    if(e.kind==='break'&&b)toast(b.team===p.team?'Trụ đồng minh đã bị phá':'Đã phá trụ địch');
 }
 damage=damage.filter(e=>g.t-e.t<.74);
 for(const e of damage){
   const t=g.t-e.t,[x,y,d]=graphics.project(e.x2,2+t*2.6,e.z2);
   if(d>1)textLabel('−'+e.value,x*width+17*Math.sin(e.seq),y*height,18*k,e.to===p.id?'#ff8787':'#ffe89c');
 }
 if(shake>0){ctx.strokeStyle='rgba(255,65,60,'+(shake*3)+')';ctx.lineWidth=22;ctx.strokeRect(0,0,width,height);shake-=dt}
 if(g.t>=lastTick){
   lastTick=g.t+.065;minimap(g,p);
   $('score').innerHTML='<b>'+g.scores[p.team]+'</b>'+clock(g.t)+'<b>'+g.scores[1-p.team]+'</b>';
   $('shop').innerHTML=icon('coin')+Math.floor(p.gold)+' <small>+</small>';
   $('level').textContent=p.lvl;$('fill').style.width=p.hp/p.max*100+'%';
   $('healthText').textContent=Math.ceil(p.hp)+' / '+p.max;$('xp').style.width=(p.lvl===15?100:100*p.xp/(100+p.lvl*30))+'%';
   $('status').textContent=!alive(p)?'Hồi sinh sau '+Math.ceil(p.dead)+' giây':p.stun>0?'Choáng':p.back>0?'Biến về · '+p.back.toFixed(1)+' s':danger?'Đang trong tầm trụ địch':p.buff>0?'Cường hóa · '+Math.ceil(p.buff)+' s':'';
   keys.forEach((key,i)=>$(key).querySelector('i').textContent=p.cd[i]>0?Math.ceil(p.cd[i]):'');
 }
}
// A room uses a single in-flight request per player. The host simulates no remote units.
const online=location.protocol==='http:'||location.protocol==='https:';
async function request(command,body){
 const r=await fetch('./api/'+command,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(4400)});
 if(!r.headers.get('Content-Type')?.includes('json'))throw Error('Cần mở game từ máy chủ Node.js để vào phòng.');
 const v=await r.json();if(!r.ok)throw Error(v.error);return v;
}
function roomMenu(){
 open('join','<h2>Phòng bạn bè</h2><p>Tướng đã chọn · <b>'+H[chosen].name+'</b></p>'+(online?'<p>Tối đa 10 người trên cùng máy chủ. Bot sẽ lấp đầy chỗ trống. Mỗi bên được chọn một tướng cùng tên.</p><button id="create" class="gold">Tạo phòng</button><div class="flex"><input id="code" maxlength="6" placeholder="Mã phòng" aria-label="Mã phòng"><button id="join" class="sub">Tham gia</button></div>':'<p>Đang ở bản ngoại tuyến. Bạn vẫn có thể bấm Vào trận để chơi cùng bot.</p><p>Để mời bạn bè, chạy <b>node server.cjs</b> từ bộ mã nguồn rồi cùng mở địa chỉ máy chủ trong trình duyệt.</p>'));
 if(!online)return;
 $('create').onclick=()=>connect('create','');$('join').onclick=()=>connect('join',$('code').value.trim().toUpperCase());
}
$('room').onclick=roomMenu;
async function connect(cmd,code){
 if(cmd==='join'&&!/^[A-Z0-9]{6}$/.test(code)){toast('Mã phòng gồm 6 ký tự');return}
 $('create').disabled=$('join').disabled=true;
 try{
   const info=await request(cmd,{h:chosen,code});
   if(dialog!=='join'){request('leave',info).catch(()=>{});return}
   session={...info,sent:0,errors:0,wait:false};showRoom(info);poll();
 }catch(e){if(dialog==='join')roomMenu();toast(e.message,3100)}
}
function showRoom(info){
 const list=info.people.map(a=>'<div class="row"><i class="mini" style="--pos:'+pos(a.h)+'"></i><span>'+H[a.h].name+(a.slot===info.slot?' · Bạn':'')+'</span>'+(a.slot>=5?'Đỏ':'Xanh')+'</div>').join('');
 open('room','<h2>Phòng · '+info.people.length+'/10</h2><div class="code">'+info.code+'</div><p>Gửi mã này cho bạn bè cùng máy chủ.</p>'+list+(info.host?'<button class="gold" id="go">Bắt đầu 5v5</button>':'<p>Đợi chủ phòng bắt đầu…</p>')+'<button id="leave" class="sub">Rời phòng</button>');
 $('leave').onclick=close;if(info.host)$('go').onclick=()=>{session.go=true;poll()};
}
function leaveRoom(){
 const s=session;session=null;match=null;
 if(s)request('leave',{code:s.code,token:s.token}).catch(()=>{});
}
async function poll(){
 const s=session;if(!s||s.wait||dialog==='end')return;
 s.wait=true;
 try{
   const msg=await request('sync',{token:s.token,code:s.code,go:s.go,control:current?controls():{}});
   if(s!==session)return;
   s.errors=0;
   if(msg.game){
     if(!current)start(msg.game,s.slot);
     match=msg.game;
   }else if(dialog==='room'&&(msg.host!==s.host||JSON.stringify(msg.people)!==JSON.stringify(s.people))){
     Object.assign(s,msg);showRoom(s);
   }
 }catch(e){if(s===session&&++s.errors>=3){lobby();toast('Mất kết nối · '+e.message);return}}
 finally{s.wait=false;s.sent=performance.now()}
}
function interpolate(dt){
 if(match&&current!==match){
   const old=new Map(current.units.map(a=>[a.id,a]));
   for(const a of match.units){
     const b=old.get(a.id);
     if(b&&dist(a,b)<4){a.destX=a.x;a.destZ=a.z;a.x=b.x;a.z=b.z}
   }
   current=match;match=null;
 }
 const k=1-Math.exp(-27*dt);
 for(const a of current.units)if(a.destX!=null){a.x+=(a.destX-a.x)*k;a.z+=(a.destZ-a.z)*k}
}
function frame(time){
 const dt=Math.min(.16,Math.max(0,(time-last)/1000));last=time;
 if(session&&!session.wait&&time-session.sent>(current?35:510))poll();
 if(!current){
   const blend=1-Math.exp(-10*dt);
   inspect+=(inspectTo-inspect)*blend;runDemo+=(runGoal-runDemo)*blend;
   const attack=clamp((time*.001-poseTime)/.63,0,1);
   graphics.lobby(chosen,turn,time*.001,low,inspect,attack===1?0:attack,runDemo);
 }else{
   if(session)interpolate(dt);
   if(sim&&!dialog){
     acc+=dt;
     while(acc>=1/30){
       const cmd=controls(),p=now();TV.step(sim,1/30,[cmd]);
       if(cmd.skill!=null&&cmd.skill!==3&&alive(p)&&p.cd[cmd.skill]===0)toast('Chưa có mục tiêu trong tầm',850);
       acc-=1/30;
     }
   }
   const a=now(),smooth=1-Math.exp(-14*dt);
   const yawInput=(pressed.arrowright?1:0)-(pressed.arrowleft?1:0);
   if(!dialog)aimYaw+=dt*yawInput*2.4;
   cam.yaw+=(aimYaw-cam.yaw)*smooth;
   const snap=Math.hypot(a.x-cam.x,a.z-cam.z)>12?1:smooth;
   cam.x+=(a.x-cam.x)*snap;cam.z+=(a.z-cam.z)*snap;
   graphics.fight(current,a,cam,sim?sim.t:time*.001,low);hud(current,a,dt);
   if(current.winner!==-1&&dialog!=='end')board(true);
 }
 requestAnimationFrame(frame);
}
select(0);
try{graphics=world(cv);requestAnimationFrame(frame)}
catch(e){open('error','<h2>Không khởi tạo được 3D</h2><p id="error"></p><p>Hãy dùng Chrome, Edge hoặc Safari với WebGL 2 và bật tăng tốc đồ họa.</p>',true);$('error').textContent=e.message}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Đang khôi phục đồ họa…')});
cv.addEventListener('webglcontextrestored',()=>{graphics=world(cv);resize()});
})();
