'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./arena.js'),makeServer=require('./server.cjs');
const loop=(g,n,controls=[])=>{for(let i=0;i<n;i++)T.step(g,1/30,controls)};
test('16 unique heroes with 48 usable skill slots and cooldowns',()=>{
 assert.equal(T.H.length,16);assert.equal(new Set(T.H.map(h=>h.name)).size,16);
 for(const h of T.H)for(const i of [0,1,2]){
   const g=T.make([h.id]),a=g.units[0],b=g.units[5];
   a.x=0;a.z=2;b.x=0;b.z=0;
   assert(T.cast(g,a,i,0),h.name+' '+i);
   assert(!T.cast(g,a,i,0));assert(a.cd[i]>0);
   for(const u of g.units)for(const f of ['hp','x','z'])assert(Number.isFinite(u[f]));
 }
});
test('waves and siege order',()=>{
 const g=T.make();loop(g,1);assert.equal(g.units.filter(a=>a.type==='minion').length,18);
 const t=g.units.filter(a=>a.type==='tower'&&a.team===1&&a.lane===0),core=g.units.find(a=>a.type==='core'&&a.team===1);
 assert.deepEqual(t.map(a=>a.lock),[false,true,true]);assert.equal(core.lock,true);
 // Isolate protection order from enemy crowd control.
 for(const b of g.units.slice(5,10)){b.bot=false;b.x=27;b.z=20}
 const a=g.units[0];a.atk=100000;
 for(let j=0;j<3;j++){
   a.z=t[j].z+2;a.x=t[j].x;a.wait=0;loop(g,1,[{attack:true}]);
   assert(!T.alive(t[j]));if(j<2)assert.equal(t[j+1].lock,false);
 }
 assert.equal(core.lock,false);a.wait=0;a.z=core.z+2.5;
 const rival=g.units[5];rival.x=.1;rival.z=a.z+.6;
 assert.equal(T.aim(g,a,a.range,false,0,true).type,'core');
 loop(g,1,[{siege:true}]);assert.equal(g.winner,0);
 const before=g.t;loop(g,12);assert.equal(g.t,before);
});
test('item cost, duplicate purchase and stat changes',()=>{
 const g=T.make(),p=g.units[0];assert(!T.buy(p,0));p.gold=6000;
 for(let i=0;i<6;i++){const prev=p.gold;assert(T.buy(p,i));assert.equal(p.gold,prev-T.items[i][2]);assert(!T.buy(p,i))}
 assert.equal(p.bag.length,6);assert.equal(p.max,T.H[0].stats[0]+840);
});
test('recall cancels on movement and works when standing still',()=>{
 const g=T.make(),a=g.units[0];a.x=20;a.z=31;
 loop(g,1,[{skill:3}]);assert(a.back>3);loop(g,1,[{x:1}]);assert.equal(a.back,0);
 loop(g,1,[{skill:3}]);loop(g,123);assert.equal(a.z,45);
});
test('a death grants kill credit and respawns the victim',()=>{
 const g=T.make([4,null,null,null,null,2]),a=g.units[0],b=g.units[5];
 a.x=b.x=11;a.z=9;b.z=8;b.hp=5;
 loop(g,1,[{attack:true}]);assert.equal(g.scores[0],1);assert.equal(b.d,1);assert.equal(a.k,1);
 loop(g,240);assert(T.alive(b));assert.equal(b.z,-45);
});
test('complete AI match reaches a winner without an invalid coordinate',()=>{
 const g=T.make([]);
 for(let i=0;i<18000&&g.winner===-1;i++){
   T.step(g,1/30);
   if(i%90===0)for(const u of g.units)assert(Number.isFinite(u.x+u.z+u.hp)&&u.hp>=0&&u.hp<=u.max);
 }
 assert.notEqual(g.winner,-1);assert(g.scores.some(k=>k>0));
});
test('two clients, ten slots, host transfer, input filtering, AI takeover',async t=>{
 const app=makeServer();await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>app.close(resolve)));
 const url='http://127.0.0.1:'+app.address().port+'/';
 const post=async(cmd,data)=>{
  const res=await fetch(url+'api/'+cmd,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  return res.json();
 };
 for(const f of ['','ui.js','forge.js','spells.webp','heroes.webp','sky.webp','gl.js','world.js','style.css','arena.js'])assert((await fetch(url+f)).ok);
 assert.equal((await fetch(url+'server.cjs')).status,404);
 const lead=await post('create',{h:0}),code=lead.code;assert.match(code,/^[A-Z0-9]{6}$/);
 const second=await post('join',{code,h:0});assert.equal(second.slot,5);
 assert((await post('join',{code,h:0})).error);
 assert((await post('sync',{code,token:'bad'})).error);
 assert(!(await post('sync',{...second,go:true})).game);
 await post('leave',lead);assert((await post('sync',second)).host);
 const others=[];for(let i=1;i<=9;i++)others.push(await post('join',{code,h:i}));
 assert.equal(others.at(-1).people.length,10);
 assert((await post('join',{code,h:15})).error);
 const msg=await post('sync',{...second,go:true,control:{x:1000,hp:999999,gold:1000000,skill:71}});
 assert.equal(msg.game.units.filter(u=>u.type==='hero'&&!u.bot).length,10);
 assert(!JSON.stringify(msg).includes(lead.token));assert((await post('join',{code,h:15})).error);
 await post('leave',others[0]);await new Promise(r=>setTimeout(r,145));
 const live=await post('sync',second),p=live.game.units[5];assert(live.game.t>0);
 assert(live.game.units[others[0].slot].bot);assert(p.gold<500&&p.hp<=p.max);
 assert(p.x>msg.game.units[5].x&&p.x-msg.game.units[5].x<6);
});
test('all 16 passives process four attacks against a hostile unit',()=>{
 for(const h of T.H){
   const g=T.make([h.id,null,null,null,null,0]),p=g.units[0],b=g.units[5];
   assert(h.passive.label&&h.passive.tip);
   p.x=b.x=12;p.z=11;b.z=9;p.hp=p.max*.3;b.max=10000;b.hp=3000;p.cd[0]=4;
   for(let i=0;i<4;i++){p.wait=0;loop(g,1,[{attack:true}])}
   assert.equal(p.hits,4);
   if([0,15].includes(h.id))assert(p.shield>0);
   if([1,15].includes(h.id))assert(b.slow>0);
   if([2,4,6,12].includes(h.id))assert(b.hp<3000-p.atk*4);
   if([3,5,13,14].includes(h.id))assert(p.hp>p.max*.3);
   if([8,11].includes(h.id))assert(p.cd[0]<2.3);
   if(h.id===7)assert(p.boost>0);
   if(h.id===9)assert(b.stun>0);
   if(h.id===10)assert(p.rapid>0);
 }
});
test('all 16 meshes have valid three-level geometry, material and bone data',()=>{
  const {forge}=require('./forge.js');
  for(const h of T.H){
    let last=Infinity;
    for(const level of [0,1,2]){
      const mesh=forge(h,level);
      assert(mesh.length>3600&&mesh.length<last,h.name);
      last=mesh.length;assert.equal(mesh.length%36,0);
      assert(mesh.every(Number.isFinite));
      const joints=new Set();
      for(let i=0;i<mesh.length;i+=12){
        const joint=mesh[i+10];assert(Number.isInteger(joint)&&joint>=0&&joint<20);
        joints.add(joint);
      }
      for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14])assert(joints.has(i),h.name+' missing '+i);
    }
  }
});
test('single-file pack embeds models, both atlases and background',t=>{
 const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tv-test-'));t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 const out=path.join(tmp,'build.html');
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'pack.cjs'),out]);
 const html=fs.readFileSync(out,'utf8');
 assert.equal(html.match(/data:image\/webp;base64,/g).length,3);
 assert(!/<script src=|<link rel="stylesheet"/.test(html));
 assert(html.includes('function forge(')&&html.includes('function pose('));
 assert(html.indexOf('function forge(')<html.indexOf('function world('));
});
