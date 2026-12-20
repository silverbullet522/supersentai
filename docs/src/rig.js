import * as T from '../vendor/three.module.min.js';
const V = T.Vector3;
export const ramp = (t,a,b) => .5-.5*Math.cos(Math.PI*T.MathUtils.clamp((t-a)/(b-a),0,1));

// Parent nodes precede children. Cache temporary vectors for repeated scrubbing.
export function createLinks(links) {
 return links.map((e,i)=>{
 let z={...e,i,m:new T.Matrix4(),at:new V(),q:new T.Quaternion(),amount:0};
 if(e.adjust){
  z.s0=new V().fromArray(e.size);z.s1=new V(1,1,1);z.fit=new V();
  z.steps=e.points.map(p=>new V().fromArray(p));
  z.q0=new T.Quaternion().fromArray(e.qa);z.q1=new T.Quaternion().fromArray(e.qb)
 }else if(e.parent<0){
  if(e.car){z.mount=new V().fromArray(e.car);z.mounted=new T.Quaternion().fromArray(e.carQ)}
  z.steps=e.points.map(p=>new V().fromArray(p));z.arc=new V().fromArray(e.bend);
  z.q0=new T.Quaternion().fromArray(e.qa);z.q1=new T.Quaternion().fromArray(e.qb)
 }else{
  z.dir=new V().fromArray(e.axis);z.origin=new V().fromArray(e.at);z.rail=new V().fromArray(e.delta);
 }
 return z
});

}

// Module movement, hinge travel and final seating share one continuous timeline.
export function solveLinks(spans, getAmount, railAssist=0, shield=0, gaze=0, vehicleBlend=0,bite=0,moon=0,mount=null,park=0,plumes=shield) {
 for(const tr of spans){
  const t=getAmount(tr.unit);
  const {m,at,q,span}=tr;
  if(tr.adjust){
   const b=ramp(t,...span),[p0,p1]=tr.steps,u=tr.q0,v=tr.q1;
   at.copy(p0).lerp(p1,b);
   q.set(u.x+(v.x-u.x)*b,u.y+(v.y-u.y)*b,u.z+(v.z-u.z)*b,u.w+(v.w-u.w)*b).normalize();
   tr.fit.copy(tr.s0).lerp(tr.s1,b);
   m.compose(at,q,tr.fit).premultiply(spans[tr.parent].m);continue
  }
  let v=ramp(t,...span);
  if(tr.parent<0){
   const [A,B,C,D]=tr.steps,b=ramp(t,35,75),f=ramp(t,75,100);
   at.copy(A).lerp(B,v).lerp(C,b).lerp(D,f).addScaledVector(tr.arc,4*f*(1-f));
   if(tr.coupledLift)at.y+=tr.coupledLift*(ramp(t,10,22)-v)*(1-b);
   if(tr.lift)at.y+=tr.lift*Math.sin(Math.PI*T.MathUtils.clamp((t-35)/40,0,1));
   if(tr.unit==='buffalo')at.y+=2.82*Math.max(0,1-((t-53)/18)**2)**2;
   const a=tr.q0,c=tr.q1,h=tr.qspan?ramp(t,...tr.qspan):b;
   q.set(a.x+(c.x-a.x)*h,a.y+(c.y-a.y)*h,a.z+(c.z-a.z)*h,a.w+(c.w-a.w)*h).normalize();
   if(vehicleBlend&&tr.mount){
    at.lerp(tr.mount,vehicleBlend);
    q.slerp(tr.mounted,vehicleBlend);
   }
   m.makeRotationFromQuaternion(q).setPosition(at)
  }else{
   if(tr.name==='牛首接合')v=ramp(t,14,20)-ramp(t,30,35);
   const release=Math.max(moon,bite*4,t/25);
   if(tr.shaft)v=Math.max(v,1-ramp(release,0,.35));
   if(tr.extend)v=ramp(shield,0,1);
   if(tr.pull)v=Math.max(v,ramp(bite,0,1));
   tr.amount=v;
   at.copy(tr.origin).addScaledVector(tr.rail,v);
   if(railAssist&&(tr.name.endsWith('翼外展')||tr.name.endsWith('翼伸出内轴')))at.x+=Math.sign(tr.rail.x)*railAssist;

   // Additional pose controls use the same pivots as the folding carrier.
   let angle=tr.theta*tr.amount;
   if(tr.park)angle+=tr.park*Math.PI/180*park;
   if(tr.bite&&!tr.pull)angle+=tr.bite*Math.PI/180*ramp(bite,0,1);
   if (tr.deck) angle+=vehicleBlend*tr.deck;
   if (tr.ward) angle+=accessory(tr.ward,tr.plume?plumes:shield);
   if (tr.gaze) angle+=accessory(tr.gaze,gaze);
   q.setFromAxisAngle(tr.dir,angle);
   m.makeRotationFromQuaternion(q).setPosition(at).premultiply(spans[tr.parent].m);
   if(tr.docks){
    for(const [target,xyz,xyzw,channel,a,b,back] of tr.docks){
     const amount=channel==='draw'?shield:channel==='grip'?Math.max(shield,t/25):release;
     const phase=ramp(amount*100,a,b), mix=back?1-phase:phase;
     if(!mix)continue;
     const end=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().fromArray(xyzw)).setPosition(...xyz);
     if(mount)mount(tr,target,end);
     if(mix===1)m.copy(end);
     else{
      const p=new V().setFromMatrixPosition(m).lerp(new V().setFromMatrixPosition(end),mix);
      const r=new T.Quaternion().setFromRotationMatrix(m).slerp(new T.Quaternion().setFromRotationMatrix(end),mix);
      m.makeRotationFromQuaternion(r).setPosition(p);
     }
    }
   }
  }
 }
}

function accessory(setting,value) {
  const [degrees,a,b]=Array.isArray(setting)?setting:[setting,0,1];
  return T.MathUtils.degToRad(degrees)*ramp(value,a,b);
}
