// Inputs: original manifest, optimized Écorché body, Blender --atlas export.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { muscles } from './atlas-muscles.mjs'
import { joints } from './atlas-joints.mjs'

const [manifest, body, geometry, kneeFile, faceFile] = process.argv.slice(2)
const data = JSON.parse(readFileSync(manifest))
const z = JSON.parse(readFileSync(geometry))
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder})
await MeshoptEncoder.ready
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const original = new Map()
const faceContext = []
for (const path of [body, faceFile, kneeFile]) {
  const {scene} = await loader.parseAsync(Uint8Array.from(readFileSync(path)).buffer, '')
  scene.updateMatrixWorld()
  scene.traverse(node => {
    if (!node.isMesh) return
    const g = node.geometry.clone()
    // Expand normalized integer attributes before applying world transforms.
    const array = (a, size = 3) => Array.from({length:a.count}, (_,i) =>
      Array.from({length:size}, (_,j) => a.getComponent(i,j)))
    const {position, normal, color} = g.attributes
    const transform = (attr, method) => array(attr).map(([x,y,z]) =>
      node.position.clone().set(x,y,z)[method](node.matrixWorld).toArray())
    const name = node.userData.name
    const part = { ...node.userData, name, positions:transform(position,'applyMatrix4'),
      normals:transform(normal,'transformDirection'), indices:g.index.array, colors:color && array(color) }
    if (path === faceFile && part.context) faceContext.push(part)
    else original.set(name.toLowerCase(),part)
  })
}
// Both sources have one transposed pair. Keep the upstream names for attribution.
const flexors = ['left flexor pollicis brevis','right flexor pollicis brevis']
const [leftLabel,rightLabel] = flexors.map(key=>original.get(key))
assert(leftLabel.positions[0][0]<0 && rightLabel.positions[0][0]>0)
original.set(flexors[0],rightLabel)
original.set(flexors[1],leftLabel)
const sides = ['left','right']
const ord = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ')
const roman = 'I II III IV V VI VII VIII IX X XI XII'.split(' ')
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const cap = name => name[0].toUpperCase()+name.slice(1)
const geo = key => {
  const mesh = z[key] ? {...z[key],name:key,source:'Z-Anatomy'} : original.get(key.toLowerCase())
  assert(mesh, key)
  return mesh
}
const meshes = new Map()
function link(item, keys, options = {}) {
  const parts = keys.map(key => ({...geo(key), ...options, context:null, structureId:item.id, deep:!!item.deep}))
  assert(!meshes.has(item.id), item.id)
  meshes.set(item.id,parts)
  if (!item.meshes) item.meshes = parts.map(({name,source,fma}) => ({name,source,fma}))
  return item
}
function pair(module, side, keys, baseName, baseLatin, group, anatomy, functionText, opts = {}) {
  const suffix = side ? ' ('+(side==='left'?'L':'P')+')' : ''
  const item = {id:module+'-'+slug(keys[0]), source:keys[0], side, baseName, baseLatin,
    name:baseName+suffix, latin:baseLatin+(side ? side==='left'?' (sin.)':' (dex.)' : ''), group, level:opts.level ?? 0, deep:!!opts.deep,
    location:group+(side ? ', strona '+(side==='left'?'lewa':'prawa') : '')+'.', anatomy, functionText}
  data[module].items.push(link(item,keys,opts))
  return item
}
// Preserve source triangles and normals when splitting material regions or loose parts.
function subset(key, suffix, faces) {
  const {positions,normals} = z[key]
  const ids = [...new Set(faces.flat())]
  const remap = new Map(ids.map((id,i)=>[id,i]))
  const name = key+' '+suffix
  z[name] = {positions:ids.map(i=>positions[i]), normals:ids.map(i=>normals[i]), faces:faces.map(f=>f.map(i=>remap.get(i)))}
  return name
}
function parts(key, count, axis, direction) {
  const {positions,faces} = z[key]
  const roots = positions.map((_,i)=>i)
  const root = i => roots[i]===i ? i : roots[i]=root(roots[i])
  for (const [a,b,c] of faces) { roots[root(a)] = root(b); roots[root(b)] = root(c) }
  const sets = Object.values(Object.groupBy(faces, f=>root(f[0]))).filter(f=>f.length>10)
  assert.equal(sets.length,count,key)
  const center = set => set.flat().reduce((s,i)=>s+Math.abs(positions[i][axis]),0)/set.length
  return sets.sort((a,b)=>direction*(center(a)-center(b))).map((f,i)=>subset(key,roman[i],f))
}

const bones = data.szkielet = {file:'models/szkielet.glb',files:{},items:[],include:['czaszka','kregoslup']}
const bone = (keys,pl,la,group,anatomy,fn,side='',level=0) =>
  pair('szkielet',side,keys,pl,la,group,anatomy,fn,{level,color:'#d9cbb3'})
for (const item of data.czaszka.items) {
  const key = cap(item.source.replace(/^(left|right) /,'' ).replace('nasal concha','nasal concha bone'))
  link(item,[key+(item.side?'.'+item.side[0]:'')])
}
for (const [i,item] of data.kregoslup.items.entries()) {
  const disc = item.name.startsWith('Krążek')
  const key = disc ? 'Intervertebral disc '+item.name.slice(7).replace('–','-') :
    ['Atlas (C1)','Axis (C2)'][i] ?? (i<24?'Vertebra '+item.name.match(/[CTL]\d+/)[0]:cap(item.source))
  link(item,[key],{color:disc?'#77a9bd':'#d9cbb3'})
}
bone(['Hyoid bone'],'Kość gnykowa','Os hyoideum','Szyja','Trzon i dwie pary rogów. Nie łączy się stawowo z innymi kośćmi.','Stanowi przyczep mięśni nadgnykowych i podgnykowych.')
bone(['Manubrium of sternum','Body of sternum','Xiphoid process'],'Mostek','Sternum','Klatka piersiowa','Rękojeść, trzon i wyrostek mieczykowaty.','Osłania klatkę piersiową od przodu.')
const boneRows = `
#Obręcz kończyny górnej
Scapula|Łopatka|Scapula|Kość płaska z grzebieniem i wydrążeniem stawowym.|Współtworzy staw ramienny.
Clavicle|Obojczyk|Clavicula|Kość długa o esowatym przebiegu.|Łączy łopatkę z mostkiem.
#Ramię i przedramię
Humerus|Kość ramienna|Humerus|Głowa, trzon i kłykieć.|Łączy bark z łokciem.
Radius|Kość promieniowa|Radius|Leży po stronie kciuka.|Uczestniczy w nawracaniu i odwracaniu przedramienia.
Ulna|Kość łokciowa|Ulna|Leży po stronie palca małego. Ma wyrostek łokciowy.|Stabilizuje łokieć.
#Nadgarstek
Scaphoid bone|Kość łódeczkowata|Os scaphoideum|Szereg bliższy, po stronie kciuka.
Lunate bone|Kość księżycowata|Os lunatum|Szereg bliższy, obok kości łódeczkowatej.
Triquetrum bone|Kość trójgraniasta|Os triquetrum|Szereg bliższy, po stronie łokciowej.
Pisiform bone|Kość grochowata|Os pisiforme|Trzeszczka po dłoniowej stronie kości trójgraniastej.|Zwiększa ramię siły zginacza łokciowego nadgarstka.
Trapezium bone|Kość czworoboczna większa|Os trapezium|Szereg dalszy, u podstawy kciuka.|Umożliwia przeciwstawianie kciuka.
Trapezoid bone|Kość czworoboczna mniejsza|Os trapezoideum|Szereg dalszy, u podstawy II kości śródręcza.
Capitate bone|Kość główkowata|Os capitatum|Środkowa część szeregu dalszego.
Hamate bone|Kość haczykowata|Os hamatum|Szereg dalszy, po stronie łokciowej.
#Udo i podudzie
Femur|Kość udowa|Femur|Głowa i szyjka, trzon oraz dwa kłykcie.|Przenosi obciążenia między biodrem i kolanem.
Patella|Rzepka|Patella|Trzeszczka z przodu kolana.|Zwiększa ramię siły mięśnia czworogłowego uda.
Tibia|Kość piszczelowa|Tibia|Przyśrodkowa kość podudzia.|Przenosi ciężar ciała na stopę.
Fibula|Kość strzałkowa|Fibula|Boczna kość podudzia tworząca kostkę boczną.|Stabilizuje staw skokowy.
#Stęp
Talus|Kość skokowa|Talus|Leży między kostkami podudzia i kością piętową.|Przenosi obciążenia z goleni na stopę.
Calcaneus|Kość piętowa|Calcaneus|Największa kość stępu z guzem piętowym.|Podpiera piętę i stanowi przyczep ścięgna piętowego.
Navicular bone|Kość łódkowata|Os naviculare|Między kością skokową a kośćmi klinowatymi.
Cuboid bone|Kość sześcienna|Os cuboideum|Przed kością piętową po bocznej stronie stopy.
Medial cuneiform bone|Kość klinowata przyśrodkowa|Os cuneiforme mediale|U podstawy I kości śródstopia.
Intermediate cuneiform bone|Kość klinowata pośrednia|Os cuneiforme intermedium|U podstawy II kości śródstopia.
Lateral cuneiform bone|Kość klinowata boczna|Os cuneiforme laterale|U podstawy III kości śródstopia.
`
function rows(text, callback) {
  let group
  for (const row of text.trim().split('\n')) {
    if (row.startsWith('#')) group=row.slice(1)
    else callback(group,...row.split('|'))
  }
}
rows(boneRows,(group,key,pl,la,anatomy,fn)=>{
  for (const side of sides) bone([key+'.'+side[0]],pl,la,group,anatomy,
    fn ?? (group==='Stęp'?'Współtworzy sklepienie stopy.':'Przenosi obciążenia między ręką a przedramieniem.'),side)
})
for (const side of sides) {
  const suffix='.'+side[0]
  for (const [i,key] of ['Pubis','Ilium','Ischium'].entries()) {
    const hip='Hip bone'+suffix
    const part=subset(hip,key,z[hip].faces.filter((_,j)=>z[hip].materials[j]===i))
    bone([part],['Kość łonowa','Kość biodrowa','Kość kulszowa'][i],['Pubis','Ilium','Ischium'][i],'Miednica',
      ['Przednia','Górna','Tylno-dolna'][i]+' część zrośniętej kości miednicznej.',
      ['Tworzy spojenie łonowe.','Przenosi obciążenia z kości krzyżowej.','Podpiera tułów w pozycji siedzącej.'][i],side)
  }
  for (const [i,n] of roman.entries()) {
    const kind=i<7?'prawdziwe':i<10?'rzekome':'wolne'
    bone([cap(ord[i])+' rib'+suffix],'Żebro '+n,'Costa '+n,'Żebra '+kind,
      'Żebro '+kind+' w parze '+n+'. '+(i<7?'Łączy się z mostkiem własną chrząstką.':i<10?'Wchodzi w skład łuku żebrowego.':'Jego przedni koniec jest wolny.'),
      'Chroni tułów i uczestniczy w ruchach klatki piersiowej.',side)
  }
  for (const hand of [true,false]) for (let i=0;i<5;i++) {
    const n=roman[i], region=hand?'ręki':'stopy', digit=ord[i]+' finger of '+(hand?'hand':'foot')+suffix
    bone([cap(ord[i])+(hand?' metacarpal':' metatarsal')+' bone'+suffix],n+' kość '+(hand?'śródręcza':'śródstopia'),
      (hand?'Os metacarpi ':'Os metatarsi ')+n,hand?'Śródręcze':'Śródstopie','Podstawa, trzon i głowa. Promień '+n+' '+region+'.',
      hand?'Tworzy podporę dla palca.':'Przenosi obciążenia podczas chodu.',side)
    for (const [j,key] of ['Proximal','Middle','Distal'].entries()) {
      if (!i && j===1) continue
      bone([key+' phalanx of '+digit],'Paliczek '+['bliższy','środkowy','dalszy'][j]+' palca '+n+' '+region,
        'Phalanx '+['proximalis','media','distalis'][j]+' digiti '+n+(hand?' manus':' pedis'),'Paliczki '+region,
        'Palec '+n+' '+region+' ma '+(i?'trzy paliczki.':'dwa paliczki.'),hand?'Umożliwia ruchy chwytne.':'Wspiera stopę podczas odbicia.',side)
    }
  }
}

const bodyEntry = data.cialo
bodyEntry.include=['twarz']
bodyEntry.files={}
for (const item of [...bodyEntry.items,...data.twarz.items]) {
  item.group=({Plecy:'Grzbiet powierzchowny',Udo:'Udo przednie',Szyja:'Głowa i szyja'})[item.group] ?? item.group
  link(item,item.meshes.map(m=>m.name))
}
Object.assign(pair('twarz','',['left procerus','right procerus'],'Mięsień podłużny nosa','Musculus procerus','Mimika',
  'Włókna biegną ku górze do skóry między brwiami.','Obniża przyśrodkową część brwi i tworzy poprzeczne zmarszczki u nasady nosa.'),
  {location:'Nasada nosa i okolica między brwiami.',origin:'Kość nosowa i powięź nad chrząstką boczną nosa.',insertion:'Skóra gładzizny.'})
function muscle(group,side,keys,pl,la,fn,deep=geo(keys[0]).deep ?? !['Platysma.l','Platysma.r'].includes(keys[0])) {
  const offset = group==='Dłoń'?[-.009,.028,.021]:group==='Stopa'?[.007,0,.027]:
    group==='Miednica'?[0,.018,.009]:group==='Głowa i szyja'?[0,.005,.012]:[0,.01,.015]
  if (side==='right') offset[0]*=-1
  const anatomy = group==='Grzbiet głęboki'?'Mięsień własny grzbietu.':
    keys.length>1?'Części mięśnia zaznaczają się wspólnie.':
    'Mięsień szkieletowy. '+(deep?'Warstwa głęboka modelu.':'Warstwa powierzchowna modelu.')
  pair('cialo',side,keys,'Mięsień '+pl,la==='platysma'?'Platysma':'Musculus '+la,group,anatomy,fn+'.',
    {deep,level:deep?1:0,color:'#ab4656',offset:z[keys[0]]?offset:undefined})
}
rows(muscles,(group,source,pl,la,fn)=>{
  for (const side of sides) {
    const keys=source.split('/').map(k=>k.endsWith('.l')?k.slice(0,-1)+side[0]:k.includes('@')?k.replace('@',side):side+' '+k)
    muscle(group,side,keys,pl,la,fn)
  }
})
pair('cialo','',['Diaphragm'],'Przepona','Diaphragma','Przepona','Dwie kopuły i środek ścięgnisty między klatką piersiową a jamą brzuszną.',
  'Podczas skurczu obniża się i zwiększa objętość klatki piersiowej.',{deep:true,color:'#ab4656',offset:[0,.01,.015]})
for (const side of sides) {
  const suffix='.'+side[0]
  // Match exact positions across normal seams before finding loose parts.
  const palmar='set of palmar interossei of '+side+' hand'
  const g=geo(palmar)
  const ids=new Map(g.positions.map((p,i)=>[p.join(),i]))
  z[palmar]={...g,faces:Array.from({length:g.indices.length/3},(_,i)=>
    Array.from(g.indices.slice(i*3,i*3+3),v=>ids.get(g.positions[v].join())))}
  parts(palmar,3,0,-1).forEach((key,i)=>{
    muscle('Dłoń',side,[key],'międzykostny dłoniowy '+roman[i],'interosseus palmaris '+roman[i],'Przywodzi palec do osi palca III')
    Object.assign(meshes.get(bodyEntry.items.at(-1).id)[0],{offset:undefined,source:g.source})
  })
  for (const [source,group,count,pl,la,fn] of [
    ['Lumbrical muscles of hand','Dłoń',4,'glistowaty ręki','lumbricalis manus','Zgina staw śródręczno-paliczkowy i prostuje stawy międzypaliczkowe'],
    ['Dorsal interossei muscles of hand','Dłoń',4,'międzykostny grzbietowy ręki','interosseus dorsalis manus','Odwodzi palec względem osi palca III'],
    ['Dorsal interossei muscles of foot','Stopa',4,'międzykostny grzbietowy stopy','interosseus dorsalis pedis','Odwodzi palec względem osi palca II'],
    ['External intercostal muscles','Klatka piersiowa',11,'międzyżebrowy zewnętrzny','intercostalis externus','Unosi żebra podczas wdechu'],
    ['Internal intercostal muscles','Klatka piersiowa',10,'międzyżebrowy wewnętrzny','intercostalis internus','Stabilizuje przestrzeń międzyżebrową podczas oddychania'],
    ['Innermost intercostal muscles','Klatka piersiowa',9,'międzyżebrowy najgłębszy','intercostalis intimus','Wspomaga obniżanie żeber'],
  ]) {
    const chest = count>4
    parts(source+suffix,count,chest?1:0,group==='Stopa'?1:-1).forEach((key,i)=>{
      const number=' '+roman[i+(chest && count<11?1:0)]
      muscle(group,side,[key],pl+number,la+number,fn,!source.startsWith('External'))
    })
  }
  for (let i=0;i<4;i++) {
    muscle('Stopa',side,[ord[i]+' lumbrical of '+side+' foot'],'glistowaty stopy '+roman[i],'lumbricalis pedis '+roman[i],'Zgina staw śródstopno-paliczkowy i prostuje stawy międzypaliczkowe')
    if (i<3) muscle('Stopa',side,[ord[i]+' plantar interosseous of '+side+' foot'],'międzykostny podeszwowy stopy '+roman[i],'interosseus plantaris pedis '+roman[i],'Przywodzi palec do osi palca II')
  }
}


const jointEntry=data.polaczenia
const knee=jointEntry.items[0].group
const references={}
const reference = key=>({...geo(key),structureId:'ref-'+slug(key),context:'reference',color:'#d9cbb3',alpha:.48})
for (const section of joints.trim().slice(1).split('\n#')) {
  const [header,...lines]=section.split('\n')
  const [group,keys,anatomy,fn]=header.split('|')
  const refs = new Set()
  for (const key of keys.split(',').filter(Boolean)) {
    if (key==='carpus'||key==='tarsus') {
      bones.items.filter(i=>i.group===(key==='carpus'?'Nadgarstek':'Stęp')&&i.side==='left').forEach(i=>refs.add(i.source))
    } else if (key.startsWith('^')||key.startsWith(' ')) {
      for (const name of Object.keys(z)) {
        if (key.startsWith('^')?name.startsWith(key.slice(1)):name.endsWith(key)&&/^(Proximal|Middle|Distal|First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth) /.test(name)) refs.add(name)
      }
    } else refs.add(key)
  }
  references[group]=[...refs].map(reference)
  function joint(names,pl,la,action=fn) {
    for (const name of names) if (/\.[lr]/.test(name)) {
      const xs=geo(name).positions.map(p=>p[0])
      assert(Math.max(...xs)+Math.min(...xs)>0,name)
    }
    const capsule=pl.startsWith('Torebka')
    const cartilage=/^(Krążek|Obrąbek|Łąkotka|Chrząstka|Spojenie)/.test(pl)
    const item=pair('polaczenia','',names,pl,la,group,anatomy,action,
      {color:capsule?'#ac96d3':cartilage?'#77a9bd':'#d9a062',alpha:capsule?.42:1})
    item.location=group+(/\.[lr]/.test(names[0])?', strona lewa.':'.')
  }
  for(const line of lines) {
    const [names,pl,la,action]=line.split('|')
    joint(names.split('/').map(n=>z[n]?n:n+(n==='Lateral temporomandibular ligament'?'.r':'.l')),pl,la,action)
  }
  if(group==='Połączenia żeber z mostkiem') for(let i=0;i<10;i++)
    joint(['Costal cartilage of '+ord[i]+' rib.l'],'Chrząstka żebra '+roman[i],'Cartilago costalis '+roman[i],
      i<7?'Łączy żebro z mostkiem.':'Łączy się z chrząstką wyższego żebra w łuku żebrowym.')
  const hand=group==='Stawy dłoni i palców'
  if(hand||group==='Stawy stopy i palców') {
    for(const [type,pl,la,count] of [
      [hand?'metacarpophalangeal':'metatarsophalangeal',hand?'śródręczno-paliczkowego':'śródstopno-paliczkowego',hand?'metacarpophalangeae':'metatarsophalangeae',5],
      ['proximal interphalangeal','międzypaliczkowego bliższego','interphalangeae proximalis',4],
      ['distal interphalangeal','międzypaliczkowego dalszego','interphalangeae distalis',hand?5:4],
    ]) {
      const key='Articular capsules of '+type+' joints'+(!hand&&count===4?' of foot':'')+'.l'
      parts(key,count,0,hand?-1:1).forEach((part,i)=>{
        const digit=roman[i+5-count]
        if (hand&&digit==='I'&&type.startsWith('distal')) joint([part],'Torebka stawu międzypaliczkowego kciuka','Capsula articularis articulationis interphalangeae pollicis')
        else joint([part],'Torebka stawu '+pl+' palca '+digit+(hand?' ręki':' stopy'),
          'Capsula articularis articulationis '+la+' digiti '+digit+(hand?' manus':' pedis'))
      })
    }
  }
}
for(const item of jointEntry.items.filter(i=>!meshes.has(i.id))) meshes.set(item.id,[original.get(item.source.toLowerCase())])
console.log('New structures',bones.items.length,bodyEntry.items.length-62+data.twarz.items.length-36,jointEntry.items.length-7)


async function save(name,items,context=[]) {
  const doc = new Document()
  doc.getRoot().getAsset().copyright='Écorché, BodyParts3D, Z-Anatomy. CC BY-SA 4.0. See ATTRIBUTION.md.'
  const scene=doc.createScene()
  doc.createBuffer()
  const mat=doc.createMaterial().setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(.75)
  const attr=(array,type='VEC3')=>doc.createAccessor().setType(type).setArray(array)
  for(const part of [...items.flatMap(i=>meshes.get(i.id)),...context]) {
    const {name,positions,normals,colors,indices,faces,offset,structureId,deep,color,alpha,source,fma}=part
    const xyz=Float32Array.from(positions.flat())
    if(offset) for(let i=0;i<xyz.length;i++) xyz[i]+=offset[i%3]
    const primitive=doc.createPrimitive().setMaterial(mat)
      .setAttribute('POSITION',attr(xyz)).setAttribute('NORMAL',attr(Float32Array.from(normals.flat())))
      .setIndices(attr(indices?indices.slice():Uint32Array.from(faces.flat()),'SCALAR'))
    if(colors) primitive.setAttribute('COLOR_0',attr(Float32Array.from(colors.flat())))
    const extras={name,structureId,deep,color,alpha,source,fma,context:part.context}
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh().addPrimitive(primitive)).setExtras(extras))
  }
  doc.getRoot().setExtras({atlasOptimization:'meshopt-v1'})
  await doc.transform(meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:16,quantizeColor:8}))
  const file='models/'+name+'.glb'
  await io.write('public/'+file,doc)
  return file
}
await save('twarz',data.twarz.items,faceContext)
for(const [id,entry] of Object.entries({szkielet:bones,cialo:bodyEntry,polaczenia:jointEntry})) {
  const items=[...entry.items,...(entry.include??[]).flatMap(k=>data[k].items)]
  const groups=Object.entries(Object.groupBy(items,i=>i.group))
  for (const [index,[group,subset]] of groups.entries()) {
    const name=group===knee?'kolano':id+'-'+(index+1)
    entry.files[group]=await save(name,subset,references[group])
  }
  if (entry.file) {
    const context=id==='cialo'?[...original.values()].filter(m=>m.context==='skeleton'||
      m.context==='surrounding'&&/tendon|fascia|tract|retinaculum|linea alba/i.test(m.name)):
      Object.keys(z).filter(key=>key.startsWith('Costal cartilage of ')).map(key=>({...reference(key),color:'#a9bfcc',alpha:1}))
    await save(id,items,context)
  }
}
writeFileSync('src/data/models.generated.json',JSON.stringify(data,null,2)+'\n')
