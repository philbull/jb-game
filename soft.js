// Software depth buffer for browsers without WebGL. Uses the same scene graph.
class SoftView{
 constructor(){
  this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:false});
  this.data=new WeakMap();this.tex=new WeakMap();this.tmp=new Float32Array(600000);this.inst=new T.Matrix4();this.combined=new T.Matrix4();this.mv=new T.Matrix4()
 }
 setSize(w,h){
  this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';
  let q=Math.min(1,Math.sqrt((this.fast?330000:1150000)/(w*h)));
  this.W=this.domElement.width=Math.round(w*q);this.H=this.domElement.height=Math.round(h*q);
  this.image=this.ctx.createImageData(this.W,this.H);this.pixels=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(this.W*this.H);
 }
 setPixelRatio(){}
 render(scene,cam){
  scene.updateMatrixWorld();cam.updateMatrixWorld();
  let view=cam.matrixWorldInverse,W=this.W,H=this.H,D=H*.5/Math.tan(cam.fov*Math.PI/360);this.D=D;
  this.z.fill(0);
  for(let y=0;y<H;y++){
   let t=clamp((y/H-.04)*1.95,0,1);
   const night=scene.userData.sky?.material.uniforms.night.value||0;
   if(night){
    const R=85+137*t,G=194+45*t,B=252-5*t;
    this.pixels.fill(0xff000000|((B+(52+54*t-B)*night)<<16)|((G+(21+42*t-G)*night)<<8)|((R+(12+80*t-R)*night)|0),y*W,(y+1)*W);continue
   }
   this.pixels.fill(0xff000000|((252-5*t)<<16)|((194+45*t)<<8)|(85+137*t),y*W,(y+1)*W)
  }
  const frustrum=new T.Frustum().setFromProjectionMatrix(this.mv.multiplyMatrices(cam.projectionMatrix,view));
  if(!!this.fast!==(state==='run'||state==='rescue')){this.fast=state==='run'||state==='rescue';this.setSize(innerWidth,innerHeight);return this.render(scene,cam)}
  let items=[];
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.material.isShaderMaterial)return;
   if(o.isInstancedMesh||frustrum.intersectsObject(o))items.push(o)
  });
  for(let o of items){
   let m=o.material,geo=o.geometry;
   if(o.isInstancedMesh){
    let a=o.instanceMatrix.array,b=o.instanceColor?.array;
    for(let i=0;i<o.count;i++){
     let k=i*16,xx=a[k+12],yy=a[k+13],zz=a[k+14],v=view.elements;
     let d=-(v[2]*xx+v[6]*yy+v[10]*zz+v[14]);
     if(d< -9||d>305||(d>92&&yy<3)||Math.abs(v[0]*xx+v[4]*yy+v[8]*zz+v[12])>W*.5/D*d+13)continue;
     this.inst.fromArray(a,k);this.draw(o,this.inst,view,b,i*3)
    }
   }else this.draw(o,o.matrixWorld,view,null,0)
  }
  this.ctx.putImageData(this.image,0,0)
 }
 draw(o,world,view,instance,k){
  let m=o.material,g=o.geometry,vert=g.attributes.position.array,idx=g.index?.array,col=g.attributes.color?.array;
  let mv=this.mv.multiplyMatrices(view,world).elements,W=this.W,H=this.H,D=this.D;
  let tmp=this.tmp;if(tmp.length<vert.length)tmp=this.tmp=new Float32Array(vert.length);
  for(let i=0;i<vert.length;i+=3){
   let x=vert[i],y=vert[i+1],z=vert[i+2];
   tmp[i]=mv[0]*x+mv[4]*y+mv[8]*z+mv[12];tmp[i+1]=mv[1]*x+mv[5]*y+mv[9]*z+mv[13];tmp[i+2]=-mv[2]*x-mv[6]*y-mv[10]*z-mv[14]
  }
  let R=0,G=0,B=0,tex=null,uv=null;
  if(m.map){
   tex=this.tex.get(m.map);if(!tex){
    let img=m.map.image;tex={w:img.width,h:img.height,p:new Uint32Array(img.getContext('2d').getImageData(0,0,img.width,img.height).data.buffer)};this.tex.set(m.map,tex)
   }
   uv=g.attributes.uv.array
  }
  if(!col){
   let c=m.color;R=255*(instance?instance[k]:c.r)**.4545;G=255*(instance?instance[k+1]:c.g)**.4545;B=255*(instance?instance[k+2]:c.b)**.4545
  }
  let sR=R,sG=G,sB=B,limit=Math.min(g.drawRange.count,idx?idx.length:vert.length/3),light=view.elements;
  let lx=light[0]*.616+light[4]*.753+light[8]*.232,ly=light[1]*.616+light[5]*.753+light[9]*.232,lz=light[2]*.616+light[6]*.753+light[10]*.232;
  let rx=W*.5/D,ry=H*.5/D;
  for(let j=0;j<limit;j+=3){
   let a=(idx?idx[j]:j)*3,b=(idx?idx[j+1]:j+1)*3,c=(idx?idx[j+2]:j+2)*3;
   let A=tmp[a+2],B0=tmp[b+2],C=tmp[c+2];
   if(A<.15&&B0<.15&&C<.15)continue;
   let X=tmp[a],Y=tmp[b],Z=tmp[c];
   if((X< -rx*A&&Y< -rx*B0&&Z< -rx*C)||(X>rx*A&&Y>rx*B0&&Z>rx*C))continue;
   let u=tmp[a+1],v=tmp[b+1],w=tmp[c+1];
   if((u< -ry*A&&v< -ry*B0&&w< -ry*C)||(u>ry*A&&v>ry*B0&&w>ry*C))continue;
   let q=1;
   if(!m.isMeshBasicMaterial){
    let abx=Y-X,aby=v-u,abz=A-B0,acx=Z-X,acy=w-u,acz=A-C;
    let nx=aby*acz-abz*acy,ny=abz*acx-abx*acz,nz=abx*acy-aby*acx;
    let sign=nx*X+ny*u-nz*A>0?-1:1;
    let shade=(nx*lx+ny*ly+nz*lz)*sign/Math.sqrt(nx*nx+ny*ny+nz*nz+.00000000000001);
    q=.756+.315*Math.max(0,shade)+.081*Math.min(0,shade)
   }
   if(col){let off=a/3*4;R=255*Math.sqrt(col[off]/255);G=255*Math.sqrt(col[off+1]/255);B=255*Math.sqrt(col[off+2]/255)}
   let fog=clamp((A+B0+C)/3/410,0,.76);if(m.isMeshBasicMaterial)fog=0;
   let color=0xff000000|(Math.min(255,B*q*(1-fog)+fog*250)<<16)|(Math.min(255,G*q*(1-fog)+fog*239)<<8)|Math.min(255,R*q*(1-fog)+fog*205);
   if(A<.15||B0<.15||C<.15){
    let P=[[X,u,A],[Y,v,B0],[Z,w,C]],Q=[];
    for(let i=0;i<3;i++){
     let s=P[i],t=P[(i+1)%3];
     if(s[2]>=.15)Q.push(s);
     if((s[2]<.15)!=(t[2]<.15)){
      let t0=(.15-s[2])/(t[2]-s[2]);Q.push([s[0]+t0*(t[0]-s[0]),s[1]+t0*(t[1]-s[1]),.15])
     }
    }
    for(let i=1;i<Q.length-1;i++)this.tri(...Q[0],...Q[i],...Q[i+1],color,m.opacity,null,null,0,0,0)
   }else this.tri(X,u,A,Y,v,B0,Z,w,C,color,m.opacity,tex,uv,a*2/3,b*2/3,c*2/3)
  }
 }
 tri(ax,ay,az,bx,by,bz,cx,cy,cz,col,alpha,tex,uv,a,b,c){
  let D=this.D,W=this.W,H=this.H;az=1/az;bz=1/bz;cz=1/cz;
  ax=W*.5+ax*D*az;ay=H*.5-ay*D*az;bx=W*.5+bx*D*bz;by=H*.5-by*D*bz;cx=W*.5+cx*D*cz;cy=H*.5-cy*D*cz;
  let area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  if(Math.abs(area)<.09)return;
  let lo=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),hi=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bot=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
  let ux=(cy-ay)/area,uy=(ax-cx)/area,vx=(ay-by)/area,vy=(bx-ax)/area,pix=this.pixels,z=this.z;
  for(let y=top;y<=bot;y++){
   let start=lo,end=hi;
   if(hi-lo>14){
    let e0=(y-ay)/(by-ay),e1=(y-ay)/(cy-ay),e2=(y-by)/(cy-by);
    let A=e0>=0&&e0<=1?ax+(bx-ax)*e0:NaN,B=e1>=0&&e1<=1?ax+(cx-ax)*e1:NaN,C=e2>=0&&e2<=1?bx+(cx-bx)*e2:NaN;
    start=Math.max(lo,Math.ceil(Math.min(A===A?A:W,B===B?B:W,C===C?C:W)-.001));end=Math.min(hi,Math.floor(Math.max(A===A?A:0,B===B?B:0,C===C?C:0)+.001))
   }
   let u=ux*(start-ax)+uy*(y-ay),v=vx*(start-ax)+vy*(y-ay),k=y*W+start;
   for(let x=start;x<=end;x++,k++,u+=ux,v+=vx){
    if(u<-.000001||v<-.000001||u+v>1.000001)continue;
    let q=1-u-v,d=q*az+u*bz+v*cz;
    if(d<=z[k])continue;z[k]=d;
    if(tex){
     let X=(uv[a]*az*q+uv[b]*bz*u+uv[c]*cz*v)/d,Y=(uv[a+1]*az*q+uv[b+1]*bz*u+uv[c+1]*cz*v)/d;
     pix[k]=tex.p[Math.min(tex.w-1,X*tex.w|0)+Math.min(tex.h-1,(1-Y)*tex.h|0)*tex.w]
    }else if(alpha<1){
     let old=pix[k],r=1-alpha;
     pix[k]=0xff000000|(((old&255)*r+(col&255)*alpha)|0)|((((old>>8)&255)*r+((col>>8)&255)*alpha)<<8)|((((old>>16)&255)*r+((col>>16)&255)*alpha)<<16)
    }else pix[k]=col
   }
  }
 }
}
