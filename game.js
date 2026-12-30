'use strict';
const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,{sin,cos,hypot,atan2,abs,min,max}=Math,clamp=(a,b,c)=>max(b,min(a,c)),V=(x,y,z)=>new T.Vector3(x,y,z);
let scene,camera,renderer,cart,driver,toys,gate,ring,route,points,blocks,trees,roadLines,lovell,arrows=[],wheels=[],seed=8021;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mat=(color,flat=false)=>new T.MeshLambertMaterial({color}),plain=c=>new T.MeshBasicMaterial({color:c});
function mesh(parent,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function box(p,c,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
function oval(p,c,x,y,z,w,h,d){let o=mesh(p,new T.SphereGeometry(1,16,10),c,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,r,h,n=16){return mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)}
function bar(p,c,a,b,r){let o=cyl(p,c,...a,r,a.distanceTo(b),8);o.position.lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function label(p,txt,w,h,x,y,z,bg,fg,size=58){
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);let g=canvas.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,canvas.height);g.font=size+'px F, sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillStyle=fg;g.fillText(txt,256,canvas.height/2,475);
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
const teaBay={east:147.94,north:-46.97,heading:.351};
let splatEnd=0;
let teaWait=0,teaUntil=0,served=false,teaHint='',mug,routeLength=0;
function teaStop(){
 controlBay();repairParking();
 const b=group(scene,teaBay.east,.079,-teaBay.north);b.rotation.y=-teaBay.heading;
 const ink=0x133d42,paint=plain(0xfff3be);
 box(b,0x367f71,0,-.032,0,3.86,.12,5.6);
 for(let side of [-1,1]){
  box(b,paint,1.85*side,.044,0,.104,.025,5.52);
  box(b,paint,0,.044,2.71*side,3.75,.025,.11);
  box(b,ink,side*1.17,1.09,-2.99,.09,2.32,.09)
 }
 label(b,uiText('signs.staffOnly'),3.38,.75,0,.066,-.32,'#367f71','#fff7cc',73).rotation.x=-PI/2;
 box(b,ink,0,2.18,-2.99,3.35,1.28,.115);
 label(b,uiText('signs.staffOnly'),3.2,.59,0,2.43,-2.92,'#133d42','#fff9da',74);
 label(b,uiText('signs.teaSec'),3.18,.47,0,1.86,-2.92,'#ffcf46','#133d42',56);
 for(let side of [-1,1])box(b,paint,side*.245,.065,1.56,.7,.02,.14).rotation.y=-side*.58;
}
function resetTea(){teaWait=teaUntil=0;served=false;teaHint=''}
function teaActive(){return trafficTime<teaUntil}
function showTeaSteam(){
 const steam=$('steam');
 steam.hidden=true;void steam.offsetWidth;steam.hidden=false;
 steam.onanimationend=e=>{if(e.target===steam)steam.hidden=true}
}
function updateTea(dt){
 const [u,w]=across(teaBay,x,y),inside=abs(u)<=1.89&&abs(w)<=2.76;
 teaHint='';
 if(!inside){served=false;teaWait=0}
 if(teaActive())return;
 if(inside&&!served){
  teaWait+=dt;
  if(teaWait>=3-1e-8){
   showTeaSteam();
   served=true;teaUntil=trafficTime+30;teaWait=0;beep(715);beep(970,.16,.14);notify(uiText('driving.teaServedSpeed'))
  }else teaHint=uiText('driving.brewing',{n:(Math.ceil((3-teaWait)*10)/10).toFixed(1)})
 }else if(!served&&hypot(u,w)<11)teaHint=uiText('driving.teaStopSInThe')
}
const homeBay={east:149.9,north:-55,heading:.35,loop:true,name:'Observatory'};
let rescue,ship,beam,pilot,lights,stars=[],waves=[],exposure=0,entered=false;
function buildShip(){
 ship=group(scene);ship.visible=false;
 const hull=group(ship),ink=0x142b48,silver=0xaac7db,lime=plain(0xabff57);
 oval(hull,ink,0,0,0,3.05,.63,3.05);
 oval(hull,silver,0,.15,0,3.04,.56,3.04);
 cyl(hull,ink,0,.05,0,3.07,.24,56);
 cyl(hull,plain(0x47fce5),0,.052,0,3.08,.045,56);
 cyl(hull,ink,0,.63,0,1.46,.21,40);
 cyl(hull,lime,0,-.55,0,1.02,.14,40);
 lights=group(ship);
 for(let i=0;i<18;i++){
  let t=i*TAU/18;
  oval(lights,i%3?lime:plain(0xffbc42),2.93*cos(t),-.13,2.93*sin(t),.145,.107,.145)
 }
 pilot=group(hull,0,.66,0);
 oval(pilot,0x8942b8,0,.29,0,.56,.46,.42);
 oval(pilot,0x87e338,0,.95,0,.71,.62,.58);
 for(let s of [-1,1]){
  oval(pilot,ink,.316*s,.97,.491,.18,.24,.1).rotation.z=-s*.36;
  oval(pilot,plain(0xffffff),.32*s-.04,1.05,.581,.046,.052,.032);
  bar(pilot,0x73b934,V(s*.32,1.36,0),V(s*.57,1.81,0),.042);
  oval(pilot,lime,s*.57,1.81,0,.108,.108,.108);
  oval(pilot,0x88dc48,s*.57,.32,.37,.17,.16,.17)
 }
 oval(pilot,ink,0,.73,.545,.108,.04,.027);
 oval(hull,new T.MeshBasicMaterial({color:0x91eefe,transparent:true,opacity:.14,depthWrite:false}),0,.68,0,1.39,2.03,1.39);
 beam=group(ship,0,-.59,0);
 const glow=new T.MeshBasicMaterial({color:0x56ff87,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 mesh(beam,new T.CylinderGeometry(.74,2.25,5.55,40,1,true),glow,0,-2.775,0);
 for(let i=0;i<4;i++){
  const ring=mesh(beam,new T.TorusGeometry(1,.016,5,40),plain(0x80ff9c));ring.rotation.x=PI/2;waves.push(ring)
 }
 const gem=new T.OctahedronGeometry(.075),white=plain(0xf4ffe2);
 for(let i=0;i<72;i++)stars.push(mesh(beam,gem,i%3?lime:white))
}
function distress(){
 if(!ship)buildShip();
 $('rescueTime').hidden=!!touring;$('rescueTime').textContent=timeStr(Math.ceil(max(0,limit-elapsed)));
 for(const p of spray)p.o.visible=false;
 rescue={t:0,x,y,h};state='rescue';v=steer=exposure=0;
 cover(uiText('driving.cartInThePond'),uiText('driving.theCartNeedsRescuingStay'),false);
 $('coverId').textContent=uiText('signs.controlRoomRecovery');$('menu').hidden=true;
 beep(290,.24);beep(195,.34,.25)
}
function flight(dt){
 const r=rescue;
 r.t+=min(dt,.62);
 if(r.t<2.8)return;
 if(!ship.visible){
  $('cover').hidden=true;ship.visible=true;gate.visible=false;
  for(let [o] of arrows)o.visible=false;
  beep(570,.15);beep(870,.12,.14);beep(1180,.2,.28)
 }
 const t=r.t-2.8;
 const ease=(a,d)=>{const u=clamp((t-a)/d,0,1);return u*u*(3-2*u)};
 const arrive=ease(0,1.3),lift=ease(2.5,1.95),fly=ease(4.4,3.3),land=ease(7.7,2.2),leave=ease(10.25,1.35);
 x=r.x+(homeBay.east-r.x)*fly;y=r.y+(homeBay.north-r.y)*fly;
 h=r.h+turn(homeBay.heading-r.h)*fly;
 const altitude=32*(lift-land)+6*sin(PI*fly);
 cart.position.set(x,.15+altitude,-y);cart.rotation.set(.045*sin(PI*lift),-h,.08*sin(fly*TAU),'YXZ');
 if(loaded){bearingFrame();cargo.position.y+=altitude}
 ship.position.set(x-13*(1-arrive)+15*leave,6.07+altitude+9*(1-arrive)+14*leave+.08*sin(t*4),-y);
 ship.rotation.z=.14*(1-arrive-leave);pilot.rotation.z=.10*sin(t*4);lights.rotation.y=t*1.5;
 beam.scale.y=ease(1.27,.7)*(1-ease(9.94,.43));beam.visible=beam.scale.y>.001;
 for(let i=0;i<stars.length;i++){
  const u=(i*.618+10-t*(.43+.04*(i%4)))%1,a=i*2.4+t*1.5,R=(.72+u*1.56)*(.8+.05*(i%5));
  stars[i].position.set(R*cos(a),-5.5*u,R*sin(a));let f=.85+.72*sin(i+9*t);stars[i].scale.set(f,2*f,f)
 }
 waves.forEach((w,i)=>{let u=(i/4+12-t*.68)%1;w.position.y=-u*5.5;w.scale.setScalar(.75+1.49*u)});
 const dist=max(7.65,5.8/camera.aspect);
 camera.position.set(x+dist*(.22+.19*sin(.7*t)),altitude+5.12+1.3*sin(PI*fly),-y+dist);
 camera.lookAt(x,altitude+4,-y);scene.userData.sky.position.copy(camera.position);
 renderer.render(scene,camera);
 if(t>=11.6){
  ship.visible=false;rescue=null;camH=h=homeBay.heading;locate();ground();beep(900,.16);
  $('rescueTime').hidden=true;
  if(touring)touring={...homeBay};
  else if(elapsed>=limit){elapsed=limit;if(level===4){positionTruck();moveProfessor(0);if(elapsed>=limit)escaped()}else if(level===3)endVIP(false);else lose(uiText('driving.timeSUp'),uiText('driving.theMissionClockRanOut'));return}
  else{
   entered=true;if(level===3){throughGate=false;guideVIP()}
   if(level===1){if(loaded)navigate(roadToBase);else workshopRoute();}
   if(level===2){approachBase();for(const d of drops){d.t=-10;d.root.visible=false}nextDrop=elapsed+2.5}
  }
  state='run';show();notify(uiText('driving.rescuedObservatory'))
 }
}
$('homeDrive').onclick=()=>driveFrom({...homeBay});

// Mission 04. Coordinates in metres east and north of the Lovell telescope.
let vip,gravel,missionSet,skip,heli,rotor,tailRotor,door,guest,tongue,legs=[],burst=[],finishTime=0,victory=false,taunted=false;
let junk=[],deposited=false,goalKey='',throughGate=false;
const tasks=['control','work','metal','hut'],places=['Observatory','Green workshop','Telescope workshop','Blackett’s Hut'],items=['Broken computer','Cable reel','Twisted metal','Horseshoe magnet'];
const activeVIP=()=>level===3&&!touring;
const remaining=()=>junk.filter(o=>!o.taken).length;
function blackett(){
 const hut=group(scene,555,0,231);hut.rotation.y=-PI/2;
 const timber=0x715137,frame=0xd9cdb1,glass=0x39535e;
 box(hut,0x675e54,0,.16,0,18.3,.34,6.1);
 for(let j=0;j<16;j++)box(hut,[timber,0x79563b,0x765439][j%3],0,.42+j*.175,0,18,.178,6+(j%2)*.04);
 for(let s of [-1,1]){
  box(hut,0x424649,0,3.49,1.65*s,18.65,.19,3.49).rotation.x=s*.292;
  box(hut,frame,0,2.99,s*3.29,18.67,.2,.12);
  for(let i=0;i<10;i++)box(hut,timber,9*s,3.04+.091*i,0,.09,.103,6-.59*i)
 }
 for(let x of [-8.92,-5.58,-2.15,1.23,4.48,7.14,8.92])box(hut,0x533c2c,x,1.68,3.045,.128,2.75,.127);
 for(let x of [-7.2,-3.85,-.45,2.84]){
  box(hut,frame,x,1.88,3.06,2.18,1.25,.14);
  for(let j of [-1,0,1])for(let k of [-1,1])box(hut,glass,x+j*.681,1.88+k*.287,3.15,.625,.515,.043);
  box(hut,frame,x,1.24,3.14,2.35,.09,.24)
 }
 box(hut,frame,5.8,1.46,3.08,1.65,2.38,.15);box(hut,0x2f564b,5.8,1.42,3.17,1.45,2.26,.1);
 box(hut,glass,5.8,2.02,3.24,1.12,.71,.05);oval(hut,0xe1ba57,6.32,1.34,3.27,.07,.07,.075);
 box(hut,0x928b80,5.8,.17,3.48,2.1,.35,.99);
 label(hut,uiText('signs.blackettSHut'),3.35,.5,-.43,2.78,3.23,'#224242','#fff6da',55);
 gravel=region(vip.gravel);
 const surf=new T.ShapeGeometry(new T.Shape(vip.gravel.map(p=>new T.Vector2(...p))));
 mesh(scene,surf,new T.MeshLambertMaterial({color:0xb7a891,side:T.DoubleSide}),0,.093,0).rotation.x=-PI/2;
 let vertices=[],colors=[];
 for(let i=1;i<vip.track.length;i++){
  const [a,b]=vip.track[i-1],[c,d]=vip.track[i],length=hypot(c-a,d-b);
  for(let j=0;j<length*45;j++){
   const t=rand(),w=(rand()-.5)*3.67/length,X=a+t*(c-a)+(b-d)*w,Z=-b-t*(d-b)-(c-a)*w,R=.025+.106*rand();
   vertices.push(X-R,.099,Z,X,.104,Z+R*.7,X+R,.099,Z-R*.3);
   const col=new T.Color([0x908674,0x796f61,0xe3d5bf,0xa89783][j%4]);
   for(let k=0;k<3;k++)colors.push(col.r,col.g,col.b,1)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Uint8BufferAttribute(colors.map(v=>Math.round(255*v)),4,true));mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 roadLines.push(vip.track)
}
function salvage(i){
 const p=group(missionSet),ivory=0xe7dcba,ink=0x18222f;
 if(i===0){
  box(p,ivory,0,.14,0,1.04,.28,.79);box(p,ink,.15,.17,.4,.53,.059,.04);
  const crt=group(p,0,.68,0);crt.rotation.z=-.09;
  box(crt,ivory,0,0,0,.88,.75,.74);box(crt,ink,0,0,.38,.76,.6,.04);
  for(let s of [-1,1])for(let j=0;j<3;j++)bar(crt,0xb0cdd2,V(0,.05,.41),V(.31*s,.22*(j-1),.41),.009);
  box(p,ivory,0,.04,.59,1.02,.07,.35);for(let j=0;j<3;j++)box(p,0x948c76,0,.085,.49+j*.1,.91,.016,.054)
 }else if(i===1){
  for(let s of [-1,1]){
   cyl(p,0xc78643,.36*s,.52,0,.51,.09,24).rotation.z=PI/2;
   cyl(p,ink,.41*s,.52,0,.095,.02).rotation.z=PI/2
  }
  for(let j=-4;j<=4;j++)mesh(p,new T.TorusGeometry(.356,.045,7,26),j%2?0x126bbb:0x258fd2,j*.074,.52,0).rotation.y=PI/2;
  bar(p,0x258fd2,V(0,.5,.35),V(.4,.055,.78),.043)
 }else if(i===2){
  for(let j=0;j<3;j++){
   const path=new T.CatmullRomCurve3([V(-.65,.08,j*.19),V(-.28,.5+j*.17,-.17),V(.21,.26,j*.14),V(.56,.78,.19),V(.68,.32,-.25)]);
   mesh(p,new T.TubeGeometry(path,19,.075,5,false),[0x8b4833,0x8699ab,0x566474][j]).rotation.y=j*.61
  }
 }else{
  mesh(p,new T.TorusGeometry(.395,.123,10,30,PI),0xd82d2b,0,.51,0);
  for(let s of [-1,1]){cyl(p,0xd82d2b,s*.395,.356,0,.123,.32);cyl(p,0xdde6ef,s*.395,.104,0,.123,.21)}
 }
 return p
}
function makeVIP(data){
 vip=data.vip;blackett();missionSet=group(scene);missionSet.visible=false;
 skip=group(scene,111.25,.05,-213);
 const yellow=0xf7b512;
 const drop=mesh(missionSet,new T.RingGeometry(3.97,4.3,60),plain(0xffdb35),vip.nodes.skip[0],.151,-vip.nodes.skip[1]);
 drop.rotation.x=-PI/2;skip.userData.zone=drop;
 box(skip,0x765428,0,.24,0,2.25,.21,3.65);
 for(let s of [-1,1]){
  box(skip,yellow,s*1.1,.85,0,.13,1.38,4.2);
  box(skip,yellow,0,.86,s*1.93,2.16,1.38,.15).rotation.x=s*.22;
  box(skip,0xffd343,s*1.1,1.55,0,.19,.13,4.45);
  for(let j of [-1,0,1])box(skip,0xd89100,s*1.18,.86,j*1.59,.09,1.29,.1);
  label(skip,uiText('signs.recycling'),1.47,.34,s*1.235,.98,0,'#173f41','#ffda54',63).rotation.y=s*PI/2
 }
 tasks.forEach((key,i)=>{
  const [a,b]=vip.nodes[key],circle=mesh(missionSet,new T.RingGeometry(3.25,3.6,54),plain(0xffdb35),a,.163,-b);
  circle.rotation.x=-PI/2;
  junk.push({obj:salvage(i),key,circle,taken:false})
 });
 makeChopper()
}
// Select an approach on the current side of the fence. Every route in or out uses the gate.
function siteDirections(key){
 const {nodes,edges}=vip,dist={[key]:0},next={};
 for(let n=0;n<Object.keys(nodes).length;n++)for(let [a,b,p] of edges){
  let cost=0;for(let j=1;j<p.length;j++)cost+=hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);
  if(dist[a]+cost<(dist[b]??Infinity)){dist[b]=dist[a]+cost;next[b]=p.slice().reverse();next[b].end=a}
  if(dist[b]+cost<(dist[a]??Infinity)){dist[a]=dist[b]+cost;next[a]=p.slice();next[a].end=b}
 }
 let best=Infinity,leg,idx,from;
 for(let [a,b,p] of edges)p.forEach(([u,w],i)=>{
  const d=hypot(x,y)<72?hypot(u-nodes.lovell[0],w-nodes.lovell[1]):range(u,w);
  if(d>=best||visitorSide(u,w)!==insideVisitor())return;
  best=d;leg=p;idx=i;from=[a,b]
 });
 const [a,b]=from,back=idx*3.4+dist[a]<(leg.length-1-idx)*3.4+dist[b];
 let path=back?leg.slice(0,idx+1).reverse():leg.slice(idx),node=back?a:b;
 while(node!==key){const part=next[node];path.push(...part.slice(1));node=part.end}
 if(hypot(x,y)<72&&range(...nodes.lovell)>7){
  const angle=atan2(y,x);
  let diff=turn(startAngle-angle);
  if(abs(diff)>1&&Math.sign(diff)*cos(h+angle)<-.5)diff-=Math.sign(diff)*TAU;
  const m=Math.ceil(abs(diff)*18);
  const arc=Array.from({length:m},(_,i)=>polar(angle+diff*i/m));
  path=[...arc,...path]
 }
 if(path.length<2)path.unshift([x+.01,y]);
 navigate(path)
}
function guideVIP(){
 skip.userData.zone.visible=!deposited&&remaining()>0;
 goalKey=deposited?'control':junk.find(j=>!j.taken)?.key||'skip';
 siteDirections(goalKey);
 setTarget(vip.nodes[goalKey],deposited?uiText('driving.parkAtEntrance'):goalKey==='skip'?uiText('driving.visitorSkip'):places[tasks.indexOf(goalKey)]);
 $('load').textContent=deposited?uiText('driving.parkTheCart'):uiText('driving.progress',{n:4-remaining()})
}
function startVIP(){
 chooseVisitor();
 deposited=throughGate=false;missionSet.visible=true;guest.visible=false;door.position.x=0;
 junk.forEach((j,i)=>{
  j.taken=false;j.circle.visible=true;
  const [a,b]=vip.nodes[j.key];missionSet.add(j.obj);j.obj.position.set(a,.16,-b);j.obj.scale.setScalar(1.22);j.obj.rotation.set(0,.42,0)
 });
 guideVIP();flyVIP()
}
function runVIP(){
 for(let [i,j] of junk.entries()){
  if(j.taken||range(...vip.nodes[j.key])>3.6)continue;
  j.taken=true;j.circle.visible=false;cart.add(j.obj);j.obj.scale.setScalar(.47);
  j.obj.position.set([-.41,.26,-.39,.35][i],[1.2,1.2,1.2,1.2][i],[.76,.78,1.27,1.28][i]);j.obj.rotation.set(0,i===1?.38:0,0);
  beep(570);beep(920,.12,.1);notify(uiText('driving.loaded',{item:items[i]}));guideVIP()
 }
 if(!remaining()&&!deposited&&throughGate&&insideVisitor()&&range(...vip.nodes.skip)<4.3){
  deposited=true;
  junk.forEach(({obj},i)=>{skip.add(obj);obj.position.set((i%2-.5)*.98,1.02,(i<2?-1:1)*.83);obj.scale.setScalar(.91)});
  notify(uiText('driving.skipFilledReturnToThe'));beep(780);guideVIP()
 }
 if(deposited&&range(...vip.nodes.control)<4.1&&abs(v)<.15)endVIP(true)
}
const pad=V(201,.07,58);
// Three original stage performers. Each has separate animation joints.
const visitors=[];
function chooseVisitor(){
 for(const o of visitors)o.guest.visible=false;
 ({guest,legs,tongue}=visitors[Math.floor(Math.random()*visitors.length)]);
 guest.rotation.set(0,0,0);tongue.visible=false;guest.userData.salute(0)
}
function performer(i){
 const p=group(missionSet),limbs=[],dark=0x121829,gold=0xffc64e;
 const skin=[0xffc8a0,0x86482f,0xf3b78d][i],hair=[0x171423,0x151728,0x6631ab][i];
 const fabric=[new T.MeshPhongMaterial({color:0x191928,shininess:28,specular:0x999ab1}),0xe91739,0xfaf7ff][i];
 const accent=[0xc7dae3,gold,0x10cec9][i];
 p.visible=false;p.scale.set(1,[1.15,1,.95][i],1);
 for(const s of [-1,1]){
  const leg=group(p,s*.14,.78,0);limbs.push(leg);
  bar(leg,i===1?skin:fabric,V(0,0,0),V(0,-.61,0),.109);
  cyl(leg,i===1?0xc81235:fabric,0,-.53,0,.129,.34);
  box(leg,i===1?0xdb1733:fabric,0,-.657,.069,i===0?.283:.247,.18,i===0?.48:.36);
  box(leg,dark,0,-.748,.07,i===0?.3:.25,.066,i===0?.5:.38);
  box(leg,accent,0,-.45,.13,.145,.036,.025);
  if(s===1)continue;
  bar(p,fabric,V(s*.25,1.29,0),V(s*.402,.93,.062),.109);
  oval(p,skin,s*.416,.85,.088,.091,.131,.095);
  cyl(p,accent,s*.39,.949,.064,.118,.046)
 }
 oval(p,fabric,0,1.119,0,.339,.409,.233);
 cyl(p,i===0?dark:accent,0,.955,0,.322,.088).scale.z=.75;
 box(p,accent,0,.955,.25,.139,.091,.029);
 oval(p,skin,0,1.75,0,.378,.408,.359);
 for(const s of [-1,1]){
  oval(p,skin,s*.361,1.724,0,.071,.099,.058);
  oval(p,dark,s*.14,1.787,.34,i===2?.052:.038,.059,.026);
  oval(p,plain(0xffffff),s*.14-.012,1.811,.363,.012,.015,.009);
  box(p,hair,s*.148,1.875,.317,.136,.028,.032).rotation.z=s*.175;
  if(i)mesh(p,new T.TorusGeometry(.065,.014,6,18),accent,s*.388,1.605,.064)
 }
 oval(p,skin,0,1.704,.357,.061,.056,.062);
 oval(p,i===1?0xa00c2c:dark,0,1.58,.336,.109,.052,.034);
 const lip=oval(p,0xff587a,0,1.568,.409,.077,.041,.11);lip.visible=false;
 if(i===0){
  // Cascading ringlets and a studded motorcycle jacket.
  for(let s of [-1,1]){
   for(let k=0;k<10;k++){
    const u=k*.074;
    oval(p,k%3===0?0x292639:hair,s*(.39+.048*sin(k*2)),2.06-u,.033+.055*cos(k*2),.143,.142,.142);
    if(k%2===0)mesh(p,new T.TorusGeometry(.075,.035,7,12),0x252231,s*.39,2.01-u,.167)
   }
   bar(p,0x404358,V(s*.205,1.4,.16),V(0,1.115,.236),.056);
   for(let j=0;j<4;j++)oval(p,accent,s*(.194-.04*j),1.34-.059*j,.229,.019,.019,.019)
  }
  for(let j=0;j<11;j++)oval(p,hair,.31*cos(j*2.4),2.074+.063*sin(j*3.6),.152*sin(j*2.4),.155,.155,.162);
  box(p,accent,0,1.069,.246,.025,.173,.02)
 }else if(i===1){
  // Sculpted asymmetric bob, angular shoulders and flared crimson skirt.
  oval(p,hair,0,1.934,-.069,.403,.346,.368);
  const cut=box(p,hair,0,2.093,.035,.795,.294,.556);cut.rotation.z=.21;
  box(p,hair,-.339,1.83,.025,.143,.404,.371);
  mesh(p,new T.CylinderGeometry(.306,.45,.42,24),fabric,0,.711,0).scale.z=.77;
  for(const s of [-1,1]){
   box(p,fabric,s*.31,1.307,0,.274,.146,.318).rotation.z=.2*s;
   bar(p,gold,V(.23*s,1.35,.142),V(0,1.185,.241),.024)
  }
  box(p,gold,0,1.14,.249,.084,.084,.035).rotation.z=PI/4
 }else{
  // White concert suit, teal piping, violet twin plaits and star clips.
  oval(p,hair,0,1.925,-.088,.403,.306,.384);
  for(const s of [-1,1]){
   oval(p,hair,s*.181,2.009,.178,.224,.117,.13).rotation.z=-s*.41;
   for(let j=0;j<9;j++){
    const y=1.893-j*.111,x=s*(.406+.042*sin(j*PI/2)+.025*j);
    oval(p,j%2?0x8440d5:0xa461e2,x,y,.023,.083,.117,.092).rotation.z=s*(j%2?.53:-.53)
   }
   cyl(p,accent,.6*s,.942,.023,.08,.053);
   box(p,accent,s*.296,1.972,.273,.101,.101,.028).rotation.z=PI/4;
   bar(p,0x8a4ed3,V(s*.185,1.36,.184),V(s*.094,.983,.222),.024)
  }
  for(let j=0;j<3;j++)box(p,accent,0,1.102+j*.079,.245,.049,.049,.031).rotation.z=PI/4
 }
 // Animate shoulder and elbow independently so the thumb stays upright.
 const sleeve=group(p,.256,1.29,0),elbow=group(sleeve,0,-.237,0);
 cyl(sleeve,fabric,0,-.104,0,.11,.252);
 oval(sleeve,fabric,0,-.229,0,.11,.11,.109);
 cyl(elbow,fabric,0,-.114,0,.099,.23);
 cyl(elbow,accent,0,-.216,0,.114,.045);
 const hand=group(p);
 oval(hand,skin,0,0,0,.123,.126,.102);
 for(let f=0;f<4;f++)oval(hand,skin,.059,.078-.052*f,.057,.093,.036,.059);
 const thumb=group(hand,-.063,.052,0);
 cyl(thumb,skin,0,.095,0,.056,.191);
 oval(thumb,skin,0,.191,0,.056,.059,.055);
 thumb.rotation.z=.15;
 p.userData.salute=u=>{
  const a=.36+.81*u,b=.28+2.85*u;
  sleeve.rotation.z=a;elbow.rotation.z=b-a;
  hand.position.set(.256+.237*sin(a)+.327*sin(b),1.29-.237*cos(a)-.327*cos(b),.055+.16*u);
  sleeve.position.z=.1*u;
  hand.scale.setScalar(.82+.46*u);thumb.visible=u>.35;
  hand.rotation.z=-.18*(1-u)
 };
 p.userData.salute(0);
 return {guest:p,legs:limbs,tongue:lip}
}
function makeChopper(){
 heli=group(missionSet);const black=0x131923,trim=0x303c4a,glass=0x375c74;
 // Rotor axis is vertical, nose points left, starboard door opens towards camera.
 oval(heli,black,0,1.58,0,2.68,1.17,1.17);
 oval(heli,glass,-1.27,1.77,0,1.46,.95,1.08);
 oval(heli,black,-1.12,1.31,0,1.64,.58,1.12);
 oval(heli,trim,.43,2.46,0,1.52,.53,.83);
 for(let s of [-1,1]){
  for(let i of [-1,1])bar(heli,trim,V(i*.94,.8,s*.57),V(i*1.29,.17,s*1.19),.078);
  bar(heli,black,V(-1.89,.12,s*1.19),V(1.8,.12,s*1.19),.102);
  bar(heli,black,V(-1.89,.12,s*1.19),V(-2.18,.33,s*1.19),.101);
  bar(heli,black,V(-2.62,1.8,s*.21),V(-1.54,2.63,s*.48),.055);
  bar(heli,black,V(-1.66,1.65,s*1.05),V(-1.2,2.57,s*.71),.054);
  oval(heli,plain(s<0?0x35ff87:0xff3219),1,1.11,s*1.11,.065,.065,.065);
  cyl(heli,trim,1.75,2.58,.41*s,.217,.79).rotation.z=PI/2
 }
 box(heli,0x090d15,.29,1.46,1.04,1.46,1.65,.29);
 door=group(heli);box(door,black,.29,1.5,1.2,1.53,1.72,.11);
 box(door,glass,.29,1.83,1.27,1.25,.8,.055);box(door,0xa8bcc0,-.25,1.28,1.29,.19,.045,.034);
 const boom=mesh(heli,new T.CylinderGeometry(.16,.67,5.72,16),black,4.17,1.99,0);boom.rotation.z=-1.435;
 box(heli,black,6.81,2.66,0,.79,2.69,.18).rotation.z=-.32;
 box(heli,trim,5.76,2.28,0,.63,.125,2.5);
 cyl(heli,trim,0,3.12,0,.118,.63);rotor=group(heli,0,3.47,0);tailRotor=group(heli,7.04,3.09,.22);
 for(let i=0;i<4;i++){
  let b=group(rotor);b.rotation.y=i*PI/2;box(b,black,3.09,0,0,6.18,.061,.228);
  box(b,0xf8b82e,6.19,0,0,.35,.068,.23);
  b=group(tailRotor);b.rotation.z=i*PI/2;box(b,black,.51,0,0,.99,.13,.055);box(b,0xf6cf4c,1,0,0,.15,.13,.061)
 }
 oval(heli,plain(0xffecb2),-2.62,1.22,0,.16,.154,.175);
 for(let i=0;i<3;i++)visitors.push(performer(i));
 guest=visitors[0].guest;
 const spark=new T.OctahedronGeometry(1);
 for(let i=0;i<6;i++){
  let cloud=group(missionSet,201+[-7,6,-1,8,-5,2][i],7+i%3*2,44-2*(i%2));
  cloud.visible=false;
  const color=plain([0xff4e37,0xffda29,0x00e9ff,0xe34cff,0x76ff36,0xff8d25][i]);
  for(let n=0;n<42;n++){
   const t=n*2.4,z=1-2*n/42,r=Math.sqrt(1-z*z);
   let star=mesh(cloud,spark,n%5?color:plain(0xfffbee));star.userData.ray=V(cos(t)*r,z,sin(t)*r);
   star.quaternion.setFromUnitVectors(V(0,1,0),star.userData.ray)
  }
  burst.push(cloud)
 }
}
function spin(t){rotor.rotation.y=t*23;tailRotor.rotation.z=t*37}
function flyVIP(){
 const u=min(1,elapsed/(limit-16)),a=u*TAU*4;
 spin(elapsed);
 if(u<1){
  heli.position.set(235+334*sin(a),102+14*cos(a),93+303*cos(a));
  heli.rotation.set(.12,PI+a,.015)
 }else{
  const f=clamp((elapsed-limit+16)/16,0,1),k=f*f*(3-2*f);
  heli.position.set(235-34*k,.07+116*(1-k),396-338*k);heli.rotation.set(0,PI+PI*k,0)
 }
}
function raspberry(){
 if(muted||!audio)return;
 try{
  const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';
  for(let i=0;i<36;i++){o.frequency.setValueAtTime(104-i+19*sin(i*2.83),t+i*.032);g.gain.setValueAtTime(i%2?.022:.073,t+i*.032)}
  g.gain.linearRampToValueAtTime(0,t+1.18);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.2)
 }catch{stopSound()}
}
function dusk(f){
 const sky=scene.userData.sky;sky.material.uniforms.night.value=f;
 sky.children.forEach(c=>c.visible=f<.58)
}
function endVIP(won){
 victory=won;state='landing';keys={};v=steer=finishTime=0;taunted=false;
 gate.visible=false;for(let [o] of arrows)o.visible=false;
 $('ui').style.visibility='hidden';if(gain)gain.gain.value=0;
 heli.rotation.set(0,0,0);
 for(const c of burst){c.visible=false;c.userData.fired=false}
}
function ending(dt){
 finishTime+=min(dt,.4);
 const t=finishTime,ease=(start,d)=>{const u=clamp((t-start)/d,0,1);return u*u*(3-2*u)};
 const down=victory?1-ease(0,3):0,away=victory?0:ease(6.25,3.35);
 spin(elapsed+t);
 heli.position.copy(pad).add(V(9*down-22*away,6*down+16*away,-9*down-16*away));
 heli.rotation.z=away*.14;
 const zoom=victory?ease(3,2.1)*(1-ease(7.25,1.6)):ease(.65,1.9)*(1-ease(4.25,1.82));
 if(victory){
  door.position.x=1.45*ease(3,.6);
  const walk=ease(3.52,1.52),thumb=ease(5.12,.56);
  guest.visible=t>3.5;guest.position.set(201.3+.17*walk,.08+.56*(1-ease(3.52,.58)),59.05+2.2*walk);
  legs.forEach((o,i)=>o.rotation.x=(i?1:-1)*sin(walk*4*PI)*.48);
  guest.rotation.y=.07*sin(walk*PI);guest.rotation.x=.1*sin(PI*ease(5.68,.68));
  guest.userData.salute(thumb);
  if(thumb===1&&!taunted){taunted=true;beep(620,.1);beep(920,.16,.13)}
  dusk(ease(6.85,1.95));
  burst.forEach((c,i)=>{
   const f=(t-8.55-i*.69)/1.86;c.visible=f>=0&&f<1;if(!c.visible)return;
   if(!c.userData.fired){beep(106,.18);beep(707+i*91,.09,.07);c.userData.fired=true}
   c.children.forEach((o,j)=>{
    o.position.copy(o.userData.ray).multiplyScalar((4.3+j%4*.36)*Math.sqrt(f));o.position.y-=3*f*f;
    const s=(1-f)*(.143+.046*sin(j+t*20));o.scale.set(s,s*6.5,s)
   })
  })
 }else{
  door.position.x=1.45*(ease(.35,.55)-ease(5.35,.68));
  const walk=ease(.86,1.6)-ease(4,1.43);
  guest.visible=t>.85&&t<5.43;guest.rotation.y=PI*ease(3.82,.47);guest.position.set(201.3+walk*.17,.08+.56*(1-ease(.86,.6)+ease(4.96,.47)),59.05+walk*2.2);
  legs.forEach((o,i)=>o.rotation.x=(i?1:-1)*sin(walk*14)*.54);
  tongue.visible=t>2.48&&t<3.68;tongue.position.y=1.54+.036*sin(t*79);guest.rotation.x=tongue.visible?.15:0;
  if(t>=2.48&&!taunted){taunted=true;raspberry()}
 }
 const wide=max(10,9/camera.aspect);
 camera.position.set(198.1+3.28*zoom,2.35-.69*zoom,58+wide+(victory?4*(1-zoom):0)+zoom*(max(6.18,3.2+1.48/camera.aspect)-wide));
 camera.lookAt(202.15-1.72*zoom,victory?4.4-3.08*zoom:1.93-.61*zoom,58+zoom*3.19);
 scene.userData.sky.position.copy(camera.position);renderer.render(scene,camera);
 if(t>(victory?14.4:9.75)){
  guest.visible=false;burst.forEach(c=>c.visible=false);
  if(victory){clearVIP();complete()}
  else lose(uiText('driving.theVipBeatYou'),uiText('driving.theHelicopterLandedBeforeThe'))
 }
}

let nests;
let level=0,loaded=false,limiter=false,limit=60,clockDelay=0,reason='',fallTime=0;
let toyPickup,toysAboard=false,shopRoute,baseRoute,haul,circuit,cargo,birdZone,falcon,wings=[],drops=[],posts=[],landed=false,flightAngle,perchAngle,landingLeft=0;
let shuttle,shuttlePose,shuttlePath,shuttleWheels=[],impact,target=[171,166],navLabel,firstLabel,nextDrop;
const birdPeriod=35,TAU=2*PI,startAngle=-.38,rad=59.25;
// game-text.txt overrides these defaults. Timers and icons stay in the game.
const missions=[
 ["Control room", "Alien toys", 180, "{name}, collect the box of alien toys at the main observatory entrance, then deliver it to the Planet Pavilion gift shop. Stop in each yellow circle. Wait 3 seconds at closed barriers.", "Stay in the green Staff only bay for 3 seconds to get 1.5× speed for 30 seconds.", "☕", "Toys delivered!", "Gift shop delivery in {time} s. {record}"],
 ["Chief Engineer", "Bearing run", 270, "{name}, collect the steel bearing from the telescope workshop. Stop in the yellow circle to load it, then deliver it to the base of Lovell.", "Stay at or below 22 mph on roads and 9 mph on grass. Press L after loading to limit speed to 22 mph on roads and 9 mph off road.", "⚙", "Bearing delivered!", "The Chief Engineer has the bearing. Nice work!"],
 ["Site Manager", "Falcon watch", 140, "{name}, pigeons are nesting high on Lovell. Follow the peregrine around the Lovell track. It will land on the timber stands. Enter the green circle while it’s perched to catch it.", "Dodge the red impact circles. A single hit ends the chase. The yellow marker shows the next perch.", "🪶", "Falcon captured!", "You reached the peregrine on its perch. The telescope is clear!"],
 ["Site Manager", "VIP visit", 450, "{name}, a VIP is circling in a black helicopter! Pick up the computer, cable reel, scrap metal and magnet. Take all four through the visitor barrier to the yellow skip, then park at the observatory entrance before touchdown.", "Drive through each yellow circle. Follow the arrows or collect in any order. The gravel track to Blackett’s Hut is bumpy.", "🚁", "VIP welcomed!", "Four items recycled and the cart parked before touchdown."],
 ["Director", "The getaway", 240, "{name}, an emeritus professor has “accidentally” pinched our receiver! The red cart left the observatory 16 seconds ago. They’re looping round SKA and Lovell, then Mark II, before heading to Blackett’s Hut.", "Stay inside the moving red circle for 3 continuous seconds. They’re 2 mph slower on each surface. Dodge the flying tech! A hit halves your speed for 3 seconds.", "📡", "Receiver recovered!", "{professor} handed back the receiver after {time} seconds. All five missions complete!"]
];
const interfaceText={"welcome": "You’re on cart duty. What should we call you on the radio?", "start": "Switch on the radio", "accept": "Accept mission", "decline": "Decline · Keep driving", "pause": "Mission paused", "resume": "Resume", "retry": "Retry mission", "freeDrive": "Free Drive"};
function fillTextFields(text,values={}){
 return text.replace(/\{(name|time|record|professor)\}/g,(token,key)=>key==='name'?player:values[key]??token)
}
async function readGameText(){
 const fields={caller:0,title:1,description:3,tip:4,successTitle:6,success:7};
 try{
  const response=await fetch('game-text.txt',{cache:'no-cache'});
  if(!response.ok)throw Error(response.status);
  let section='',field='',lines=[];
  function commit(){
   const value=lines.join('\n').trim();
   if(!value||!field)return;
   words[section+'.'+field]=value.replaceAll('\\n','\n');
   if(section==='interface'&&Object.hasOwn(interfaceText,field))interfaceText[field]=value;
   else if(/^mission [1-5]$/.test(section)&&Object.hasOwn(fields,field))
    missions[Number(section.slice(-1))-1][fields[field]]=value;
  }
  for(const line of (await response.text()).split(/\r?\n/)){
   const t=line.trim();
   if(t.startsWith('#'))continue;
   const heading=t.match(/^\[([^\]]+)\]$/),entry=t.match(/^([a-zA-Z][a-zA-Z0-9_]*)\s*=\s*(.*)$/);
   if(heading||entry){
    commit();lines=[];field='';
    if(heading)section=heading[1].toLowerCase();
    else {field=entry[1];lines.push(entry[2])}
   }else if(field)lines.push(t)
  }
  commit()
 }catch(err){console.warn('Using built-in game text.',err)}
 applyLabels();
 missions.forEach((m,i)=>{
  $('again'+i).lastChild.textContent=m[1];
  $('job'+i).textContent='0'+(i+1)+' · '+m[1]
 });
 $('quickGames').hidden=!TEST_ALL_MISSIONS;
 $('playNight').lastChild.textContent=uiText('night.nightShift');
 $('playRepairs').lastChild.textContent=uiText('repair.title');
 $('freeNow').lastChild.textContent=interfaceText.freeDrive;
 $('switchRadio').textContent=interfaceText.start;
 $('decline').textContent=interfaceText.decline;
 $('resume').textContent=interfaceText.resume;
 $('roam').textContent=interfaceText.freeDrive;

}

let hard=[],ponds=[],mud=[],rough=false,mired=false,bump=0,spillLimit=22,trafficTime=0;
function region(p){
 const a=p.map(q=>q[0]),b=p.map(q=>q[1]);
 return {p,l:min(...a),r:max(...a),b:min(...b),t:max(...b)}
}
function contains({p,l,r,b,t},X,Y){
 if(X<l||X>r||Y<b||Y>t)return false;
 let inside=false;
 for(let i=1;i<p.length;i++){
  const [a,c]=p[i-1],[d,e]=p[i];
  if((c>Y)!=(e>Y)&&X<a+(d-a)*(Y-c)/(e-c))inside=!inside
 }
 return inside
}
let fenceZone,secondTruck,secondShuttle,secondPose,expressPose,extraAxles,extraWheels,roadToBase;
const fleet=()=>[truckPose,secondPose,shuttlePose,expressPose];
function duplicateCab(model,axles){
 const copy=model.clone();scene.add(copy);
 return [copy,axles.map(w=>copy.children[model.children.indexOf(w)])]
}
function visitorSide(a,b){return contains(fenceZone,a,b)}
function insideVisitor(){return visitorSide(x,y)}
function fenceAndSpray(data){
 const rail=data.fence;fenceZone=region([...rail,rail[0]]);
 // Continuous timber rails with posts. Collision polygons end at the gate pillars.
 const posts=[],rails=[];
 for(let j=1;j<rail.length;j++){
  const [a,b]=rail[j-1],[c,d]=rail[j],length=hypot(c-a,d-b),count=Math.ceil(length/3.4);
  for(let i=0;i<=count;i++)posts.push([a+(c-a)*i/count,.72,-b-(d-b)*i/count]);
  for(let height of [.46,1.17])rails.push([(a+c)/2,height,-(b+d)/2,length,atan2(d-b,c-a)])
 }
 let obj=new T.Object3D();
 for(let [items,col] of [[posts,0x70523c],[rails,0xad855b]]){
  let inst=new T.InstancedMesh(new T.BoxGeometry(),mat(col),items.length);
  items.forEach(([a,b,c,w,r],i)=>{
   obj.position.set(a,b,c);obj.rotation.y=r||0;obj.scale.set(w||.18,w?.17:1.5,w?.11:.18);
   obj.updateMatrix();inst.setMatrixAt(i,obj.matrix)
  });scene.add(inst)
 }
 const geo=new T.IcosahedronGeometry(1,0);
 for(let i=0;i<44;i++){
  const o=mesh(scene,geo,i%3?0x725035:0x987042);o.visible=false;
  spray.push({o,age:1})
 }
}
const spray=[];let splatClock=0,sprayIndex=0,mudCamera=0;
function mudSpray(dt){
 mudCamera+=((mired?1:0)-mudCamera)*min(1,dt*6);
 const active=mired&&abs(v)>.18&&state==='run';
 splatClock=active?splatClock+dt:0;
 while(splatClock>.033){
  splatClock-=.033;
  for(let side of [-1,1]){
   const p=spray[sprayIndex++%spray.length],back=.72+rand()*1.22,out=side*(.53+rand()*1.5);
   p.age=0;p.dx=out*cos(h)-back*sin(h);p.dz=out*sin(h)+back*cos(h);p.dy=1.45+rand()*1.82;
   p.o.position.set(x+.74*side*cos(h)-1.04*sin(h),.26,-y+.74*side*sin(h)+1.04*cos(h));
   p.size=.033+rand()*.065
  }
 }
 for(let p of spray){
  const o=p.o;
  if(p.age>.73||state!=='run'){o.visible=false;p.age=1;continue}
  p.age+=dt;o.position.x+=p.dx*dt;o.position.z+=p.dz*dt;o.position.y+=dt*(p.dy-4.9*dt);p.dy-=9.8*dt;
  o.visible=o.position.y>.04;o.scale.set(p.size,p.size*1.36,p.size);o.rotation.z+=dt*7
 }
}
function speedCap(){
 const base=mired?4:rough?14:25;
 return (chasing()&&elapsed<slowUntil?.5:1)*MPH*min(base*(teaActive()?1.5:1),loaded&&limiter?min(base,rough?9:22):Infinity)
}
function applySurface(oldCap,powering){
 const cap=speedCap();
 // Preserve full throttle across a boundary without accelerating a stopped cart.
 if(powering&&cap>oldCap&&abs(v)>=oldCap-1e-6)v=Math.sign(v)*cap;
 v=clamp(v,-cap,cap)
}
function approachBase(){
 let path=roadToBase;
 if(!insideVisitor()&&y< -104)path=haul.slice(pickupIndex());
 navigate(path)
}

function surfaceAt(x,y){
 if(mud.some(q=>contains(q,x,y)))return 4;
 const [i,j]=across(repairBay,x,y);if(abs(i)<=2.15&&abs(j)<=2.9)return 25;
 const [u,z]=across(scopeBay,x,y);if(abs(u)<=2&&abs(z)<=2.9)return 25;
 const radius=hypot(x,y);
 return (gravel&&contains(gravel,x,y))||(!(radius>=55.9&&radius<=62.6)&&!hard.some(([p,...holes])=>contains(p,x,y)&&!holes.some(q=>contains(q,x,y))))?14:25
}
function ground(){const cap=surfaceAt(x,y);rough=cap<25;mired=cap===4}
function addTerrain(data){
 fenceAndSpray(data);hard=data.paved.map(rings=>rings.map(region));ponds=data.ponds.map(region);mud=data.mud.map(region);
 function surface(p,y,color){
  let shape=new T.Shape(p.map(([a,b])=>new T.Vector2(a,b)));
  mesh(scene,new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color,side:T.DoubleSide}),0,y,0).rotation.x=-PI/2
 }

 for(const {p} of mud){
  surface(p,.013,0x86aa53);
  const a=p.reduce((s,v)=>s+v[0]/p.length,0),b=p.reduce((s,v)=>s+v[1]/p.length,0);
  surface(p.map(([u,v])=>[a+.77*(u-a),b+.72*(v-b)]),.018,0x89a550)
 }
 for(const {p,l,r,b,t} of ponds){
  surface(p,.043,0x439695);
  let c=0;
  for(let i=0;i<82;i++){
   let X=l+(r-l)*(i*.618%1),Y=b+(t-b)*(i*.38321+.13*i*i)% (t-b);
   if(!contains({p,l,r,b,t},X,Y))continue;
   box(scene,c%3?0x81c6b9:0xb6ded0,X,.055,-Y,.38+i%6*.12,.012,.083);if(++c>14)break
  }
 }
 for(const line of data.privet)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,w]=line[i],n=Math.ceil(hypot(u-a,w-b)/2);
  for(let j=0;j<n;j++){
   const f=(j+.5)/n,H=1.48+.11*sin(7*j);
   const bush=box(scene,[0x47762e,0x507e34,0x477433,0x4c7935][j%4],a+(u-a)*f,H/2,-b-(w-b)*f,1.32,H,hypot(u-a,w-b)/n+.05);
   bush.rotation.y=atan2(a-u,w-b)
  }
 }
}
// Both cabs face local -Z. Align the chassis with the road using a short centred tangent.
function alignCab(o,pose,front,rear,z){
 const angle=atan2(front[0]-rear[0],front[1]-rear[1]);
 pose.heading=angle;o.position.set(pose.east,z,-pose.north);
 o.quaternion.setFromAxisAngle(V(0,1,0),-angle)
}
// Night shift. The driving simulation (including its radio clock) sleeps while this panel owns input.
const repairBay={east:-65.2,north:17.47,heading:-1.308997};
function repairParking(){
 const b=group(scene,repairBay.east,.16,-repairBay.north);
 b.rotation.y=-repairBay.heading;
 box(b,0xe39622,0,-.06,0,4.3,.12,5.8);
 for(const side of [-1,1]){
  box(b,0xfff5cf,2.04*side,.016,0,.11,.03,5.8);
  box(b,0x26374a,1.64*side,1.22,-3,.10,2.5,.10)
 }
 box(b,0x192f46,0,2.16,-3,4,1.16,.14);
 for(const side of [-1,1]){
  const f=group(b,0,2.16,-3+.08*side);f.rotation.y=side<0?PI:0;
  label(f,uiText('repair.title'),3.74,.62,0,.2,0,'#192f46','#ffca50',58);
  label(f,uiText('repair.park'),3.42,.38,0,-.28,0,'#192f46','#ffffff',48)
 }
 label(b,uiText('signs.parking'),2.4,2.6,0,.039,0,'#e39622','#182e41',355).rotation.set(-PI/2,0,0)
}
const scopeBay={east:144.05,north:-59.35,heading:.351};
let bayDwell=0,bayLocked=false;
function controlBay(){
 const p=group(scene,scopeBay.east,.08,-scopeBay.north);p.rotation.y=-scopeBay.heading;
 box(p,0x235593,0,-.032,0,4.05,.12,5.8);
 for(let s of [-1,1]){
  box(p,plain(0xfff6e5),1.94*s,.04,0,.12,.024,5.7);
  box(p,plain(0xfff6e5),0,.04,2.8*s,3.96,.024,.1);
  box(p,0x23425e,1.34*s,1.03,3.01,.08,2.18,.08)
 }
 box(p,0x173253,0,2.19,3.01,3.82,1.26,.12);
 for(let s of [-1,1]){
  const q=group(p,0,2.19,3.01+.071*s);q.rotation.y=s<0?PI:0;
  label(q,uiText('signs.controlRoom'),3.68,.64,0,.25,0,'#173253','#effffb',64);
  label(q,uiText('signs.nightShift'),3.64,.43,0,-.32,0,'#81f1d2','#142b43',54)
 }
 label(p,'P',1.72,1.84,0,.068,0,'#235593','#ffffff',327).rotation.set(-PI/2,0,PI);
}
function canObserve(){return state==='run' && !!touring && !stageOnAccept}
function atScope(dt){
 if(!canObserve()){bayDwell=0;return}
 const service=range(repairBay.east,repairBay.north)<5;
 const [a,b]=across(service?repairBay:scopeBay,x,y);
 if(abs(a)>2||abs(b)>2.85){bayDwell=0;bayLocked=false;return}
 if(bayLocked)return;
 bayDwell=abs(v)<.08?bayDwell+dt:0;
 if(bayDwell>=.7){bayLocked=true;if(service)workshop.enter();else night.enter()}
}
const night=(()=>{
 const types=[
  ['Radio interference',15],['Meteor ping',5],['Fast radio burst',5],['Radio star flare',25],['Aliens',10]
 ];
 const length=120,random=Math.random;
 let phase='idle',held={},saved=0,skyCache=null,w=0,H=0,left=0,top=0,W=0,height=0,r=0;
 let az=180,alt=45,vx=0,vy=0,time=0,events=[],score=0,focus=null,buttonDown=false,bestStars=0;
 const deltaAz=(a,b)=>(a-b+540)%360-180;
 function plan(){
  const bag=[...Array(15).fill(0),...Array(6).fill(1),...Array(6).fill(2),...Array(3).fill(3)];
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  // Give a new operator a longer first source. Keep all signal lifetimes inside the round.
  const first=bag.indexOf(0);[bag[first],bag[0]]=[bag[0],bag[first]];
  for(let i=26;i<30;i++)if(bag[i]===3){
   const j=bag.findIndex((v,k)=>k>2&&k<26&&v!==3);[bag[i],bag[j]]=[bag[j],bag[i]]
  }
  const result=[];
  function add(type,start){
   const duration=types[type][1],end=start+duration;
   let a,b;
   for(let i=0;i<60;i++){
    a=12+random()*336;b=8+random()*74;
    if(!result.length){a=180+(random()<.5?-1:1)*(27+random()*32);b=31+random()*28}
    if(!result.some(e=>e.start<end&&start<e.end&&hypot(deltaAz(a,e.az)/360*W,(b-e.alt)/90*height)<r*3.4))break
   }
   result.push({type,start,end,duration,az:a,alt:b,seconds:0,stars:0,rec:false,seed:random()*1000})
  }
  bag.forEach((kind,i)=>add(kind,i?min(length-types[kind][1],i*3.78+random()*2.6-1.3):0));
  add(4,12+random()*35);add(4,64+random()*43);
  return result.sort((a,b)=>a.start-b.start)
 }
 function rating(f){return f>.50+1e-10?3:f>.25+1e-10?2:f>.10+1e-10?1:0}
 function visible(e){return e.start<=time&&time<e.end}
 function separation(e){return hypot(deltaAz(e.az,az)*W/360,(e.alt-alt)*height/90)}
 function match(){
  let next=null,nearest=Infinity;
  for(let e of events){
   const dist=separation(e);
   if(!visible(e)||dist>1.5*r){e.rec=false;continue}
   if(dist<nearest){nearest=dist;next=e}
  }
  focus=next
 }
 function advance(dt){
  const dx=+!!held.d-+!!held.a+sticks.sky.x,dy=+!!held.w-+!!held.s+sticks.sky.y,k=max(1,hypot(dx,dy));
  // Heavy mount with a short run-up and a quicker motor brake.
  vx+=((dx/k)*72-vx)*(1-Math.exp(-dt*(dx?8:19)));
  vy+=((dy/k)*34-vy)*(1-Math.exp(-dt*(dy?8:19)));
  az=(az+vx*dt+360)%360;alt=clamp(alt+vy*dt,0,90);
  const stop=min(time+dt,length);
  for(let e of events)if(e.rec){
   e.seconds+=max(0,min(stop,e.end)-max(time,e.start));
   const n=e.type===0?0:rating(e.seconds/e.duration);
   if(n>e.stars){score+=n-e.stars;e.stars=n;beep(530+n*146,.095)}
  }
  time=stop;match()
 }
 function record(){
  if(phase!=='live')return;
  match();
  if(focus&&!focus.rec){focus.rec=true;beep(840,.085)}
 }
 function size(c){
  const scale=min(devicePixelRatio||1,2),width=max(1,c.clientWidth),h=max(1,c.clientHeight);
  if(c.width!==Math.round(width*scale)||c.height!==Math.round(h*scale)){
   c.width=Math.round(width*scale);c.height=Math.round(h*scale)
  }
  const ctx=c.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0);
  return [ctx,width,h]
 }
 function fit(){
  const [ctx,a,b]=size($('stars'));
  if(w!==a||H!==b||!skyCache){
   w=a;H=b;r=clamp(min(w,H)*.037,8,21);
   left=min(40,w*.064);W=w-2*left;top=min(49,H*.21);height=max(54,H-top-min(H*.25,61));
   skyCache=makeSky(w,H)
  }
  return ctx
 }
 function makeSky(width,h){
  const c=document.createElement('canvas');c.width=min(2300,width*1.6);c.height=min(1400,h*1.6);
  const g=c.getContext('2d'),a=c.width,b=c.height;
  let z=56983;const rng=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
  const lattice=Float32Array.from({length:65536},rng);
  function noise(x,y){
   let i=Math.floor(x),j=Math.floor(y),p=x-i,q=y-j;
   p=p*p*(3-2*p);q=q*q*(3-2*q);
   const n=(i,j)=>lattice[(i+257*j)&65535];
   return (1-q)*((1-p)*n(i,j)+p*n(i+1,j))+q*((1-p)*n(i,j+1)+p*n(i+1,j+1))
  }
  const band=u=>.237+1.73*(u-.48)**2+.045*sin(7*u);
  const im=g.createImageData(a,b),pixels=im.data;
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){
   const u=i/a,v=j/b,d=v-band(u),P=u*13,Q=v*6;
   const cloud=.49*noise(P,Q)+.27*noise(P*3,Q*3)+.16*noise(P*8,Q*8)+.08*noise(P*20,Q*20);
   const dust=d+.032*sin(21*u)+.22*(cloud-.51);
   const f=Math.exp(-21*d*d)*(16+44*cloud)+Math.exp(-88*d*d)*max(0,cloud-.35)*122;
   const m=f*(1-.77*Math.exp(-760*dust*dust))*(.68+.32*rng()),lo=v**4;
   const k=4*(j*a+i);pixels[k]=4+6*v+24*lo+m*.68;pixels[k+1]=9+14*v+29*lo+m*.74;
   pixels[k+2]=24+25*v+29*lo+m;pixels[k+3]=255
  }
  g.putImageData(im,0,0);
  g.scale(a/width,b/h);
  for(let i=0;i<max(8500,width*h*.031);i++){
   const u=rng(),v=i%3===0?rng():band(u)+(rng()+rng()+rng()-1.5)*.261;
   const x=width*u,y=h*v,radius=.23+1.08*rng()**10;
   g.globalAlpha=.14+.83*rng()**2;g.fillStyle=['#fff6db','#cee3ff','#b6c9ff','#fff'][i%4];
   if(i%107===0){g.globalAlpha=.75;g.fillRect(x-2.6,y-.3,5.2,.6);g.fillRect(x-.3,y-2.6,.6,5.2)}
   g.fillRect(x,y,radius,radius)
  }
  g.globalAlpha=1;
  // The silhouettes are below the useful sky, leaving the full elevation range clear.
  g.fillStyle='#071320';g.beginPath();g.moveTo(0,h);
  for(let i=0;i<=width;i+=2)g.lineTo(i,h-(.034+.012*sin(i*.036)+.013*noise(i/36,3)+rng()*.014)*h);
  g.lineTo(width,h);g.fill();
  for(let i=0;i<width;i+=2){
   let y=h-3-rng()*h*.034;g.fillStyle='#030b16';g.fillRect(i,y,3,h-y);
   if(rng()>.95){g.fillStyle='#d89d64';g.fillRect(i,y+1,1.6,1)}
  }
  g.lineWidth=1;g.font='10px monospace';g.textAlign='center';g.fillStyle='#94aec1';
  for(let i=0;i<=12;i++){
   const x=left+W*i/12;
   g.fillRect(x,top+height+3,1,5);
   if(i%2===0||width>750)g.fillText(i%3?i*30+'°':uiText('night.compass')[i/3],x,top+height+20)
  }
  for(let i=0;i<=3;i++){
   const y=top+height*i/3;
   if(width>540)g.fillText(90-i*30+'°',19,y+3);
   g.fillRect(left-6,y,5,1);g.fillRect(width-left+1,y,5,1)
  }
  return c
 }
 function circle(g,x,y,R){g.beginPath();g.arc(x,y,R,0,TAU)}
 function sky(){
  const g=fit();g.drawImage(skyCache,0,0,w,H);
  const X=left+az*W/360,Y=top+(1-alt/90)*height;
  g.save();g.beginPath();g.rect(left-r*1.15,top-r*1.3,W+2.3*r,height+2.6*r);g.clip();
  for(let e of events)if(visible(e)){
   const x=left+e.az*W/360,y=top+(1-e.alt/90)*height,phase=sin(time*4.3+e.seed);
   const glow=g.createRadialGradient(x,y,0,x,y,r*1.7);
   glow.addColorStop(0,'#ffffff');glow.addColorStop(.14,'#a9eaffee');glow.addColorStop(.42,'#4d9fff4c');glow.addColorStop(1,'#2f62ff00');
   g.fillStyle=glow;g.fillRect(x-r*2,y-r*2,r*4,r*4);
   g.fillStyle='#edfaff';g.fillRect(x-.65,y-r*.6,1.3,r*1.2);g.fillRect(x-r*.6,y-.65,r*1.2,1.3);
   g.strokeStyle='rgba(106,191,255,'+(.58+.22*phase)+')';g.lineWidth=1.65;circle(g,x,y,r);g.stroke();
   g.lineWidth=2.3;g.strokeStyle='#90d9ff';g.beginPath();g.arc(x,y,r,-PI/2,-PI/2+TAU*(e.end-time)/e.duration);g.stroke();
   g.strokeStyle='rgba(80,163,255,'+(.23+.15*phase)+')';g.lineWidth=1;circle(g,x,y,r*(1.25+.19*phase));g.stroke()
  }
  g.lineWidth=2.2;g.strokeStyle='#ff5255';
  for(let x of [X,X-W,X+W]){
   circle(g,x,Y,r*1.5);g.stroke();g.fillStyle='#ff696b';g.fillRect(x-1.5,Y-1.5,3,3);
   for(let s of [-1,1]){g.fillRect(x+s*r*1.35,Y-1,s*r*.64,2);g.fillRect(x-1,Y+s*r*1.35,2,s*r*.64)}
   if(focus?.rec){g.strokeStyle='#8ff9c5';g.beginPath();g.arc(x,Y,r*1.5+4,-PI/2,TAU*focus.seconds/focus.duration-PI/2);g.stroke();g.strokeStyle='#ff5255'}
  }
  g.restore()
 }
 // 200 MHz spectrometer. A single sample feeds both the trace and the newest row.
 const bins=448,rate=24,rows=5*rate,trace=new Float32Array(bins);
 const waterfall=document.createElement('canvas');
 waterfall.width=bins;waterfall.height=rows;
 const wf=waterfall.getContext('2d'),line=wf.createImageData(bins,1);
 let lastRow=-1,lastSource=null;
 function resetReceiver(){
  wf.fillStyle='#051524';wf.fillRect(0,0,bins,rows);lastRow=-1;lastSource=null
 }
 function profile(e){
  // Stable parameters even after losing and re-acquiring the source.
  let s=Math.floor(e.seed*1e6);
  const pick=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const a=pick(),b=pick(),c=pick(),d=pick();
  switch(e.type){
   case 0:return t=>{
    const origin=1310+22*a,spacing=8+6*b,center=1420+45*c;
    const power=(t%(1.6+d*2)<1.1+.44*d)?.63:.06;
    return f=>{
     const k=Math.round((f-origin)/spacing),u=(f-origin-k*spacing)/.72;
     const carrier=k>=0&&k<5?(.38+.51*cos(k*3.9+a)**2)/(1+u*u):0;
     return carrier+.82/(1+((f-1491+5*b)/.69)**2)+power*(.94+.06*sin(f*1.6))/(1+Math.exp((abs(f-center)-10-9*b)*2))
    }
   };
   case 1:return t=>f=>.085*random()+.32*Math.exp(-.5*((f-1310-36*t)/1.25)**2);
   case 2:return t=>f=>{
    // Stretch the cold plasma delay across the five-second window.
    const delay=(1/(f*f)-1/1500**2)/(1/1300**2-1/1500**2);
    const u=t-.09-4.63*delay,w=.042+.021*b;
    const envelope=.36+.51*Math.exp(-.5*((f-1430-40*a)/19)**2)+.42*Math.exp(-.5*((f-1340-48*c)/22)**2);
    return envelope*(.86*Math.exp(-.5*(u/w)**2)+(u>0?.23*Math.exp(-u/.135):0))+
     (d>.32?.48*Math.exp(-.5*((u-.245)/w)**2-.5*((f-1370-36*b)/29)**2):0)
   };
   case 3:{
    const knots=Array.from({length:42},()=>[25*pick(),1300+200*pick(),54*pick()-27,3+11*pick(),.19+pick(),.22+.46*pick()]);
    return t=>{
     const bg=.56*min(1,.2+t/2)*Math.exp(-t/15),active=[];
     for(const [at,f,slope,width,life,amp] of knots){
      const age=t-at;
      if(abs(age)<life*3)active.push([f+slope*age,width,amp*Math.exp(-.5*(age/life)**2)])
     }
     return f=>{
      let v=bg*Math.exp(-.5*((f-1370-60*a)/82)**2);
      for(const [mid,width,power] of active)if(abs(f-mid)<3*width)v+=power*Math.exp(-.5*((f-mid)/width)**2);
      return v
     }
    }
   }
   case 4:return t=>{
    // Fictional frequency-shift keyed beacon with a sync word and a quiet gap.
    const bit='11101000101100--'[Math.floor(t*8)%16],center=1375+45*a+(bit==='1'?1:-1)*(14+13*b)+1.2*t;
    return f=>bit==='-'?0:.96*Math.exp(-.5*((f-center)/1.08)**2)
   }
  }
 }
 function sample(e,t){
  const signal=e&&t>=e.start&&t<e.end?(e.profile??=profile(e))(t-e.start):null;
  for(let i=0;i<bins;i++){
   const f=1300+200*i/(bins-1);
   const p=trace[i]=clamp(.015+.043*(random()+random()+random())+(signal?signal(f):0),0,1);
   const k=i*4;
   line.data[k]=5+16*p+230*p**3;line.data[k+1]=19+min(235,343*p);
   line.data[k+2]=33+min(161,325*p);line.data[k+3]=255
  }
 }
 function spectrum(){
  const [g,width,h]=size($('spectrum')),tick=Math.floor(time*rate);
  if(tick<lastRow)resetReceiver();
  if(tick>lastRow){
   const count=min(rows,tick-lastRow);
   if(count<rows)wf.drawImage(waterfall,0,-count);
   for(let j=count-1;j>=0;j--){
    sample(j?lastSource:focus,time-j/rate);wf.putImageData(line,0,rows-1-j)
   }
   lastRow=tick
  }else if(focus!==lastSource){sample(focus,time);wf.putImageData(line,0,rows-1)}
  lastSource=focus;
  const compact=h<84,left=compact?15:23,right=width-(compact?16:28),span=max(1,right-left);
  const base=max(6,Math.floor((h-16)*.42)),depth=max(1,h-base-18);
  g.fillStyle='#041924';g.fillRect(0,0,width,h);
  g.drawImage(waterfall,left,base+2,span,depth);
  g.font=(compact?9:10)+'px monospace';g.textAlign='center';
  for(let i=0;i<=8;i++){
   const x=left+span*i/8;
   g.fillStyle='#8bdbd12e';g.fillRect(x,2,1,base+depth);
   if(i%(width<280?4:2)===0){
    g.fillStyle='#b1dfdc';g.fillText(String(1300+25*i)+(i===8&&!compact?' '+uiText('night.frequencyUnit'):''),x,h-4)
   }
  }
  if(!compact){
   g.fillStyle='#98cfc9';g.fillText(uiText('night.waterfallStart'),11,base+12);g.fillText(uiText('night.waterfallEnd'),11,base+depth);
   g.fillStyle='#8bdbd12e';g.fillRect(left,base/2,span,1)
  }
  g.beginPath();
  for(let i=0;i<bins;i++)g.lineTo(left+i*span/(bins-1),base-(base-3)*trace[i]);
  g.lineWidth=1.35;g.strokeStyle=focus?'#83ffda':'#55a69f';g.stroke();
  g.lineTo(right,base);g.lineTo(left,base);g.fillStyle='#59efc521';g.fill()
 }
 function draw(){
  sky();spectrum();
  $('nightTime').textContent=timeStr(Math.ceil(max(0,length-time)));$('nightScore').textContent=score;
  $('coords').textContent=uiText('night.coordinates',{az:az.toFixed(1),alt:alt.toFixed(1)});
  $('signals').textContent=uiText('night.active',{n:events.filter(visible).length});
  $('specName').textContent=focus?.type===0?uiText('night.rfiNoStars'):focus?types[focus.type][0]:uiText('night.scanning');
  $('recTag').textContent=focus?.rec?uiText('night.recordingAlt'):focus?uiText('night.inField'):uiText('night.receiver');
  $('life').textContent=focus?uiText('night.remaining',{n:(focus.end-time).toFixed(1)}):'';
  $('scopeHint').textContent=!focus?uiText('night.aimAtABlueSignal'):focus.rec?uiText('night.percent',{n:Math.floor(focus.seconds/focus.duration*100)}):uiText('night.recordHint');
  $('record').disabled=!focus||phase!=='live';$('record').classList.toggle('live',!!focus?.rec);
  $('record').textContent='●  '+uiText(focus?.rec?'night.recording':'night.record');
  const meter=$('meter');meter.firstElementChild.style.width=(focus?100*focus.seconds/focus.duration:0)+'%';
  Array.from(meter.children).slice(1).forEach((i,k)=>{i.hidden=focus?.type===0;i.classList.toggle('earned',!!focus&&focus.stars>k)})
 }
 function panel(title,text,go){

  $('nightExit').hidden=phase==='done';
  $('nightSheet').hidden=false;$('nightTitle').textContent=title;$('nightText').innerHTML=text;
  $('nightGo').textContent=go;$('nPause').disabled=true;$('nightGo').focus()
 }
 function enter(){
  if(!canObserve())return;
  resetReceiver();saved=performance.now();state='night';keys={};held={};v=steer=0;phase='ready';time=score=0;az=180;alt=45;events=[];focus=null;
  if(gain)gain.gain.value=0;
  $('ui').style.visibility='hidden';$('night').hidden=false;
  try{bestStars=+localStorage.getItem('jb-night-best')||0}catch{}
  draw();
  panel(uiText('night.intro'),safeText(uiText('night.instructions')),uiText('night.start'))
 }
 let returnIn=0;
 function start(){
  if(phase==='done')return exit();
  if(phase!=='ready'&&phase!=='paused')return;
  if(phase!=='paused'){
   time=score=vx=vy=0;az=180;alt=45;fit();events=plan();focus=null
  }
  if(phase==='ready')soundtrack.reset(5);soundtrack.unlock();soundtrack.night(true);
  held={};phase='live';$('nightSheet').hidden=true;$('nPause').disabled=false;
  last=performance.now();beep(630,.08);match();draw()
 }
 function finish(){
  soundtrack.night(false);phase='done';held={};focus=null;time=length;draw();
  let rows=types.map(([name],k)=>{
   const matched=events.filter(e=>e.type===k);
   const detail=k===0?safeText(uiText('night.unscored')):safeText(uiText('night.scored',{n:matched.filter(e=>e.stars).length,total:matched.length}))+' <em>★ '+matched.reduce((n,e)=>n+e.stars,0)+'</em>';
   return '<div class="row"><span>'+safeText(name)+'</span><span>'+detail+'</span></div>'
  }).join('');
  bestStars=max(bestStars,score);try{localStorage.setItem('jb-night-best',bestStars)}catch{}
  beep(530);beep(750,.16,.14);beep(980,.22,.3);
  returnIn=8;
  panel(uiText(score===1?'night.one':'night.result',{n:score}),safeText(uiText('night.best'))+' <em>★ '+bestStars+'</em>'+rows+'<p>'+safeText(uiText('night.again'))+'</p>',uiText('night.return',{n:8}))
 }
 function pauseNight(){
  resetSticks();
  if(phase==='paused')return start();
  if(phase!=='live')return;
  soundtrack.night(false);phase='paused';held={};panel(uiText('night.paused'),safeText(uiText('night.pauseBody')),interfaceText.resume)
 }
 function exit(){
  if(state!=='night')return;
  if(pending)clockDelay+=performance.now()-saved;
  soundtrack.night(false);$('night').hidden=true;held={};phase='idle';state='run';bayLocked=true;show();notify(uiText('night.backAtTheObservatory'))
 }
 function keyNight(e,on){
  let k=e.key.toLowerCase();k=inputs[k]||k;
  if(!['w','s','a','d','brake','p','escape','enter'].includes(k))return;
  if(k==='enter'&&e.target?.tagName==='BUTTON')return;
  e.preventDefault();
  if(on&&!e.repeat){
   if(k==='escape'){if(phase==='live')pauseNight();else exit();return}
   if(k==='p'){pauseNight();return}
   if(k==='brake'||k==='enter'){if(phase==='live')record();else start();return}
  }
  if(phase==='live')held[k]=on
 }
 function frame(dt){
  if(phase==='done'){
   returnIn-=dt;
   if(returnIn<=0)return exit();
   $('nightGo').textContent=uiText('night.return',{n:Math.ceil(returnIn)});
   return
  }
  if(phase!=='live')return;
  let remaining=min(dt,length-time);
  while(remaining>1e-9){const step=min(1/90,remaining);advance(step);remaining-=step}
  if(time>=length-1e-8)finish();else draw()
 }
 $('nightGo').onclick=start;$('nightExit').onclick=$('backCart').onclick=exit;
 $('nPause').onclick=pauseNight;$('record').onclick=record;
 window.addEventListener('blur',()=>{if(state==='night'&&phase==='live')pauseNight()});
 window.addEventListener('resize',()=>{if(state==='night')draw()});
 return {enter,frame,keyNight,types}
})();

function initJobs(data){
 addTerrain(data);makeVIP(data);
 shopRoute=route;
 toyPickup=toys.clone();
 toyPickup.position.set(0,.02,0);
 toyPickup.rotation.y=PI+.35;
 gate.add(toyPickup);
 haul=data.bearing;
 const g=crossings[0];
 baseRoute=[[g.east-4*sin(g.heading),g.north-4*cos(g.heading)],[g.east,g.north],[374,-476],[377,-453],[379.6,-433],[381,-412],
  ...haul.slice(0,671).filter((_,i)=>i%4===0),[154,-78],[152.7,-76],[149,-59],...route];
 roadToBase=[...route.slice().reverse(),[149,-59],[152.7,-76],...haul.slice(674).filter((_,i)=>i%4===0),haul.at(-1)];
 [x,y]=baseRoute[0];h=camH=g.heading;
 for(let j=180;j<540;j+=4){const o=arrows[0][0].clone();scene.add(o);arrows.push([o,j])}

 circuit=Array.from({length:181},(_,i)=>polar(startAngle+i*TAU/180));
 const road=mesh(scene,new T.RingGeometry(55.9,62.6,160),new T.MeshLambertMaterial({color:0x958f7f,side:T.DoubleSide}),0,.12,0);
 road.rotation.x=-PI/2;
 for(let r of [56.2,62.3])mesh(scene,new T.RingGeometry(r-.07,r+.07,160),plain(0xffedbb),0,.134,0).rotation.x=-PI/2;
 cargo=group(scene);
 // Turned steel annulus, flat faces and a chamfered bore.
 const steel=new T.MeshPhongMaterial({color:0xa8b8c8,shininess:44,specular:0xe3edf8,side:T.DoubleSide});
 const profile=[[.34,-.175],[.37,-.21],[.671,-.21],[.715,-.166],[.715,.166],[.671,.21],[.37,.21],[.34,.175],[.34,-.175]];
 for(let j=1;j<profile.length;j++){
  const seg=profile.slice(j-1,j+1).map(([r,z])=>new T.Vector2(r,z));
  mesh(cargo,new T.LatheGeometry(seg,56),j===8?mat(0x475767):j===3||j===5?mat(0xe1e9ec):steel)
 }
 for(const r of [.397,.645])mesh(cargo,new T.TorusGeometry(r,.009,6,56),0x647887,0,.211,0).rotation.x=PI/2;
 for(const y of [-.116,.116])mesh(cargo,new T.TorusGeometry(.715,.01,6,56),0x596879,0,y,0).rotation.x=PI/2;
 birdZone=group(scene);falcon=group(birdZone);
 const slate=0x435a73,hood=0x172435,cream=0xfff0ce,barred=0x464453,yellow=0xffbd2b;
 const torso=group(falcon),head=group(torso,0,.14,-.433);
 falcon.userData.torso=torso;falcon.userData.head=head;
 oval(torso,slate,0,.02,.013,.242,.246,.575);
 oval(torso,cream,0,-.072,-.09,.221,.215,.445);
 // Broken crossbars across the pale lower breast and flanks.
 for(let k=0;k<9;k++){
  const z=-.275+k*.062,R=Math.sqrt(1-((z+.09)/.445)**2);
  for(const j of [-1,1]){
   const curve=[];
   for(let m=0;m<=6;m++){
    const a=.04+m*.25;
    curve.push(V(j*.222*R*sin(a),-.072-.217*R*cos(a),z+.012*sin(a*4)))
   }
   mesh(torso,new T.TubeGeometry(new T.CatmullRomCurve3(curve),8,.009,5,false),barred)
  }
 }
 oval(head,cream,0,-.053,-.003,.207,.226,.221);
 oval(head,hood,0,.065,.026,.223,.188,.219);
 oval(head,hood,0,.018,.135,.214,.211,.146);
 // Taper the mandible to a downturned dark tip, with a golden cere.
 oval(head,yellow,0,.003,-.211,.102,.065,.066);
 const bill=new T.CatmullRomCurve3([V(0,.018,-.233),V(0,.007,-.292),V(0,-.025,-.335),V(0,-.107,-.343)]);
 const beak=new T.TubeGeometry(bill,12,.061,12,false),pos=beak.attributes.position;
 for(let k=0;k<=12;k++){
  const center=bill.getPointAt(k/12),f=1-.976*(k/12)**1.24;
  for(let m=0;m<=12;m++){
   const j=k*13+m,d=V().fromBufferAttribute(pos,j).sub(center).multiplyScalar(f).add(center);
   pos.setXYZ(j,d.x,d.y,d.z)
  }
 }
 beak.computeVertexNormals();mesh(head,beak,0x293043);
 for(const j of [-1,1]){
  oval(head,cream,j*.162,-.053,.005,.06,.125,.117);
  oval(head,hood,j*.164,-.059,-.105,.049,.137,.052).rotation.x=-.12;
  oval(head,yellow,j*.167,.05,-.124,.055,.061,.055);
  oval(head,0x0e1520,j*.188,.051,-.145,.042,.049,.044);
  oval(head,plain(0xffffff),j*.206,.067,-.179,.011,.011,.009);
  const wing=group(torso,j*.145,.086,-.071);wings.push([wing,j]);
  for(let k=0;k<9;k++){
   const feather=oval(wing,k<4?slate:k<7?0x30455e:hood,j*(.123+.135*k),0,.019*k+.005*k*k,.258,.043,.314-.026*k);
   feather.rotation.y=j*.41;
   if(k<6)oval(wing,0x5b7186,j*(.14+.13*k),.037,-.075+.023*k,.126,.033,.138)
  }
  const foot=group(falcon,j*.106,-.31,-.052);
  bar(falcon,yellow,V(j*.098,-.13,.066),foot.position,.026);
  for(let k=-1;k<2;k++)bar(foot,yellow,V(0,0,0),V(k*.043,-.015,-.097),.014)
 }
 for(let k=-2;k<=2;k++){
  oval(torso,slate,k*.063,.018,.551,.062,.036,.349);
  for(let m=0;m<4;m++)box(torso,hood,k*.063,.05,.528+m*.087,.067,.012,.028)
 }
 for(let k=0;k<6;k++){
  const [a,b]=polar(startAngle+k*PI/3,61.9),post=group(birdZone,a,0,-b);
  posts.push(post);post.rotation.y=startAngle+k*PI/3;
  box(post,0x765136,0,1.02,0,.225,2.04,.225);
  box(post,0xb18656,0,2.07,0,.37,.19,1.55);
  for(let j of [-1,1])box(post,0xffd548,0,2.08,j*.63,.38,.204,.14)
 }
 nests=group(lovell);
 for(let k=0;k<12;k++){
  let sign=k<6?1:-1,offset=k%6-2.5;
  const p=group(nests,sign*16.33+offset*1.21,34.98,-sign*44.86+offset*.44);
  bar(nests,0xf2efe2,p.position.clone().add(V(0,-.43,0)),p.position.clone().add(V(-sign*.87,-.43,sign*2.45)),.12);
  p.rotation.y=k*TAU/12;
  oval(p,0x8a94a1,0,0,0,.29,.33,.47);oval(p,0x3e5e66,0,.3,-.25,.201,.22,.225);
  oval(p,0xf1b233,0,.3,-.46,.08,.06,.113);
  for(let j of [-1,1])oval(p,0x495465,j*.228,.04,.09,.112,.223,.396);
  oval(p,0x83633e,0,-.31,0,.81,.14,.73)
 }
 for(let i=0;i<5;i++){
  const root=group(birdZone),ball=oval(root,plain(0xffffe8),0,0,0,.18,.38,.18);
  const alert=mesh(root,new T.RingGeometry(1.28,1.56,32),plain(0xf33922),0,.09,0);alert.rotation.x=-PI/2;
  const stain=group(root);
  for(let k=0;k<7;k++)oval(stain,plain(0xfffbea),.39*cos(k),.053,.39*sin(k),.29,.036,.32);
  drops.push({root,ball,alert,stain,t:-10})
 }
 firstLabel=gate.userData.marker.children.find(o=>o.material?.map);
 navLabel=label(gate.userData.marker,'',1.45,.5,0,0,.115,'#ffc52d','#182e40',108);
 shuttle=truck.clone();scene.add(shuttle);
 shuttleWheels=truckAxles.map(w=>shuttle.children[truck.children.indexOf(w)]);
 const plate=shuttle.children.find(o=>o.material?.map&&o.position.y<1);
 if(plate)plate.visible=false;
 label(shuttle,'JB  24',.565,.149,0,.658,2.59,'#ffd347','#122432',98);
 box(shuttle,0x00a4a0,0,1.38,2.542,1.99,.09,.089);
 shuttlePath=new T.CatmullRomCurve3(data.shuttle.filter((_,i)=>i%4===0).map(([a,b])=>V(a,0,-b)),true);
 shuttlePath.arcLengthDivisions=65536;shuttlePath.updateArcLengths();
 [secondTruck,extraAxles]=duplicateCab(truck,truckAxles);
 [secondShuttle,extraWheels]=duplicateCab(shuttle,shuttleWheels);
 positionTruck();
 try{started=(+localStorage.getItem('jb-started')||0)|((1<<clamp(+localStorage.getItem('jb-unlocked')||0,0,3))-1)}catch{}
}
function polar(angle,r=rad){return [r*cos(angle),r*sin(angle)]}
function shuttleAt(s){
 let u=s/shuttlePath.getLength()%1,p=shuttlePath.getPointAt(u),d=shuttlePath.getTangentAt(u);
 return {east:p.x,north:-p.z,heading:atan2(d.x,-d.z)}
}
// Survey paths include smooth leftward passing bends at the two meeting areas.
function runShuttle(){
 if(!shuttle)return;
 const s=110+trafficTime*24*MPH;
 shuttlePose=shuttleAt(s);const a=shuttleAt(s+.32),b=shuttleAt(s-.32);alignCab(shuttle,shuttlePose,[a.east,a.north],[b.east,b.north],.073);
 for(let w of shuttleWheels)w.rotation.x=-s/.405;
 const q=s+shuttlePath.getLength()/2,c=shuttleAt(q+.32),d=shuttleAt(q-.32);
 expressPose=shuttleAt(q);alignCab(secondShuttle,expressPose,[c.east,c.north],[d.east,d.north],.073);
 for(let w of extraWheels)w.rotation.x=-q/.405
}
function setTarget(p,name){
 target=p;gate.position.set(p[0],.19,-p[1]);
 $('place').textContent=name;
 if(!navLabel)return;
 firstLabel.visible=level===0&&toysAboard;navLabel.visible=!firstLabel.visible;
 const txt=level===0?uiText('signs.load'):level===3?(deposited?uiText('signs.park'):goalKey==='skip'?uiText('signs.skip'):uiText('signs.get')):level===1?(loaded?uiText('signs.base'):uiText('signs.load')):(landed?uiText('signs.here'):uiText('signs.next'));
 if(navLabel.name!==txt){
  navLabel.name=txt;let tex=navLabel.material.map,ctx=tex.image.getContext('2d');
  ctx.fillStyle='#ffc52d';ctx.fillRect(0,0,512,tex.image.height);ctx.fillStyle='#182e40';ctx.fillText(txt,256,tex.image.height/2);
  tex.needsUpdate=true;renderer.tex?.delete(tex)
 }
}
function navigate(path){
 route=path;
 const curve=new T.CatmullRomCurve3(path.map(([a,b])=>V(a,.139,-b)));
 curve.arcLengthDivisions=4000;points=curve.getSpacedPoints(path===circuit?180:min(540,max(32,Math.round(curve.getLength()/1.9))));routeLength=curve.getLength();
 for(let [o,j] of arrows){
  if(j>=points.length-1){o.visible=false;continue}
  let p=points[j],d=points[j+1].clone().sub(p);
  o.position.set(p.x,.173,p.z);o.rotation.y=atan2(-d.x,-d.z)
 }
 locate()
}
function chasePath(){
 const edge=(a,b)=>vip.edges.find(([i,j])=>a===i&&b===j)[2];
 const fork=edge('fork','ska');
 const path=[[149.9,-55],[149,-61],[151,-71],[157,-77.6],...fork.slice(1,-2),[191,-150],[180,-161],[158,-169],[125,-187],[98,-178],[64,-163],[49,-151],[52,-129],[57,-103],[54,-78],[42,-55],
 ...Array.from({length:66},(_,i)=>polar(-.96-i*(2*TAU-1.22)/65)),[57,-21],...edge('lovell','fork').slice(1),...fork.slice(1),...edge('ska','work').slice(1),...edge('work','green').slice(1,59),
 [295,-307],[314,-310],[328,-302],[331,-285],[335,-268],[344,-260],[365,-260.9],[378,-260.7],[382,-249],...vip.track.slice(1)];
 const curve=new T.CatmullRomCurve3(path.map(([X,Y])=>V(X,0,-Y)));curve.arcLengthDivisions=10000;
 const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()*2));
 let d=0,t=0,arr=[];
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[min(i+1,pts.length-1)].clone().sub(pts[max(0,i-1)]).normalize();
  let shift=(i>2135&&i<2500?.3:i>3610?.38:.72)*(1.35*sin(i*.069)+.63*sin(i*.119+1.4)+.44*cos(i*.043))*min(i/25,(pts.length-1-i)/24,1);
  const X=a.x+b.z*shift,Y=-a.z+b.x*shift;
  const cap=(surfaceAt(X,Y)-2)*MPH;
  if(i){
   const prev=arr[arr.length-1],length=hypot(X-prev.X,Y-prev.Y);
   // Resolve changes in surface along each half-metre segment.
   const n=Math.ceil(length/.05);
   for(let k=1;k<=n;k++){
    const u=(k-.5)/n;
    const speed=(surfaceAt(prev.X+(X-prev.X)*u,prev.Y+(Y-prev.Y)*u)-2)*MPH;
    d+=length/n;t+=length/n/speed;
    if(k<n&&speed!==(surfaceAt(prev.X+(X-prev.X)*(k+.5)/n,prev.Y+(Y-prev.Y)*(k+.5)/n)-2)*MPH)
     arr.push({X:prev.X+(X-prev.X)*k/n,Y:prev.Y+(Y-prev.Y)*k/n,d,t,cap:speed})
   }
  }
  arr.push({X,Y,t,d,cap})
 }
 return arr
}
// Mission 05. Sample the waypoints by distance and build a surface-dependent clock.
let getaway,captureArc,professor,redWheels,professors,trail,heldFor=0,chasePilot=0;
let chaseDelay=0,previousChaseTime=0;
const radiusRed=8,lead=16,profNames=['Prof. Moss','Prof. Bell','Prof. Ray'];
const chasing=()=>level===4&&!touring;
function buildRed(){
 getaway=group(scene);
 // clone() carries the live player world transform. The chase root alone owns X and Z.
 const p=professor=cart.clone();p.position.set(0,0,0);p.rotation.set(0,0,0);getaway.add(p);
 redWheels=wheels.slice(0,4).map(w=>p.children[cart.children.indexOf(w)]);
 for(const child of [driver,mug,toys])p.children[cart.children.indexOf(child)].visible=false;
 p.traverse(o=>{
  if(!o.material)return;
  if(o.material.map){o.visible=false;return}
  const c=o.material.color.getHex();
  if([0x009891,0x2cd2bc,0xffb427,0xffcf4d].includes(c))o.material=mat(c===0x009891?0xe01320:0xff2933)
 });
 label(p,uiText('signs.prof'),.61,.175,0,.67,1.285,'#ffca3f','#192837',112);
 box(p,0x273647,0,1.37,.91,.87,.38,.52);
 for(let k of [-1,1])box(p,0xedb139,k*.31,1.37,.91,.055,.395,.55);
 cyl(p,0x79dbe4,0,1.59,.9,.16,.09);
 label(p,'RX–5',.42,.13,0,1.38,1.18,'#152436','#98ffff',107);
 // Seated lower bodies remain planted while the upper body turns to throw.
 const ink=0x18233a,shirt=0xfff3d9;
 bar(p,ink,V(-.22,1.03,-.58),V(-.22,1.31,-.398),.024);
 mesh(p,new T.TorusGeometry(.179,.018,8,24),ink,-.22,1.31,-.398).rotation.x=-.55;
 professors=profNames.map((_,i)=>{
  const seat=group(p,-.22,.97,0),o=group(seat);
  seat.userData.upper=o;
  const skin=[0xab6641,0xf0b890,0x87533f][i],coat=[0x008584,0x653189,0xf19822][i],hair=[0x382739,0xbe6042,0x343546][i];
  const trim=[0x04595e,0x462457,0xac501e][i],tie=[0xffae38,0x73dad7,0x194797][i];
  const taper=(c,top,base,y,h,depth)=>{const m=mesh(o,new T.CylinderGeometry(top,base,h,12),c,0,y,0);m.scale.z=depth};
  taper(coat,.211,.164,.312,.322,.68);
  taper(coat,.164,.185,.14,.084,.68);
  cyl(o,skin,0,.505,0,.075,.114);
  box(o,shirt,0,.404,-.12,.136,.157,.032);
  bar(o,tie,V(0,.459,-.147),V(0,.335,-.133),.023);
  for(let j=0;j<3;j++)oval(o,0xffce70,0,.28-.053*j,-.13,.012,.012,.01);
  oval(o,skin,0,.717,-.013,.183,.213,.175);
  oval(o,hair,0,.787,.063,.193,.179,.153);
  oval(o,hair,0,.862,.003,.194,.101,.175);
  oval(o,skin,0,.695,-.189,.026,.033,.031);
  oval(o,i===1?0xa93244:0x582d32,0,.632,-.173,.048,.012,.01);
  for(let k of [-1,1]){
   const thigh=V(.099*k,.071,-.011),knee=V(.117*k,.063,-.372),foot=V(.117*k,-.196,-.438);
   bar(seat,ink,thigh,knee,.079);bar(seat,ink,knee,foot,.066);
   oval(seat,ink,...knee,.079,.075,.077);box(seat,0x362c32,foot.x,-.214,-.458,.135,.087,.179);
   const arm=V(.192*k,.404,0),elbow=V(.238*k,.263,-.159),fist=V(.177*k,.347,-.393);
   bar(o,coat,arm,elbow,.072);oval(o,coat,...arm,.074,.072,.076);
   oval(o,coat,...elbow,.07,.07,.07);bar(o,coat,elbow,fist,.061);
   bar(o,shirt,elbow.clone().lerp(fist,.72),elbow.clone().lerp(fist,.82),.063);
   oval(o,skin,...fist,.06,.061,.062);oval(o,skin,.143*k,.38,-.369,.03,.037,.029);
   bar(o,trim,V(.122*k,.468,-.112),V(.016*k,.313,-.128),.028);
   oval(o,skin,.18*k,.715,0,.031,.047,.035);
   oval(o,ink,.071*k,.725,-.179,.018,.026,.012);
   bar(o,hair,V(.041*k,.776,-.175),V(.097*k,.785,-.153),.01);
   if(i!==1)mesh(o,new T.TorusGeometry(.056,.009,6,20),ink,k*.073,.724,-.194);
   if(i===1){
    oval(o,hair,.164*k,.711,.075,.065,.194,.125);
    oval(o,0xffcc58,.194*k,.663,-.033,.017,.029,.018)
   }
  }
  if(i!==1)box(o,ink,0,.735,-.195,.043,.014,.014);
  if(i===0){cyl(o,0x294347,0,.913,0,.254,.027);cyl(o,0x328983,0,.971,0,.176,.105);cyl(o,ink,0,.94,0,.179,.026)}
  if(i===1){
   oval(o,hair,.064,.898,.132,.111,.113,.114);
   oval(o,hair,-.058,.85,-.108,.136,.052,.072).rotation.z=.26;
   mesh(o,new T.TorusGeometry(.18,.016,6,24,PI),0xffc94e,0,.769,-.062)
  }
  if(i===2){
   oval(o,0x194797,.034,.931,.006,.226,.086,.191).rotation.z=-.17;
   oval(o,0x473139,0,.577,-.108,.121,.069,.065);
   for(let k of [-1,1])oval(o,0x473139,k*.043,.655,-.18,.052,.017,.019).rotation.z=-k*.21
  }
  return seat
 });
 const edge=mesh(getaway,new T.RingGeometry(radiusRed-.38,radiusRed,96),plain(0xff172b));edge.rotation.x=-PI/2;
 const fill=mesh(getaway,new T.CircleGeometry(radiusRed-.38,72),new T.MeshBasicMaterial({color:0xff1026,opacity:.15,transparent:true,depthWrite:false}));fill.rotation.x=-PI/2;
 captureArc=mesh(getaway,new T.RingGeometry(radiusRed-.87,radiusRed-.43,120),plain(0xffeb88),0,.02,0);
 captureArc.rotation.x=-PI/2;
 getaway.visible=false
}
// Professor's cast-offs. One reusable mesh per type, clocked in mission seconds.
const relicNames=['Floppy disk','Tape reel','Fax machine','CRT monitor','Vacuum tube'];
let relics=[],throwQueue=[],nextThrow=Infinity,slowUntil=0,hitName='';
function makeRelic(i){
 const root=group(scene),body=group(root),ink=0x142433,silver=0xafbcc5,ivory=0xf1e5c4,amber=0xffad27;
 const r=[.39,.44,.5,.52,.32][i],floor=[.12,.14,.33,.43,.2][i];
 const wheel=(c,z,R,d)=>{const o=cyl(body,c,0,0,z,R,d,28);o.rotation.x=PI/2};
 if(i===0){
  box(body,0x234d9a,0,0,0,.82,.83,.084);
  for(const s of [-1,1]){
   box(body,ivory,0,-.139,s*.044,.647,.395,.01);
   for(let j=0;j<3;j++)box(body,j?0x7798ad:0xe15330,0,-.03-j*.092,s*.052,.57,j?.014:.057,.01);
   box(body,silver,0,.28,s*.047,.46,.262,.014);
   box(body,ink,.099,.288,s*.058,.093,.208,.012)
  }
 }else if(i===1){
  wheel(0x522d2c,0,.358,.163);
  for(const s of [-1,1]){
   wheel(silver,s*.097,.445,.041);wheel(ink,s*.122,.091,.016);
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    cyl(body,0x442830,.27*cos(a),.27*sin(a),s*.122,.096,.014).rotation.x=PI/2
   }
  }
 }else if(i===2){
  box(body,ivory,0,-.127,0,1.05,.39,.75);
  box(body,0x465161,0,.08,.151,.86,.09,.387).rotation.x=.24;
  box(body,ink,-.436,.128,-.048,.171,.166,.71);
  for(const z of [-.33,.23])box(body,ink,-.436,.12,z,.224,.217,.187);
  box(body,0xffffff,.05,.321,-.173,.614,.629,.024).rotation.x=-.26;
  for(let j=0;j<4;j++)box(body,0x4b5660,.04,.54-j*.068,-.214+j*.018,.45,.023,.012);
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)box(body,b===2&&a===2?0xfb5830:ivory,.085+a*.088,.152-b*.021,.072+b*.087,.064,.045,.061);
  box(body,0x7ad6aa,-.156,.148,.135,.23,.039,.1);
  box(body,ink,0,-.11,.38,.71,.084,.018)
 }else if(i===3){
  box(body,ivory,0,.028,.151,.966,.754,.452);
  box(body,0xb0a584,0,.041,-.209,.72,.625,.42);
  box(body,ink,0,.065,.386,.836,.563,.032);
  oval(body,0x1d5355,0,.065,.403,.394,.262,.055);
  for(let k=0;k<3;k++)box(body,plain(0x7ee6b1),-.11,.173-k*.078,.46,.31-k*.065,.016,.009);
  box(body,0x556052,0,-.379,0,.64,.101,.496);
  box(body,plain(0x8bff5a),.339,-.274,.385,.052,.032,.028);
  for(let s of [-1,1])for(let j=0;j<5;j++)box(body,ink,.485*s,.206-j*.05,.114,.012,.017,.237)
 }else{
  oval(body,new T.MeshLambertMaterial({color:0xabeeff,transparent:true,opacity:.38,depthWrite:false}),0,.089,0,.221,.441,.221);
  cyl(body,ink,0,-.257,0,.208,.191);cyl(body,silver,0,-.177,0,.216,.063);
  for(let k=-1;k<=1;k++)cyl(body,amber,k*.103,-.423,0,.022,.155);
  cyl(body,plain(0xff751f),0,.106,0,.079,.425);
  for(let j=0;j<6;j++)cyl(body,silver,0,-.061+j*.06,0,.142,.023);
  oval(body,0xb9f4ff,0,.53,0,.05,.075,.05)
 }
 const halo=mesh(root,new T.RingGeometry(.67,.797,36),plain(amber));halo.rotation.x=-PI/2;
 const shade=mesh(root,new T.CircleGeometry(.63,30),new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.34,depthWrite:false}),0,-.003,0);shade.rotation.x=-PI/2;
 root.visible=false;
 return {root,body,halo,r,floor,i}
}
function clearRelics(){
 for(const o of relics)o.root.visible=false;
 nextThrow=Infinity;throwQueue=[];slowUntil=0;hitName='';
 $('impactTime').hidden=true
}
function scheduleThrow(){nextThrow=elapsed+10+5*Math.random()}
function throwRelic(lo){
 // Shuffle in groups of five. Keep at least two throws between reuses.
 if(!throwQueue.length){
  throwQueue=[0,1,2,3,4];
  for(let j=4;j>0;j--){const k=Math.floor(Math.random()*(j+1));[throwQueue[k],throwQueue[j]]=[throwQueue[j],throwQueue[k]]}
  throwQueue.sort((a,b)=>Number(relics[a].root.visible)-Number(relics[b].root.visible))
 }
 const o=relics[throwQueue.shift()],p=trail[max(0,lo-17)];
 const a=professor.rotation.y;
 o.x=target[0]+1.52*sin(a);o.y=target[1]-1.52*cos(a);
 o.dx=p.X-o.x;o.dy=p.Y-o.y;o.yaw=a;o.born=elapsed;o.root.visible=true;
 if(range(o.x,o.y)<38){beep(410,.085);notify(uiText('driving.watch',{item:relicNames[o.i]}))}
 scheduleThrow()
}
function updateRelics(lo){
 if(elapsed>=nextThrow)throwRelic(lo);
 const wind=clamp(1-(nextThrow-elapsed)/.65,0,1);
 professors[chasePilot].userData.upper.rotation.y=wind*1.63;
 for(const o of relics){
  if(!o.root.visible)continue;
  const age=elapsed-o.born;
  if(age>=22){o.root.visible=false;continue}
  const u=min(age/1.13,1),s=min(1,age/1.52),slide=u+.105*max(0,s*1.52-1.13);
  const X=o.x+slide*o.dx,Y=o.y+slide*o.dy;
  const height=(1-u)*1.69+u*o.floor+8.2*u*(1-u)+.315*sin(PI*clamp((age-1.13)/.39,0,1));
  o.root.position.set(X,.19,-Y);o.body.position.y=height;
  o.body.rotation.set((s-1)*TAU+(o.i===4||o.i<2?1.39:0)*s,o.yaw+(s-1)*TAU,.26*sin(PI*s),'YXZ');
  o.halo.visible=age<20||sin(age*17)>0;
  o.halo.scale.setScalar(1+.085*sin(age*10));
  if(state!=='run'||height-o.r>2.27)continue;
  // Circle against the player's oriented cart footprint, including the roof.
  const dx=X-x,dy=Y-y;
  const across=max(0,abs(dx*cos(h)-dy*sin(h))-.85);
  const along=max(0,abs(dx*sin(h)+dy*cos(h))-1.31);
  if(across*across+along*along>o.r*o.r)continue;
  o.root.visible=false;
  if(elapsed>=slowUntil)v*=.5;
  slowUntil=elapsed+3;hitName=relicNames[o.i];toastT=0;
  beep(157,.17);beep(92,.22,.09)
 }
}
function chaseReady(){
 if(!relics.length)relics=relicNames.map((_,i)=>makeRelic(i));
 scheduleThrow();
 if(!trail)trail=chasePath();
 if(!getaway)buildRed();
 limit=trail[trail.length-1].t-lead;
 chasePilot=Math.floor(Math.random()*3);
 professors.forEach((o,i)=>o.visible=i===chasePilot);
 // Start the two truck loops in a repeatable clear window. Preserve remaining tea.
 const teaLeft=max(0,teaUntil-trafficTime);
 trafficTime=47;teaUntil=trafficTime+teaLeft;positionTruck();
 heldFor=chaseDelay=previousChaseTime=0;getaway.visible=true;
 navigate(trail.filter((_,i)=>i%10===0).map(p=>[p.X,p.Y]));
 gate.visible=false;moveProfessor(0)
}
function moveProfessor(dt){
 const advance=max(0,elapsed-previousChaseTime);previousChaseTime=elapsed;
 const t=elapsed+lead-chaseDelay;
 let lo=0,hi=trail.length-1;
 while(hi-lo>1){let m=(lo+hi)>>1;if(trail[m].t>t)hi=m;else lo=m}
 const a=trail[lo],b=trail[hi],u=clamp((t-a.t)/(b.t-a.t),0,1);
 const X=a.X+(b.X-a.X)*u,Y=a.Y+(b.Y-a.Y)*u;
 const back=trail[max(0,lo-2)],front=trail[min(trail.length-1,hi+2)];
 const heading=atan2(front.X-back.X,front.Y-back.Y);
 const px=getaway.position.x,py=-getaway.position.z;
 // Use the same footprint and obstacle tests as the driver. Never skip a collision
 // when the frame rate drops. A blocked cart waits at its last valid position.
 if(advance>0){
  const steps=max(1,Math.ceil(hypot(X-px,Y-py)/.17));
  for(let k=1;k<=steps;k++){
   const U=px+(X-px)*k/steps,W=py+(Y-py)*k/steps;
   if(cartBlock(U,W,px,py,heading,true)||inPond(U,W)||
     (state==='run'&&range(U,W)<2.37&&range(U,W)<range(px,py))){
    chaseDelay+=advance;limit+=advance;
    updateRelics(lo);captureCheck(dt);return
   }
  }
 }
 getaway.position.set(X,.21,-Y);target=[getaway.position.x,-getaway.position.z];
 const bounce=b.cap<23*MPH?1:0;
 professor.rotation.set(.035*bounce*cos(4*b.d),-heading,.038*bounce*sin(3*b.d),'YXZ');
 professor.position.set(0,-.06+bounce*(.065*sin(4*b.d)+.028*sin(9*b.d)),0);
 for(const w of redWheels)w.rotation.x=-b.d/.33;
 professors[chasePilot].userData.upper.rotation.z=.09*sin(b.d*.16);
 if(state==='run'||state==='rescue')updateRelics(lo);
 captureCheck(dt)
}
function captureCheck(dt){
 heldFor=dt>0&&range(getaway.position.x,-getaway.position.z)<=radiusRed?heldFor+dt:0;
 captureArc.visible=heldFor>0;
 captureArc.geometry.setDrawRange(0,6*Math.floor(120*min(1,heldFor/3)));
 if(heldFor>=3-1e-8)complete()
}
function escaped(){lose(uiText('driving.theProfessorGotAway'),uiText('driving.theRedCartReachedBlackett'))}
// Disable for release to restore sequential unlocks and progress writes.
const TEST_ALL_MISSIONS=true;
const availableJob=i=>TEST_ALL_MISSIONS||!!(started&(1<<i));
let started=0,returnState,menuAt;
function refreshMenu(){
 for(let i=0;i<missions.length;i++){
  const seen=availableJob(i);
  $('job'+i).hidden=$('again'+i).hidden=!seen
 }
 $('select').hidden=!started&&!TEST_ALL_MISSIONS;$('history').hidden=!started&&!TEST_ALL_MISSIONS
}
function closeList(){
 resetSticks();
 if(state!=='replays')return;
 $('replays').hidden=true;$('history').setAttribute('aria-expanded','false');
 state=returnState;last=performance.now();if(pending)clockDelay+=last-menuAt;
 keys={}
}
$('history').onclick=()=>{
 if(state==='replays')return closeList();
 if(!['run','ready'].includes(state))return;
 resetSticks();returnState=state;menuAt=performance.now();state='replays';keys={};
 if(gain)gain.gain.value=0;
 refreshMenu();$('replays').hidden=false;$('history').setAttribute('aria-expanded','true')
};
window.addEventListener('pointerdown',e=>{
 if(state==='replays'&&!$('replays').contains(e.target)&&!$('history').contains(e.target))closeList()
});
for(let i=0;i<missions.length;i++)$('again'+i).onclick=()=>{closeList();requestJob(i)};
function quickGame(game){
 if(!TEST_ALL_MISSIONS||state!=='replays')return;
 closeList();
 if(!canObserve())instantFree();
 game.enter()
}
$('playNight').onclick=()=>quickGame(night);
$('playRepairs').onclick=()=>quickGame(workshop);
function clearVIP(){
 if(guest)guest.visible=false;
 clearRelics();
 if(getaway)getaway.visible=false;
 if(!missionSet)return;
 missionSet.visible=false;dusk(0);
 for(const j of junk)missionSet.add(j.obj)
}
function setMission(){
 clearVIP();
 const icon=missions[level][5];limit=missions[level][2];
 $('badge').innerHTML=level?icon:alienIcon;
 refreshMenu();loaded=limiter=false;reason='';nextHorn=0;fallTime=0;
 toysAboard=toys.visible=false;toyPickup.visible=level===0;cargo.visible=level===1;nests.visible=birdZone.visible=level===2;
 $('splat').hidden=true;$('wait').hidden=true;$('limiter').hidden=true;
 ring.material.color.setHex(0xffcf34);gate.children[1].material.color.setHex(0xffdb43);
 exposure=0;entered=across(crossings[0],x,y)[1]>=0;
 if(level===4)chaseReady();
 if(level===3)startVIP();
 if(level===0){
  if(!entered)navigate(baseRoute.slice(0,1-shopRoute.length));
  else siteDirections('control');
  setTarget(vip.nodes.control,uiText('driving.observatoryEntrance'))
 }
 if(level===1){
  workshopRoute();setTarget(haul[pickupIndex()],uiText('driving.telescopeWorkshop'));
  cargo.position.set(target[0],.38,-target[1]);cargo.rotation.set(0,.68,0)
 }
 if(level===2){
  // Reset both actors, including when accepting a replay far from the dish.
  [x,y]=polar(startAngle);h=camH=-startAngle-PI/2;
  resetTea();ground();navigate(circuit);nextDrop=2.5;
  for(let d of drops){d.t=-10;d.root.visible=false}
  updateBird(0)
 }
}
function workshopRoute(){
 const south=y< -329&&x>350;
 const k=6+Math.ceil(pickupIndex()/4);
 const approach=south?baseRoute.slice(0,k):baseRoute.slice(k).reverse();
 navigate([...approach,haul[pickupIndex()]])
}
function pickupIndex(){return haul.findIndex(([a,b])=>b>-330&&a<358)}
const alienIcon=$('badge').innerHTML;
function requestJob(n){if(n>=0&&n<missions.length&&availableJob(n)){level=n;briefing()}}
for(let i=0;i<missions.length;i++)$('job'+i).onclick=()=>requestJob(i);
$('limiter').onclick=()=>{if(state==='run'&&loaded){limiter=!limiter;beep(limiter?700:380)}};
let playerReady=false,player=uiText('driving.driver'),pending=false,stageOnAccept=false,driveAt=0;
function welcome(){
 briefing();state='welcome';$('radio').hidden=true;$('cover').hidden=false;
 $('menu').hidden=true;$('welcome').hidden=false;$('coverId').textContent=uiText('signs.welcomeCart');
 $('heading').textContent=uiText('driving.jodrellBankMissionControl');
 $('copy').textContent=interfaceText.welcome;
 $('driverName').focus()
}
// Embedded game previews can run scripts while blocking form submissions.
function switchRadio(){
 if(state!=='welcome')return;
 const name=$('driverName').value.trim();
 if(!name){$('nameError').hidden=false;$('driverName').focus();return}
 player=name;playerReady=true;
 $('welcome').hidden=true;
 instantFree();setupAudio();beep(820,.085);
 scheduleCall(0);
}
$('switchRadio').onclick=switchRadio;
$('driverName').oninput=()=>{$('nameError').hidden=true};
$('driverName').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault();if(!e.repeat)switchRadio()
 }
};
function roam(){
 if(state!=='standby')return;
 touring={east:x,north:y,heading:h,loop:true,name:uiText('driving.betweenCalls')};
 loaded=limiter=false;toys.visible=cargo.visible=birdZone.visible=nests.visible=false;
 state='run';v=steer=0;show()
}
$('roam').onclick=roam;
let queuedLevel=0,pauseAt=0;
function scheduleCall(job){
 queuedLevel=job;pending=true;clockDelay=performance.now()+30000
}
function changeover(){
 if(!pending||state==='paused')return;
 const time=performance.now();
 if(time>=clockDelay){
  pending=false;level=queuedLevel;
  stageOnAccept=true;state='brief';keys={};if(gain)gain.gain.value=0;
  callText();$('cover').hidden=true;$('ui').style.visibility='hidden';$('radio').hidden=false;
  $('accept').focus();beep(820,.085);beep(820,.085,.155);return
 }
 if(time>=driveAt)roam()
}
function callText(){
 if(playerReady&&!TEST_ALL_MISSIONS){started|=1<<level;try{localStorage.setItem('jb-started',started)}catch{}refreshMenu()}
 const [who,title,duration,message,tip,icon]=missions[level];
 if(level===4&&!trail)trail=chasePath();
 const secs=level===4?Math.ceil(trail[trail.length-1].t-lead):duration;
 $('caller').textContent=fillTextFields(who);$('callTitle').textContent=title;
 $('jobId').textContent=uiText('driving.brief',{n:level+1,seconds:secs});
 $('message').textContent=uiText('driving.radio',{message:fillTextFields(message)});
 $('tipText').textContent=fillTextFields(tip);$('tipIcon').textContent=icon;
 $('accept').textContent=interfaceText.accept
}
function complete(){
 state='won';if(gain)gain.gain.value=0;
 const values={time:elapsed.toFixed(1)};
 if(level===0){
  const record=!best||elapsed<best;
  if(record){best=elapsed;try{localStorage.setItem('jb-time-fenced',best)}catch{}}
  values.record=record?uiText('driving.newPersonalBest'):uiText('driving.best',{n:best.toFixed(1)})
 }
 if(level===4)values.professor=profNames[chasePilot];
 cover(fillTextFields(missions[level][6],values),fillTextFields(missions[level][7],values),false);
 beep(540);beep(760,.17,.16);beep(980,.25,.36);
 if(level<4){
  state='standby';driveAt=performance.now()+2800;scheduleCall(level+1);
  $('menu').hidden=true;$('roam').hidden=false;
 }else $('restart').textContent=uiText('driving.playAgain')
}
function lose(msg,why){
 reason=why;state='lost';beep(140,.45);
 cover(msg,why,false);$('restart').textContent=interfaceText.retry
}
function updateBird(dt){
 const period=birdPeriod,flight=21,leg=Math.floor(elapsed/period),phase=elapsed%period;
 landed=phase>=flight;let t=min(1,phase/flight);
 perchAngle=startAngle+(leg+1)*TAU/3;flightAngle=perchAngle-(1-t)*TAU/3+.31*sin(PI*t);
 const alt=sin(PI*t),[a,b]=polar(flightAngle,61.9-3.6*alt),[px,py]=polar(perchAngle,61.9);
 falcon.position.set(a,2.557+alt*(3.4+.62*sin(phase*2)), -b);
 const fold=clamp((phase-flight+1.3)/1.3,0,1);
 falcon.userData.torso.rotation.x=.71*fold;
 falcon.userData.head.rotation.set(-.58*fold,fold*.44*sin(phase*1.7),0);
 falcon.rotation.y=landed?flightAngle+PI:flightAngle;falcon.scale.setScalar(1.24);
 for(let [wing,j] of wings){
  wing.scale.set(1-.452*fold,1,1-.47*fold);
  wing.rotation.set(.13*fold,-j*1.48*fold,j*((1-fold)*(.26+.49*sin(phase*10))-.19*fold),'YXZ')
 }
 gate.userData.marker.position.y=landed?5.9:5.4;
 setTarget([px,py],landed?uiText('driving.captureAlt'):uiText('driving.nextPerch'));
 ring.material.color.setHex(landed?0x54ff87:0xffcf34);gate.children[1].material.color.copy(ring.material.color);
 if(!dt)return;
 if(route!==circuit&&hypot(x,y)<64)navigate(circuit);
 if(route===circuit&&hypot(x,y)>85)approachBase();
 if(route!==circuit)return;
 if(elapsed>=nextDrop){
  nextDrop=elapsed+2.3;
  let d=drops.find(q=>q.t<0);
  if(d){
   let angle=atan2(y,x)+v*cos(h+atan2(y,x))*1.48/rad;
   [d.x,d.y]=polar(angle,clamp(hypot(x,y),56.4,61.9));
   d.root.position.set(d.x,.159,-d.y);d.t=0;d.root.visible=true;beep(340,.06)
  }
 }
 for(let d of drops){
  if(d.t<0)continue;
  d.t+=dt;let z=13-4.9*d.t*d.t;
  d.ball.position.y=max(.05,z);d.ball.visible=d.alert.visible=z>0;d.stain.visible=z<=0;
  d.alert.scale.setScalar(1+.13*sin(d.t*17));
  if(z<=2.3&&z>=.03&&range(d.x,d.y)<1.51){
   state='splashed';v=steer=0;keys={};if(gain)gain.gain.value=0;
   splatEnd=performance.now()+2000;$('splat').hidden=false;
   beep(195,.09);beep(86,.18,.065);return
  }
  if(d.t>3.1){d.t=-1;d.root.visible=false}
 }
 if(landed&&range(px,py)<4.48)complete()
}
function updateMission(dt){
 if(touring)return;
 if(level===4){moveProfessor(dt);return}
 if(level===3){runVIP();return}
 if(level===0){
  if(!entered||range(...target)>=4.5||abs(v)>=.9)return;
  if(toysAboard){toys.visible=false;complete();return}
  toyPickup.visible=false;toysAboard=toys.visible=true;
  navigate(shopRoute);setTarget(vip.nodes.gift,uiText('driving.giftShop'));
  $('load').textContent=uiText('driving.toysAboard');notify(uiText('driving.toysLoadedHeadToThe'));
  beep(570);beep(920,.12,.1);return
 }
 if(level===2){updateBird(dt);return}
 if(!loaded&&range(...target)<4.5&&abs(v)<.9){
  loaded=true;navigate(haul.slice(pickupIndex()));setTarget(haul.at(-1),uiText('driving.lovellBase'));notify(uiText('driving.bearingLoadedLimitMph'));beep(740)
 }else if(loaded){
  spillLimit=rough?9:22;
  if(rough&&abs(v)>9*MPH){
   if(!exposure)beep(395,.13);
   exposure+=dt
  }else exposure=0;
  if((!rough&&abs(v)>22*MPH)||exposure>=3-1e-8){state='rolling';fallTime=0;keys={};beep(120,.4);return}
  if(range(...target)<4.5&&abs(v)<.9)complete()
 }
}
function bearingFrame(){
 if(!cargo||touring||level!==1||!loaded)return;
 const t=fallTime;
 cargo.position.set(x-(1.06+t*3.9)*sin(h),max(.38+.59*min(1,t*2.5),1.56-4.9*t*t),-y+(1.06+t*3.9)*cos(h));
 cargo.rotation.set(0,-h,0);cargo.rotateZ(min(1,t*2.5)*PI/2);cargo.rotateY(-t*6.2)
}

function briefing(){
 if(playerReady&&!stageOnAccept){
  pending=false;stageOnAccept=true;state='brief';keys={};if(gain)gain.gain.value=0;
  callText();$('cover').hidden=true;$('ui').style.visibility='hidden';$('radio').hidden=false;
  $('accept').focus();beep(820,.085);beep(820,.085,.155);return
 }
 pending=stageOnAccept=false;ground();bump=0;
 touring=null;state='brief';keys={};camH=h;
 v=steer=index=elapsed=near=toastT=previousMap=0;gate.visible=true;
 setMission();callText();$('menu').hidden=false;
 $('ui').style.visibility='hidden';$('cover').hidden=true;$('radio').hidden=false;
 $('accept').focus();
}
$('accept').onclick=()=>{
 if(state!=='brief')return;
 if(stageOnAccept)briefing();
 soundtrack.reset(level);
 $('radio').hidden=true;state='run';show();setupAudio();beep(520,.08);beep(895,.1,.11)
};

function car(){
 let p=cart=group(scene),black=0x142737,teal=0x009891,light=0x2cd2bc,gold=0xffb427,cream=0xfff1d3;
 box(p,black,0,.36,0,1.42,.23,2.49);box(p,teal,0,.58,0,1.54,.27,2.55);
 box(p,light,0,.82,-.91,1.55,.48,.75);box(p,teal,0,.87,.67,1.52,.58,1.12);
 box(p,light,0,1.13,.69,1.56,.12,1.14);box(p,black,0,.4,1.31,1.62,.18,.16);
 box(p,cream,0,.815,1.25,1.54,.135,.028);
 label(p,'JB  01',.54,.155,0,.67,1.28,'#ffce43','#122432',127);
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   let o=group(p,i*.736,.328,j*.855);wheels.push(o);
   for(let [c,r,d,k] of [[0x172534,.326,.269,0],[0x354253,.215,.038,.143],[cream,.148,.026,.169],[black,.078,.04,.19]])cyl(o,c,i*k,0,0,r,d).rotation.z=PI/2;
   bar(p,black,V(i*.681,1,j*.73),V(i*.681,2.105,j*.71),.039)
  }
  box(p,black,i*.632,.86,1.274,.266,.266,.073);box(p,plain(0xff5038),i*.632,.9,1.318,.21,.115,.018);
  box(p,plain(0xffefac),i*.632,.793,1.318,.21,.057,.021);
  box(p,black,i*.797,.48,0,.17,.104,.82);
  box(p,black,i*.805,1.68,-.708,.2,.155,.08);box(p,0xc2ebf1,i*.805,1.68,-.66,.153,.11,.012)
 }
 box(p,black,0,2.11,0,1.77,.1,1.99);box(p,gold,0,2.188,0,1.82,.115,2.04);box(p,0xffcf4d,0,2.25,0,1.69,.052,1.93);
 box(p,cream,0,.87,.07,1.34,.2,.67);box(p,cream,0,1.17,.34,1.34,.55,.15);
 driver=group(p,-.29,.97,.01);oval(driver,0x255796,0,.32,0,.29,.37,.216);oval(driver,0xc78660,0,.728,0,.214,.246,.203);
 oval(driver,0x533624,0,.755,.042,.221,.21,.19);oval(driver,0x135470,0,.87,0,.249,.153,.239);box(driver,0x135470,0,.866,-.207,.38,.036,.264)
 for(let i of [-1,1])bar(driver,0xc78660,V(.19*i,.41,0),V(.19*i,.352,-.35),.066);
 mug=group(p,.39,1.02,.08);mug.visible=false;
 cyl(mug,cream,0,.16,0,.126,.271,18);cyl(mug,0x894926,0,.297,0,.112,.01,18);
 mesh(mug,new T.TorusGeometry(.077,.021,6,14),cream,.14,.16,0);
 toys=group(p,0,1.17,.929);
 box(toys,0xc88843,0,.19,0,1.29,.394,.595);box(toys,0xeab471,0,.211,.298,1.285,.338,.024);
 box(toys,0x8b522c,0,.39,0,1.23,.016,.526);box(toys,0xffd49b,0,.384,.292,1.32,.051,.053);
 label(toys,uiText('signs.alienToys'),.662,.172,0,.208,.315,'#fff3c6','#153444',80);
 for(let i of [-1,1])box(toys,0xbb6d31,i*.498,.20,.319,.061,.37,.009)
 for(let i of [-1,0,1]){
  let a=group(toys,i*.389,i===0?.6:.54,.027);a.rotation.z=-i*.22;
  let c=[0x90ed54,0xaaff60,0x80eb84][i+1];
  oval(a,c,0,0,0,.205,.206,.168);oval(a,c,0,-.168,0,.136,.14,.12);
  for(let k of [-1,1]){
   oval(a,0x13293b,k*.079,.012,.148,.045,.058,.031);oval(a,plain(0xffffff),k*.079+.01,.031,.176,.012,.013,.01);
   bar(a,c,V(k*.069,.134,0),V(k*.127,.268,0),.016);oval(a,c,k*.127,.268,0,.046,.046,.044);
   oval(a,c,k*.126,-.15,.245,.048,.053,.049);
  }
  oval(a,black,0,-.06,.161,.028,.013,.009)
 }
 let shadow=mesh(p,new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x142d37,transparent:true,opacity:.26}),0,.01,0);shadow.rotation.x=-PI/2;shadow.scale.set(1.22,1.72,1)
}
function bank(buffer){
 let p=0;lovell=group(scene);let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),rgb=[];
 for(let i=0;i<256;i++)rgb.push(Math.round(255*(i/255)**2.2));
 while(p<buffer.byteLength){
  let [n,l,g]=new Uint32Array(buffer,p,3);p+=12;
  let b=new T.BufferGeometry(),pos=new Float32Array(buffer,p,n*3);p+=12*n;
  b.setAttribute('position',new T.BufferAttribute(pos,3));
  let colors=new Uint8Array(buffer,p,4*n);p+=4*n;
  for(let i=0;i<colors.length;i++)colors[i]=rgb[colors[i]];
  b.setAttribute('color',new T.BufferAttribute(colors,4,true));b.setIndex(new T.BufferAttribute(new Uint32Array(buffer,p,l),1));p+=4*l;
  b.computeVertexNormals();b.computeBoundingSphere();let o=mesh(g==2?lovell:scene,b,m);
  if(g===0)o.userData.site=true
 }
}
function forest(){
 let leaf=new T.DodecahedronGeometry(1,0),trunk=new T.CylinderGeometry(.15,.28,1,5),m=mat(0xffffff,true),a=new T.InstancedMesh(leaf,m,trees.length),b=new T.InstancedMesh(trunk,m,trees.length),sh=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({color:0x254c39,transparent:true,opacity:.19}),trees.length);
 let o=new T.Object3D(),k=0;scene.add(a,b,sh);
 for(let [x,y,h] of trees){
  let u=abs(h),r=h>0?u*.35:2.25;
  o.position.set(x,h>0?u*.64:1.1,-y);o.rotation.set(0,rand()*6,0);o.scale.set(r,u*.46,r);o.updateMatrix();a.setMatrixAt(k,o.matrix);a.setColorAt(k,new T.Color([0x529349,0x4b8046,0x88ad43,0x699946,0x487543][Math.floor(rand()*5)]));
  o.position.y=u*.21;o.scale.set(1,u*.45,1);o.updateMatrix();b.setMatrixAt(k,o.matrix);b.setColorAt(k,new T.Color(0x775335));
  o.rotation.x=-PI/2;o.rotation.y=0;o.position.set(x+.14*u,.02,-y+.13*u);o.scale.set(r,r,1);o.updateMatrix();sh.setMatrixAt(k++,o.matrix)
 }
}
// World distances are metres, clock in seconds.
const MPH=.44704,truckSpeed=11*MPH;
const limits=[[201.98,-150.72,.83],[285.78,-133.66,1.306],[285.06,-236.7,3.116],[303.2,-338.32,-1.745],[207.14,-271.58,-.179]];
let truck,track,odometer=[],lap=0,truckPose,truckAxles=[],nextHorn=0;
function signs11(){
 for(const [a,b,angle] of limits){
  let post=group(scene,a,0,-b);post.rotation.y=-angle;
  cyl(post,0x878e91,0,1.14,0,.048,2.34,10);
  cyl(post,0x4a5156,0,.145,0,.092,.32);
  cyl(post,plain(0xd71425),0,2.02,0,.507,.107,48).rotation.x=PI/2;
  for(let j of [-1,1]){
   let face=group(post,0,2.02,j*.059);face.rotation.y=j<0?PI:0;
   mesh(face,new T.CircleGeometry(.399,48),plain(0xffffff));
   label(face,'11',.54,.5,0,0,.008,'#ffffff','#11151b',478)
  }
 }
}
function tyres(parent,offset,z,r,rolling){
 for(let side of [-1,1]){
  const w=group(parent,offset*side,r,z);
  if(rolling)truckAxles.push(w);
  for(let [rad,depth,col,u] of [[r,.245,0x171e26,0],[r*.69,.03,0xc5ccd2,.127],[r*.53,.032,0x303946,.145],[r*.21,.053,0xa2a9ac,.17]])
   cyl(w,col,u*side,0,0,rad,depth,20).rotation.z=PI/2;
  for(let i=0;i<5;i++){
   let t=2*PI*i/5;
   box(w,0xd4d7db,side*.168,r*.36*cos(t),r*.36*sin(t),.022,r*.47,.046).rotation.x=t
  }
 }
}
function cabriolet(){
 const p=group(scene,159.779,.03,45.124);p.rotation.y=PI-.30;
 const red=0xe31321,dark=0x151d26,leather=0x49322a;
 // Tapered nose and haunches of the open 911.
 const stations=[[-2.19,.53,.53],[-2.1,.77,.64],[-1.78,.91,.76],[-1.32,.94,.81],[-.83,.89,.82],[0,.875,.83],[.75,.92,.85],[1.28,.976,.91],[1.78,.94,.88],[2.1,.824,.768],[2.18,.61,.65]];
 const pts=[],idx=[];
 stations.forEach(([z,w,y],i)=>{
  let shape=[[-.81,.19],[-.99,.32],[-1,y-.12],[-.88,y],[-.7,y+.013],[0,y-.028],[.7,y+.013],[.88,y],[1,y-.12],[.99,.32],[.81,.19]];
  shape.forEach(([u,v],j)=>{
   pts.push(w*u,v,z);
   if(i){let a=i*11+j,b=i*11+(j+1)%11;idx.push(a,b,a-11,b,b-11,a-11)}
  });
  if(!i||i===stations.length-1)for(let j=1;j<10;j++)idx.push(i*11,i*11+j,i*11+j+1)
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
 mesh(p,g,new T.MeshLambertMaterial({color:red,side:T.DoubleSide}));
 for(let z of [-1.31,1.32])tyres(p,.852,z,.343,false);
 box(p,dark,0,.84,.105,1.46,.08,1.55);
 box(p,0x325565,0,1.051,-.627,1.389,.068,.72).rotation.x=.736;
 box(p,dark,0,1.303,-.36,1.424,.061,.072);
 for(let j of [-1,1]){
  bar(p,red,V(j*.767,.8,-.91),V(j*.682,1.306,-.36),.046);
  oval(p,red,j*.954,.941,-.586,.149,.073,.093);
  oval(p,red,j*.699,.694,-1.52,.235,.174,.52);
  oval(p,dark,j*.677,.74,-1.94,.171,.157,.12);
  oval(p,plain(0xfff5da),j*.676,.761,-1.982,.137,.134,.099);
  box(p,dark,j*.595,.39,-2.135,.321,.15,.092);
  box(p,leather,j*.366,.968,.366,.531,.38,.215).rotation.x=.16;
  oval(p,leather,j*.366,1.169,.43,.185,.15,.108);
  box(p,dark,j*.88,.729,.14,.035,.038,.205);
  oval(p,0x25232a,j*.342,.382,2.16,.104,.061,.072);
  box(p,0xaf0016,j*.596,.688,2.102,.353,.109,.086)
 }
 mesh(p,new T.TorusGeometry(.136,.017,6,18),dark,.37,1.017,-.315).rotation.x=-.35;
 box(p,dark,0,.928,.85,1.394,.122,.341);
 for(let j=0;j<7;j++)box(p,dark,0,.915,1.07+j*.058,.975,.016,.028);
 box(p,0x950017,0,.68,2.153,1.34,.068,.062);
 box(p,dark,0,.4,-2.192,.739,.184,.055);
 const plate=['RF4EVA','H8RFI','F1LTR'][Math.floor(Math.random()*3)];
 label(p,plate,.59,.146,0,.473,2.201,'#ffd24d','#131925',115);
 label(p,plate,.59,.146,0,.4,-2.225,'#fffdfa','#131925',115).rotation.y=PI;
 label(p,'P O R S C H E',.681,.087,0,.65,2.191,'#950017','#fafafa',53)
}
function makeTraffic(path){
 signs11();cabriolet();
 track=path;lap=0;odometer=[0];
 for(let i=0;i<track.length;i++){
  const a=track[i],b=track[(i+1)%track.length];
  lap+=hypot(b[0]-a[0],b[1]-a[1]);odometer.push(lap)
 }
 const p=truck=group(scene),white=0xfcfcf6,steel=0xaab6ba,black=0x202d39,glass=0x345665;
 box(p,black,0,.536,0,1.64,.33,4.755);
 box(p,white,0,1.038,-1.578,1.91,.819,1.942);
 box(p,white,0,1.724,-1.363,1.904,1.01,1.54);
 box(p,glass,0,1.772,-2.146,1.745,.714,.053);
 box(p,glass,0,1.836,-.583,1.532,.531,.037);
 box(p,white,0,2.255,-1.374,1.969,.14,1.638);
 box(p,black,0,.641,-2.539,1.98,.279,.121);
 box(p,black,0,1.019,-2.565,1.029,.42,.067);
 for(let j=0;j<3;j++)box(p,steel,0,.89+j*.126,-2.61,.941,.027,.025);
 box(p,steel,0,.862,.995,2,.16,3.108);
 box(p,0x686b66,0,.952,1.015,1.92,.04,3);
 box(p,steel,0,1.138,2.536,2,.41,.093);
 box(p,black,0,.641,2.5,1.982,.228,.141);
 for(let side of [-1,1]){
  box(p,glass,side*.963,1.765,-1.394,.03,.68,1.228);
  box(p,black,side*1.046,1.686,-1.914,.307,.064,.069);
  box(p,black,side*1.155,1.734,-1.91,.152,.339,.151);
  box(p,black,side*.972,1.251,-.925,.039,.069,.238);
  box(p,plain(0xfff6d2),side*.753,1.07,-2.568,.367,.19,.074);
  box(p,plain(0xef3423),side*.768,.656,2.58,.289,.115,.056);
  box(p,steel,side*.964,1.136,.998,.079,.39,3.112);
  for(let j=0;j<3;j++)box(p,white,side*1.009,1.015+j*.126,1,.02,.042,3.08);
  for(let j=0;j<4;j++)box(p,black,side*1.017,1.112,-.51+j*.998,.039,.421,.056);
  box(p,steel,side*.906,1.558,-.516,.077,1.32,.079)
 }
 for(let j=0;j<4;j++)box(p,steel,0,1.427+j*.251,-.507,1.83,.054,.052);
 label(p,'JB  11',.565,.149,0,.658,2.59,'#ffd347','#122432',98);
 label(p,uiText('signs.jodrellBank'),1.433,.271,0,1.127,2.59,'#dde5e3','#143644',60);
 for(let z of [-1.652,1.688])tyres(p,.832,z,.405,true);
 positionTruck()
}
function sampleLoop(s){
 s=(s%lap+lap)%lap;
 let i=0,r=track.length;
 while(r-i>1){let m=(i+r)>>1;if(odometer[m]<=s)i=m;else r=m}
 const a=track[i],b=track[r%track.length],t=(s-odometer[i])/(odometer[r]-odometer[i]);
 return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
}
function atStation(s){
 const [east,north]=sampleLoop(s),a=sampleLoop(s-1.6),b=sampleLoop(s+1.6);
 return {east,north,heading:atan2(b[0]-a[0],b[1]-a[1])}
}
function positionTruck(){
 runShuttle();if(!truck)return;
 const s=259+trafficTime*truckSpeed;
 truckPose=atStation(s);alignCab(truck,truckPose,sampleLoop(s+.32),sampleLoop(s-.32),.07);
 for(let w of truckAxles)w.rotation.x=-s/.405;
 if(secondTruck){
  const q=s+lap/2;secondPose=atStation(q);
  alignCab(secondTruck,secondPose,sampleLoop(q+.32),sampleLoop(q-.32),.07);
  for(let w of extraAxles)w.rotation.x=-q/.405
 }
}
function truckBlocks(X,Y){
 for(const vehicle of fleet()){
  if(!vehicle)continue;
  const [u,w]=across(vehicle,X,Y);
  if(abs(u)<1.91&&abs(w)<3.85){impact=vehicle;return true}
 }
 return false
}
function trafficContact(){
 // Move clear of an approaching vehicle, staying on the same side where possible.
 if(truckBlocks(x,y)){
  let [u,w]=across(impact,x,y),a=impact.heading;
  for(let side of [u<0?-1:1,u<0?1:-1]){
   let X=impact.east+side*2.09*cos(a)+w*sin(a),Y=impact.north-side*2.09*sin(a)+w*cos(a);
   if(!hit(X,Y)&&!blockedByArm(X,Y)&&visitorSide(X,Y)===insideVisitor()){x=X;y=Y;break}
  }
 }
 if(elapsed>=nextHorn){notify(uiText('driving.flatbedGiveWay'));beep(210,.22);nextHorn=elapsed+1.8}
 v=0
}
$('loop').onclick=()=>{
 const start=atStation(249);
 driveFrom({...start,name:uiText('driving.southLoop'),loop:true})
};

// A few small grazing groups on the grass east of the observatory.
const flock=[];
function pasture(){
 const wool=new T.IcosahedronGeometry(1,1),black=0x30303a;
 for(const [i,[east,north]] of [[186,-53],[192,-45],[195,-63],[209,-70],[220,-64],[226,-78],[199,1],[210,-5],[188,-27],[198,-19],[212,-29],[222,-39],[235,-54],[245,-67],[219,12],[229,4]].entries()){
  const root=group(scene,east,.045,-north),body=group(root),feet=[];
  const color=[0xfff6da,0xeee8d6,0xf9f7e9][i%3];
  function puff(o,x,y,z,w,b,d){mesh(o,wool,color,x,y,z).scale.set(w,b,d)}
  puff(body,0,.68,0,.41,.405,.65);
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    const leg=group(root,s*.194,.49,j*.34);feet.push([leg,s*j]);
    cyl(leg,black,0,-.22,0,.061,.421,8);box(leg,0x202129,0,-.427,-.02,.131,.113,.162);
    puff(body,.156*s,.705,.256*j,.303,.344,.35)
   }
   puff(body,0,.928,.219*s,.324,.218,.342)
  }
  puff(body,0,.689,.633,.132,.165,.117);
  const neck=group(body,0,.735,-.446),head=group(neck,0,.163,-.259);
  oval(head,black,0,0,0,.213,.24,.238);oval(head,0x403837,0,-.128,-.16,.172,.139,.162);
  puff(head,0,.166,.008,.218,.122,.204);
  for(const s of [-1,1]){
   oval(head,black,s*.238,.066,.016,.161,.069,.075).rotation.z=.29*s;
   oval(head,0xf1dbb5,s*.146,.013,-.167,.043,.046,.037);
   oval(head,0x17181b,s*.153,.012,-.19,.029,.031,.027);
   oval(head,0x17181b,s*.066,-.132,-.308,.023,.016,.016)
  }
  const shadow=mesh(root,new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:0x26382a,transparent:true,opacity:.24}),0,.018,0);
  shadow.rotation.x=-PI/2;shadow.scale.set(.49,.86,1);
  const scale=i%3===1?.87:1.07;root.scale.setScalar(scale);
  flock.push({east,north,root,body,neck,feet,scale,heading:2.4*i,phase:1.57*i,stride:0,alert:0})
 }
}
function graze(dt){
 for(const q of flock){
  const p=q.root.position,dx=p.x-x,dy=-p.z-y;
  q.alert=max(0,q.alert-dt);
  const walk=clamp(.74+1.24*sin(q.phase*2.14+q.east),0,1);
  q.phase+=dt*(.056+.085*walk);
  const aim=atan2(q.east+3.45*cos(q.phase)-p.x,q.north+2.87*sin(q.phase)+p.z);
  const heading=q.alert?atan2(dx,dy):aim;
  q.heading+=clamp(turn(heading-q.heading),-dt*2.5,dt*2.5);
  const pace=q.alert?1.05:.41*walk;
  const A=p.x+sin(q.heading)*pace*dt,B=-p.z+cos(q.heading)*pace*dt;
  if(hypot(A-q.east,B-q.north)<4.5&&(range(A,B)>2.35||range(A,B)>hypot(dx,dy))){
   p.x=A;p.z=-B;q.stride+=pace*dt*9
  }
  q.root.rotation.y=-q.heading;
  q.neck.rotation.x=q.alert?.12:-1.46*(1-walk)-.08*cos(q.phase*25);
  q.body.position.y=.023*sin(q.stride*2);
  for(const [leg,sign] of q.feet)leg.rotation.x=sign*.35*sin(q.stride)
 }
}
function sheepContact(X,Y,fromX,fromY,heading,npc){
 for(const q of flock){
  const dx=q.root.position.x-X,dy=-q.root.position.z-Y;
  if(abs(dx)>3||abs(dy)>3)continue;
  const side=max(0,abs(dx*cos(heading)-dy*sin(heading))-.8),end=max(0,abs(dx*sin(heading)+dy*cos(heading))-1.31);
  if(hypot(side,end)>.68*q.scale||hypot(dx,dy)>=hypot(q.root.position.x-fromX,-q.root.position.z-fromY))continue;
  if(npc)return true;
  if(!q.alert){notify(uiText('driving.mindTheSheep'));beep(185,.09)}
  q.alert=1.35;v=-Math.sign(v)*min(abs(v)*.22,1.35);return true
 }
 return false
}
function landscape(){
 pasture();
 let sky=mesh(scene,new T.SphereGeometry(1150,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},vertexShader:'varying float h;void main(){h=position.y/1150.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float night;varying float h;void main(){float f=smoothstep(-.04,.56,h);gl_FragColor=vec4(mix(mix(vec3(.88,.959,.98),vec3(.22,.665,.965),f),mix(vec3(.36,.24,.43),vec3(.035,.06,.18),f),night),1.);}' }));scene.userData.sky=sky;
 for(let i=0;i<24;i++){
  let t=i*2.4;let p=group(sky,410*cos(t),65+rand()*155,410*sin(t));p.rotation.y=-t;
  for(let j=-2;j<3;j++){let b=mesh(p,new T.IcosahedronGeometry(1,1),plain(0xfffefd),0,rand()*8,j*18);b.scale.set(16,10+rand()*(3-abs(j))*7,29)}
 }
 forest();
 let path=route.map(([x,y])=>V(x,.139,-y));
 let spline=new T.CatmullRomCurve3(path);points=spline.getSpacedPoints(180);routeLength=spline.getLength();
 for(let i=4;i<178;i+=4){
  let p=points[i],d=points[i+1].clone().sub(p);let o=group(scene,p.x,.156,p.z);o.rotation.y=atan2(-d.x,-d.z);
  for(let k of [-1,1])box(o,plain(0xffdc53),k*.297,0,0,.79,.019,.226).rotation.y=-k*.61;arrows.push([o,i]);
 }
 // Survey coordinates in metres. Face each board towards arriving carts.
 const signs=[
  [99,-29,uiText('signs.observatory'),.68],
  [77.3,106.2,uiText('signs.starPavilion'),.12],
  [152.3,141.7,uiText('signs.giftShop'),-1.49,uiText('driving.planetPavilion')]
 ];
 for(let [x,y,txt,ang,venue] of signs){
  let o=group(scene,x,0,-y);o.rotation.y=ang;
  for(let j of [-1,1])box(o,0x374e58,j*1.04,1,0,.11,2,.1);
  box(o,0x163c4f,0,1.85,0,3.28,.82,.16);
  label(o,txt,3.15,.7,0,1.85,.088,'#163c4f','#fffde8',57);
  if(venue){
   box(o,0xffcf34,0,1.16,0,3.28,.49,.16);
   label(o,venue,3.15,.46,0,1.16,.088,'#ffcf34','#163c4f',52)
  }
 }
 teaStop();makeCrossings();
 gate=group(scene,171,.17,-166);
 ring=mesh(gate,new T.RingGeometry(4.14,4.5,60),plain(0xffcf34));ring.rotation.x=-PI/2;
 mesh(gate,new T.CircleGeometry(4.12,60),new T.MeshBasicMaterial({color:0xffdb43,transparent:true,opacity:.45}),0,-.003,0).rotation.x=-PI/2;
 let marker=group(gate,0,4,0);gate.userData.marker=marker;
 let diamond=box(marker,0xffc52d,0,0,0,1.54,1.54,.19);diamond.rotation.z=PI/4;
 label(marker,uiText('signs.shop'),1.47,.5,0,0,.11,'#ffc52d','#182e40',129);
 let p=mesh(marker,new T.ConeGeometry(.41,.59,4),plain(0xffcb29),0,-1.57,0);p.rotation.z=PI;
}
let state='loading',prior,keys={},x=149.9,y=-55,h=.35,camH=h,v=0,steer=0,elapsed=0,best=0,index=0,near=0,now=0,toastT=0,muted=false,audio,osc,gain;
const turn=a=>atan2(sin(a),cos(a)),range=(a,b)=>hypot(x-a,y-b),timeStr=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
let obstacles=[],treeGrid=new Map(),map=$('map').getContext('2d');
function prepare(){
 for(let p of blocks){let xx=p.map(u=>u[0]),yy=p.map(u=>u[1]);obstacles.push({p,l:min(...xx)-1,r:max(...xx)+1,b:min(...yy)-1,t:max(...yy)+1})}
 for(let u of trees){let k=Math.floor(u[0]/12)+','+Math.floor(u[1]/12);if(!treeGrid.has(k))treeGrid.set(k,[]);treeGrid.get(k).push(u)}
}
function hit(X,Y){
 if(X< -480||X>860||Y< -710||Y>750)return true;
 for(let {p,l,r,b,t} of obstacles){
  if(X<l||X>r||Y<b||Y>t)continue;
  let inside=false;
  for(let i=1;i<p.length;i++){
   let [a,c]=p[i-1],[d,e]=p[i],u=d-a,w=e-c;
   if((c>Y)!=(e>Y)&&X<a+u*(Y-c)/w)inside=!inside;
   let k=clamp(((X-a)*u+(Y-c)*w)/(u*u+w*w||1),0,1);
   if((a+u*k-X)**2+(c+w*k-Y)**2<.83)return true
  }
  if(inside)return true
 }
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  let list=treeGrid.get((Math.floor(X/12)+a)+','+(Math.floor(Y/12)+b));
  if(list)for(let t of list)if((X-t[0])**2+(Y-t[1])**2<(t[2]>0?1.36:2.5))return true
 }
 return false
}
// Metres east and north of Lovell. Heading is clockwise from north.
const crossings=[
 {name:'South entrance',east:371.59,north:-494.8,heading:.056},
 {name:'Visitor car park',east:111.85,north:155,heading:-.235}
];
let touring=null,armHint='';
function across(g,X,Y){
 let dx=X-g.east,dy=Y-g.north,c=cos(g.heading),s=sin(g.heading);
 return [dx*c-dy*s,dx*s+dy*c]
}
function makeCrossings(){
 for(let g of crossings){
  const base=group(scene,g.east,.06,-g.north);base.rotation.y=-g.heading;
  const dark=0x243846,red=0xe42a32,white=0xfffdf2;
  for(let side of [-1,1]){
   let u=2.78*side;
   box(base,0xa0a69d,u,.045,0,.71,.13,.73);
   box(base,dark,u,.17,0,.48,.16,.48);
   box(base,side<0?red:white,u,.67,0,side<0?.43:.15,.94,side<0?.46:.16);
   box(base,dark,u,1.14,0,side<0?.46:.24,.12,side<0?.52:.24);
   if(side>0)box(base,red,u,.87,0,.16,.17,.17);
   for(let z of [-1,1]){
    let light=group(base,u,1.49,z*.01);
    box(light,dark,0,0,0,.34,.58,.18);
    if(!g.lenses)g.lenses=[];
    for(let i of [0,1]){
     let lens=cyl(light,plain(0x202d38),0,.125-i*.25,z*.096,.101,.045,16);
     lens.rotation.x=PI/2;g.lenses.push(lens)
    }
   }
  }
  // The hinge is offset to the side of the cabinet so the boom clears it.
  g.boom=group(base,-2.78,1.26,.34);
  box(g.boom,dark,-.23,0,0,.72,.29,.2);
  for(let i=0;i<13;i++)box(g.boom,i%2?white:red,.12+(i+.5)*.42,0,0,.421,.19,.105);
  cyl(g.boom,white,0,0,0,.16,.32,16).rotation.x=PI/2;
  cyl(g.boom,dark,0,0,.17,.077,.05,12).rotation.x=PI/2;
  box(base,dark,2.78,1.12,.21,.18,.08,.54);
  for(let side of [-1,1])box(base,white,0,.025,side*2.2,4.12,.015,.25)
 }
 resetArms()
}
function displayArm(g){
 if(!g.boom)return;
 g.boom.rotation.z=1.52*g.lift*g.lift*(3-2*g.lift);
 g.lenses.forEach((o,i)=>o.material.color.setHex(i%2?(g.lift===1?0x41ff89:0x12342c):(g.lift===1?0x521d22:0xff303d)))
}
function resetArms(){
 armHint='';
 for(let g of crossings){g.wait=g.lift=0;g.raised=false;displayArm(g)}
}
function blockedByArm(X,Y){
 for(let g of crossings){
  let [u,w]=across(g,X,Y);
  if(hypot(abs(u)-2.78,w)<1.24)return true;
  if(g.lift<1&&abs(u)<3.25&&abs(w+.34)<1.62)return true
 }
 return false
}
function updateArms(dt){
 armHint='';
 for(let g of crossings){
  let [u,w]=across(g,x,y),dist=abs(w+.34),nearby=abs(u)<2.55&&dist<=5.5;
  let old=g.lift;
  if(g===crossings[1]&&[shuttlePose,expressPose].some(p=>p&&hypot(p.east-g.east,p.north-g.north)<19)){
   g.raised=true;g.wait=0
  }else if(g.raised){
   if(dist>7||abs(u)>5)g.raised=false
  }else if(!g.lift){
   g.wait=nearby&&abs(v)<.05?g.wait+dt:0;
   if(g.wait>=3-1e-8){g.raised=true;g.wait=0;beep(800,.16)}
  }
  if(g.raised)g.lift=min(1,g.lift+dt/1.15);
  else if(dist>5.5||abs(u)>4)g.lift=max(0,g.lift-dt/1.4);
  else if(g.lift>0)g.raised=true;
  if(old!==g.lift)displayArm(g);
  if(abs(u)<3.6&&dist<13){
   armHint=g.lift===1?uiText('driving.gateOpen'):g.lift>0?uiText('driving.barrierMoving'):g.wait?uiText('driving.gateWait',{n:(Math.ceil((3-g.wait)*10)/10).toFixed(1)}):nearby?uiText('driving.stopForSeconds'):dist>5.5?uiText('driving.stopAtTheBarrier'):uiText('driving.pullUpToTheArm')
  }
 }
}
function instantFree(){
 closeList();
 pending=stageOnAccept=false;keys={};$('radio').hidden=true;
 clearVIP();loaded=limiter=false;exposure=0;
 toys.visible=cargo.visible=nests.visible=birdZone.visible=false;
 $('limiter').hidden=true;$('mph').style.color='';
 touring={east:x,north:y,heading:h,name:uiText('driving.exploring'),loop:true};
 navigate(baseRoute);ground();state='run';show();notify(uiText('driving.freeDrive'))
}
$('freeNow').onclick=$('decline').onclick=instantFree;
function driveFrom(g){
 // Visiting a mini-game from free drive preserves any upcoming call.
 if(pending && (g.repair||g.control) && state==='paused' && touring)
  clockDelay+=performance.now()-pauseAt;
 else pending=false;
 stageOnAccept=false;
 bayDwell=0;bayLocked=false;
 clearVIP();
 if(birdZone){nests.visible=birdZone.visible=cargo.visible=toys.visible=false;$('splat').hidden=true;navigate(baseRoute);loaded=false;$('limiter').hidden=true}
 exposure=0;trafficTime=0;touring=g;resetTea();resetArms();state='ready';v=steer=elapsed=toastT=0;h=camH=g.heading;
 nextHorn=0;let offset=g.loop?0:13;x=g.east-offset*sin(h);y=g.north-offset*cos(h);locate();show()
}
$('express').onclick=()=>driveFrom({...shuttleAt(94),loop:true,shuttle:true,name:uiText('driving.visitorShuttle')});
$('repairs').onclick=()=>driveFrom({east:repairBay.east-8*sin(repairBay.heading),north:repairBay.north-8*cos(repairBay.heading),heading:repairBay.heading,loop:true,name:uiText('repair.title'),repair:true});
$('observatory').onclick=()=>driveFrom({east:146.8,north:-68.7,heading:-.31, control:true,name:uiText('driving.controlRoom'),loop:true});
$('south').onclick=()=>driveFrom(crossings[0]);
$('visitor').onclick=()=>driveFrom(crossings[1]);
resetArms();
function notify(txt){$('notice').textContent=txt;toastT=now+1.8}
// Music and countryside ambience have an independent mix, separate from the cart and radio.
const soundtrack=(()=>{
 const urls=['alien.mp3','bearing.mp3','falcon.mp3','vip.mp3','chase.mp3','night.mp3','repairs.mp3'];
 let ctx,voice,pendingTrack=-1,serial=0,off=false,observing=false;
 let player=null,failed=false,loading=false;
 const positions=[],cache=new Map();
 try{off=localStorage.getItem('jb-music')==='off'}catch{}

 function paint(){
  for(const id of ['music','nightMute','repairMute']){
   const el=$(id);el.textContent=off?'♩×':failed?'♫ ↻':loading?'♫…':'♫';
   el.title=failed?uiText('driving.retryMusic'):off?uiText('driving.enableSoundtrackN'):uiText('driving.muteSoundtrackN');
   el.setAttribute('aria-label',el.title);el.setAttribute('aria-pressed',String(!off))
  }
 }
 function unlock(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new Context();
    ctx.onstatechange=()=>{if(ctx.state==='running'&&!player)sync()}
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  }catch{}
 }
 function wanted(){
  if(off||document.hidden)return -1;
  if(state==='repair')return workshop.musicTime()===null?-1:6;
  if(state==='night')return observing?5:-1;
  if(['run','ready','rescue','landing','rolling'].includes(state))return touring?0:level;
  return -1
 }
 function fade(){
  if(player){
   positions[player.index]=player.currentTime;
   player.pause();player.removeAttribute('src');player.load();player=null
  }
  if(!voice)return;
  const {src,vol,index,at,offset}=voice,t=ctx.currentTime;
  positions[index]=(offset+Math.max(0,t-at))%src.buffer.duration;
  vol.gain.cancelScheduledValues(t);
  vol.gain.setValueAtTime(vol.gain.value,t);vol.gain.linearRampToValueAtTime(0,t+.42);
  src.stop(t+.45);voice=null
 }
 // Repeat one 116 BPM bar with a short crossfade. This supplies the extra
 // source time needed by the final sprint without cutting off the ending.
 const extraBar=240/116;
 function extendRepairs(buffer){
  const rate=buffer.sampleRate,extra=Math.round(extraBar*rate);
  const cut=Math.round(102*rate),fade=Math.round(.035*rate);
  const longer=ctx.createBuffer(buffer.numberOfChannels,buffer.length+extra,rate);
  for(let i=0;i<buffer.numberOfChannels;i++){
   const a=buffer.getChannelData(i),b=longer.getChannelData(i);
   b.set(a.subarray(0,cut));
   b.set(a.subarray(cut-extra),cut);
   for(let j=0;j<fade;j++){
    const u=.5-.5*Math.cos(Math.PI*j/fade);
    b[cut+j]=a[cut+j]*(1-u)+b[cut+j]*u
   }
  }
  return longer
 }
 async function fetchBuffer(i,attempt){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8000);
  try{
   const response=await fetch(urls[i],{signal:abort.signal,cache:attempt?'reload':'default'});
   if(!response.ok)throw Error('Audio unavailable');
   const decoded=await ctx.decodeAudioData(await response.arrayBuffer());
   return i===6?extendRepairs(decoded):decoded
  }finally{clearTimeout(timer)}
 }
 function problem(id){
  if(id!==serial)return;
  fade();failed=true;loading=false;paint();
  notify(uiText('driving.retryMusic'))
 }
 // Native streaming also works when local file access blocks fetch.
 async function stream(i,id){
  try{
   const el=player=new Audio(urls[i]);el.index=i;
   el.loop=i!==6;el.volume=i===5 ? .095 : .21;
   el.currentTime=i===6?workshop.musicTime():positions[i]||0;
   if(i===6){
    let repeated=el.currentTime>=102;
    const pace=()=>{
     if(el!==player)return;
     const t=workshop.musicTime()||0;
     if(!repeated&&t>=102){el.currentTime=max(0,el.currentTime-extraBar);repeated=true}
     el.playbackRate=1+2*extraBar*max(0,t-90)/900
    };
    const t=el.currentTime;
    el.currentTime=t+extraBar*(max(0,t-90)/30)**2-(repeated?extraBar:0);
    el.ontimeupdate=pace;pace()
   }
   el.onerror=()=>{if(player===el)problem(id)};
   await el.play();
   if(id===serial&&player===el){loading=false;paint()}
  }catch{problem(id)}
 }
 async function sync(){
  const i=wanted();
  if(i===pendingTrack)return;
  const id=++serial;pendingTrack=i;fade();failed=false;loading=i>=0;paint();
  if(i<0)return;
  if(!ctx||ctx.state==='closed'||window.location?.protocol==='file:')return stream(i,id);
  try{
   let buffer;
   for(let attempt=0;attempt<3;attempt++){
    if(!cache.has(i))cache.set(i,fetchBuffer(i,attempt));
    const request=cache.get(i);
    try{buffer=await request;break}
    catch(error){
     if(cache.get(i)===request)cache.delete(i);
     if(id!==serial)return;
     if(attempt===2)throw error;
     await new Promise(resolve=>setTimeout(resolve,400*(attempt+1)));
     if(id!==serial)return
    }
   }
   if(id!==serial)return;
   if(i!==wanted())return sync();
   if(ctx.state==='suspended'||ctx.state==='interrupted')return stream(i,id);
   // Bound decoded memory, especially for the full Night Shift recording.
   for(const k of cache.keys())if(cache.size>2&&k!==i)cache.delete(k);
   const src=ctx.createBufferSource(),vol=ctx.createGain(),at=ctx.currentTime;
   // Normal speed for 90 s, then a gentle linear increase to about 1.138×.
   // Integrate the rate when resuming so pause and mute preserve the cue.
   let offset=positions[i]||0;
   if(i===6){
    const t=workshop.musicTime(),sprint=max(0,t-90),slope=2*extraBar/(30*30);
    offset=t+.5*slope*sprint*sprint;
    src.playbackRate.setValueAtTime(1+slope*sprint,at+max(0,90-t));
    src.playbackRate.linearRampToValueAtTime(1+slope*30,at+120-t)
   }
   src.buffer=buffer;src.loop=i!==6;src.connect(vol);vol.connect(ctx.destination);
   vol.gain.setValueAtTime(0,at);vol.gain.linearRampToValueAtTime(i===6 ? .21 : i===5 ? .095 : .21,at+.85);
   src.start(at,offset);voice={src,vol,index:i,at,offset};loading=false;paint()
  }catch{
   if(id!==serial)return;
   cache.delete(i);
   return stream(i,id)
  }
 }
 function toggle(){
  unlock();
  if(failed){pendingTrack=-1;sync();return}
  off=!off;paint();sync();
  try{localStorage.setItem('jb-music',off?'off':'on')}catch{}
 }
 $('music').onclick=$('repairMute').onclick=$('nightMute').onclick=toggle;
 window.addEventListener('pointerdown',unlock);
 window.addEventListener('keydown',unlock);
 window.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx)unlock();sync()},true);
 window.addEventListener('pointerup',unlock);
 paint();
 return {sync,toggle,unlock,paint,night(flag){observing=flag;sync()},reset(i){positions[i]=0}}
})();

function stopSound(){
 try{audio?.close()?.catch(()=>{})}catch{}
 audio=gain=osc=null;muted=true;audioIcon()
}
function setupAudio(){
 soundtrack.unlock();
 try{
 if(audio||muted||!window.AudioContext)return;
 audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;osc=audio.createOscillator();osc.type='triangle';osc.connect(gain);gain.connect(audio.destination);osc.start()
 }catch{stopSound()}
}
function beep(f,t=.13,delay=0){
 if(!audio||muted)return;
 try{let q=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+delay;q.frequency.value=f;q.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.075,a);g.gain.exponentialRampToValueAtTime(.0001,a+t);q.start(a);q.stop(a+t)}catch{stopSound()}
}
function audioIcon(){$('sound').innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'}
$('sound').onclick=()=>{muted=!muted;audioIcon();setupAudio();beep(610)};
function cover(title,txt,pause){
 $('observatory').textContent=touring?uiText('driving.nightShiftObservatory'):uiText('driving.observatory');
 $('homeDrive').hidden=true;$('roam').hidden=true;
 $('coverId').textContent=uiText('driving.heading',{n:level+1});$('menu').hidden=false;refreshMenu();
 keys={};$('cover').hidden=false;$('heading').textContent=title;$('copy').textContent=txt;$('resume').hidden=$('reset').hidden=!pause;$('restart').textContent=pause?uiText('driving.restartMission'):uiText('driving.playAgain');$('ui').style.visibility='hidden';if(gain)gain.gain.value=0
}
function show(){
 resetSticks();
 $('homeDrive').hidden=true;$('roam').hidden=true;
 $('clock').hidden=$('dest').hidden=!!touring;
 $('mode').textContent=touring?uiText('signs.freeDrive'):uiText('driving.mission',{n:level+1});
 $('load').textContent=touring?touring.name:level===0?(toysAboard?uiText('driving.toysAboard'):uiText('driving.collectToys')):level===3?(deposited?uiText('driving.parkTheCart'):uiText('driving.progress',{n:4-remaining()})):missions[level][1];
 gate.visible=!touring&&!chasing();
 $('cover').hidden=true;$('ui').style.visibility='visible';keys={};last=performance.now()}
function pause(){
 if(state==='paused'){$('resume').click();return}
 if(!['ready','run'].includes(state))return;
 pauseAt=performance.now();prior=state;state='paused';cover(touring?uiText('driving.drivePaused'):interfaceText.pause,touring?(touring.repair?uiText('repair.park'):touring.control?uiText('driving.parkInTheBlueBay'):touring.shuttle?uiText('driving.watchForTheMphFlatbed'):touring.loop?uiText('driving.theWhiteFlatbedCirclesAt'):uiText('driving.stopBesideABarrierFor')):(fillTextFields(missions[level][3]+'\n\n'+missions[level][4])),true)
}
$('pause').onclick=pause;$('resume').onclick=()=>{if(pending)clockDelay+=performance.now()-pauseAt;state=prior;show()};
function recover(){
 if(state==='paused'){$('resume').click()}
 if(state!=='run'&&state!=='ready')return;
 if(touring){v=0;keys={};h=camH=h+PI;notify(uiText('driving.cartTurnedAround'));return}
 exposure=0;let j=-1,bestD=Infinity;
 for(let i=0;i<points.length-2;i++){
  const a=points[i].x,b=-points[i].z,d=range(a,b);
  if(d>=bestD||visitorSide(a,b)!==insideVisitor()||(!entered&&level===0&&across(crossings[0],a,b)[1]>=0)||hit(a,b)||blockedByArm(a,b))continue;
  j=i;bestD=d
 }
 if(j<0){v=0;h=camH=h+PI;return}
 x=points[j].x;y=-points[j].z;let d=points[j+2].clone().sub(points[j]);h=camH=atan2(d.x,-d.z);v=steer=0;keys={};notify(uiText('driving.backOnTheRoute'))
}
$('reset').onclick=recover;
$('restart').onclick=briefing;
const inputs={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',' ':'brake'};
const aboutPanel=$('about');
$('openAbout').onclick=()=>{
 keys={};
 aboutPanel.showModal();
 aboutPanel.scrollTop=0
};
$('closeAbout').onclick=()=>aboutPanel.close();
function key(e,on){
 if(aboutPanel.open)return;
 if(e.key.toLowerCase()==='n'&&state!=='welcome'&&state!=='loading'){
  if(on&&!e.repeat)soundtrack.toggle();return
 }
 if(state==='replays'){if(e.key==='Escape'&&on){e.preventDefault();closeList()}return}
 if(state==='repair'){workshop.key(e,on);return}
 if(state==='night'){night.keyNight(e,on);return}
 if(state==='splashed'||state==='landing'||state==='rescue'||state==='welcome'||state==='brief'||state==='loading')return;
 if(state==='standby'&&on&&inputs[e.key.toLowerCase()]!=='brake'&&['w','a','s','d'].includes(inputs[e.key.toLowerCase()]||e.key.toLowerCase()))roam();
 if(on&&!e.repeat&&e.key.toLowerCase()==='l')$('limiter').click();
 let k=e.key.toLowerCase();k=inputs[k]||k;
 if(!['w','s','a','d','brake','p','escape','r','m'].includes(k))return;
 e.preventDefault();if(on&&!e.repeat){
  setupAudio();if(k==='p'||k==='escape')pause();if(k==='r')recover();if(k==='m')$('sound').click()
 }
 if(state==='run'||state==='ready')keys[k]=on
}
window.addEventListener('keydown',e=>key(e,true));window.addEventListener('keyup',e=>key(e,false));
window.addEventListener('blur',()=>{keys={};if(state==='run')pause()});
const sticks={drive:joystick('driveStick'),sky:joystick('skyStick'),repair:joystick('repairStick')};
function resetSticks(){Object.values(sticks).forEach(s=>s.reset())}
const workshop=createWorkshop();
holdButton($('touchBrake'),down=>sticks.drive.stop=down);
$('touchRecover').onclick=recover;
window.addEventListener('blur',resetSticks);
function locate(){
 let m=Infinity;for(let i=0;i<points.length;i++){let p=points[i],d=(x-p.x)**2+(y+p.z)**2;if(d<m){near=i;m=d}}
 index=Math.sqrt(m)
}
function inPond(X,Y){return ponds.some(q=>contains(q,X,Y))}
function cartBlock(X,Y,A,B,heading,npc){
 if(visitorSide(X,Y)!==visitorSide(A,B)&&(crossings[1].lift<1||abs(across(crossings[1],X,Y)[0])>2.5))return 'gate';
 if(truckBlocks(X,Y)||truckBlocks(A,B))return 'truck';
 if(sheepContact(X,Y,A,B,heading,npc))return 'sheep';
 if(blockedByArm(X,Y))return 'gate';
 if(hit(X,Y))return 'solid';
 if(!npc&&chasing()&&hypot(X-target[0],Y-target[1])<2.37&&hypot(X-target[0],Y-target[1])<range(...target))return 'cart';
 return ''
}
function step(dt){
 const stick=sticks.drive;let forward=!!keys.w||stick.y>.05,reverse=!!keys.s||stick.y<-.05;
 if(state==='ready'&&(forward||reverse)){state='run';beep(480);beep(735,.12,.12)}
 if(state!=='run')return;
 graze(dt);
 const wasSlow=chasing()&&elapsed<slowUntil,oldCap=speedCap();trafficTime+=dt;elapsed+=dt;if(!touring&&elapsed>=limit){elapsed=limit;if(level===4){positionTruck();moveProfessor(0);if(elapsed>=limit)escaped()}else if(level===3)endVIP(false);else lose(uiText('driving.timeSUp'),fillTextFields(missions[level][3]));return}
 let s=clamp(Number(!!keys.d)-Number(!!keys.a)+stick.x,-1,1);
 let a=keys.w||keys.s?Number(!!keys.w)-Number(!!keys.s):stick.y;
 steer+=(s-steer)*min(1,dt*10);
 let braking=stick.stop||keys.brake||(forward&&reverse);
 if(braking||!a)v=Math.sign(v)*max(0,abs(v)-dt*(braking?14:3.25));
 else v+=a*dt*(a*v<0?12:5.4);
 ground();
 const powering=!braking&&a*v>0;
 applySurface(oldCap,powering&&!(wasSlow&&elapsed>=slowUntil));
 const beforeMove=speedCap();
 let yaw=steer*min(1.43,abs(v)*.51)*Math.sign(v);
 if(!touring&&level===2&&route===circuit&&v>0&&!s&&abs(hypot(x,y)-rad)<5){
  const angle=atan2(y,x);
  yaw=clamp(turn(-angle-.24*(hypot(x,y)-rad)-h)*3.8-v/rad,-1.42,1.42)
 }else if(!touring&&!s&&v>1&&index<2.25&&near<points.length-2){
  let q=points[min(points.length-1,near+max(1,Math.round(8.6*(points.length-1)/routeLength)))];yaw+=clamp(turn(atan2(q.x-x,-q.z-y)-h),-.32,.32)*1.65
 }
 h+=dt*yaw;
 let X=x+dt*v*sin(h),Y=y+dt*v*cos(h);
 positionTruck();
 if(!touring&&level===0&&!entered){
  const g=crossings[0],[u,w]=across(g,X,Y);
  if(w>=0&&!(g.lift===1&&abs(u)<2.5)){v=0;armHint=uiText('driving.enterThroughTheSouthBarrier');return}
  if(w>=0)entered=true
 }
 const block=cartBlock(X,Y,x,y,h,false);
 if(block==='truck')trafficContact();
 else if(block==='gate'||block==='cart')v=0;
 else if(block==='solid'){
  if(abs(v)>1.5){beep(108);notify(uiText('driving.reverseOrRecoverToRejoin'))}
  v=0
 }else if(!block){
  if(activeVIP()&&!insideVisitor()&&visitorSide(X,Y)&&crossings[1].lift===1)throughGate=true;
  x=X;y=Y;collectPossessions()
 }
 ground();
 if(inPond(x,y)){
  v=0;
  distress();return
 }

 bump+=abs(v)*dt;
 for(let w of wheels)w.rotation.x-=dt*v/.33;
 locate();
 updateArms(dt);updateTea(dt);applySurface(beforeMove,powering);
 updateMission(dt);if(state==='run')atScope(dt)
}
function minimap(){
 let g=map;g.setTransform(1,0,0,1,0,0);g.fillStyle='#9ebf77';g.fillRect(0,0,404,404);
 g.save();g.translate(202,202);g.rotate(-h);let sc=2.55;
 function pt(a,b){return [(a-x)*sc,(y-b)*sc]}
 function path(p){g.beginPath();for(let q of p)g.lineTo(...pt(...q))}
 g.lineJoin=g.lineCap='round';
 for(let p of roadLines){path(p);g.lineWidth=7;g.strokeStyle='#efe6c9';g.stroke()}
 for(let q of mud){path(q.p);g.fillStyle='#998b59';g.fill()}
 for(let q of ponds){path(q.p);g.fillStyle='#2589b3';g.fill()}
 path(fenceZone.p.slice(0,-1));g.strokeStyle='#5b4834';g.lineWidth=5;g.stroke();
 for(let p of blocks){path(p);g.fillStyle='#778b79';g.fill()}
 for(let r of [52,46,10]){g.beginPath();g.arc(...pt(0,0),r*sc,0,2*PI);g.lineWidth=4;g.strokeStyle='#cbd7be';g.stroke()}
 if(!touring){if(chasing()){path(route);g.strokeStyle='#fce3cd';g.lineWidth=6;g.stroke();g.setLineDash?.([9,10]);g.strokeStyle='#be2831';g.lineWidth=4;g.stroke();g.setLineDash?.([])}else{path(route);g.strokeStyle='#674c26';g.lineWidth=15;g.stroke();g.strokeStyle='#ffcf4f';g.lineWidth=9;g.stroke()}
 let [a,b]=pt(...target),f=min(1,174/hypot(a,b));g.beginPath();g.arc(a*f,b*f,chasing()&&f===1?radiusRed*sc:14,0,7);g.fillStyle=chasing()?'#ff162a':level===2&&landed?'#53ff8c':'#ffca35';g.fill();g.strokeStyle='#183249';g.lineWidth=6;g.stroke()}
 if(chasing())for(const o of relics)if(o.root.visible){
  g.beginPath();g.arc(...pt(o.root.position.x,-o.root.position.z),6,0,TAU);g.fillStyle='#ffae16';g.fill();g.lineWidth=3;g.strokeStyle='#49260b';g.stroke()
 }
 if(touring){
  let [px,py]=pt(repairBay.east,repairBay.north),k=min(1,173/(hypot(px,py)||1));
  g.save();g.translate(px*k,py*k);g.rotate(h);
  g.fillStyle='#ffb52c';g.strokeStyle='#162945';g.lineWidth=4;g.beginPath();g.arc(0,0,20,0,TAU);g.fill();g.stroke();
  g.fillStyle='#14283a';g.font='bold 27px sans-serif';g.textAlign='center';g.fillText(uiText('signs.parking'),0,10);g.restore()
 }
 let [sx,sy]=pt(scopeBay.east,scopeBay.north);
 g.save();g.translate(sx,sy);g.rotate(h);g.fillStyle='#163e9d';g.beginPath();g.arc(0,0,15,0,TAU);g.fill();
 g.beginPath();for(let i=0;i<10;i++){let a=PI*i/5-PI/2;g.lineTo(cos(a)*(i%2?5:12),sin(a)*(i%2?5:12))}g.fillStyle='#fff';g.fill();g.restore();
 let [tx,ty]=pt(teaBay.east,teaBay.north);
 g.beginPath();g.arc(tx,ty,16,0,7);g.fillStyle='#087158';g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();
 g.save();g.translate(tx,ty);g.rotate(h);g.fillStyle='white';g.fillRect(-8,-6,13,11);g.strokeRect(5,-4,4,6);g.fillRect(-10,8,20,2);g.restore();
 if(!touring&&level===2){
  const bird=falcon.position;g.fillStyle='#15384a';g.beginPath();g.arc(...pt(bird.x,-bird.z),9,0,TAU);g.fill();
  for(let d of drops)if(d.alert.visible&&d.t>=0){g.fillStyle='#f32a16';g.beginPath();g.arc(...pt(d.x,d.y),8,0,TAU);g.fill()}
 }
 if(activeVIP()){
  for(const j of junk)if(!j.taken){g.beginPath();g.arc(...pt(...vip.nodes[j.key]),9,0,TAU);g.fillStyle='#ffdd3c';g.fill();g.strokeStyle='#704417';g.lineWidth=3;g.stroke()}
  const p=heli.position;g.beginPath();g.arc(...pt(p.x,-p.z),11,0,TAU);g.fillStyle='#152130';g.fill()
 }
 for(const vehicle of fleet())if(vehicle){
  const [fx,fy]=pt(vehicle.east,vehicle.north);
  g.save();g.translate(fx,fy);g.rotate(vehicle.heading);g.fillStyle='#fff';g.strokeStyle='#152c3f';g.lineWidth=3;
  g.fillRect(-7,-13,14,26);g.strokeRect(-7,-13,14,26);g.fillStyle=(vehicle===truckPose||vehicle===secondPose)?'#e36626':'#00ae9c';g.fillRect(-5,-10,10,6);g.restore()
 }
 for(const barrier of crossings){
  let a=2.9*cos(barrier.heading),b=2.9*sin(barrier.heading);
  path([[barrier.east-a,barrier.north+b],[barrier.east+a,barrier.north-b]]);
  g.lineWidth=11;g.strokeStyle='#fff';g.stroke();g.lineWidth=7;g.strokeStyle=barrier.lift===1?'#05865c':'#e43236';g.stroke()
 }
 g.restore();
 g.fillStyle='#10364b';g.strokeStyle='white';g.lineWidth=6;g.beginPath();g.moveTo(202,172);g.lineTo(225,225);g.lineTo(202,217);g.lineTo(179,225);g.closePath();g.stroke();g.fill()
}
let last=performance.now(),previousMap=0;
function tick(t){
 soundtrack.sync();
 requestAnimationFrame(tick);let delta=max(0,(t-last)/1000);last=t;
 if(state==='splashed'){
  if(t>=splatEnd){
   $('splat').hidden=true;
   lose(uiText('driving.splat'),uiText('driving.aPigeonDroppingHitYour'))
  }
  return
 }
 if(state==='repair'){workshop.frame(delta);return}
 if(state==='night'){night.frame(delta);return}
 if(state==='landing'){ending(delta);return}
 if(state==='rescue'){
  elapsed+=delta;trafficTime+=delta;positionTruck();if(chasing())moveProfessor(0);updateArms(min(delta,.1));
  if(!touring)$('rescueTime').textContent=timeStr(Math.ceil(max(0,limit-elapsed)));
  flight(delta);return
 }
 if(state==='replays')return;
 if(pending)changeover();
 if(state==='standby'||stageOnAccept)return;
 if(state==='rolling'){
  v=0;fallTime+=delta;
  if(fallTime>=1.22){lose(uiText('driving.bearingLost'),spillLimit===9?uiText('driving.theBearingRolledOffYou'):uiText('driving.theBearingRolledOffAbove'));return}
 }
 if(!['run','ready','brief','rolling','welcome'].includes(state))return;
 now+=delta;let dt=min(delta,.62),N=Math.ceil(dt/.02)||1;
 if(state==='run'){if(chasing()&&delta>dt)heldFor=0;elapsed+=delta-dt;trafficTime+=delta-dt}
 for(let j=0;j<N;j++)step(dt/N);
 if(state==='splashed'||state==='landing'||state==='night'||state==='repair')return;
 if(activeVIP())flyVIP();
 bearingFrame();$('limiter').hidden=!loaded||!!touring;
 if(loaded){
  $('limiter').textContent=limiter?uiText('driving.safeSpeedOnL'):uiText('driving.limiterOffL');
  $('limiter').classList.toggle('engaged',limiter)
 }
 mug.visible=teaActive();$('boost').hidden=!mug.visible;
 if(mug.visible)$('boost').textContent=uiText('driving.teaTimer',{n:Math.ceil(teaUntil-trafficTime)});
 positionTruck();
 mudSpray(dt);
 const bounce=rough&&!mired?min(1,abs(v)/3):0;
 const shake=bounce*(.065*sin(4*bump)+.028*sin(9*bump));
 cart.position.set(x,.15+shake,-y);cart.rotation.set(bounce*.035*cos(4*bump),-h,-steer*v*.004+.038*bounce*sin(3*bump),'YXZ');
 if(loaded&&state==='run')cargo.position.y+=shake;
 toys.position.y=1.17+.014*sin(now*15)*min(1,abs(v)*.33);driver.rotation.z=-steer*.065;
 let goal=range(...target);
 $('time').textContent=timeStr(Math.ceil(limit-elapsed));$('clock').classList.toggle('low',elapsed>=limit-15);
 $('mph').textContent=Math.round(abs(v)/MPH);$('gear').textContent=uiText(v<0?'driving.reverse':'driving.forward');$('distance').textContent=uiText('driving.distance',{n:Math.ceil(route!==circuit&&index<4&&near<points.length-3?(points.length-1-near)*routeLength/(points.length-1):goal)});
 $('hint').textContent=teaHint||armHint||(touring?(state==='ready'?(touring.repair?uiText('repair.park'):touring.loop?(touring.control?uiText('driving.parkInTheBlueBayAlt'):touring.shuttle?uiText('driving.visitorShuttleMph'):uiText('driving.followTheFlatbedMph')):uiText('driving.stopAtTheBarrierFor')):''):state==='ready'?'Drive to start':goal<9?'Stop in the yellow circle':index>8?'Rejoin the yellow route':'');
 if(!touring&&level===0&&goal<12&&!teaHint)$('hint').textContent=toysAboard?uiText('driving.stopToDeliverTheToys'):uiText('driving.stopToLoadTheToys');
 if(activeVIP()){
  $('hint').textContent=deposited?uiText('driving.stopInTheEntranceCircle'):goalKey==='skip'?uiText('driving.driveIntoTheCircleBy'):uiText('driving.collect',{item:items[tasks.indexOf(goalKey)]});
  if(contains(gravel,x,y)&&goal>12)$('hint').textContent=uiText('driving.gravel',{speed:teaActive()?21:14})
 }
 if(!touring&&level===1){
  $('hint').textContent=state==='rolling'?uiText('driving.bearingLost'):goal<12?(loaded?uiText('driving.stopToUnload'):uiText('driving.stopToLoad')):(loaded?(abs(v)>20*MPH&&!limiter?uiText('driving.brakeMphMaximum'):uiText('driving.bearingAboardMphMaximum')):uiText('driving.collectTheBearing'));
  $('mph').style.color=loaded&&abs(v)>(rough?9:20)*MPH?'#ff634e':''
 }else $('mph').style.color='';
 if(!touring&&level===2){
  let warning=drops.some(d=>d.t>=0&&d.t<1.63&&range(d.x,d.y)<21);
  $('hint').textContent=warning?uiText('driving.dodgeTheRedCircle'):landed?uiText('driving.capture',{n:Math.ceil(birdPeriod-elapsed%birdPeriod)}):uiText('driving.followTheFalcon');
 }
 if(!touring&&level===2&&route!==circuit)$('hint').textContent=uiText('driving.followTheArrowsToLovell');
 if(rough&&level===1&&!touring&&state==='run')$('hint').textContent=loaded?uiText('driving.offRoadBearingLimitMph'):uiText('driving.roughGround');
 const warning=exposure>0&&state==='run'&&loaded&&!touring;
 $('hint').classList.toggle('spill',warning);
 if(warning)$('hint').textContent=uiText('driving.slowToMphOrGet');
 if(!touring&&!chasing()&&!warning&&route!==circuit&&near<points.length-1&&index<6&&goal>10){
  const ahead=points[min(near+3,points.length-1)];
  if(abs(turn(atan2(ahead.x-x,-ahead.z-y)-h))>2.12)$('hint').textContent=uiText('driving.turnAroundToFollowThe')
 }
 if(armHint&&!warning)$('hint').textContent=armHint;
 if(mired)$('hint').textContent=uiText('driving.mud',{speed:Math.round(speedCap()/MPH)});
 if(canObserve()&&!bayLocked&&range(scopeBay.east,scopeBay.north)<11&&!armHint&&!teaHint&&!warning&&!(activeVIP()&&deposited))$('hint').textContent=bayDwell?uiText('driving.enteringControlRoom'):uiText('driving.parkInBlueForNight');
 if(canObserve()&&!bayLocked&&range(repairBay.east,repairBay.north)<17)$('hint').textContent=uiText('repair.park');
 if(chasing()){
  $('place').textContent=profNames[chasePilot];$('distance').textContent=uiText('driving.distance',{n:Math.ceil(goal)});
  const dir=turn(atan2(target[0]-x,target[1]-y)-h);
  $('hint').textContent=heldFor>0?uiText('driving.close',{n:(Math.floor(heldFor*10)/10).toFixed(1)}):(abs(dir)<.35?'↑':abs(dir)>2.75?'↶':dir<0?'←':'→')+'  '+uiText('driving.pursue');
 }
 $('impactTime').hidden=!(chasing()&&elapsed<slowUntil);
 if(!$('impactTime').hidden)$('impactTime').textContent=uiText('driving.alert',{item:hitName,n:(Math.ceil((slowUntil-elapsed)*10)/10).toFixed(1)});
 if(now>toastT)$('notice').textContent='';
 if(gain){gain.gain.value=muted||state!=='run'?0:.009+abs(v)*.002;osc.frequency.value=56+abs(v)*13}
 gate.userData.marker.position.y=(level===2?(landed?5.9:5.4):4)+.23*sin(now*3);gate.userData.marker.rotation.y=atan2(x-target[0],target[1]-y);
 camH+=turn(h-camH)*min(1,dt*6);
 let intro=touring||level?0:state==='ready'?1:max(0,1-elapsed/1.2);let yaw=camH-(touring?0:intro*.34);
 let dist=innerWidth/innerHeight<.93?6.35:5.88;
 let rangeView=dist+abs(v)*.07;
 for(let j=1;j<rangeView;j+=.35)if(hit(x-j*sin(yaw),y-j*cos(yaw))){rangeView=max(2.55,j-.32);break}
 camera.position.set(x-rangeView*sin(yaw),(!touring&&level===2?4.6:touring?.loop||level===1||level>=3?3.42:1.97)+rangeView*.21+abs(v)*.056+intro*1.48,-y+rangeView*cos(yaw));
 camera.position.y+=shake*.48+mudCamera*1.55;camera.lookAt(x+3.9*sin(yaw),1.62-intro*.37,-y-3.9*cos(yaw));
 scene.userData.sky.position.copy(camera.position);
 for(let [o,j] of arrows)o.visible=!chasing()&&j<points.length-1&&!touring&&(route===circuit?((j-near+180)%180)<45:near<j+1&&j<near+48);
 lovell.rotation.y=.042*sin(now*.06);
 renderer.render(scene,camera)
 if(now-previousMap>.06||!previousMap){previousMap=now;minimap()}
}
function resize(){
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?80:76;camera.updateProjectionMatrix()
}
async function init(){
 audioIcon();try{best=Number(localStorage.getItem('jb-time-fenced'))||0}catch{}
 let gl=document.createElement('canvas');renderer=gl.getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas:gl,antialias:true}):new SoftView();renderer.setPixelRatio(min(devicePixelRatio,1.5));$('stage').append(renderer.domElement);
 camera=new T.PerspectiveCamera(64,1,.16,1800);resize();window.addEventListener('resize',resize);
 scene=new T.Scene();scene.background=new T.Color(0x8bd7fc);scene.fog=new T.FogExp2(0xd1edf9,.00335);
 scene.add(new T.HemisphereLight(0xfffaff,0x979ca6,1.87));let sun=new T.DirectionalLight(0xfff2d6,2.22);sun.position.set(100,130,40);scene.add(sun);
 let [data,terrain]=await Promise.all([fetch('survey.json').then(r=>r.json()),fetch('bank.bin').then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b)[0]===31?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b),document.fonts.load('24px F'),readGameText()]);
 route=data.route;trees=data.trees;blocks=data.blocks;roadLines=data.roads;
 bank(terrain);siteDetails();prepare();landscape();makeTraffic(data.truckPath);car();initJobs(data);$('menu').hidden=false;welcome();tick(performance.now())
}
init().catch(e=>{$('heading').textContent=uiText('driving.unableToStart');$('copy').textContent=e.message+'';console.error(e)})
