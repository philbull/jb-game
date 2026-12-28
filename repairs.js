'use strict';
function createWorkshop(){
 const canvas=$('lattice'),g=canvas.getContext('2d'),timeLimit=120;
 const text=(k,v)=>uiText('repair.'+k,v);
 const types=[
  {tool:'paint',issue:'rust',duration:2,stars:1,colour:'#ff9a49',path:'M4 6h12v6H4z M16 7h4v4h-4 M6 12v9h5v-9 M7 6V2h6v4 M23 7l3-2m-3 4h4m-4 2 3 2'},
  {tool:'welder',issue:'crack',duration:7,stars:3,colour:'#65dcff',path:'M3 20l8-8 4 4-8 8z M13 14l6-6m1-3V1m3 6 4-2m-4 5 4 2m-10-7-3-3'},
  {tool:'driver',issue:'bolt',duration:4,stars:2,colour:'#ffd855',path:'M3 5h13v9H3z M6 14v7h5v-7 M4 21h10v3H4z M16 7h5v5h-5 M21 9h6'}
 ];
 const buttons=types.map((t,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<svg viewBox="0 0 29 26"><path d="'+t.path+'"/></svg><span></span><small></small>';
  b.style.setProperty('--accent',t.colour);b.onclick=()=>choose(i);
  $('tools').append(b);return b
 });
 let phase='idle',saved,time,score,held={},action=false,pressed=false,selected=0,defects=[],next,sequence;
 let aim={x:.5,y:.5},target,working,progress=0,wrongUntil=0,flash,back,returnIn;
 let width,height,radius,sites=[];
 // One persistent flask on each edge, in random order. The two start times
 // are separated so both bonuses have time to be useful.
 let showingBoost,flasks=[],boostUntil=0,sipping=null,flaskRadius=0;
 let flights=[],pigeon=null,blocked=false;
 // One random start per band, with room for each flight to finish.
 function planFlights(){
  const count=7,band=80/count;
  flights=Array.from({length:count},(_,i)=>({
   start:20+band*i+(i===count-1?band:band-8)*Math.random(),
   angle:Math.random()*TAU, drift:Math.random()*.64-.32,
   duration:2*(2.7+Math.random()*1.1)
  }));
  pigeon=null;blocked=false
 }
 function flyby(){
  const f=flights.find(f=>time>=f.start&&time<f.start+f.duration);
  if(!f)return null;
  const u=(time-f.start)/f.duration,a=f.angle,c=cos(a),s=sin(a);
  const r=clamp(radius*2.25,33,67),drift=f.drift*min(width,height);
  const distance=(u-.5)*(abs(c)*width+abs(s)*height+2*r);
  return {x:width/2+c*distance-s*drift,y:height/2+s*distance+c*drift,r,a}
 }
 function drawPigeon(){
  if(!pigeon)return;
  const {x,y,r,a}=pigeon;
  g.save();g.translate(x,y);
  circle(0,0,r,'rgba(255,166,64,.15)');circle(0,0,r,'#ffbf61',2);
  g.rotate(a);g.scale(r/60,r/60);
  function shape(path,fill){
   const p=new Path2D(path);g.fillStyle=fill;g.fill(p);
   g.strokeStyle='#182940';g.lineWidth=1.5;g.stroke(p)
  }
  shape('M-15 -7L-49 -17Q-56 0 -49 17L-15 7Z','#394453');
  shape('M-35 -12L-43 -14L-43 14L-35 12Z','#8797a9');
  shape('M-33 0Q-4 -23 25 -10L25 10Q-4 23 -33 0Z','#9aaabc');
  for(const side of [-1,1]){
   g.save();g.scale(1,side*(.67+.33*cos(time*22)));
   shape('M14 5Q21 33 -18 55L-16 49L-25 52L-22 45L-30 46L-12 10Z','#48556a');
   shape('M14 5Q19 27 -4 41L-23 32L-12 8Z','#c1ced7');
   shape('M3 36L-20 27L-18 23L6 32Z M10 26L-16 19L-14 15L12 22Z','#354155');
   g.restore()
  }
  circle(18,0,13,'#366e70');circle(23,0,12,'#625378');
  shape('M35 -4L51 0L35 4Z','#e2ccad');
  circle(31,0,11,'#34475d');circle(40,0,3,'#efeee0');
  for(const s of [-1,1]){circle(34,s*7,3,'#ffad45');circle(35,s*7,1.6,'#121827')}
  g.restore()
 }
 function prepareTea(){
  const firstTop=Math.random()<.5;
  flasks=[30+24*Math.random(),66+24*Math.random()].map((at,i)=>({
   at,top:i===0?firstTop:!firstTop,position:.15+Math.random()*.67,held:0,taken:false
  }));
  boostUntil=0;sipping=null
 }
 function positionTea(){
  flaskRadius=clamp(min(width,height)*.07,15,29);
  const pad=flaskRadius+5;
  for(const f of flasks){
   // Snap to a clear patch of edge without moving the target during a hold.
   let best=-Infinity;
   for(let i=0;i<=50;i++){
    const u=.12+.70*i/50;
    const x=f.top?width*u:width-pad,y=f.top?pad:height*u;
    let clearance=Infinity;
    for(const p of sites)clearance=min(clearance,hypot(p.left-x,p.top-y));
    const rank=min(clearance,flaskRadius+radius*1.9+travel*1.42)-abs(u-f.position)*flaskRadius;
    if(rank>best){best=rank;f.x=x;f.y=y}
   }
   f.held=0
  }
  sipping=null
 }
 function updateTea(dt){
  sipping=null;
  for(const f of flasks){
   if(f.taken||time<f.at)continue;
   if(hypot(aim.x*width-f.x,aim.y*height-f.y)>radius*1.23+flaskRadius*.86){
    f.held=0;continue
   }
   sipping=f;
   f.held+=min(dt,time-f.at);
   if(f.held>=2-1e-8){
    f.taken=true;sipping=null;
    boostUntil=max(time,boostUntil)+20;showTeaSteam();
    beep(740,.11);beep(1100,.15,.11)
   }
  }
 }
 function paintTea(){
  for(const f of flasks){
   if(f.taken||time<f.at)continue;
   g.save();g.translate(f.x,f.y);g.scale(flaskRadius/26,flaskRadius/26);
   circle(0,0,26,'#062432');circle(0,0,23,'#106358');
   circle(0,0,23,'#baffe6',2);
   if(f.held)circle(0,0,25,'#ffda65',5,TAU*f.held/2);
   g.rotate(.24);
   function trim(x,y,w,h,r,c){
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
   }
   trim(3,-8,11,18,4,'#b4d8db');trim(5,-5,6,12,2,'#106358');
   trim(-7,-15,12,8,2,'#b4d8db');trim(-10,-19,18,7,2,'#ffbe44');
   trim(-10,-10,18,28,4,'#e9ffff');trim(-10,-5,18,18,1,'#f5a528');
   trim(-7,-16,3,32,1,'#ffffff70');
   g.fillStyle='#08443e';g.beginPath();g.moveTo(1,-4);g.lineTo(-5,5);g.lineTo(-1,5);
   g.lineTo(-2,12);g.lineTo(4,2);g.lineTo(0,2);g.fill();g.restore()
  }
 }
 function choose(i){
  if(i!==selected){toolSound(-1);working=null;progress=0;wrongUntil=0}
  selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 function release(){toolSound(-1);held={};pressed=action=false;resetSticks()}
 function sheet(title,copy,label){
  $('repairTitle').textContent=title;$('repairCopy').textContent=copy;$('rStart').textContent=label;
  $('repairSheet').hidden=false;$('rPause').disabled=true;$('rStart').focus()
 }
 function enter(){
  if(!canObserve())return;
  saved=performance.now();state='repair';phase='ready';v=steer=0;keys={};release();
  if(gain)gain.gain.value=0;
  $('ui').style.visibility='hidden';$('repair').hidden=false;
  time=score=progress=wrongUntil=0;aim={x:.5,y:.5};target=working=flash=null;defects=[];next=0;sequence=0;
  buttons.forEach((b,i)=>{
   b.querySelector('span').textContent=(i+1)+' · '+text(types[i].tool);
  });
  planFlights();prepareTea();choose(0);resize();draw();sheet(text('intro'),text('instructions'),text('start'))
 }
 function start(){
  if(phase==='done')return exit();
  if(phase==='ready')spawn();
  release();phase='live';$('repairSheet').hidden=true;$('rPause').disabled=false;
  last=performance.now();setupAudio();beep(580)
 }
 function pauseGame(){
  if(phase==='paused')return start();
  if(phase!=='live')return;
  phase='paused';release();flasks.forEach(f=>f.held=0);sipping=null;progress=0;working=null;
  sheet(text('paused'),text('pauseBody'),interfaceText.resume)
 }
 function exit(){
  if(state!=='repair')return;
  if(pending)clockDelay+=performance.now()-saved;
  release();phase='idle';state='run';bayLocked=true;$('repair').hidden=true;show();notify(text('returned'))
 }
 function finish(){
  phase='done';release();draw();returnIn=8;
  let best=score;try{best=max(score,+localStorage.getItem('jb-repairs-stars-v2')||0);localStorage.setItem('jb-repairs-stars-v2',best)}catch{}
  sheet(text(score===1?'one':'result',{score}),text('summary',{fixed:sequence-defects.length,total:sequence,best}),text('exit'));
  beep(590);beep(880,.18,.12)
 }
 function spawn(){
  const candidates=sites.filter((p,i)=>!defects.some(d=>d.site===i));
  if(!candidates.length)return;
  const joint=candidates[Math.floor(Math.random()*candidates.length)],u=Math.random();
  defects.push({site:sites.indexOf(joint),type:u<.50?0:u<.85?2:1,born:time});
  sequence++;next=time+(10-6*time/timeLimit)/1.5
 }
 // Tool sounds share the effects mixer. Keep just one short loop per tool,
 // independent of the music player, and fade on release to avoid clicks.
 const samples=[];
 let toolVoice=null;
 function toolSample(kind){
  if(samples[kind])return samples[kind];
  const rate=audio.sampleRate,buf=audio.createBuffer(1,2*rate,rate);
  const out=buf.getChannelData(0);
  let low=0,high=0,spark=0,phase=0;
  for(let i=0;i<out.length;i++){
   const t=i/rate,noise=Math.random()*2-1;
   low+=.085*(noise-low);high+=.54*(noise-high);
   if(kind===0){
    // Pressurised spray with a slight, uneven flutter.
    out[i]=(high-low)*(.78+.12*sin(TAU*4*t)+.07*sin(TAU*13.5*t))
   }else if(kind===1){
    // Arc buzz under randomly spaced, short-lived sparks.
    spark=Math.random()<185/rate?1:spark*.978;
    out[i]=(.19+.8*spark)*noise+.17*sin(TAU*100*t)+.09*sin(TAU*200*t)
   }else{
    // DC motor, reduction gears and a little chatter under load.
    phase=TAU*188*t+.66*sin(TAU*9*t)+1.7*sin(TAU*2*t);
    const teeth=.5+.5*cos(TAU*28*t);
    out[i]=(.18*sin(phase)+.16*sin(phase*3)+.13*sin(phase*7)+.06*sin(phase*11))*(.72+.28*teeth)+(.14+.55*teeth**6)*high
   }
  }
  return samples[kind]=buf
 }
 function toolSound(kind){
  if(!audio||muted)kind=-1;
  if(toolVoice?.kind===kind)return;
  if(toolVoice){
   const {src,volume}=toolVoice,t=src.context.currentTime;
   volume.gain.cancelScheduledValues(t);
   volume.gain.setTargetAtTime(0,t,.012);src.stop(t+.07);toolVoice=null
  }
  if(kind<0)return;
  const src=audio.createBufferSource(),volume=audio.createGain(),t=audio.currentTime;
  src.buffer=toolSample(kind);src.loop=true;
  src.connect(volume);volume.connect(audio.destination);
  volume.gain.setValueAtTime(0,t);
  volume.gain.linearRampToValueAtTime([.025,.032,.036][kind],t+.04);
  if(kind===2){
   src.playbackRate.setValueAtTime(.5,t);
   src.playbackRate.linearRampToValueAtTime(1,t+.13)
  }
  src.start();toolVoice={kind,src,volume}
 }
 function clang(){
  setupAudio();if(!audio||muted)return;
  const t=audio.currentTime;
  for(const hz of [196,217,547,851,1291,2258]){
   const wave=audio.createOscillator(),vol=audio.createGain();wave.frequency.value=hz;
   vol.gain.setValueAtTime(.033,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.47);
   wave.connect(vol);vol.connect(audio.destination);wave.start(t);wave.stop(t+.5)
  }
 }
 function frame(dt){
  if(phase==='done'){
   returnIn-=dt;if(returnIn<=0)return exit();
   $('rStart').textContent=text('countdown',{n:Math.ceil(returnIn)});return
  }
  if(phase!=='live')return;
  const stick=sticks.repair,dx=+!!held.d-+!!held.a+stick.x,dy=+!!held.s-+!!held.w-stick.y;
  const distance=min(dt,.1)*clamp(max(width,height)*.39,210,630)/max(1,hypot(dx,dy));
  aim.x=clamp(aim.x+dx*distance/width,0,1);aim.y=clamp(aim.y+dy*distance/height,0,1);
  const delta=min(dt,timeLimit-time);time+=delta;
  if(time>=next&&time<timeLimit)spawn();
  const previousBoostEnd=boostUntil;
  panCamera();updateTea(delta);
  let nearest=radius*1.22;target=null;
  for(const d of defects){
   const p=sites[d.site],dist=hypot(aim.x*width-p.x,aim.y*height-p.y);
   if(!sipping&&dist<nearest){target=d;nearest=dist}
  }
  pigeon=flyby();
  const joint=target&&sites[target.site];
  blocked=!!(joint&&pigeon&&hypot(joint.x-pigeon.x,joint.y-pigeon.y)<=pigeon.r+radius);
  if(working!==target||!(action||pressed)||!target){working=null;progress=0}
  if((action||pressed)&&target&&!blocked){
   if(selected!==target.type){
    if(time>=wrongUntil){wrongUntil=time+.65;clang()}
   }else{
    working=target;
    // Split frames that straddle expiry. Work is stored in normal tool seconds.
    const from=max(time-delta,target.born),fast=max(0,min(time,previousBoostEnd)-from);
    progress+=(time-from)+fast;
    if(progress>=types[selected].duration-1e-8){
     const stars=types[target.type].stars;score+=stars;flash={stars,site:target.site,t:time};defects.splice(defects.indexOf(target),1);
     target=working=null;progress=0;beep(660,.09);beep(990,.14,.085)
    }
   }
  }
  toolSound(working&&!blocked?selected:-1);
  draw();if(time>=timeLimit-1e-8)finish()
 }
 function key(e,on){
  let k=e.key.toLowerCase();k=inputs[k]||k;
  if(!['w','a','s','d','brake','p','escape','enter','1','2','3'].includes(k))return;
  if(k==='enter'&&e.target?.tagName==='BUTTON')return;
  e.preventDefault();
  if(on&&!e.repeat){
   if(k==='p')return pauseGame();
   if(k==='escape')return phase==='live'?pauseGame():exit();
   if(k==='enter'&&phase!=='live')return start();
   if('123'.includes(k))choose(+k-1)
  }
  if(phase==='live'){if(k==='brake'){action=on;if(!action&&!pressed){toolSound(-1);working=null;progress=0}}else held[k]=on}
 }
 $('rStart').onclick=start;$('rExit').onclick=exit;$('rPause').onclick=pauseGame;
 holdButton($('useTool'),v=>{pressed=phase==='live'&&v;if(!action&&!pressed){toolSound(-1);working=null;progress=0}});
 window.addEventListener('blur',()=>{if(state==='repair'&&phase==='live')pauseGame()});
 window.addEventListener('resize',()=>{if(state==='repair'){resize();draw()}});
 // Visible fasteners, plates and brace ends projected from the v13 Blender
 // model. Coordinates are in the original 2400 x 1810 camera frame.
 const joints=[
  [1840,1208],[1820,1251],[1783,1287],[1741,1304],[1817,1148],[1686,1274],[1741,1164],[1707,1197],
  [2202,292],[2157,351],[2120,375],[2242,345],[2138,282],[2061,361],[1132,860],[1100,900],
  [1065,931],[1177,914],[1144,953],[1153,815],[1202,866],[1089,986],[1110,805],[1044,878],
  [2212,1779],[1943,1663],[1981,1627],[2157,1273],[2117,1320],[2223,1456],[2103,1266],[2067,1292],
  [2142,1220],[2286,1651],[2147,1454],[2245,1354],[2186,1603],[2332,1543],[2268,935],[2257,1772],
  [2240,827],[1772,1233],[2361,470],[1997,731],[2033,542],[2317,1355],[942,1770],[2362,1366],
  [874,1786],[954,1636],[921,1667],[980,1513],[2207,37],[935,1551],[2286,163],[2333,294],
  [2291,100],[1006,1403],[959,1439],[1028,1307],[982,1338],[2371,230],[1046,1225],[1005,1247],
  [2067,26],[1961,102],[1064,1139],[1871,185],[1025,1175],[1784,265],[1083,1062],[1700,343],
  [1042,1096],[1618,419],[1539,492],[1462,563],[1059,1023],[427,1759],[1387,633],[493,1675],
  [557,1593],[621,1511],[1314,700],[685,1430],[748,1350],[1243,765],[810,1271],[871,1192],
  [932,1114],[996,1041],[1201,739],[1263,667],[1293,1048],[1311,598],[1235,974],[1358,530],
  [1149,767],[1404,464],[1404,1141],[1343,1072],[1449,399],[1493,335],[1510,1229],[1161,715],
  [1453,1159],[993,911],[1578,213],[1619,153],[1610,1313],[1554,1244],[1173,671],[1660,95],
  [1699,37],[251,1743],[1795,1468],[280,1666],[921,915],[320,1591],[1197,551],[359,1522],
  [868,922],[2041,1675],[403,1465],[2116,1738],[1213,481],[427,1403],[2371,1775],[460,1339],
  [814,926],[491,1283],[1227,420],[2336,1658],[2001,263],[529,1235],[768,931],[2344,1592],
  [557,1183],[57,1768],[2192,1723],[2129,1787],[2182,453],[63,1721],[2175,1661],[2067,1786],
  [603,1080],[2031,1753],[629,1033],[90,1647],[691,939],[1919,1732],[400,858],[934,866],
  [116,1585],[1386,1086],[1755,1674],[1713,1657],[160,1470],[301,1281],[172,1414],[660,1362],
  [810,1365],[1593,1405],[30,1570],[539,1411],[59,1526],[1536,1613],[476,378],[1024,373],
  [1562,1564],[480,1504],[1031,1516],[499,1606],[1037,1617],[196,812],[1347,812],[55,627],
  [1500,630],[972,1700],[585,1690],[722,1160],[852,1745],[711,1739],[614,1207],[974,1215],
  [559,1290],[1960,303],[1529,1106],[1050,1399],[1715,1010],[890,1520],[1657,1537],[1611,1515],
  [1949,980],[1907,958],[2049,738],[2127,524],[2067,510],[2228,176],[2173,168],[1760,63],
  [1801,106],[1848,139],[1935,206],[2053,312],[2251,519],[2273,613],[2343,727],[626,831],
  [678,831],[574,823],[731,823],[499,841],[783,845],[450,849],[860,849],[353,852],
  [989,867],[309,884],[266,900],[224,917],[180,919],[141,948],[95,992],[1278,1004],
  [48,1029],[1324,1013],[1441,1110],[1556,1292],[1568,1338],[701,1340],[615,1365],[855,1376],
  [571,1375],[902,1375],[945,1395],[508,1445],[1614,1444],[1019,1463],[487,1550],[1043,1562],
  [531,1652],[1009,1651],[641,1714],[917,1728],[808,1742],[758,1742]
 ];
 let offsetX=0,offsetY=0,travel=0;
 const image=new Image();
 image.onload=()=>{if(state==='repair'){resize();draw()}};
 image.src='lovell-v13.webp';
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function panCamera(){
  offsetX=reduceMotion.matches?0:(1-2*aim.x)*travel;
  offsetY=reduceMotion.matches?0:(1-2*aim.y)*travel;
  for(const p of sites){
   p.x=p.left+offsetX;p.y=p.top+offsetY
  }
 }
 function resize(){
  // Keep enough structure visible even in an ultra-wide window.
  const area=canvas.parentElement;
  width=max(1,min(area.clientWidth,6*area.clientHeight));
  height=max(1,min(area.clientHeight,3*area.clientWidth));
  canvas.style.width=width+'px';canvas.style.height=height+'px';canvas.style.margin='auto';
  const ratio=min(2,devicePixelRatio||1);
  canvas.width=width*ratio;canvas.height=height*ratio;g.setTransform(ratio,0,0,ratio,0,0);
  const short=min(width,height);
  travel=min(11,short*.021);
  const scale=max((width+2*travel)/2400,(height+2*travel)/1810);
  const left=(width+2*travel-2400*scale)*.42-travel,top=(height+2*travel-1810*scale)*.48-travel;
  // Pan the complete assembly and targets together. Separating connected
  // trusses into moving layers would open gaps at the joints.
  back=document.createElement('canvas');
  back.width=Math.ceil((width+2*travel)*ratio);
  back.height=Math.ceil((height+2*travel)*ratio);
  const b=back.getContext('2d');
  b.scale(back.width/(width+2*travel),back.height/(height+2*travel));
  if(image.naturalWidth)b.drawImage(image,left+travel,top+travel,2400*scale,1810*scale);
  // Spread repairs across visible steel even after rotating a phone. Retain the
  // same number of slots and deterministic ordering so no fault is discarded.
  const margin=min(41,short*.098)+travel;
  const options=joints.map(([x,y])=>({left:left+x*scale,top:top+y*scale}))
   .filter(p=>p.left>margin&&p.left<width-margin&&p.top>margin&&p.top<height-margin);
  sites=[];
  let spacing=Infinity;
  while(sites.length<30&&options.length){
   let best=-1,index=0;
   options.forEach((p,i)=>{
    let gap=Infinity;
    for(const q of sites)gap=min(gap,hypot(p.left-q.left,p.top-q.top));
    if(gap>best){best=gap;index=i}
   });
   spacing=min(spacing,best);sites.push(options.splice(index,1)[0])
  }
  radius=clamp(min(short*.085,spacing*.405),12,29);
  positionTea();panCamera()
 }
 function circle(x,y,r,colour,stroke=0,end=TAU){
  g.beginPath();g.arc(x,y,r,-PI/2,end-PI/2);
  if(stroke){g.strokeStyle=colour;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=colour;g.fill()}
 }
 function draw(){
  g.drawImage(back,offsetX-travel,offsetY-travel,width+2*travel,height+2*travel);
  for(const d of defects){
   const p=sites[d.site],c=types[d.type].colour;
   g.save();g.translate(p.x,p.y);g.scale(radius/24,radius/24);
   circle(0,0,22,'#091c35',5);circle(0,0,22,c,2.8);
   if(d.type===0){
    for(let i=0;i<34;i++)circle(sin(i*71)*13,cos(i*37)*12,2+i%5,['#a63c19','#73301c','#ed822b'][i%3])
   }else if(d.type===1){
    g.beginPath();g.moveTo(-5,-18);g.lineTo(6,-5);g.lineTo(-5,1);g.lineTo(6,17);
    g.strokeStyle='#05263c';g.lineWidth=7;g.stroke();g.strokeStyle=c;g.lineWidth=2;g.stroke()
   }else{
    circle(0,0,11,'#43596a');circle(0,1,8,'#091b2c');circle(0,0,11,c,2)
   }
   if(time-d.born<.85){g.globalAlpha=1-(time-d.born)/.85;circle(0,0,26+15*(time-d.born),c,2)}
   g.restore()
  }
  drawPigeon();paintTea();
  const x=aim.x*width,y=aim.y*height,r=radius*1.23;
  const pct=progress/types[selected].duration,wrong=target&&selected!==target.type&&time<wrongUntil;
  circle(x,y,r,'#0d1e2f',7);circle(x,y,r,blocked?'#ffbf61':target?'#fffadf':'#ff475a',3);
  for(let i=0;i<4;i++){const a=i*PI/2;circle(x+cos(a)*r,y+sin(a)*r,3,'#fff')}
  circle(x,y,2.2,'#fff');
  if(pct)circle(x,y,r+4,'#53ffbc',5,TAU*pct);
  if(flash&&time-flash.t<.9){
   const p=sites[flash.site];g.save();g.font='bold 26px sans-serif';g.fillStyle='#ffdf55';
   g.textAlign='center';g.shadowBlur=4;g.shadowColor='black';g.fillText('★ +'+flash.stars,p.x,p.y-32*(time-flash.t));g.restore()
  }
  $('unfixed').textContent=text('open',{n:defects.length});
  $('repairTime').textContent=timeStr(Math.ceil(timeLimit-time));$('repairScore').textContent='★ '+score;
  const boosted=time<boostUntil&&phase!=='done';
  $('repairName').hidden=boosted;
  $('teaStatus').hidden=!boosted;
  if(boosted){
   const label=text('boost',{n:Math.max(1,Math.ceil(boostUntil-time-1e-8))});
   if($('teaLeft').textContent!==label)$('teaLeft').textContent=label
  }
  if(boosted!==showingBoost){
   showingBoost=boosted;
   buttons.forEach((b,i)=>{
    const type=types[i];
    b.querySelector('small').textContent=text('pair',{stars:type.stars,issue:text(type.issue),seconds:type.duration/(boosted?2:1)})
   })
  }
  $('toolDeck').classList.toggle('boosted',boosted);
  $('work').value=sipping?sipping.held/2:pct;
  $('defect').textContent=text(sipping?'tea':target?types[target.type].issue:'search');
  $('action').textContent=sipping?text('collectTea'):blocked?text('blocked'):wrong?text('wrong'):progress?Math.floor(pct*100)+'%':target?text('hold'):text('aim');
  $('useTool').classList.toggle('working',!!progress);$('useTool').classList.toggle('wrong',!!wrong)
 }
 return {enter,key,frame,musicTime:()=>phase==='live'?time:null}
}
