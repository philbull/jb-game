'use strict';
// Coordinates are metres east and north of the Lovell pivot.
const mementos=[];
const foundKey='jb-lovell-possessions';
let foundItems=0;

// The four surveyed pads use precisely the same edges as cart collisions.
function gravelPads(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#ada997';ctx.fillRect(0,0,1024,1024);
 let seed=51;
 function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<11000;i++){
  ctx.fillStyle=i%2?'#a39e8d':'#b8b4a3';
  ctx.fillRect(noise()*1024,noise()*1024,6+noise()*19,6+noise()*19)
 }
 const stones=['#beb9a9','#726f67','#e1dcc8','#989688','#a8a397','#c5c2b6'];
 for(let i=0;i<95000;i++){
  const x=noise()*1024,y=noise()*1024,w=1+noise()*4;
  ctx.fillStyle=stones[i%stones.length];ctx.fillRect(x,y,w,1+noise()*2.6)
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const surface=new T.MeshLambertMaterial({map:texture});
 for(const index of [107,108,109,110]){
  const {p,l,r,b,t}=region(blocks[index]);
  const geom=new T.ShapeGeometry(new T.Shape(p.map(([u,v])=>new T.Vector2(u,v))));
  const {position,uv}=geom.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)-l)/(r-l),(position.getY(i)-b)/(t-b));
  mesh(scene,geom,surface,0,.055,0).rotation.x=-PI/2
 }
}

// Reprofile cabins in the baked parking meshes while leaving tyres, chassis,
// lights and the separate convertible in their original positions.
function varyRoofs(){
 const bays=[];
 for(let i=112;i<=151;i++){
  if(i===118||i%3===0)continue;
  const [a,b,c]=blocks[i],dx=c[0]-b[0],dy=c[1]-b[1],len=hypot(dx,dy);
  bays.push({u:(a[0]+c[0])/2,v:(a[1]+c[1])/2,s:dx/len,t:dy/len,tall:i%3===1})
 }
 for(const o of scene.children){
  if(!o.userData.site)continue;
  const geo=o.geometry,attr=geo.attributes.position;
  let changed=false;
  for(let j=0;j<attr.count;j++){
   const h=attr.getY(j);if(h<=.95||h>1.68)continue;
   const u=attr.getX(j),v=-attr.getZ(j);
   for(const bay of bays){
    const x=u-bay.u,y=v-bay.v;
    if(abs(x)>3||abs(y)>3)continue;
    const z=x*bay.s+y*bay.t;
    if(abs(z)>2.1||abs(x*bay.t-y*bay.s)>1.06)continue;
    const shift=bay.tall ? .12*z : -.26*z;
    attr.setXYZ(j,u+shift*bay.s,.92+(h-.92)*(bay.tall?1.42:.71),-v-shift*bay.t);
    changed=true;break
   }
  }
  if(changed){attr.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()}
 }
}
function parkedVehicle(e,n,angle,paint,style){
 const p=group(scene,e,.04,-n);p.rotation.y=angle;
 const van=style===2,estate=style===1,length=[3.62,4.54,4.68][style],height=[1.44,1.58,2.05][style];
 const dark=0x202737,glass=0x2f5062;
 box(p,paint,0,.62,0,1.84,.72,length);
 box(p,dark,0,.3,0,1.86,.12,length+.04);
 const rear=length/2-(style===0?.41:.12);
 box(p,glass,0,(height+.95)/2,(rear-1)/2,1.67,height-.95,rear+1);
 box(p,paint,0,height,(rear-.82)/2,1.73,.105,rear+.96);
 box(p,glass,0,(height+.95)/2,-1.07,1.67,height-.88,.32).rotation.x=.29;
 if(van)box(p,paint,0,1.49,1.1,1.81,1.1,2.4);
 for(const side of [-1,1]){
  for(const z of [-.92,.08,rear-.07])box(p,paint,side*.836,(height+.94)/2,z,.09,height-.9,.103);
  if(estate)box(p,dark,.65*side,height+.105,.35,.06,.077,2.8);
  box(p,dark,side*.976,1.08,-.82,.25,.13,.18);
  box(p,0xfff6ce,side*.67,.8,-length/2,.41,.18,.04);
  box(p,0xb92335,side*.76,.77,length/2,.22,.32,.04);
  for(const end of [-1,1]){
   const z=end*length*.315;
   cyl(p,0x1d2027,.86*side,.32,z,.325,.23).rotation.z=PI/2;
   cyl(p,0xbfc7cb,.98*side,.32,z,.204,.03).rotation.z=PI/2
  }
 }
 box(p,0xffcf46,0,.59,length/2,.52,.15,.05);
 box(p,dark,0,.57,-length/2,.87,.2,.06);
 const poly=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>
  [e+x*cos(angle)+z*length/2*sin(angle),n+x*sin(angle)-z*length/2*cos(angle)]);
 blocks.push(poly)
}
function arrayBoard(){
 const board=group(scene,192,.05,164);board.rotation.y=1.15;
 for(const s of [-1,1]){
  box(board,0x343754,s*2.55,1.64,0,.15,3.28,.2);
  const u=192+s*2.55*cos(board.rotation.y),v=-164+s*2.55*sin(board.rotation.y);
  blocks.push([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,y])=>[u+.09*x,v+.09*y]))
 }
 box(board,0x070068,0,2.11,0,6.6,2.23,.25);
 const face=label(board,'',6.43,2.07,0,2.11,.131,'#fafaff','#070068');
 const map=face.material.map,g=map.image.getContext('2d');
 const ink=g.createLinearGradient(50,30,110,135);ink.addColorStop(0,'#e4005f');ink.addColorStop(1,'#070068');
 g.strokeStyle=ink;g.lineWidth=7;
 for(let i=0;i<4;i++){g.beginPath();g.arc(81,83,20+12*i,-2.7+i*.32,1.65+i*.35);g.stroke()}
 g.fillStyle='#e4005f';g.beginPath();g.arc(81,83,9,0,TAU);g.fill();
 g.fillStyle='#070068';g.textAlign='left';g.font='bold 57px S, sans-serif';g.fillText(uiText('signs.hydrogen'),160,57,330);
 g.fillStyle='#e4005f';g.font='bold 48px S, sans-serif';g.fillText(uiText('signs.arrayHQ'),160,113,327);
 mesh(board,face.geometry,face.material,0,2.11,-.131).rotation.y=PI
}
function pavilionDoors(){
 // Face east along the entrance path into the cut-out in the grass dome.
 const p=group(scene,365.7,.16,-283);p.rotation.y=PI/2;
 const frame=0x293844;
 box(p,frame,0,1.62,0,6.36,3.24,.3);
 for(const i of [-1,1]){
  for(const x of [.76,2.29]){
   box(p,x<1?0x40667a:0x568398,i*x,1.56,x<1?.23:.17,1.46,2.9,.08);
   box(p,0xd3edf0,i*x,1.36,.29,1.43,.066,.025);
   box(p,0x98baca,i*x,2.51,.29,.06,.73,.015).rotation.z=-.48
  }
  box(p,0xb6c5cb,i*.052,1.54,.28,.07,2.96,.09);
  box(p,frame,i*3.23,1.64,.44,.19,3.27,1.2);
  box(p,0xe9bd47,i*.17,1.28,.31,.05,.57,.07)
 }
 box(p,frame,0,3.21,.54,6.8,.17,1.53);
 box(p,0x191f2b,0,3.03,.34,.56,.16,.15);
 box(p,0x9edcd2,0,3.05,.425,.11,.05,.02);
 box(p,0x536066,0,.07,.39,6.3,.09,.84)
}

function hidePossessions(){
 try{foundItems=(Number(localStorage.getItem(foundKey))||0)&15}catch{}
 const brass=0xb87b35,cream=0xffebbc,wood=0x884528,dark=0x232b36;
 function place(name,e,n,angle){
  const root=group(scene,e,.085,-n),bit=1<<mementos.length;
  root.rotation.y=angle;root.visible=!(foundItems&bit);
  mementos.push({name,e,n,bit,root});return root
 }
 const bike=place('bike',397,-368,.5);
 for(const x of [-.61,.61]){
  mesh(bike,new T.TorusGeometry(.38,.045,8,32),dark,x,.4,0);
  for(let i=0;i<6;i++){
   const dx=.36*cos(i*PI/6),dy=.36*sin(i*PI/6);
   bar(bike,0xc4cbcc,V(x-dx,.4-dy,0),V(x+dx,.4+dy,0),.009)
  }
 }
 const frame=[[-.61,.4],[-.21,1.02],[.44,.99],[.61,.4],[-.03,.35]];
 for(const [a,b] of [[0,1],[1,2],[2,3],[0,4],[1,4],[2,4]])
  bar(bike,0x1c705e,V(...frame[a],0),V(...frame[b],0),.035);
 cyl(bike,brass,-.03,.35,0,.121,.075).rotation.x=PI/2;
 box(bike,wood,-.22,1.09,0,.35,.09,.17);
 bar(bike,brass,V(.44,.99,0),V(.39,1.22,0),.03);
 box(bike,dark,.39,1.22,0,.063,.061,.58);
 oval(bike,cream,.51,1.12,0,.086,.08,.073);
 const lamp=place('lamp',341,336,0);
 cyl(lamp,wood,0,.08,0,.37,.13);cyl(lamp,brass,0,.95,0,.054,1.8);
 for(const y of [.21,1.53,2.2])oval(lamp,brass,0,y,0,.105,.14,.105);
 mesh(lamp,new T.CylinderGeometry(.26,.51,.61,16),plain(0xffcf74),0,1.91,0);
 cyl(lamp,wood,0,1.615,0,.515,.046);cyl(lamp,wood,0,2.207,0,.268,.035);
 cyl(lamp,brass,.26,1.42,0,.015,.45);oval(lamp,cream,.26,1.2,0,.045,.064,.045);
 const book=place('notebook',305,193,.65);
 const cover=group(book,0,.44,0);cover.rotation.x=-.37;
 box(cover,cream,0,0,0,.75,.91,.12);
 for(const z of [-.08,.08])box(cover,0x82322c,0,0,z,.8,.97,.05);
 box(cover,wood,-.37,0,0,.11,.98,.22);box(cover,brass,.26,0,.12,.05,.97,.02);
 box(cover,cream,-.035,.18,.12,.38,.19,.02);
 for(let i=0;i<2;i++)box(cover,wood,-.035,.16+i*.055,.135,.25,.013,.01);
 const cricket=place('cricket',191,-257,.4);
 const bat=group(cricket,0,.64,0);bat.rotation.z=-.29;
 box(bat,0xffdc97,0,-.16,0,.24,.88,.12);
 cyl(bat,wood,0,.33,0,.067,.27);cyl(bat,0x274035,0,.63,0,.059,.47);
 box(bat,0xc44030,0,.14,.065,.19,.078,.012);
 oval(cricket,0xa31726,.34,.13,.1,.137,.137,.137);
 mesh(cricket,new T.TorusGeometry(.137,.009,6,24),cream,.34,.13,.1).rotation.y=.75
}
function collectPossessions(){
 for(const item of mementos){
  if((foundItems&item.bit)||range(item.e,item.n)>1.8)continue;
  foundItems|=item.bit;item.root.visible=false;
  try{localStorage.setItem(foundKey,String(foundItems))}catch{}
  const count=updateCollectionTab();
  notify(uiText('collection.found',{item:uiText('collection.'+item.name),count}));
  beep(785,.095);beep(count===4?1568:1047,.15,.11)
 }
}
function updateCollectionTab(){
 const count=mementos.filter(q=>foundItems&q.bit).length;
 const tab=$('collectionStars');
 tab.hidden=count===0;
 tab.textContent='★'.repeat(count);
 return count
}
function siteDetails(){
 gravelPads();varyRoofs();
 parkedVehicle(158.6,-183.65,-.36,0x29778a,0);
 parkedVehicle(161.32,-190.79,-.36,0xe2af3f,1);
 parkedVehicle(174,-193,-.4,0xece9e0,2);
 arrayBoard();pavilionDoors();hidePossessions();updateCollectionTab()
}
