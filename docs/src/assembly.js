// Combine unit-local mesh packets without duplicating the donor models.
const $=id=>document.getElementById(id);
export function configure(profile){
  if(profile.id==='gaokentaurus'){
    Object.assign(profile,{centaur:true,elephant:true,roster:{
      giant:['巨大牙吠狮子','狮身与升降背座'],falcon:['猎鹰','头胸、双翼与尾羽'],
      shark:['鲨鱼','右臂与剑柄插头'],tiger:['白虎','左臂与盾背插头'],elephant:['蓝神象','象鼻剑与象面盾']
    }});
    $('kingControls').hidden=$('wingControls').hidden=false;
    $('kingFace').hidden=$('faceLevel').parentElement.hidden=true;
    document.querySelector('label[for="sharkSword"]').textContent='象鼻剑延展';
    $('kingControls').querySelector('h2').textContent='神象剑盾';
    $('bookFoot').textContent='参考万代 SMP 说明书第 5、6 页。选中巨狮可单独观察腹板、背盖和升降柱。';
    return;
  }
  const knight=profile.id==='gaoknight',king=profile.id==='gaoking';
  const hunter=profile.id==='gaohunter',muscle=profile.id==='gaomuscle';
  if(!hunter&&!muscle&&!king&&!knight)return;
  const url=new URL(location.href), stockArms=hunter?'hunters':muscle?'bears':'originals',stockLegs=hunter?'gator':muscle?'rhino':'bison';
  const option=(k,list,fallback)=>list.includes(url.searchParams.get(k))?url.searchParams.get(k):fallback;
  const elephant=(king||knight)&&option('elephant',['on','off'],knight?'on':'off')==='on';
  const arms=knight||elephant?'originals':option('arms',['bears','originals','hunters'],stockArms);
  const legs=knight?'bison':hunter?'gator':option('legs',['rhino','bison'],stockLegs);
  const hunters=arms==='hunters',bears=arms==='bears',striker=legs==='rhino',base=arms===stockArms&&legs===stockLegs&&elephant===knight;
  const combo=knight?'牙吠骑士'+(elephant?'':' · 五兽'):hunter?'牙吠猎人'+(bears?' · 双熊拳':hunters?'':' · 鲨虎双臂'):muscle
    ? '牙吠肌肉王'+(striker?' · 强袭型':'')+(hunters?' · 鲨狼双臂':!bears?' · 鲨虎双臂':'')
    : '牙吠王'+(elephant?' · 神象剑盾':hunters?' · 鲨狼双臂':bears?' · 双熊拳':'')+(striker?' · 强袭型':'');
  const standard=king&&base;
  const roster=knight?{kong:['红金刚','骑士面盔与胸甲'],eagle:['雄鹰','腰甲与侧翼']}:hunter?{gator:['巨鳄','躯干、双腿与尾刃']}:muscle?{gorilla:['大猩猩','头部与胸甲']}:{lion:['狮子','胸躯'],eagle:['雄鹰','头冠与双翼']};
  if(muscle&&!striker)roster.eagle=['雄鹰','腰甲与侧翼'];
  Object.assign(roster,hunters?{hammer:['锤头鲨','右臂与剑柄'],wolf:['银狼','左臂与月刃']}:bears?{polar:['北极熊','右臂'],bear:['黑熊','左臂']}:{shark:['鲨鱼','右臂'],tiger:['白虎','左臂']});
  if(!hunter)Object.assign(roster,striker?{rhino:['犀牛','下半身'],armadillo:['犰狳','右脚']}:{bison:['野牛','腰部与双腿']});
  if(elephant)roster.elephant=['神象','象鼻剑与象面盾'];
  const count='零一二三四五六七'[Object.keys(roster).length];
  Object.assign(profile,{knight,elephant,hunter,hunters,arms,legs,bears,striker,standard,combo,roster,muscle,count,
    library:base?profile.id:[profile.id,arms,legs].join('.')+(elephant?'.elephant':'')});
  $('loadout').hidden=false;
  $('comboTitle').textContent=combo;
  $('comboTitle').title=combo;
  document.title=(knight?profile.title:combo)+' · '+count+'兽合体';
  $('unitTotal').textContent=count+'只神兽';
  $('robotName').textContent=combo;
  $('model').setAttribute('aria-label',combo+'三维模型，拖动旋转，滚轮缩放，点选部位调整姿势');
  function swap(a,l,reset=false,gear=elephant){
    const next=new URL(location.href);
    next.searchParams.delete('elephant');
    if(!reset&&a==='originals'&&gear!==knight)next.searchParams.set('elephant',gear?'on':'off');
    if(reset||knight){next.searchParams.delete('arms');next.searchParams.delete('legs')}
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
  $('armRow').hidden=knight;
  $('elephantRow').hidden=!(king||knight);
  for(const btn of document.querySelectorAll('#elephantRow button')){
    const on=btn.dataset.elephant==='on';
    btn.setAttribute('aria-pressed',String(on===elephant));
    btn.onclick=()=>{if(on!==elephant)swap('originals',legs,false,on)};
  }
  $('stockParts').disabled=base;
  $('stockParts').onclick=()=>swap(stockArms,stockLegs,true);
  $('kingControls').hidden=false;
  $('carrier').hidden=!standard;
  $('legRow').hidden=hunter||knight;
  $('legLabel').hidden=hunter||knight;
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
    if(muscle||knight){
      $('kingFace').hidden=true;
      $('faceLevel').parentElement.hidden=true;
    }
    if(knight)$('kingControls').querySelector('h2').textContent='武装';
    if(elephant){
      $('kingControls').querySelector('label[for="sharkSword"]').textContent='象鼻剑延展';
      $('bookFoot').textContent='参考万代 SMP 说明书第 12 页。点选神象，拖动进度查看象鼻抽出、折腿和剑盾锁合。';
    }
    if(bears)document.querySelector('label[for="sharkSword"]').textContent='双熊炮';
  }
}

export async function assemble(profile,fetchRig){
  const {id,hunter,hunters,muscle,striker,bears,standard,roster}=profile;
  if(profile.centaur)return assembleCentaur(fetchRig);
  if(!roster||standard||hunter&&hunters)return fetchRig(id);
  if(profile.knight||profile.elephant)return assembleKnight(profile,fetchRig);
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

// The two forearms have extra elbow and wrist rotations before docking.
// The sword and shield share the same elephant packet on both bodies.
async function assembleKnight({knight,elephant,striker,roster},fetchRig){
  const [knightKit,king,muscle,icarus]=await Promise.all([
    fetchRig('gaoknight'),fetchRig('gaoking'),knight||striker?fetchRig('gaomuscle'):null,
    striker?fetchRig('icarus'):null
  ]);
  const kit=knight?knightKit:knightKit.mounts.gaoking;
  const donors={gaoknight:knightKit,gaoking:king,gaomuscle:muscle,icarus};
  const rig={parts:[],links:[],ctrl:[],mats:[],units:{},origins:{},unpackedBytes:0};
  const base={};
  for(const [id,pack] of Object.entries(donors))if(pack){
    base[id]=rig.mats.length;
    rig.mats.push(...pack.mats);
  }
  const drop=striker ? .348 : 0;
  for(const orig of kit.ctrl){
    const key=orig.key,leg=/^(Hip|Knee|Ankle)/.test(key);
    const wrist=!elephant&&/^(Roll|Wrist)/.test(key);
    const c=structuredClone(leg&&striker?icarus.ctrl.find(t=>t.key===key):
      wrist?king.ctrl.find(t=>t.key===key):orig);
    if(wrist)c.at[0]+=Math.sign(c.at[0])*.21;
    if(!leg)c.at[1]-=drop;
    rig.ctrl.push(c);
  }
  for(const name of Object.keys(roster)){
    const leg=name==='rhino'||name==='armadillo';
    const bare=!elephant&&(name==='shark'||name==='tiger');
    const id=leg?'icarus':name==='kong'||name==='elephant'?'gaoknight':
      knight&&name==='eagle'?'gaomuscle':'gaoking';
    const pack=donors[id],meta=pack.units[name],map=new Map();
    const timeline=leg||bare?pack:kit;
    const seat=leg?muscle.locations[name]:null;
    rig.units[name]={...meta,url:'./assets/'+id+'/'+meta.file};
    rig.origins[name]=seat?seat.origin:timeline.origins[name];
    rig.unpackedBytes+=meta.bytes;
    timeline.links.forEach((node,i)=>{
      if(node.unit!==name)return;
      const link=structuredClone(seat&&node.parent<0?seat.root:node);
      map.set(i,rig.links.length);
      if(link.parent<0){
        if(!leg)for(const pt of link.points.slice(0,2))pt[1]-=drop;
        if(bare)link.points[0][0]+=Math.sign(link.points[0][0])*.21;
      }else link.parent=map.get(link.parent);
      rig.links.push(link);
    });
    let j=0;
    for(const part of pack.parts)if(part.unit===name){
      const index=leg||bare?part.ref:kit.refs[name][j++];
      rig.parts.push({...part,ref:map.get(index),palette:base[id]});
    }
  }
  return rig;
}

// A single packet holds the lion, the revised Falcon socket and its tail pivot.
// Every other part uses the original beast mesh and its Centaurus attachment.
async function assembleCentaur(fetchRig){
  const ids=['gaokentaurus','icarus','gaoking','gaoknight'];
  const [rig,...donors]=await Promise.all(ids.map(fetchRig));
  const library={};
  for(const [i,pack] of donors.entries()){
    library[ids[i+1]]={pack,palette:rig.mats.length};
    rig.mats.push(...pack.mats);
  }
  for(const [key,{source,parts}] of Object.entries(rig.bindings)){
    const {pack,palette}=library[source],meta=pack.units[key];
    rig.units[key]={...meta,url:'./assets/'+source+'/'+meta.file};
    rig.unpackedBytes+=meta.bytes;
    const group=pack.parts.filter(p=>p.unit===key);
    if(group.length!==parts.length)throw Error('装配数据版本不匹配 '+key);
    parts.forEach((p,i)=>rig.parts.push({...group[i],...p,palette:p.finish?0:palette}));
  }
  return rig;
}
