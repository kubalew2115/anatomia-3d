// Z-Anatomy material boundaries separate cartilage, tendon and attachment surfaces.
// Coordinates in the motion definitions are millimetres, relative to the joint axis.
import { readFileSync, writeFileSync } from 'node:fs'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import { examples } from '../src/data/examples.js'

const [input] = process.argv.slice(2)
const sources = input && JSON.parse(readFileSync(input))
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder})
await MeshoptEncoder.ready
const required = new Set()
const forearm = ['Radius.l','Ulna.l']
const carpus = ['Scaphoid','Lunate','Triquetrum','Pisiform','Capitate','Hamate','Trapezium','Trapezoid'].map(n=>n+' bone.l')
const finger = (n,segments) => segments.map(s=>s+' phalanx of '+n+' finger of hand.l')
const index = finger('second',['Proximal','Middle','Distal'])
const thumb = ['First metacarpal bone.l',...finger('first',['Proximal','Distal'])]
const biceps = ['Long','Short'].map(s=>s+' head of biceps brachii.l')
const triceps = ['Long','Medial','Lateral'].map(s=>s+' head of triceps brachii.l')
const arm = ['Scapula.l','Humerus.l',...forearm,...biceps]
const attachments = ['Long head of biceps brachii.ol','Short head of biceps brachii.ol','Biceps brachii muscle.el']
const parietal = ['Parietal bone.l','Parietal bone.r']
const studies = {
  syndesmosis: [[0,0,0],[...forearm,'Interosseous membrane of forearm.l']],
  synchondrosis: [[0,0,0],['First rib.l','Costal cartilage of first rib.l','Manubrium of sternum']],
  synostosis: [[0,0,0],['Sacrum']],
  suture: [[0,0,0],parietal],
  sutures: [[0,0,0],parietal],
  hinge: [[308,737,54],index,index.slice(1)],
  pivot: [[238,1082,-30],[...forearm,'Annular ligament of radius.l'],['Radius.l']],
  ball: [[168,1380,-32],['Scapula.l','Humerus.l','Glenoid labrum.l'],['Humerus.l']],
  saddle: [[286,845,32],['Trapezium bone.l','Trapezoid bone.l',...thumb],thumb],
  ellipsoid: [[261,860,16],[...forearm,...carpus],carpus],
  plane: [[258,842,18],['Capitate bone.l','Hamate bone.l'],['Hamate bone.l']],
  biceps: [[221,1097,-32],[...arm,...attachments],[...forearm,attachments[2]]],
  antagonists: [[221,1097,-32],[...arm,...triceps],forearm],
}
const colors = {bone:'#e7d4ae', surface:'#77bfb6', tendon:'#f8dfbe', muscle:'#b63c48', back:'#913758',
  ligament:'#cf8751', origin:'#ee9637', insertion:'#39b39c', moving:'#e6b781'}
const borders = {'Suture-1':['squamous','#bf6275'],'Suture-2':['sagittal','#268d91'],
  'Suture-3':['coronal','#d9873d'],'Suture-6':['lambdoid','#7f6cad']}

function describe(key,name,tissue,moving) {
  const part = { structureId:key, color:colors.bone, motion:moving?key:null }
  if (key==='suture'||key==='sutures') {
    const border = borders[tissue]
    if (border && (key==='sutures'||border[0]==='sagittal')) {
      part.color=border[1]
      if(key==='sutures') part.structureId=border[0]
    } else {
      part.context='reference'
      part.structureId='ref-'+name
      part.alpha=.64
    }
    return part
  }
  if (key==='biceps'||key==='antagonists') {
    const flex=biceps.includes(name)
    if (attachments.includes(name)) {
      part.structureId=name.endsWith('.el')?'insertion':'origin'
      part.color=colors[part.structureId]
    } else if (flex||triceps.includes(name)) {
      const tendon=tissue==='Tendon'
      part.structureId=key==='biceps'?(tendon?'tendon':'belly'):(flex?'flexor':'extensor')
      part.color=tendon?colors.tendon:flex?colors.muscle:colors.back
      part.deform=flex?'flexor':'extensor'
    } else {
      part.context='reference'
      part.structureId='ref-'+name
      part.alpha=key==='biceps' ? .42 : .85
    }
    return part
  }
  if (tissue==='Cartilage') part.color=colors.surface
  else if (tissue==='Ligament') part.color=colors.ligament
  else if (moving) part.color=colors.moving
  if (key==='syndesmosis' && tissue!=='Ligament' || key==='synchondrosis' && !name.startsWith('Costal')) {
    part.context='reference'
    part.structureId='ref-'+name
  }
  return part
}

// Smoothly distribute distal attachment rotation. Proximal fibres stay anchored.
function bend([x,y,z],type,phase) {
  const flex=type==='flexor'
  const t=Math.max(0,Math.min(1,(105-y)/105))
  const a=-1.05*phase*t*t*(3-2*t)
  const bulge=phase*Math.sin(Math.PI*Math.max(0,Math.min(1,y/280)))**2
  return [x+(x+y*.17)*bulge*(flex ? .12 : -.04),
    y*Math.cos(a)-z*Math.sin(a)+bulge*(flex?8:-3),
    y*Math.sin(a)+z*Math.cos(a)+bulge*(flex?10:2)]
}

for (const [key,[pivot,names,movable=[]]] of Object.entries(studies)) {
  names.forEach(name=>required.add(name))
  if (!sources) continue
  const doc = new Document()
  const scene = doc.createScene()
  doc.getRoot().getAsset().copyright='Z-Anatomy, CC BY-SA 4.0. See ATTRIBUTION.md.'
  doc.createBuffer()
  const material=doc.createMaterial().setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(.68)
  const xyz=points=>doc.createAccessor().setType('VEC3').setArray(Float32Array.from(points.flat()))
  for (const name of names) {
    const {faces,positions,normals,tissue}=sources[name]
    // The short-head origin patch is stored on the opposite side in Startup.blend.
    const flip=name===attachments[1] && positions[0][0]<0
    const points=positions.map(p=>p.map((v,i)=>v*(flip&&i===0?-1000:1000)-pivot[i]))
    const groups=Object.groupBy(faces,(face,i)=>{
      if(tissue[i]==='Suture-2' && face.every(v=>Math.abs(points[v][0])>10)) return 'Bone-2'
      return tissue[i]
    })
    for (const [type,triangles] of Object.entries(groups)) {
      const meta=describe(key,name,type,movable.includes(name))
      const selected=triangles.filter(face=>{
        if(key==='ellipsoid' && forearm.includes(name)) return face.every(i=>points[i][1]<62)
        return true
      })
      if(!selected.length) continue
      const indices=[...new Set(selected.flat())]
      const remap=new Map(indices.map((id,i)=>[id,i]))
      const vertices=indices.map(i=>points[i])
      const primitive=doc.createPrimitive().setMaterial(material)
        .setAttribute('POSITION',xyz(vertices))
        .setAttribute('NORMAL',xyz(indices.map(i=>normals[i].map((v,j)=>flip&&j===0?-v:v))))
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(Uint32Array.from(selected.flatMap(f=>(flip?[...f].reverse():f).map(i=>remap.get(i))))))
      const mesh=doc.createMesh().addPrimitive(primitive)
      if (meta.deform) {
        for(const phase of [.25,.5,.75,1]) {
          const delta=vertices.map(p=>bend(p,meta.deform,phase).map((v,i)=>v-p[i]))
          primitive.addTarget(doc.createPrimitiveTarget().setAttribute('POSITION',xyz(delta)))
        }
        mesh.setWeights([0,0,0,0])
      }
      scene.addChild(doc.createNode(name+' '+type).setMesh(mesh).setExtras({...meta,name,tissue:type,source:'Z-Anatomy'}))
    }
  }
  await doc.transform(meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:16}))
  await io.write('public/models/demo-'+key+'.glb',doc)
}
if (!sources) writeFileSync('scripts/example-keys.json',JSON.stringify([...required],null,2)+'\n')
for(const [key] of Object.values(examples).flatMap(group=>Object.values(group))) if(!studies[key]) throw Error(key)
