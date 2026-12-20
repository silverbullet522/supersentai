// Combine unit-local mesh packets without duplicating the donor models.
const $=id=>document.getElementById(id);
export function configure(profile){
  const hunter=profile.id==='gaohunter',muscle=profile.id==='gaomuscle';
  if(!hunter&&!muscle&&profile.id!=='gaoking')return;
  const url=new URL(location.href), stockArms=hunter?'hunters':muscle?'bears':'originals',stockLegs=hunter?'gator':muscle?'rhino':'bison';
  const option=(k,list,fallback)=>list.includes(url.searchParams.get(k))?url.searchParams.get(k):fallback;
  const arms=option('arms',['bears','originals','hunters'],stockArms);
  const legs=hunter?'gator':option('legs',['rhino','bison'],stockLegs);
  const hunters=arms==='hunters',bears=arms==='bears',striker=legs==='rhino',base=arms===stockArms&&legs===stockLegs;
  const combo=hunter?'牙吠猎人'+(bears?' · 双熊拳':hunters?'':' · 鲨虎双臂'):muscle
    ? '牙吠肌肉王'+(striker?' · 强袭型':'')+(hunters?' · 鲨狼双臂':!bears?' · 鲨虎双臂':'')
    : '牙吠王'+(hunters?' · 鲨狼双臂':bears?' · 双熊拳':'')+(striker?' · 强袭型':'');
  const standard=!muscle&&!hunter&&base;
  const roster=hunter?{gator:['巨鳄','躯干、双腿与尾刃']}:muscle?{gorilla:['大猩猩','头部与胸甲']}:{lion:['狮子','胸躯'],eagle:['雄鹰','头冠与双翼']};
  if(muscle&&!striker)roster.eagle=['雄鹰','腰甲与侧翼'];
  Object.assign(roster,hunters?{hammer:['锤头鲨','右臂与剑柄'],wolf:['银狼','左臂与月刃']}:bears?{polar:['北极熊','右臂'],bear:['黑熊','左臂']}:{shark:['鲨鱼','右臂'],tiger:['白虎','左臂']});
  if(!hunter)Object.assign(roster,striker?{rhino:['犀牛','下半身'],armadillo:['犰狳','右脚']}:{bison:['野牛','腰部与双腿']});
  const count=hunter?'三':Object.keys(roster).length===6?'六':'五';
  Object.assign(profile,{hunter,hunters,arms,legs,bears,striker,standard,combo,roster,muscle,count,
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
    else{next.searchParams.set('arms',a);if(hunter)next.searchParams.delete('legs');else next.searchParams.set('legs',l)}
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
  $('legRow').hidden=hunter;
  $('legLabel').hidden=hunter;
  if(hunter){
    $('biteRow').hidden=false;
    $('equipMoon').hidden=!hunters;
    document.querySelector('label[for="kingFace"]').textContent='头盔变形';
    if(hunters)document.querySelector('label[for="sharkSword"]').textContent='鳄尾刃';
  }else if(hunters){
    $('sharkSword').hidden=true;
    $('swordLevel').parentElement.hidden=true;
    if(muscle)$('kingControls').hidden=true;
  }
  if(!standard){
    $('bookFoot').textContent='按当前选择的神兽展示合体步骤。点选单体可单独查看转轴和折叠。';
    $('kingControls').querySelector('h2').textContent=hunter?'武装与形态':muscle?'武装':bears?'双熊炮与面甲':'武器与面甲';
    if(muscle){
      $('kingFace').hidden=true;
      $('faceLevel').parentElement.hidden=true;
    }
    if(bears)document.querySelector('label[for="sharkSword"]').textContent='双熊炮';
  }
}

export async function assemble(profile,fetchRig){
  const {id,hunter,hunters,muscle,striker,bears,standard,roster}=profile;
  if(!roster||standard||hunter&&hunters)return fetchRig(id);
  const source={
    gator:'gaohunter',hammer:'gaohunter',wolf:'gaohunter',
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
  const armShift=hunters?(muscle ? .18:0):bears?(muscle?0:hunter?-.39:-.49):(muscle ? .21:0);
  for(const {key} of rigs[id].ctrl){
    const isArm=/^(Shoulder|Elbow|Roll|Wrist)/.test(key);
    const isLeg=/^(Hip|Knee|Ankle)/.test(key);
    const donor=isLeg&&!hunter?source[striker?'rhino':'bison']:isArm?source[hunters?'hammer':bears?'bear':'shark']:id;
    const c=structuredClone(rigs[donor].ctrl.find(t=>t.key===key));
    if(!isLeg)c.at[1]-=drop;
    if(!hunter&&key==='Waist')c.at[1]=striker?5.924:6.27;
    if(isArm&&!key.startsWith('Shoulder')&&armShift)c.at[0]+=Math.sign(c.at[0])*armShift;
    rig.ctrl.push(c);
  }
  for(const name of names){
    const from=source[name],pack=rigs[from],map=new Map();
    const meta=pack.units[name];
    rig.units[name]={...meta,url:'./assets/'+from+'/'+meta.file};
    rig.unpackedBytes+=meta.bytes;
    const legs=name==='rhino'||name==='armadillo'||name==='bison';
    const arm=['polar','bear','shark','tiger','hammer','wolf'].includes(name);
    const mount=legs?sockets[name]:name==='gorilla'&&!striker?sockets.classic:null;
    rig.origins[name]=mount?mount.origin:pack.origins[name];
    pack.links.forEach((node,i)=>{
      if(node.unit!==name)return;
      const link=structuredClone(mount&&node.parent<0?mount.root:node);
      map.set(i,rig.links.length);
      if(link.parent<0){
        if(!legs){
          for(const pt of link.points.slice(0,2))pt[1]-=drop;
          if(arm&&armShift)link.points[0][0]+=Math.sign(link.points[0][0])*armShift;
        }
      }else{
        link.parent=map.get(link.parent);
        if(name==='gorilla'&&!striker&&link.name==='腹部接头回收'){
          link.at[1]+=.337;link.delta[1]-=.337;
        }
        if(arm&&bears&&link.gaze){link.ward=link.gaze;delete link.gaze}
      }
      if(!hunter||!hunters){delete link.docks;delete link.shaft}
      rig.links.push(link);
    });
    for(const part of pack.parts){
      if(part.unit!==name)continue;
      rig.parts.push({...part,ref:map.get(part.ref),palette:base[from],omit:part.adapter&&!striker});
    }
  }
  // With donated arms, retain the crescent ornament on the upper jaw.
  if(hunter&&!hunters){
    const pack=rigs.gaohunter,meta=pack.units.wolf;
    rig.units.wolf={...meta,url:'./assets/gaohunter/'+meta.file};
    rig.unpackedBytes+=meta.bytes;
    const parent=rig.links.findIndex(t=>t.name==='上颚 · 张口');
    const ref=rig.links.length;
    rig.links.push({unit:'gator',name:'月牙胸饰',parent,axis:[1,0,0],at:[0,-.242,1.688],delta:[0,0,0],theta:-Math.PI/2,span:[-2,-1],fixed:true});
    for(const part of pack.parts){
      if(part.unit!=='wolf')continue;
      rig.parts.push({...part,ref,ctrl:'Waist',palette:base.gaohunter,omit:pack.links[part.ref].name!=='狼尾月刃'});
    }
  }
  return rig;
}
