// Combine unit-local mesh packets without duplicating the donor models.
const $=id=>document.getElementById(id);
export function configure(profile){
  const muscle=profile.id==='gaomuscle';
  if(!muscle&&profile.id!=='gaoking')return;
  const url=new URL(location.href), stockArms=muscle?'bears':'originals',stockLegs=muscle?'rhino':'bison';
  const option=(k,list,fallback)=>list.includes(url.searchParams.get(k))?url.searchParams.get(k):fallback;
  const arms=option('arms',['bears','originals'],stockArms);
  const legs=option('legs',['rhino','bison'],stockLegs);
  const bears=arms==='bears',striker=legs==='rhino',base=arms===stockArms&&legs===stockLegs;
  const combo=muscle
    ? '牙吠肌肉王'+(striker?' · 强袭型':'')+(!bears?' · 鲨虎双臂':'')
    : '牙吠王'+(bears?' · 双熊拳':'')+(striker?' · 强袭型':'');
  const standard=!muscle&&base;
  const roster=muscle?{gorilla:['大猩猩','头部与胸甲']}:{lion:['狮子','胸躯'],eagle:['雄鹰','头冠与双翼']};
  if(muscle&&!striker)roster.eagle=['雄鹰','腰甲与侧翼'];
  Object.assign(roster,bears?{polar:['北极熊','右臂'],bear:['黑熊','左臂']}:{shark:['鲨鱼','右臂'],tiger:['白虎','左臂']});
  Object.assign(roster,striker?{rhino:['犀牛','下半身'],armadillo:['犰狳','右脚']}:{bison:['野牛','腰部与双腿']});
  const count=Object.keys(roster).length===6?'六':'五';
  Object.assign(profile,{arms,legs,bears,striker,standard,combo,roster,muscle,count,
    library:base?profile.id:[profile.id,arms,legs].join('.')});
  $('loadout').hidden=false;
  $('comboTitle').textContent=combo;
  $('comboTitle').title=combo;
  document.title=combo+' · '+count+'兽合体';
  $('unitTotal').textContent=count+'只神兽';
  $('robotName').textContent=combo;
  $('model').setAttribute('aria-label',combo+'三维模型，拖动旋转，滚轮缩放，点选部位调整姿势');
  function swap(a,l,reset=false){
    const next=new URL(location.href);
    if(reset){next.searchParams.delete('arms');next.searchParams.delete('legs')}
    else{next.searchParams.set('arms',a);next.searchParams.set('legs',l)}
    next.searchParams.delete('view');
    location.assign(next.href);
  }
  for(const k of ['arms','legs']){
    for(const btn of document.querySelectorAll('#loadout [data-'+k+']')){
      const which=btn.dataset[k],on=which===profile[k];
      btn.setAttribute('aria-pressed',String(on));
      btn.onclick=()=>{if(!on)swap(k==='arms'?which:arms,k==='legs'?which:legs)};
    }
  }
  $('stockParts').disabled=base;
  $('stockParts').onclick=()=>swap(stockArms,stockLegs,true);
  $('kingControls').hidden=false;
  $('carrier').hidden=!standard;
  if(!standard){
    $('bookFoot').textContent='按当前选择的神兽展示合体步骤。点选单体可单独查看转轴和折叠。';
    $('kingControls').querySelector('h2').textContent=muscle?'武装':bears?'双熊炮与面甲':'武器与面甲';
    if(muscle){
      $('kingFace').hidden=true;
      $('faceLevel').parentElement.hidden=true;
    }
    if(bears)document.querySelector('label[for="sharkSword"]').textContent='双熊炮';
  }
}

export async function assemble(profile,fetchRig){
  const {id,muscle,striker,bears,standard,roster}=profile;
  if(!roster||standard)return fetchRig(id);
  const source={
    gorilla:'gaomuscle',bear:'gaomuscle',polar:'gaomuscle',
    rhino:'icarus',armadillo:'icarus',eagle:muscle?'gaomuscle':'gaoking',
    bison:'gaoking',shark:'gaoking',tiger:'gaoking',lion:'gaoking'
  };
  const names=Object.keys(roster);
  const needed=[...new Set([...names.map(k=>source[k]),'gaomuscle'])];
  const rigs=Object.fromEntries(await Promise.all(needed.map(async key=>[key,await fetchRig(key)])));
  const rig={parts:[],links:[],ctrl:[],mats:[],units:{},origins:{},unpackedBytes:0};
  const sockets=rigs.gaomuscle.locations;
  const base={};
  for(const k of needed){
    base[k]=rig.mats.length;
    rig.mats.push(...rigs[k].mats);
  }
  // Layout for the Striker hip is slightly lower than the Bison socket.
  const drop=!muscle&&striker ? .348 : 0;
  // Seat the larger bear pauldrons closer to the narrower lion chest.
  const armShift=muscle ? .21 : -.49;
  for(const {key} of rigs[id].ctrl){
    const isArm=/^(Shoulder|Elbow|Roll|Wrist)/.test(key);
    const isLeg=/^(Hip|Knee|Ankle)/.test(key);
    const donor=isLeg?source[striker?'rhino':'bison']:isArm?source[bears?'bear':'shark']:id;
    const c=structuredClone(rigs[donor].ctrl.find(t=>t.key===key));
    if(!isLeg)c.at[1]-=drop;
    if(key==='Waist')c.at[1]=striker?5.924:6.27;
    if(isArm&&!key.startsWith('Shoulder')&&bears!==muscle)c.at[0]+=Math.sign(c.at[0])*armShift;
    rig.ctrl.push(c);
  }
  for(const name of names){
    const from=source[name],pack=rigs[from],map=new Map();
    const meta=pack.units[name];
    rig.units[name]={...meta,url:'./assets/'+from+'/'+meta.file};
    rig.unpackedBytes+=meta.bytes;
    const legs=name==='rhino'||name==='armadillo'||name==='bison';
    const arm=['polar','bear','shark','tiger'].includes(name);
    const mount=legs?sockets[name]:name==='gorilla'&&!striker?sockets.classic:null;
    rig.origins[name]=mount?mount.origin:pack.origins[name];
    pack.links.forEach((node,i)=>{
      if(node.unit!==name)return;
      const link=structuredClone(mount&&node.parent<0?mount.root:node);
      map.set(i,rig.links.length);
      if(link.parent<0){
        if(!legs){
          for(const pt of link.points.slice(0,2))pt[1]-=drop;
          if(arm&&bears!==muscle)link.points[0][0]+=Math.sign(link.points[0][0])*armShift;
        }
      }else{
        link.parent=map.get(link.parent);
        if(name==='gorilla'&&!striker&&link.name==='腹部接头回收'){
          link.at[1]+=.337;link.delta[1]-=.337;
        }
        if(arm&&bears&&link.gaze){link.ward=link.gaze;delete link.gaze}
      }
      rig.links.push(link);
    });
    for(const part of pack.parts){
      if(part.unit!==name)continue;
      rig.parts.push({...part,ref:map.get(part.ref),palette:base[from],omit:part.adapter&&!striker});
    }
  }
  return rig;
}
