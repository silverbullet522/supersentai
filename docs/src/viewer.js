import * as T from '../vendor/three.module.min.js';
import { buildGeometry } from './geometry.js';
import { createLinks, solveLinks, ramp } from './rig.js';
import { manualSteps as gaogodSteps, icarusSteps, kingSteps, centaurSteps, combinationSteps } from './steps.js';

export function mount(info, bin, profile) {
const isIcarus=profile.id==='icarus';
const {centaur=false,knight=false,elephant=false,hunter=false,hunters=false,muscle=false,bears=false,count='五'}=profile;
const isKing=centaur||knight||hunter||muscle||profile.id==='gaoking';
const custom=isKing&&!profile.standard;
const isGod=profile.id==='gaogod';
const manualSteps=centaur?centaurSteps:custom?combinationSteps(profile):isKing?kingSteps:isIcarus?icarusSteps:gaogodSteps;
const carrierStep=manualSteps.findIndex(([num])=>num==='战车');
const inCarrier=()=>carrierStep>=0&&modelMode&&pageStep===carrierStep;
const accessoryKey=isKing?'King':isIcarus?'Icarus':null;
const $=id=>document.getElementById(id), $$=sel=>Array.from(document.querySelectorAll(sel)), V=T.Vector3;
const icons={
bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4ZM9 9h6M12 6v6',
close:'M6 6l12 12M6 18 18 6',trash:'M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',redo:'m15 5 6 6-6 6M20 11H10a6 6 0 0 0-6 6v2',
full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',exit:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
camera:'M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
cube:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10L3 7m9 5 9-5m-9 5v10',down:'m6 9 6 6 6-6',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M8 4H5Q4 4 4 5v3m12-4h3q1 0 1 1v3M4 16v3q0 1 1 1h3m8 0h3q1 0 1-1v-3M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',moon:'M20.5 14.3A9 9 0 0 1 9.7 3.5a9 9 0 1 0 10.8 10.8Z',
reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2c-1.4 1-2 1.2-2 2.8M12 17h.01',
stack:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
cursor:'m5 3 15 9-7 1-3 7L5 3Z'
};
const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>';
$$('[data-icon]').forEach(el=>{el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));if(el.title)el.setAttribute('aria-label',el.title)});

let noteTime;
function notice(s){$('notice').textContent=s;$('notice').hidden=false;clearTimeout(noteTime);noteTime=setTimeout(()=>$('notice').hidden=true,2100)}
function pressed(el,b){el.setAttribute('aria-pressed',b?'true':'false')}
function butt(text,fn,p,cls=''){const e=document.createElement('button');e.textContent=text;e.onclick=fn;e.className=cls;p.append(e);return e}
const presets=centaur ? [
 ['展翼',{}],
 ['昂首', {Chassis:[-24,0,0],Waist:[8,-4,0],Head:[12,5,0],LionJaw:[22,0,0],LionHead:[6,0,0],Tail:[16,10,0],
  'Hip.R':[24,0,0],'Hip.L':[24,0,0],'Front.R':[-17,0,-8],'Front.L':[-8,0,10],'ForeKnee.R':[22,0,0],'ForeKnee.L':[19,0,0],
  'ForeFoot.R':[16,0,0],'ForeFoot.L':[18,0,0],'Shoulder.R':[-12,4,-10],'Shoulder.L':[6,0,13],King:[0,100,0]}],
 ['翼盾',{King:[0,100,100]}],
 ['鞭刃',{Waist:[4,14,0],Head:[-9,7,0],LionHead:[-4,8,0],LionJaw:[11,0,0],Tail:[25,-16,0],
  'Shoulder.R':[11,-12,-12],'Elbow.R':[16,-3,0],'Roll.R':[7,-11,-6],'Shoulder.L':[3,5,14],King:[100,0,0]}]
] : elephant ? [
 ['剑盾',{}],
 ['举剑',{'Shoulder.R':[-16,4,-17],'Elbow.R':[-7,0,0],'Roll.R':[8,28,2],'Shoulder.L':[12,3,12],Head:[-4,11,0],Waist:[0,9,0]}],
 ['格挡',{'Shoulder.L':[-14,12,14],'Elbow.L':[6,5,1],'Wrist.L':[6,-4,7],'Shoulder.R':[24,3,-12],'Roll.R':[12,-8,4],Head:[0,-11,0],Waist:[0,-15,0]}],
 ['鞭刃',{'Shoulder.R':[16,-15,-9],'Elbow.R':[16,-5,0],'Roll.R':[7,-11,-9],'Shoulder.L':[17,8,15],Head:[0,13,0],Waist:[0,13,0],King:[100,0,0]}]
] : hunter&&hunters ? [
 ['邪恶',{King:[0,0,0,0,0,100]}],
 ['鳄尾刃',{'Shoulder.R':[-29,7,-19],'Elbow.R':[-14,0,0],'Roll.R':[6,7,5],'Shoulder.L':[-24,2,16],'Elbow.L':[-32,0,0],Waist:[0,12,0],Head:[0,10,0],King:[100,100,0,0,0]}],
 ['正义',{Head:[-5,5,0],'Shoulder.R':[-8,0,-12],'Shoulder.L':[-8,0,12],King:[0,100,0,0,0,100]}],
 ['魔兽炮',{'Shoulder.R':[-80,0,-12],'Elbow.R':[-7,0,0],'Shoulder.L':[-80,0,12],'Elbow.L':[-7,0,0],King:[0,0,0,100,100]}]
] : hunters ? [
 ['站立',{}],
 ['狼击',{'Shoulder.L':[-66,3,12],'Elbow.L':[-26,0,0],'Shoulder.R':[-16,5,-16],Head:[0,11,0]}],
 ['锤鲨突刺',{'Shoulder.R':[-66,-5,-10],'Elbow.R':[-23,0,0],'Shoulder.L':[-14,0,16],Waist:[0,12,0]}],
 ['双拳',{'Shoulder.R':[-79,0,-16],'Shoulder.L':[-79,0,16]}]
] : bears ? [
 ['站立',{}],
 ['双熊炮',{'Shoulder.R':[-65,-1,-7],'Elbow.R':[-20,-2,0],'Roll.R':[0,88,1],'Shoulder.L':[-65,1,7],'Elbow.L':[-20,2,0],'Wrist.L':[0,-88,-1],King:[100,0,0]}],
 ['重拳',{Head:[0,13,0],Waist:[0,-16,0],'Shoulder.R':[-60,4,-9],'Elbow.R':[-25,2,0],'Roll.R':[0,70,0],'Shoulder.L':[-16,0,18],'Elbow.L':[-42,0,0]}],
 ['举臂',{Head:[-8,0,0],'Shoulder.R':[-48,4,-48],'Elbow.R':[-78,-10,-5],'Shoulder.L':[-48,-4,48],'Elbow.L':[-78,10,5]}]
] : isKing ? [
 ['站立',{}],
 ['举剑',{Head:[2,-10,0],Waist:[0,7,0],'Shoulder.R':[-8,-4,-13],'Elbow.R':[-35,0,0],'Roll.R':[0,-28,0],'Shoulder.L':[-7,-3,9],'Elbow.L':[-14,-7,0],King:[100,0,0]}],
 ['虎击',{Head:[0,18,0],Waist:[0,-13,0],'Shoulder.R':[-2,9,-12],'Elbow.R':[-25,4,-5],'Shoulder.L':[-59,0,8],'Elbow.L':[-21,-12,2],'Wrist.L':[0,-17,0]}],
 [muscle||knight?'迎击':'咆哮',{Head:[-12,0,0],'Shoulder.R':[-32,-11,-44],'Elbow.R':[-47,-4,-3],'Shoulder.L':[-32,11,44],'Elbow.L':[-47,4,3],King:[0,muscle||knight?0:100,0]}]
] : isIcarus ? [
 ['展翼',{}],
 ['突刺',{Head:[0,-12,0],Waist:[0,18,0],'Shoulder.R':[-46,-9,-10],'Elbow.R':[-32,13,11],'Shoulder.L':[-14,0,10],'Elbow.L':[-15,0,4],Icarus:[0,100,0]}],
 ['鹿角钳',{Head:[0,16,0],Waist:[0,-10,0],'Shoulder.R':[-6,13,-10],'Elbow.R':[-15,0,-6],'Shoulder.L':[-50,0,8],'Elbow.L':[-23,-18,1],'Wrist.L':[0,-28,0]}],
 ['翼盾',{Icarus:[100,100,0]}]
] : [
 ['站立',{}],
 ['举刃',{Head:[4,-14,0],Waist:[0,10,0],'Shoulder.R':[-65,-10,-12],'Elbow.R':[-50,16,4],'Shoulder.L':[-9,-10,7],'Elbow.L':[-25,-10,0]}],
 ['豹击',{Head:[0,16,0],Waist:[0,-10,0],'Shoulder.R':[-6,15,-7],'Elbow.R':[-13,1,-7],'Shoulder.L':[-52,0,6],'Elbow.L':[-16,-21,1],'Wrist.L':[0,-26,0]}],
 ['展臂',{Head:[0,16,0],Waist:[0,5,0],'Shoulder.R':[-35,-8,-27],'Elbow.R':[-28,-4,-3],'Shoulder.L':[-36,6,27],'Elbow.L':[-20,12,3]}]
];
const groups=centaur?[
 ['躯干',['Head','Waist','Chassis']],['右臂',['Shoulder.R','Elbow.R','Roll.R']],['左臂',['Shoulder.L','Elbow.L','Wrist.L']],
 ['狮首尾',['LionHead','LionJaw','Tail']],['右前腿',['Front.R','ForeKnee.R','ForeFoot.R']],['左前腿',['Front.L','ForeKnee.L','ForeFoot.L']],
 ['右后腿',['Hip.R','Knee.R','Ankle.R']],['左后腿',['Hip.L','Knee.L','Ankle.L']]
]:[['躯干',['Head','Waist']],['右臂',['Shoulder.R','Elbow.R','Roll.R']],['左臂',['Shoulder.L','Elbow.L','Wrist.L']],['右腿',['Hip.R','Knee.R','Ankle.R']],['左腿',['Hip.L','Knee.L','Ankle.L']]];
const joints={
 Chassis:['狮身',['昂起',-41,7],['转向',-25,25],['侧倾',-12,12]],
 LionHead:['狮首',['俯仰',-8,12],['转向',-16,16],['侧倾',-10,10]],
 LionJaw:['下颚',['开合',-16,31],['偏转',0,0],['侧倾',0,0]],
 Tail:['狮尾',['扬起',-32,47],['摆尾',-48,48],['翻转',-50,50]],
 Front:['前肩',['迈步',-42,38],['转向',-17,17],['开合',-21,21]],
 ForeKnee:['前肘',['屈伸',-12,55],['扭转',-15,15],['侧摆',-10,10]],
 ForeFoot:['前掌',['俯仰',-40,51],['扭转',-25,25],['侧倾',-18,18]],
 Head:['头部',['俯仰',-16,19],['转头',-52,52],['侧倾',-14,14]],
 Waist:['腰部',['前后倾',-9,11],['转腰',-34,34],['侧倾',-10,10]],
 Shoulder:['肩部',['前后摆',-115,48],['扭转',-60,60],['侧抬',-78,78]],
 Elbow:['肘部',['屈伸',elephant?-46:-100,elephant?80:20],['扭转',-40,40],['侧摆',-32,32]],
 Roll:[hunters?'锤头鲨':bears?'北极熊':isKing?'鲨首':isIcarus?'长枪':'锯鲨',['俯仰',-20,22],['翻转',-95,95],['侧摆',-22,22]],
 Wrist:[hunters?'银狼':bears?'黑熊':isKing?'虎首':isIcarus?'鹿角':'豹首',['俯仰',-32,32],['翻转',-95,95],['侧摆',-24,24]],
 Hip:['髋部',['前后摆',-50,34],['扭转',-30,30],['开合',-30,30]],
 Knee:['膝部',['屈伸',-6,72],['扭转',-19,19],['侧摆',-15,15]],
 Ankle:['脚踝',['俯仰',-35,35],['扭转',-36,36],['侧倾',-22,22]]
};
const name=k=>joints[k.split('.')[0]], fullName=k=>(k.endsWith('.L')?'左':k.endsWith('.R')?'右':'')+name(k)[0];
const rad=Math.PI/180, clamp=T.MathUtils.clamp;
const frame=$('stage'), canvas=$('model'), scene=new T.Scene(), root=new T.Group(), floor=new T.Group();
const camera=new T.PerspectiveCamera(isKing ? 12 : 23,1,.12,500),center=new V(0,5.22,0),views=[[19,5],[0,0],[90,1],[-90,1],[180,1],[0,88.8]];
let renderer, material, yaw=19,pitch=5,zoom=1,W=1,H=1,baseDist=32,selected='Shoulder.R',linked=false,active=0,tab=1,pose={},baseY=0,light=false;
let redrawID=0,mem=[],future=[],meshes=[],parts={},dots={},shadow=[];
const shadows=new T.Group();
scene.add(root,floor,shadows);
function env(){
 // Studio softboxes in a linear, high dynamic range panorama.
 const nx=512,ny=256,data=new Float32Array(nx*ny*4),panels=[
 [-.75,.7,.64,25,38,[5.7,5.2,4.6]],[.83,.32,.55,12,48,[4.3,4.85,5.6]],
 [.32,.98,-.2,51,17,[3.8,3.95,4.15]],[-.28,.26,-.97,33,22,[3.4,3.7,4.35]],
 [.68,.47,-.75,15,35,[5.2,4.6,3.6]],[-.91,.07,-.36,9,52,[3.1,4,5.8]],
 [0,-.45,.96,34,9,[.85,.8,.73]],[-.8,-.3,.5,15,44,[1.9,1.85,1.8]]
 ].map(([x,y,z,w,h,c])=>{let a=new V(x,y,z).normalize(),b=new V(0,1,0).cross(a).normalize(),d=a.clone().cross(b);return [a,b,d,Math.tan(w*rad),Math.tan(h*rad),c]});
 let v=new V();
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const u=(x/nx-.5)*2*Math.PI,phi=(y/ny-.5)*Math.PI;
  v.set(Math.cos(u)*Math.cos(phi),Math.sin(phi),Math.sin(u)*Math.cos(phi));
  const i=(y*nx+x)*4;let a=.085+Math.max(0,v.y)*.19;data[i]=a;data[i+1]=a*1.04;data[i+2]=a*1.12;data[i+3]=1;
  // A broad, graduated front reflection separates the black shin panels from the tires.
  if(isKing){
   const fill=.52*Math.pow(Math.max(0,v.z-.16*v.x+.21*v.y),9);
   for(let j=0;j<3;j++)data[i+j]+=fill;
  }
  for(const [f,r,t,w,h,c] of panels){let q=f.dot(v);if(q<=0)continue;let d=Math.max(Math.abs(r.dot(v)/(w*q)),Math.abs(t.dot(v)/(h*q)));
   let k=clamp((isKing ? 3.2 : 10)*(1-d),0,1);for(let j=0;j<3;j++)data[i+j]+=k*c[j]}
 }
 let tex=new T.DataTexture(data,nx,ny,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 let pm=new T.PMREMGenerator(renderer);const envmap=pm.fromEquirectangular(tex);scene.environment=envmap.texture;pm.dispose();tex.dispose();
 function dir(col,p,x,y,z){let l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)}
 if(isKing){
  dir(0xfff9f1,1.08,-6,9,5);dir(0xe1e9fa,.51,6,2,4);
  dir(0xffedcf,.93,4,5,-6);dir(0xe7f1ff,1.12,-5,3,-5);
  return;
 }
 dir(0xfff5e9,1.46,-5,10,7);dir(0xcfdeff,.60,6,4,5);dir(0xffe2af,1.37,3,6,-6);dir(0x9ac7ff,1.27,-5,4,-5);
}
function makeMaterial(){
 const mat=new T.MeshStandardMaterial({metalness:1,roughness:1,envMapIntensity:isKing ? .65 : .69,vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 coating; attribute vec3 glow; varying vec3 vFinish; varying vec3 vGlow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish = coating; vGlow = glow;');
  s.fragmentShader='varying vec3 vFinish; varying vec3 vGlow;\n'+s.fragmentShader
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor = vFinish.x;')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = vFinish.y; totalEmissiveRadiance += vGlow;')
    .replace('#include <opaque_fragment>','outgoingLight *= vFinish.z;\n#include <opaque_fragment>');
 };
 return mat;
}
function makeFloor(){
 function shade(x,z,a,b,opacity,parent){
  let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#000');g.addColorStop(.36,'rgba(0,0,0,.73)');g.addColorStop(.72,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  let plane=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false,toneMapped:false}));
  plane.rotation.x=-Math.PI/2;plane.position.set(x,-.015,z);parent.add(plane);return plane;
 }
 shade(0,-.15,12,8,.52,shadows);
 for(let i=0;i<(centaur?4:2);i++)shadow.push(shade(0,0,centaur?2.85:3.5,centaur?3.65:5.4,.94,shadows));
 for(const k of units){const q=unitShadows[k]=shade(0,0,k==='buffalo'?6.5:5.5,k==='buffalo'?7:5,.7,shadows);q.visible=false}
 const path=[],ticks=[];
 function pt(r,a){return [r*Math.cos(a),-.04,r*Math.sin(a)]}
 for(let i=0;i<360;i++){
  let a=i*rad;
  for(let r of [5.09,5.44])path.push(...pt(r,a),...pt(r,a+rad));
  if(i%3===0) (i%30===0?ticks:path).push(...pt(5.15,a),...pt(i%30===0?5.41:5.24,a))
 }
 for(const [points,color,opacity] of [[path,0xa8b7c7,.23],[ticks,0xff9749,.96]]){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  floor.add(new T.LineSegments(geom,new T.LineBasicMaterial({color,opacity,transparent:true,toneMapped:false,depthWrite:false})));
 }
}
const temp=new V(), up=new V(0,1,0);
function applyPose(){
 syncAccessories();
 if(isIcarus&&!modelMode)hero();
 root.position.y=0;
 for(let k in parts){const [x,y,z]=pose[k]||[0,0,0];parts[k].rotation.set(x*rad,y*rad,z*rad,'YXZ')}
 root.updateMatrixWorld(true);
 computeLinks();root.updateMatrixWorld(true);
 let minY=1e3;
 for(const mesh of meshes){
  if(!mesh.visible||!/^(ForeFoot|Ankle|Knee|Roll|Wrist)/.test(mesh.name))continue;
  const el=mesh.matrixWorld.elements,p=mesh.geometry.attributes.position.array;
  let y=Infinity;for(let i=0;i<p.length;i+=3)y=Math.min(y,p[i]*el[1]+p[i+1]*el[5]+p[i+2]*el[9]+el[13]);
  mesh.userData.foot=y;minY=Math.min(minY,y);
 }
 root.position.y=baseY=-minY;root.updateMatrixWorld(true);
 shadow.forEach((s,i)=>{const k=['Ankle.R','Ankle.L','ForeFoot.R','ForeFoot.L'][i];const m=parts[k];temp.set(0,i<2?-.75:-1.5,i<2?.42:1.22).applyMatrix4(m.matrixWorld);s.position.set(temp.x,-.01,temp.z);s.material.opacity=.94*clamp(1-(Math.min(...m.children.filter(o=>o.visible).map(o=>o.userData.foot))+baseY)/1.4,0,1)});
 drawLayout()
}
function updateCamera(){
 const az=yaw*rad,el=pitch*rad;
 camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(baseDist/zoom).add(center);
 camera.lookAt(center);camera.updateMatrixWorld();camera.updateProjectionMatrix();
}
function fitModel(){
 if(modelMode||!isGod)return manualFit();
 center.set(0,5.6,0);zoom=1;camera.aspect=W/H;updateCamera();
 const A=1/Math.tan(camera.fov*rad/2),u=new V().setFromMatrixColumn(camera.matrixWorld,0),v=new V().setFromMatrixColumn(camera.matrixWorld,1),w=new V().setFromMatrixColumn(camera.matrixWorld,2);
 const hf=W<600?.855:.898,vf=H<535?.733:.818;
 let dist=0;
 for(const m of meshes){if(!m.visible)continue;
  const p=m.geometry.attributes.position.array,el=m.matrixWorld;
  for(let i=0;i<p.length;i+=12){
   temp.fromArray(p,i).applyMatrix4(el).sub(center);
   dist=Math.max(dist,temp.dot(w)+A*Math.max(Math.abs(temp.dot(v))/vf,Math.abs(temp.dot(u))/camera.aspect/hf));
  }
 }
 baseDist=Math.max(16,dist);center.y-=.38;updateCamera();
}
function draw(){
 redrawID=0;updateCamera();floor.visible=pitch>1;shadows.visible=pitch>0;
 renderer.render(scene,camera);overlay();$('ratio').textContent=Math.round(zoom*100)+'%';
 if(!modelMode&&!$('pins').hidden)for(let key in parts){
  const el=dots[key];parts[key].getWorldPosition(temp).project(camera);
  el.style.left=(.5+.5*temp.x)*W+'px';el.style.top=(.5-.5*temp.y)*H+'px';el.hidden=temp.z>1||temp.z<0;el.classList.toggle('on',key===selected);
 }
}
function requestDraw(){if(!redrawID)redrawID=requestAnimationFrame(draw)}
function setView(id){
 $('view').selectedIndex=id;$('viewName').textContent=$('view').options[id].text;
 if(id!==6){[yaw,pitch]=views[id];fitModel();requestDraw()}
}
function resize(){
 let a=frame.clientWidth,b=frame.clientHeight;if(!a||!b||a===W&&b===H)return;
 W=a;H=b;renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.85),2.5,Math.sqrt(4200000/(W*H))));renderer.setSize(W,H,false);
 let z=zoom,c=center.clone();fitModel();zoom=z;if(!modelMode)center.copy(c);draw();
}


const roster=isKing?profile.roster:isIcarus?{
 falcon:['猎鹰','头胸与双翼'],giraffe:['长颈鹿','右臂'],deer:['鹿','左臂'],rhino:['犀牛','下半身'],armadillo:['犰狳','右脚']
}:{leon:['神狮','胸躯'],condor:['神鹰','头冠与羽翼'],shark:['锯鲨','右臂'],jaguar:['美洲豹','左臂'],buffalo:['神牛','腰部与双腿']};
const units=Object.keys(roster),linkages=[],ctrlPoints={},unitShadows={},soloBox=new T.Box3(),resetQ=new T.Quaternion();
let modelMode=false,progress=0,mixed=null,solo='',sampler=false;
function setupControllers(){
 for(const part of info.ctrl){
  const {key,at}=part;
  const pivot=parts[key]=new T.Group();ctrlPoints[key]=new V().fromArray(at);
  const pin=dots[key]=butt('',null,$('pins'),'pin');
  pin.setAttribute('aria-label',fullName(key));pin.onpointerdown=e=>dragPin(e,key);
  pin.onclick=e=>{if(e.detail===0)choose(key)};
 }
 for(const {key,parent} of info.ctrl){
  parts[key].position.copy(ctrlPoints[key]);if(parent)parts[key].position.sub(ctrlPoints[parent]);
  (parts[parent]||root).add(parts[key])
 }
}
// The same panel stays on its carrier throughout the travel.
const spans=createLinks(info.links);
function addLink(part,geom){
 const key=part.ctrl,mesh=new T.Mesh(geom,material);
 mesh.name=key;mesh.matrixAutoUpdate=false;mesh.userData.unit=spans[part.ref].unit;
 mesh.userData.axis=spans[part.ref];mesh.userData.axis.ctrl=key;meshes.push(mesh);parts[key].add(mesh)
}
function getAmount(k){return mixed?mixed[k]:progress}
function neutral(){
 for(let k in parts)parts[k].quaternion.identity();
 root.position.y=0
}
const unwind=x=>Math.acos(1-2*clamp(x,0,1))/Math.PI;
// Transform a docking socket into the driven mesh's current joint frame.
function mountSocket(tr,target,m){
 const origin=tr.ctrl;
 if(!origin||target===origin)return;
 const shift=(k,sign)=>new T.Matrix4().makeTranslation(...ctrlPoints[k].toArray().map(v=>v*sign));
 m.premultiply(shift(target,-1)).premultiply(parts[target].matrixWorld)
  .premultiply(parts[origin].matrixWorld.clone().invert()).premultiply(shift(origin,1));
}
function computeLinks(){
 const lift=isGod?liftNeck():0;
 const [first,second,wing=0]=!modelMode&&accessoryKey&&pose[accessoryKey]||[0,0];
 solveLinks(spans,modelMode?getAmount:()=>0,railAssist,first/100,second/100,inCarrier()?1:0,
  !modelMode&&hunter?(pose.King?.[3]||0)/100:0,!modelMode&&hunter?(pose.King?.[4]||0)/100:0,
  !modelMode&&hunter?mountSocket:null,
  !modelMode&&hunter?Math.max((pose.King?.[5]||0)/100,hunters?ramp(first,0,40):0):0,centaur?wing/100:first/100);
 for(const mesh of meshes){
  const tr=mesh.userData.axis;
  mesh.visible=tr.name==='肌肉锚'?(!modelMode&&!first&&pose.King?.[2]===100):(!modelMode||!solo||solo===tr.unit);
  if(hunter&&!modelMode&&pose.King?.[5]===100&&
     (tr.name==='尾刃 · 对准尾根'||tr.name==='鲨尾剑柄'||tr.name==='背挂扣 · 收合'))mesh.visible=false;
  const mat=mesh.matrix.copy(tr.m);
  mat.setPosition(temp.setFromMatrixPosition(tr.m).sub(ctrlPoints[mesh.name]));
  if(lift && tr.name==='压回定位槽' && mesh.name==='Waist')mat.elements[13]+=lift;
  mesh.matrixWorldNeedsUpdate=true
 }
}
let focusPart=null,priorUnit='',localOps=[];
const viewAxis=document.createElement('canvas');
viewAxis.id='axisOverlay';frame.appendChild(viewAxis);
function angleName(tr){
 let title=tr.name.split(' · ').at(-1);
 if(title.endsWith(' L')||title.endsWith(' R'))title=title.slice(0,-2)+(title.endsWith(' L')?' · 左':' · 右');
 return title
}
function trackName(tr){
 return tr.theta?Math.round(Math.abs(tr.theta/rad))+'°':'滑移'
}
function axisUI(){
 if(priorUnit!==solo){
  priorUnit=solo;focusPart=null;
  if(solo){
   localOps=spans.filter(t=>!t.adjust&&!t.extend&&t.name!=='刀架随腕'&&t.unit===solo&&!t.fixed&&t.parent>=0&&(t.theta||t.rail.lengthSq()>0)).sort((a,b)=>Math.max(...b.span)-Math.max(...a.span));
   $('chooseAxis').replaceChildren(new Option('查看转轴与滑轨',''));
   for(const tr of localOps)$('chooseAxis').add(new Option(angleName(tr)+'   ·   '+trackName(tr),tr.i));
  }
 }
 $('hingeTools').hidden=!localOps.length;
 $('jointPanel').hidden=!focusPart;
 $('movePrevious').disabled=!focusPart||localOps.indexOf(focusPart)===0;
 $('moveNext').disabled=localOps.length===0||localOps.at(-1)===focusPart;
 if(focusPart){
  let h=focusPart,p=h.amount;
  $('sweep').value=p*100;
  $('sweep').style.cssText='--l:0%;--r:'+p*100+'%';
  $('sweepName').textContent=h.theta?'转角':'滑轨行程';
  $('sweepVal').textContent=h.theta?Math.round(p*Math.abs(h.theta)/rad)+'° / '+trackName(h):Math.round(p*100)+'%';

 }
 document.body.classList.toggle('inspect',!!solo&&modelMode)
}
function sweepTo(a,record){
 let h=focusPart;if(!h)return;
 a=unwind(a);
 let t=h.name==='牛首接合'?14+6*a:h.span[0]+(h.span[1]-h.span[0])*a;
 if(t<35||h.name==='牛首接合')stage(t,record);else foldUnit(solo,t,record)
}
function setAxis(v){
 $('chooseAxis').value=v;
 focusPart=v===''?null:spans[+v];
 if(focusPart)sweepTo(.5,true);else{axisUI();requestDraw()}
}
function clearAxis(){
 focusPart=null;$('chooseAxis').value=''
}
function initAxes(){
 $('chooseAxis').onchange=e=>setAxis(e.target.value);
 $('movePrevious').onclick=()=>setAxis(localOps[Math.max(0,localOps.indexOf(focusPart)-1)].i);
 $('moveNext').onclick=()=>setAxis(localOps[localOps.indexOf(focusPart)+1].i);
 dial($('sweep'),v=>sweepTo(v*.01,false));
}
function overlay(){
 const h=focusPart;viewAxis.hidden=!modelMode||!solo||!h||h.unit!==solo;
 if(viewAxis.hidden)return;
 const scale=Math.min(2,devicePixelRatio);
 if(viewAxis.width!==Math.round(W*scale)||viewAxis.height!==Math.round(H*scale)){
  viewAxis.width=Math.round(W*scale);viewAxis.height=Math.round(H*scale)
 }
 const g=viewAxis.getContext('2d');g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,W,H);
 let anchor=new V().setFromMatrixPosition(h.m),axis=h.dir.clone().transformDirection(h.m);
 if(!h.theta){
  const item=meshes.find(m=>m.userData.axis===h);
  if(item)anchor.copy(item.geometry.boundingSphere.center).applyMatrix4(item.matrixWorld);
  else{
   let s=spans.filter(z=>z.parent===h.i)[0];if(s)anchor.setFromMatrixPosition(s.m)
  }
  axis.copy(h.rail).transformDirection(h.m);
 }
 const project=p=>{let v=p.clone().project(camera);return [(v.x+1)*W/2,(1-v.y)*H/2]};
 const [x,y]=project(anchor),len=2*baseDist*Math.tan(camera.fov*rad/2)/H/zoom*(W<520?39:61);
 const neg=project(anchor.clone().addScaledVector(axis,-len)),pos=project(anchor.clone().addScaledVector(axis,len));
 const path=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
 g.lineCap='round';g.lineWidth=5;g.strokeStyle='#15130ec7';path(...neg,...pos);g.lineWidth=2;g.strokeStyle='#ffb057';path(...neg,...pos);
 function dot(a,b,r,color){g.fillStyle=color;g.beginPath();g.arc(a,b,r,0,Math.PI*2);g.fill()}
 dot(...neg,3,'#ffe8be');dot(...pos,3,'#ffe8be');dot(x,y,8,'#12161c');dot(x,y,6,'#ff8734');dot(x,y,2.8,'white');
 if(h.theta){
  const e=new V(Math.abs(axis.x)>.85?0:1,Math.abs(axis.x)>.85?1:0,0).cross(axis).normalize().multiplyScalar(len*.68);
  const v=e.clone().cross(axis);
  for(let j=0;j<2;j++){
   g.beginPath();
   let total=j?h.theta*h.amount:Math.PI*2;
   for(let i=0;i<=72;i++){
    let a=total*i/72,b=anchor.clone().addScaledVector(e,Math.cos(a)).addScaledVector(v,-Math.sin(a));
    g.lineTo(...project(b))
   }
   g.lineWidth=j?3:1.5;g.strokeStyle=j?'#ff9239':'#fff9';g.setLineDash(j?[]:[3,5]);g.stroke()
  }
 }
 let note=angleName(h)+'   '+(h.theta?Math.round(Math.abs(h.theta/rad)*h.amount)+'°':Math.round(h.amount*100)+'%');
 g.font='600 13px "Microsoft YaHei",sans-serif';const width=g.measureText(note).width+23;
 let lx=clamp(x+(x>W*.53?-width-50:50),9,W-width-9),ly=clamp(y+(y<110?69:-74),63,H-93);
 g.strokeStyle='#ffbd78';g.lineWidth=1.2;path(x,y,lx+width*.5,ly+15);
 g.fillStyle='#12161cf2';g.beginPath();g.roundRect(lx,ly,width,30,7);g.fill();g.stroke();
 g.fillStyle='#ffbf7f';g.fillText(note,lx+11,ly+20)
}


function drawLayout(){
 const contact=modelMode?1-ramp(progress,35,42):1;shadows.children[0].visible=!modelMode||!solo;shadows.children[0].material.opacity=.52*contact;
 for(const [k,s] of Object.entries(unitShadows)){
  s.visible=false;
  if(!isGod && modelMode && !solo && progress>66){
   // Follow each animal's footprint in the spread and carrier formations.
   const box=visibleBounds(k);
   const size=box.getSize(new V()),pos=box.getCenter(new V());
   s.visible=true;
   s.position.set(pos.x,-.016,pos.z);
   s.scale.set(Math.min(2,size.x*.34),Math.min(1.65,size.z*.34),1);
   s.material.opacity=ramp(progress,66,75)*Math.max(.08,.75-Math.max(0,box.min.y)*.27);
  }else if(modelMode&&!solo&&progress>66){
   let x=info.origins[k];
   if(k==='buffalo'||progress>86){
    s.visible=true;
    let ph=ramp(progress,75,100);
    s.position.set(x[0]*ph,-.016,x[2]*ph);
    s.material.opacity=(k==='buffalo'?ramp(progress,66,75):ramp(progress,86,100))*(k==='shark'||k==='condor'?.19:.76)
   }
  }
 }
 shadow.forEach((s,i)=>{
  s.visible=!modelMode||!solo;
  if(modelMode){
   s.material.opacity=.94*(centaur?1-ramp(progress,64,75):contact);
   if(centaur)s.position.set((i%2?1:-1)*(i<2?1.74:2.55),-.012,i<2?-3.56:1.32);
  }
 });
 floor.scale.setScalar(modelMode&&progress>75?1+(.4*(progress-75)/25):1);
 if(solo&&modelMode){
  let b=visibleBounds(),s=unitShadows[solo],bc=b.getCenter(new V()),size=b.getSize(new V());
  if(!isGod)s.scale.set(Math.min(2,size.x*.34),Math.min(1.65,size.z*.34),1);
  s.visible=true;s.position.set(bc.x,b.min.y-.018,bc.z);s.material.opacity=.65;
  floor.position.set(bc.x,b.min.y,bc.z);floor.scale.setScalar(Math.max(size.x,size.z)*.125)
 }else floor.position.set(0,0,0);
}
function visibleBounds(unit){
 const box=new T.Box3(),q=new T.Box3();
 for(const m of meshes)if(m.visible&&(!unit||m.userData.unit===unit))box.union(q.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
 return box
}
// Track the bird's hinge as it folds, and the waist when posing the assembled body.
const detailUnit=centaur?'falcon':knight?'kong':hunter?'gator':muscle?'gorilla':isKing?'eagle':'falcon';
const detailPivot=isKing?spans.find(tr=>tr.unit===detailUnit&&tr.parent<0):
 isIcarus?spans.find(tr=>tr.name==='鹰颈抬起'):null;
function detailFit(){
 if(isKing){
  const bird=ramp(modelMode?getAmount(detailUnit):0,8,60);
  center.setFromMatrixPosition(detailPivot.m);
  if(hunter){center.y+=1.21*(1-bird);center.z+=3.69*bird}
  else if(knight)center.y+=.175*(1-bird);
  else center.y-=(muscle?.17:.5)*(1-bird);
  center.z+=.735*(1-bird);
  center.sub(ctrlPoints.Waist).applyMatrix4(parts.Waist.matrixWorld);
  zoom=1;camera.aspect=W/H;
  const height=(H<540?6.45:5.85)+bird*.45;
  baseDist=Math.max(height,(4.7+bird*2.3)/camera.aspect)/(2*Math.tan(camera.fov*rad*.5));
  autoTarget.copy(center);autoDistance=baseDist;updateCamera();
  return;
 }
 const bird=ramp(modelMode?getAmount('falcon'):0,40,73);
 const shield=modelMode?0:ramp(pose.Icarus?.[0]||0,60,100);
 center.set(0,.10-.5*bird,1.28+.21*bird).applyMatrix4(detailPivot.m);
 center.sub(ctrlPoints.Waist).applyMatrix4(parts.Waist.matrixWorld);
 center.y-=shield*1.67;
 zoom=1;camera.aspect=W/H;
 const height=(H<540?6.39:5.84)+bird*.51+shield*6.9;
 baseDist=Math.max(height,(4.49+shield*3.37)/camera.aspect)/(2*Math.tan(camera.fov*rad*.5));
 autoTarget.copy(center);autoDistance=baseDist;updateCamera();
}
function manualFit(){
 if(centaur&&$('view').selectedIndex>=8&&(!solo||solo==='giant')){
  const joint=spans.find(t=>t.unit==='giant'&&t.parent<0);
  const underside=$('view').selectedIndex===9;
  center.set(0,underside?-1.32:2.235,0).applyMatrix4(joint.m);
  center.sub(ctrlPoints.Chassis).applyMatrix4(parts.Chassis.matrixWorld);
  zoom=1;camera.aspect=W/H;
  baseDist=Math.max(underside?4.35:5.8,(underside?4.65:5.72)/camera.aspect)/(2*Math.tan(camera.fov*rad*.5));
  autoTarget.copy(center);autoDistance=baseDist;updateCamera();return;
 }
 if(detailPivot && $('view').selectedIndex===7 && (!solo||solo===detailUnit))return detailFit();
 let b=visibleBounds();b.getCenter(center);zoom=1;camera.aspect=W/H;updateCamera();
 const A=1/Math.tan(camera.fov*rad/2),u=new V().setFromMatrixColumn(camera.matrixWorld,0),v=new V().setFromMatrixColumn(camera.matrixWorld,1),w=new V().setFromMatrixColumn(camera.matrixWorld,2);
 let L=Infinity,R=-Infinity,B=Infinity,top=-Infinity,N=-Infinity,far=Infinity;
 for(const m of meshes)if(m.visible){
  const p=m.geometry.attributes.position.array,el=m.matrixWorld;
  for(let i=0;i<p.length;i+=21){
   temp.fromArray(p,i).applyMatrix4(el).sub(center);
   let x=temp.dot(u),y=temp.dot(v),z=temp.dot(w);
   L=Math.min(L,x);R=Math.max(R,x);B=Math.min(B,y);top=Math.max(top,y);N=Math.max(N,z);far=Math.min(far,z);
  }
 }
 center.addScaledVector(u,(L+R)*.5).addScaledVector(v,(B+top)*.5);
 let dist=0,hf=W<620?.86:.89,vf=H<510?.729:.827;
 for(const m of meshes)if(m.visible){
  const p=m.geometry.attributes.position.array,el=m.matrixWorld;
  for(let i=0;i<p.length;i+=12){
   temp.fromArray(p,i).applyMatrix4(el).sub(center);
   dist=Math.max(dist,temp.dot(w)+A*Math.max(Math.abs(temp.dot(v))/vf,Math.abs(temp.dot(u))/camera.aspect/hf));
  }
 }
 baseDist=Math.max(dist*1.015,6.5);center.addScaledVector(v,-dist*(elephant&&W<620?.005:.011));autoTarget.copy(center);autoDistance=baseDist;updateCamera();
}
function syncInfo(){updatePrecision();axisUI();
 document.body.classList.toggle('posing',!modelMode);
 for(const [key,status] of [['transform',modelMode],['articulate',!modelMode]]){
  $(key).classList.toggle('on',status);pressed($(key),status)
 }
 const fitting=centaur&&progress>=10&&progress<35?(progress<=22?'上半身对接':'双臂接合'):elephant&&progress>0&&progress<35
   ? progress<=2?'侧扣锁合':progress<=10?'剑盾插接':progress<=22?'抬肘转腕':'剑盾对位'
   : '';
 const state=fitting?fitting:progress===100?count+'兽集结':progress===0?profile.title:progress===35?'模块分离':progress===75?count+'兽展开':
  !isGod&&progress<35?'模块对接':progress<6?'头冠回转':progress<14?'神鹰对接':progress<21?'双臂插接':
  progress<35?'躯干对接':progress<75?'关节折叠':'队形调整';
 $('phaseName').textContent=mixed?'独立变形':state;
 $('progress').value=progress;
 $('progressValue').textContent=Number(progress.toFixed(1))+'%';
 $('progress').style.cssText='--l:0%;--r:'+progress+'%';
 $$('.phases button').forEach(btn=>{const active=!mixed&&progress===+btn.dataset.stage;btn.classList.toggle('on',active);pressed(btn,active)});
 for(const k of units){
  const row=$('row-'+k),val=getAmount(k),on=solo===k;
  row.classList.toggle('on',on);pressed(row.firstChild,on);row.lastChild.textContent=val>=55?'折叠':'展开';
  row.lastChild.title=(val>=55?'折叠':'展开')+roster[k][0];
 }
 bookUI();$('solo').hidden=!solo;
 $('customFold').hidden=!solo;
 if(solo){
  let n=clamp((getAmount(solo)-35)*2.5,0,100);
  $('customFold').querySelector('label').textContent=roster[solo][0]+' · 独立变形';
  $('moduleDial').value=n;$('moduleDial').style.cssText='--l:0%;--r:'+n+'%';$('foldLabel').textContent=Number(n.toFixed(1))+'%';
 }
 $('allUnits').disabled=!solo;
 if(centaur)for(const i of [8,9])$('view').options[i].disabled=!!solo&&solo!=='giant';
 if(detailPivot)$('view').options[7].disabled=!!solo&&solo!==detailUnit;
 $('doAction').innerHTML=icon('stack')+(progress>0?count+'兽合体':'拆分为'+count+'兽');
 $('foldTips').textContent=solo?'选择转轴或滑轨，拖动滑杆微调':'点选神兽查看转轴，拖动进度条拆合';
}
function refresh(reframe=true){
 if(modelMode){neutral();computeLinks();root.updateMatrixWorld(true);drawLayout()}
 else{solo='';applyPose();drawControls()}
 syncInfo();if(reframe)fitModel();requestDraw();
}
function hero(force=false){
 const soloViews={giant:[38,11],kong:[19,11],elephant:[43,16],gator:[43,29],hammer:[33,26],wolf:[32,13],gorilla:[5,8],polar:[5,12],bear:[5,12],lion:[24,9],eagle:[19,10],tiger:[23,8],bison:[19,12],leon:[15,7],condor:[14,11],buffalo:[12,4],shark:[6,21],jaguar:[14,4],
                  falcon:[12,13],giraffe:[27,6],deer:[26,7],rhino:[28,13],armadillo:[25,11]};
 if(!modelMode){
  const fold=ramp(pose.Icarus?.[0]||0,62,100);
  views[0]=centaur?[(pose.King?.[2]||0)>80?42:active===3?33:38,10]:elephant?[active===3?31:0,3]:hunter?[(pose.King?.[3]||0)>50?44:hunters&&(pose.King?.[0]||0)>50?51:0,3]:isKing?[0,0]:isIcarus?[13-7*fold,6+12*fold]:[19,5];
 }
 else if(solo==='elephant'){
  const f=ramp(getAmount(solo),36,60);
  views[0]=[10+33*f,10+6*f];
 }
 else if(solo) views[0]=soloViews[solo];
 else if(inCarrier()) views[0]=[38,18];
 else if(centaur)views[0]=[38-19*ramp(progress,0,35),9+7*ramp(progress,0,35)+5*ramp(progress,75,100)];
 else if(elephant)views[0]=[14*ramp(progress,0,35),2+8*ramp(progress,0,35)+9*ramp(progress,75,100)];
 else if(hunter)views[0]=[23*ramp(progress,0,65),2+27*ramp(progress,40,83)];
 else if(isKing) views[0]=[14*ramp(progress,0,35),4*ramp(progress,0,35)+11*ramp(progress,75,100)];
 else if(isIcarus) views[0]=[10,4+10*clamp((progress-75)/25,0,1)];
 else views[0]=[10+9*(1-clamp(progress/35,0,1)),5+10*clamp((progress-75)/25,0,1)];
 if(force||$('view').selectedIndex===0){
  [yaw,pitch]=views[0];$('view').selectedIndex=0;$('viewName').textContent='主视角'
 }
}
function mode(next,record=true){
 if(next===modelMode)return;
 if(record)remember();
 modelMode=next;solo='';
 hero(true);
 refresh();
}
function stage(x,record=true,full=false){
 if(record)remember();
 if(full){solo='';clearAxis()}
 mixed=null;progress=x;
 hero();
 refresh()
}
function foldUnit(k,v,record=true){
 if(record)remember();
 if(solo&&k!==solo){solo=k;hero(true)}
 if(!mixed)mixed=Object.fromEntries(units.map(k=>[k,clamp(progress,35,75)]));
 mixed[k]=v;
 progress=units.reduce((a,k)=>a+mixed[k],0)/units.length;
 if(units.every(k=>mixed[k]===v)){mixed=null;progress=v}
 hero();travelFraming()
}
function inspect(k){pageStep=-1;
 solo=k&&k!==solo?k:'';
 hero(true);
 refresh()
}
function stepHistory(a,b){
 if(!a.length)return;
 b.push(snap());
 [pose,active,modelMode,progress,mixed,solo,pageStep]=JSON.parse(a.pop());
 historyState();clearAxis();hero();refresh()
}
function dial(el,commit){
 let editing=false;
 el.oninput=()=>{if(!editing){remember();editing=true}commit(+el.value)};
 el.onchange=el.onblur=()=>editing=false
}
function makeUnits(){precisionControls();initAxes();
 modelMode=true;progress=100;neutral();computeLinks();root.updateMatrixWorld(true);
 floor.visible=shadows.visible=false;
 renderer.setPixelRatio(1);renderer.setSize(300,208,false);
 const cam=new T.PerspectiveCamera(19,300/208,.1,180);
 for(const k of units){
  let row=document.createElement('div');row.className='beast';row.id='row-'+k;$('unitList').append(row);
  let select=butt('',()=>inspect(k),row,'select');
  select.title='单独查看'+roster[k][0];
  select.innerHTML='<canvas class="art" width="300" height="208"></canvas><span class="name">'+roster[k][0]+'<small>'+roster[k][1]+'</small></span>';
  butt('折叠',()=>{clearAxis();foldUnit(k,getAmount(k)>=55?35:75)},row,'change');
  for(let mesh of meshes)mesh.visible=mesh.userData.unit===k&&mesh.userData.axis.name!=='肌肉锚';
  const b=visibleBounds(),bc=b.getCenter(new V());
  const dir=new V(k==='giant'?.92:k==='elephant'?.96:k==='shark'?.15:.41,k==='shark'?.46:.32,1).normalize();
  cam.position.copy(bc).addScaledVector(dir,10);cam.lookAt(bc);cam.updateMatrixWorld();
  const u=new V().setFromMatrixColumn(cam.matrixWorld,0),v=new V().setFromMatrixColumn(cam.matrixWorld,1);
  let d=1;for(const m of meshes)if(m.visible){
   const p=m.geometry.attributes.position.array;
   for(let i=0;i<p.length;i+=12){
    temp.fromArray(p,i).applyMatrix4(m.matrixWorld).sub(bc);
    d=Math.max(d,temp.dot(dir)+6.75*Math.max(Math.abs(temp.dot(v)),Math.abs(temp.dot(u))/cam.aspect))
   }
  }
  cam.position.copy(bc).addScaledVector(dir,d);
  renderer.render(scene,cam);select.firstChild.getContext('2d').drawImage(canvas,0,0);
 }
 $('transform').onclick=()=>mode(true);$('articulate').onclick=()=>mode(false);
 $('allUnits').onclick=$('solo').onclick=()=>inspect('');
 $$('.phases button').forEach(btn=>btn.onclick=()=>stage(+btn.dataset.stage,true,true));
 $('doAction').onclick=()=>stage(progress===0?100:0,true,true);
 dial($('progress'),v=>{clearAxis();stage(v,false)});dial($('moduleDial'),v=>{clearAxis();foldUnit(solo,35+.4*v,false)});
 initBook();initScrub();views[0]=[10,15];[yaw,pitch]=views[0];W=frame.clientWidth;H=frame.clientHeight;
 floor.visible=shadows.visible=true;refresh();W=H=0;
}

let autoTarget=new V(),autoDistance=0;
function fineMove(delta){
 const v=clamp(Number((progress+delta).toFixed(4)),0,100);
 if(Math.abs(v-progress)<.00001)return;
 clearAxis();scrubAll(v,true);startMix=null
}
function travelFraming(){
 const z=zoom,offset=center.clone().sub(autoTarget),oldD=autoDistance;
 refresh();
 zoom=z;
 if(oldD>0)center.addScaledVector(offset,autoDistance/oldD);
 updateCamera();requestDraw()
}
function precisionControls(){
 const value=$('progressValue'),bar=document.createElement('div');
 bar.id='fineTravel';value.before(bar);
 for(const i of [-1,1]){
  let btn=document.createElement('button');
  btn.textContent=i===1?'+':'−';btn.id=i===1?'nudgeOpen':'nudgeFold';
  btn.title=(i===1?'展开':'合拢')+' 0.1%';
  btn.setAttribute('aria-label',btn.title);
  btn.onclick=()=>fineMove(.1*i);
  bar.appendChild(btn);
  if(i<0)bar.appendChild(value)
 }
}
function updatePrecision(){
 $('nudgeOpen').disabled=progress>=100;
 $('nudgeFold').disabled=progress<=0
}
// A partial or individual fold can be taken back to the master slider
// without snapping all 5 animals onto the arithmetic mean on the first input.
let startMix;
function scrubAll(x,rememberState){
 if(rememberState)remember();
 if(mixed&&!startMix)startMix={v:progress,parts:{...mixed}};
 if(startMix){
  const {v,parts}=startMix,g=x<=v?(v?x/v:0):(v<100?(100-x)/(100-v):0);
  const target=x<=v?0:100;
  mixed=Object.fromEntries(units.map(k=>[k,target+(parts[k]-target)*g]));
  if(x===100||x===0||units.every(k=>Math.abs(mixed[k]-x)<1e-6))mixed=null;
 }else mixed=null;
 progress=x;hero();travelFraming()
}
function initScrub(){
 const el=$('progress');let editing=false;
 el.oninput=()=>{
  clearAxis();scrubAll(+el.value,!editing);editing=true
 };
 el.onchange=el.onblur=()=>{editing=false;startMix=null}
}
let railAssist=0;
function liftNeck(){
 const [pitch,yaw,roll]=pose.Head||[0,0,0];
 const p=Math.max(0,pitch),b=Math.abs(roll);
 const lift=modelMode?0:(.155+.31*Math.min(1,p/14+b/12))*ramp(Math.abs(yaw)+.86*p+.54*b,15,27);
 railAssist=modelMode?0:.12*Math.min(1,p/13)*Math.min(1,b/13)*ramp(Math.abs(yaw)+.30*p,5,16);
 parts.Head.position.y=ctrlPoints.Head.y-ctrlPoints.Waist.y+lift;
 return lift;
}

let pageStep=-1;
function openStep(i,record=true){
 if(record)remember();
 pageStep=i;solo='';modelMode=true;clearAxis();
 const p=manualSteps[i][3];
 if(typeof p==='number'){progress=p;mixed=null}
 else{
  mixed=Object.fromEntries(units.map((k,n)=>[k,p[n]]));
  progress=p.reduce((a,b)=>a+b,0)/p.length
 }
 if(inCarrier()||$('view').selectedIndex===0)hero(true);
 refresh();
}
function bookUI(){
 const yes=pageStep>=0;
 document.body.classList.toggle('book',yes);
 pressed($('book'),yes);$('book').classList.toggle('on',yes);$('bookPane').hidden=!yes;
 if(!yes)return;
 $('transform').classList.remove('on');pressed($('transform'),false);
 $('partCount').textContent=(pageStep+1)+' / '+manualSteps.length;
 $('goBefore').disabled=pageStep===0;
 $('goAfter').textContent=pageStep===manualSteps.length-1?'关节摆姿':'下一步';
 $('phaseNote').textContent=manualSteps[pageStep][2];
 $('opTitle').textContent=manualSteps[pageStep][1];
 $('chapter').style.setProperty('--amount',(pageStep+1)*100/manualSteps.length+'%');
 $$('#manualItems button').forEach((b,i)=>{b.classList.toggle('on',pageStep===i);pressed(b,pageStep===i)});
}
function leaveBook(toModel){
 if(pageStep>=0){
  remember();pageStep=-1;
  if(!toModel)mode(false,false);
  else{hero();refresh()}
 }
 else mode(toModel);
}
function initBook(){
 if(carrierStep>=0)$('carrier').onclick=()=>openStep(carrierStep);
 $('book').onclick=()=>{if(pageStep<0)openStep(0)};
 $('transform').onclick=()=>leaveBook(true);
 $('articulate').onclick=()=>leaveBook(false);
 $('goBefore').onclick=()=>openStep(pageStep-1);
 $('goAfter').onclick=()=>{if(pageStep===manualSteps.length-1)leaveBook(false);else openStep(pageStep+1)};
 manualSteps.forEach(([num,label],i)=>{
  const el=butt('',()=>openStep(i),$('manualItems'));
  el.innerHTML='<small>'+num+'</small><span>'+label+'</span><i>›</i>';
 });
}


function snap(){return JSON.stringify([pose,active,modelMode,progress,mixed,solo,pageStep])}
function remember(){
 const now=snap();if(mem.at(-1)!==now)mem.push(now);if(mem.length>60)mem.shift();future.length=0;historyState();
}
function historyState(){$('undo').disabled=!mem.length;$('redo').disabled=!future.length}
function step(a,b){stepHistory(a,b)}
function resetOne(){
 remember();delete pose[selected];if(linked&&opposite(selected))delete pose[opposite(selected)];
 edited();updateSliders()
}
function preset(i,reset=false){
 if(active!==i)remember();
 active=i;pose=structuredClone(presets[i][1]);
 if((hunter||elephant)&&$('view').selectedIndex===0)hero(true);
 applyPose();if(reset)setView(0);else fitModel();drawControls();requestDraw();
}
function mark(){
 $$('.pose').forEach((e,i)=>{e.classList.toggle('on',i===active);pressed(e,i===active)});
}
function edited(){
 active=-1;mark();applyPose();requestDraw();
}
function opposite(key){
 if(!key.includes('.'))return '';
 if(key==='Roll.R')return 'Wrist.L';if(key==='Wrist.L')return 'Roll.R';
 return key.slice(0,-1)+(key.endsWith('R')?'L':'R');
}
function change(axis,val){
 const param=name(selected)[axis+1],angle=clamp(Math.round(val),param[1],param[2]);
 (pose[selected]??=[0,0,0])[axis]=angle;
 let other=opposite(selected);
 if(linked&&other){
  const cfg=name(other)[axis+1];
  (pose[other]??=[0,0,0])[axis]=clamp(axis===0?angle:-angle,cfg[1],cfg[2]);
 }
 edited();updateSliders();
}
function choose(key){
 selected=key;tab=groups.findIndex(g=>g[1].includes(key));drawControls();requestDraw();
}
function updateSliders(){
 $$('.axis').forEach((el,i)=>{
  let value=pose[selected]?.[i]||0;
  const bar=el.querySelector('[type=range]'),num=el.querySelector('[type=number]');
  num.value=bar.value=value;
  let zero=(-bar.min)*100/(bar.max-bar.min),pos=(value-bar.min)*100/(bar.max-bar.min);
  bar.style.setProperty('--l',Math.min(zero,pos)+'%');bar.style.setProperty('--r',Math.max(zero,pos)+'%');
 })
}
// Accessories belong to the saved pose, independently of the five-unit timeline.
function syncAccessories(){
 if(!accessoryKey)return;
 const [first,second]=pose[accessoryKey]||[0,0,0];
 const write=(key,output,value,label)=>{
  const input=$(key);
  input.value=value;
  input.style.cssText='--l:0%;--r:'+value+'%';
  const valueText=label+' · '+value+'%';
  input.setAttribute('aria-valuetext',valueText);
  $(output).textContent=valueText;
 };
 if(isKing){
  write('sharkSword','swordLevel',first,elephant?(first===0?'直剑':first===100?'鞭刃':'延展'):hunter&&hunters?(first===0?'背挂':first===100?'持刀':'拔刀'):bears?(first===0?'闭合':first===100?'展开':'开炮'):(first===0?'收纳':first===100?'持剑':'出剑'));
  if($('anchor')){
   const on=pose.King?.[2]===100&&!first;
   $('anchor').setAttribute('aria-pressed',String(on));
   $('anchor').textContent=on?'收起金锚':'装备金锚';
  }
  if(hunter){
   const off=pose.King?.[5]===100;
   $('rack').textContent=off?'装回鳄尾刃':'卸下鳄尾刃';
   $('rack').setAttribute('aria-pressed',String(off));
   if(off&&hunters)$('swordLevel').textContent='已卸下';
   const [, , ,bite=0,moon=0]=pose.King||[];
   write('gatorBite','biteLevel',bite,bite===0?'闭合':bite===100?'张开':'开颚');
   $('equipMoon').setAttribute('aria-pressed',String(!!moon||!!bite));
   $('equipMoon').textContent=moon||bite?'月刃合胸':'月刃交给银狼';
  }
  if(centaur){
   const wing=pose.King?.[2]||0;
   write('wingShield','shieldLevel',wing,wing===0?'展翼':wing===100?'翼盾':'合拢');
   write('wingEye','eyeLevel',second,second===0?'蓝瞳':second===100?'金瞳':'切换');
   $('resetWings').disabled=!(second||wing);
  }else write('kingFace','faceLevel',second,hunter?(second===0?'邪恶':second===100?'正义':'翻转'):second===0?'人脸':second===100?'兽脸':'人脸 → 兽脸');
 }else{
  write('wingShield','shieldLevel',first,first===0?'展翼':first===100?'翼盾':'收拢');
  write('wingEye','eyeLevel',second,second===0?'蓝瞳':second===100?'金瞳':'蓝瞳 → 金瞳');
 }
 $(isKing?'resetKing':'resetWings').disabled=centaur?!first:!pose[accessoryKey]?.some(Boolean);
}
function initAccessories(){
 if(!accessoryKey)return;
 if(bears&&spans.some(t=>t.name==='肌肉锚')){
  const b=document.createElement('button');b.className='small';b.id='anchor';b.textContent='装备金锚';
  b.onclick=()=>{remember();const data=pose.King??=[0,0,0];data[0]=0;data[2]=data[2]===100?0:100;edited();fitModel()};
  $('resetKing').before(b);
 }
 if(hunter){
  const button=document.createElement('button');button.className='small';button.id='rack';
  $('swordLevel').before(button);
  button.onclick=()=>{remember();const data=pose.King??=[0,0,0,0,0,0];
   data[5]=data[5]===100?0:100;if(hunters)data[0]=0;
   edited();fitModel()};
 }
 if(hunter&&hunters)$('equipMoon').onclick=()=>{
  remember();const data=pose.King??=[0,0,0,0,0];
  data[4]=data[4]||data[3]?0:100;
  if(!data[4])data[3]=0;
  edited();fitModel();
 };
 const sliders=centaur?['sharkSword','wingEye','wingShield']:hunter?['sharkSword','kingFace',null,'gatorBite']:isKing?['sharkSword','kingFace']:['wingShield','wingEye'];
 for(const [axis,id] of sliders.entries()){
  if(!id)continue;
  const input=$(id);
  let editing=false;
  input.oninput=()=>{
   if(!editing)remember();
   editing=true;
   (pose[accessoryKey]??=[0,0,0])[axis]=+input.value;
   if(hunter&&hunters&&axis===0)pose.King[5]=0;
   if(bears&&axis===0&&+input.value)pose.King[2]=0;
   edited();
   if((axis===0||axis===3||centaur&&axis===2) && zoom===1 && $('view').selectedIndex!==6)fitModel();
  };
  input.onchange=input.onblur=()=>{editing=false};
 }
 if(centaur){
  $('resetKing').disabled=!pose.King?.[0];
  for(const [id,i] of [['resetWings',0],['resetKing',1]])$(id).onclick=()=>{
   remember();const [s=0,e=0,w=0]=pose.King||[];
   pose.King=i?[0,e,w]:[s,0,0];edited();fitModel()
  };
  return;
 }
 $(isKing?'resetKing':'resetWings').onclick=()=>{
  remember();delete pose[accessoryKey];edited();fitModel()
 };
}
function drawControls(){
 mark();$('tabs').replaceChildren();$('joints').replaceChildren();$('sliders').replaceChildren();
 groups.forEach(([label,keys],i)=>{const el=butt(label,()=>choose(keys[0]),$('tabs'),i===tab?'on':'');pressed(el,i===tab)});
 groups[tab][1].forEach(k=>{const el=butt(name(k)[0],()=>choose(k),$('joints'),selected===k?'on':'');pressed(el,selected===k)});
 $('mirror').disabled=!opposite(selected);
 const meta=name(selected);
 for(let i=0;i<3;i++){
  let [label,min,max]=meta[i+1];
  if(min===max)continue;
  let e=document.createElement('div');e.className='axis';
  e.innerHTML='<div class="row"><label for="bar'+i+'">'+label+'</label><div class="readout"><input type="number" inputmode="numeric" aria-label="'+label+'角度"><i>°</i></div></div><input type="range" id="bar'+i+'">';
  const bar=e.querySelector('[type=range]'),num=e.querySelector('[type=number]');bar.min=num.min=min;bar.max=num.max=max;
  let saved=false;
  bar.oninput=()=>{if(!saved){remember();saved=true}change(i,+bar.value)};
  bar.onchange=()=>saved=false;
  bar.ondblclick=()=>{remember();change(i,0)};
  num.onfocus=()=>num.select();num.onchange=()=>{if(num.value!==''){remember();change(i,+num.value)}else updateSliders()};
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()};
  $('sliders').append(e)
 }
 updateSliders()
}
function makeCards(){
 const width=centaur?348:isIcarus?396:264;
 const c=new T.PerspectiveCamera(20,width/264,.1,200);
 renderer.setPixelRatio(1);renderer.setSize(width,264,false);
 floor.visible=shadows.visible=false;
 presets.forEach(([label,p],i)=>{
  const el=butt('',()=>preset(i),$('poses'),'pose');
  el.innerHTML='<canvas width="'+width+'" height="264" aria-hidden="true"></canvas><span>'+label+'</span>';
  pose=structuredClone(p);applyPose();
  const look=!isGod?visibleBounds().getCenter(new V()):new V([-.09,-.95,.12,-.67][i],5.51,0);
  const dir=(hunter&&hunters&&i===1?new V(1.22,.09,1):p.Icarus?.[0]===100?new V(.12,.32,1):new V([.29,.55,.6,.38][i],.11,1)).normalize();
  let distance=[36,37,36,40][i];
  if(!isGod){
   // Scale each pose card to include any extended weapons or wings.
   c.position.copy(dir).multiplyScalar(20).add(look);
   c.lookAt(look);c.updateMatrixWorld();
   const u=new V().setFromMatrixColumn(c.matrixWorld,0),v=new V().setFromMatrixColumn(c.matrixWorld,1);
   distance=1;
   for(const m of meshes)if(m.visible){
    const p=m.geometry.attributes.position.array;
    for(let j=0;j<p.length;j+=15){
     temp.fromArray(p,j).applyMatrix4(m.matrixWorld).sub(look);
     distance=Math.max(distance,temp.dot(dir)+6.15*Math.max(Math.abs(temp.dot(u))/c.aspect,Math.abs(temp.dot(v))));
    }
   }
  }
  c.position.copy(dir).multiplyScalar(distance).add(look);
  c.lookAt(look);renderer.render(scene,c);
  el.firstChild.getContext('2d').drawImage(canvas,0,0);
 });
 pose={};applyPose();floor.visible=shadows.visible=true;
}
function dragPin(e,key){
 if(e.button!==0)return;
 e.preventDefault();e.stopPropagation();choose(key);const el=e.currentTarget;el.setPointerCapture(e.pointerId);
 const start=[...(pose[key]||[0,0,0])];let moved=false;
 el.onpointermove=ev=>{
  const x=ev.clientX-e.clientX,y=ev.clientY-e.clientY;if(!moved&&Math.abs(x)+Math.abs(y)<4)return;
  if(!moved)remember();moved=true;
  change(0,start[0]+y*.51);
  if(['Head','Waist','Roll.R','Wrist.L'].includes(key))change(1,start[1]+x*.57);
  else change(2,start[2]+x*.42);
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{el.onpointermove=null};
}
const ray=new T.Raycaster();
function hitAt(e){
 let r=canvas.getBoundingClientRect();
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);
 return ray.intersectObjects(meshes.filter(m=>m.visible),false)[0]
}
function magnify(n){zoom=clamp(n,.47,!isGod?clamp(baseDist*.11,4.2,8):4.2);requestDraw()}
function pan(dx,dy){
 let k=2*baseDist/zoom*Math.tan(camera.fov*rad/2)/H;
 center.addScaledVector(temp.setFromMatrixColumn(camera.matrixWorld,0),-dx*k);
 center.addScaledVector(temp.setFromMatrixColumn(camera.matrixWorld,1),dy*k);
 if(!isGod){
  const range=new V().setScalar(Math.max(8,baseDist*.29));
  center.clamp(autoTarget.clone().sub(range),autoTarget.clone().add(range));
 }else center.clamp(new V(-10,-4,-9),new V(10,15,9));
 requestDraw();
}
function setup(){
 initFavorites();
 let touches=new Map(),down=null,moved=false,lastTap=null;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  $('help').hidden=true;$('guide').setAttribute('aria-expanded','false');
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===1){down=e;moved=false}else{moved=true;lastTap=null}
 };
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  const p=touches.get(e.pointerId),x=e.clientX,y=e.clientY,dx=x-p[0],dy=y-p[1];
  if(!moved&&Math.hypot(x-down.clientX,y-down.clientY)<4)return;moved=true;
  if(touches.size===2){
   const q=[...touches.values()].find(v=>v!==p);
   const l=Math.hypot(q[0]-p[0],q[1]-p[1]),r=Math.hypot(q[0]-x,q[1]-y);if(l>4)magnify(zoom*r/l);pan(dx*.5,dy*.5)
  }else if(down.button===2||down.button===1||e.shiftKey)pan(dx,dy);
  else{yaw-=dx*.38;pitch=clamp(pitch+dy*.31,-84,89);setView(6);requestDraw()}
  p[0]=x;p[1]=y;
 };
 canvas.onpointerup=e=>{
  if(!touches.has(e.pointerId))return;
  touches.delete(e.pointerId);
  if(!moved&&down?.button===0&&touches.size===0){
   const hit=hitAt(e),t=performance.now();
   if(lastTap&&t-lastTap.t<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<20){
    if(hit){center.copy(hit.point);magnify(2.32);if(!modelMode)choose(hit.object.name)}
    else setView(0);lastTap=null;return
   }
   lastTap={x:e.clientX,y:e.clientY,t};
   if(hit&&modelMode){inspect(hit.object.userData.unit);lastTap=null;return}
   if(hit){choose(hit.object.name);notice('已选中 · '+fullName(selected))}
  }
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>touches.delete(e.pointerId);
 canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-130,130)*.00136))},{passive:false});
 $('view').onchange=e=>setView(e.target.selectedIndex);
 $('points').onclick=()=>{
  const show=$('pins').hidden;$('pins').hidden=!show;pressed($('points'),show);
  if(show)notice('拖动圆点调整关节');requestDraw()
 };
 $('mirror').onclick=()=>{linked=!linked;pressed($('mirror'),linked);notice(linked?'已开启左右联动':'已关闭左右联动')};
 $('fit').onclick=()=>setView(0);$('zoomIn').onclick=()=>magnify(zoom*1.2);$('zoomOut').onclick=()=>magnify(zoom/1.2);
 $('resetAll').onclick=()=>preset(0,true);$('resetPart').onclick=resetOne;
 $('undo').onclick=()=>step(mem,future);$('redo').onclick=()=>step(future,mem);
 $('guide').onclick=()=>{$('help').hidden=!$('help').hidden;$('guide').setAttribute('aria-expanded',!$('help').hidden)};
 $('light').onclick=()=>{
  light=!light;frame.classList.toggle('light',light);$('light').innerHTML=icon(light?'moon':'sun');
  $('light').title=light?'切换深色背景':'切换浅色背景';$('light').setAttribute('aria-label',$('light').title);
  floor.children[0].material.color.set(light?0x495569:0xa8b7c7);requestDraw()
 };
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('浏览器不支持全屏')}};
 document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('full').title=document.fullscreenElement?'退出全屏':'全屏'};
 $('snapshot').onclick=saveImage;
 window.addEventListener('keydown',e=>{
  if(e.target.matches('input,select')||$('library').open)return;
  if(e.ctrlKey||e.metaKey){
   if(e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}
   if(e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click()}return;
  }
  if(e.key==='Escape'&&solo)inspect('');
  if(e.key==='Escape'){$('help').hidden=true}
  if(e.key==='0')setView(0);
  if(e.key==='+'||e.key==='=')magnify(zoom*1.2);if(e.key==='-')magnify(zoom/1.2);
  if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?-7:e.key==='ArrowRight'?7:0;pitch=clamp(pitch+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0),-84,89);setView(6);requestDraw()}
 });
}
function saveImage(){
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),scale=Math.min(2560/Math.max(W,H),3.5);
 c.width=Math.round(W*scale);c.height=Math.round(H*scale);
 const g=ctx.createRadialGradient(.49*c.width,.43*c.height,0,.49*c.width,.43*c.height,Math.hypot(c.width,c.height)*.53);
 const colors=light?['#f7f8fa','#d8dee6','#bdc6d2','#a2adbd']:['#424a56','#2a313b','#191e25','#101318'];
 colors.forEach((col,i)=>g.addColorStop([0,.35,.71,1][i],col));ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
 const dpr=renderer.getPixelRatio();
 try{
  renderer.setPixelRatio(1);renderer.setSize(c.width,c.height,false);draw();ctx.drawImage(canvas,0,0);
  c.toBlob(blob=>{
   if(!blob){notice('保存失败，请重试');return}
   const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=(centaur?'GaoKentaurus-':knight?'GaoKnight-':hunter?'GaoHunter-':muscle?'GaoMuscle-':isKing?'GaoKing-':isIcarus?'GaoIcarus-':'GaoGod-')+Date.now()+'.png';link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),12000);notice('已导出 PNG 图片');
  },'image/png')
 }catch{notice('保存失败，请重试')}
 finally{renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);draw()}
}
function init(){
 if(detailPivot){
  $('view').add(new Option('头胸特写','detail'));
  views[7]=[14,6];
  if(centaur){
   $('view').add(new Option('狮背接口','socket'));views[8]=[73,19];
   $('view').add(new Option('狮腹机关','release'));views[9]=[32,-63];
  }
 }
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=isKing ? .78 : .95;
 material=makeMaterial();
 setupControllers();
 buildGeometry(info,bin,addLink);
 bin=null;
 env();makeFloor();initAccessories();makeCards();drawControls();setup();makeUnits();resize();
 new ResizeObserver(resize).observe(frame);
 const view=new URLSearchParams(location.search).get('view');
 if(view==='robot'||(!view&&profile.combined))stage(0,false,true);
 if(detailPivot&&view==='detail'){stage(0,false,true);setView(7)}
 if(view&&units.includes(view)){stage(75,false,true);inspect(view)}
 if(centaur&&view==='socket'){stage(14,false,true);setView(8)}
 if(centaur&&view==='release'){stage(54,false,true);inspect('giant');setView(9)}
 if(centaur&&view==='lift'){stage(51,false,true);inspect('giant');setView(8)}
 if(centaur&&['roar','shield'].includes(view)){
  active=view==='roar'?1:2;pose=structuredClone(presets[active][1]);mode(false,false);
 }
 if(elephant&&view==='weapons'){stage(35,false,true);inspect('elephant')}
 if(elephant&&['guard','whip','blade'].includes(view)){
  active=view==='whip'?3:view==='guard'?2:1;
  pose=structuredClone(presets[active][1]);
  mode(false,false);
 }
 if(bears&&(view==='anchor'||view==='cannons')){
  active=view==='anchor'?-1:1;
  pose=view==='anchor'?{King:[0,0,100]}:structuredClone(presets[1][1]);
  mode(false,false);
 }
 if(hunter&&['justice','evil','blade','jaw','moon'].includes(view)){
  active=view==='blade'&&hunters?1:view==='jaw'&&hunters?3:view==='evil'?0:-1;
  pose=active>=0?structuredClone(presets[active][1]):{King:[0,view==='justice'?100:0,0,view==='jaw'?100:0,view==='moon'&&hunters?100:0,view==='justice'||view==='evil'?100:0]};
  mode(false,false);
 }
 if(view==='wings'){stage(isGod?54.35:75,false,true);inspect(isGod?'condor':detailUnit)}
 if(carrierStep>=0&&view==='carrier')openStep(carrierStep,false);
 if(isIcarus&&view==='shield'){
  active=presets.findIndex(([,p])=>p.Icarus?.[0]===100);
  pose=structuredClone(presets[active][1]);
  mode(false,false);
 }
 $('loading').hidden=true;
 window.isReady=true;
}

function initFavorites(){
 const KEY=(profile.library||profile.id)+'.pose.v1',lib=$('library'),list=$('savedList'),input=$('poseName');
 let saved=[],local=true;
 try{
  const store=JSON.parse(localStorage.getItem(KEY)||'[]');
  for(const item of store.slice(0,16)){
   if(!item||typeof item.title!=='string'||!item.thumb?.startsWith('data:image/png;base64,')||!item.pose)continue;
   const angles={};
   for(const key of Object.keys(parts)){
    let a=item.pose[key];
    if(Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))angles[key]=a.map((deg,i)=>clamp(deg,name(key)[i+1][1],name(key)[i+1][2]));
   }
   if(accessoryKey&&Array.isArray(item.pose[accessoryKey])){
    const [first,second]=item.pose[accessoryKey];
    if([first,second].every(Number.isFinite))angles[accessoryKey]=[clamp(first,0,100),clamp(second,0,100),centaur?clamp(+item.pose.King[2]||0,0,100):bears&&item.pose[accessoryKey][2]===100?100:0,...(hunter?[3,4,5].map(i=>clamp(+item.pose[accessoryKey][i]||0,0,100)):[])];
   }
   saved.push({title:item.title.slice(0,22),pose:angles,thumb:item.thumb});
  }
 }catch{local=false}
 function update(){
  if(local)try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{local=false}
  show();
 }
 function show(){
  list.replaceChildren();
  saved.forEach((entry,i)=>{
   const row=document.createElement('div');list.append(row);
   const recall=butt('',()=>{
    remember();pose=structuredClone(entry.pose);active=-1;applyPose();fitModel();drawControls();requestDraw();lib.close();notice('已载入 · '+entry.title);
   },row,'recall');
   const img=new Image();img.src=entry.thumb;img.alt='';recall.append(img);
   const title=document.createElement('span');title.textContent=entry.title;recall.append(title);
   const del=butt('',()=>{if(del.dataset.confirm==='1'){saved.splice(i,1);update();return}
    del.dataset.confirm='1';del.textContent='确认删除';del.className='small';
    setTimeout(()=>{del.className='tool';del.innerHTML=icon('trash');del.dataset.confirm='0'},3000);
   },row,'tool');
   del.innerHTML=icon('trash');del.title='删除姿势';del.setAttribute('aria-label','删除 '+entry.title);
  });
  $('saveHint').textContent=local?'保存在当前浏览器中，点击已存姿势即可载入。':'浏览器限制了本地存储，关闭页面后姿势将丢失。';
 }
 $('favorites').onclick=()=>{input.value='';show();lib.showModal()};
 $('closeLibrary').onclick=()=>lib.close();
 lib.onclick=e=>{let r=lib.getBoundingClientRect();if(e.target===lib&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))lib.close()};
 $('addPose').onsubmit=e=>{
  e.preventDefault();if(saved.length>=16){$('saveHint').textContent='最多可保存 16 个姿势，请先删除一个。';return}
  const c=document.createElement('canvas'),ctx=c.getContext('2d');
  c.width=208;c.height=160;const scale=Math.min(c.width/canvas.width,c.height/canvas.height);
  draw();ctx.drawImage(canvas,(c.width-scale*canvas.width)/2,(c.height-scale*canvas.height)/2,scale*canvas.width,scale*canvas.height);
  saved.unshift({title:input.value.trim()||'自定姿势 '+(saved.length+1),pose:structuredClone(pose),thumb:c.toDataURL()});
  update();lib.close();notice(local?'已保存到「我的姿势」':'已保存到本次会话');
 };
}

 init();
}
