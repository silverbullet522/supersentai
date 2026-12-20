import * as T from '../vendor/three.module.min.js';

// The binary stores quantized XYZ, normals, material IDs, AO and triangle indices per group.
export function buildGeometry(info, bin, addLink) {
 let off=0;function read(Class,length){const end=off+length*Class.BYTES_PER_ELEMENT,arr=new Class(bin.slice(off,end));off=end;return arr}

 for(const part of info.parts){
  if(part.omit){off+=part.byteLength;continue}
  const {key,parent,at,nv,nf}=part;
  const p=read(Int16Array,3*nv),normal=read(Int8Array,3*nv),labels=read(Uint8Array,nv),ao=read(Uint8Array,nv),ind=read(nv>65535?Uint32Array:Uint16Array,nf);
  // Repaint Gao Elephant without duplicating the geometry in the cache.
  if(part.finish){
    let from=0;
    for(const [end,paint] of part.finish){labels.fill(paint,from,end);from=end}
  }
  const pos=new Float32Array(nv*3),rgb=new Float32Array(nv*3),coat=new Float32Array(nv*3),emit=new Float32Array(nv*3);
  for(let i=0;i<nv;i++){
   const m=info.mats[(part.palette||0)+labels[i]],j=i*3;
   for(let u=0;u<3;u++){pos[j+u]=p[j+u]/4096;rgb[j+u]=m[u];emit[j+u]=m[5+u]}
   coat[j]=m[3];coat[j+1]=m[4];coat[j+2]=.39+.61*Math.pow(ao[i]/255,.59);
  }
  const geom=new T.BufferGeometry();
  geom.setIndex(new T.BufferAttribute(ind,1));
  for(const [k,data] of [['position',pos],['normal',normal],['color',rgb],['coating',coat],['glow',emit]])geom.setAttribute(k,new T.BufferAttribute(data,3,k==='normal'));
  geom.computeBoundingSphere();geom.computeBoundingBox();
  addLink(part,geom);
 }
 if(off!==bin.byteLength)throw Error('网格数据不完整');
}
