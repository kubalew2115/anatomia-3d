import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Float32BufferAttribute, LatheGeometry, PlaneGeometry, Shape, ShapeGeometry, Vector2, Color } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const range = n => Array.from({ length:n }, (_, i) => i)
const tau = Math.PI * 2
const tendon = '#f4d5ae'

// Each row describes a cross-section along a fibre. Varying radius, pigment and
// centreline keep fascicles continuous from muscle belly to tendon.
function strand(path, color, steps = 36, sides = 10, bands = 0) {
  const pos = [], colors = [], indices = []
  const tint = new Color(color)
  for (let i=0; i<=steps; i++) {
    const t = i / steps
    const [x,y,z,r] = path(t)
    const shade = .86 + .14 * Math.cos(t * tau * bands)
    for (let j=0; j<sides; j++) {
      const angle = j * tau / sides
      pos.push(x, y + Math.sin(angle)*r, z + Math.cos(angle)*r)
      colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
      const a=i*sides+j, b=i*sides+(j+1)%sides
      if (i) indices.push(a-sides,a,b, a-sides,b,b-sides)
    }
  }
  for (let j=1; j<sides-1; j++) {
    const end=steps*sides
    indices.push(0,j,j+1,end,end+j+1,end+j)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function bundle(id, fibres, side=0) {
  return { id, side, geometry:mergeGeometries(fibres) }
}

function internal() {
  const fibres=[], threads=[]
  for (let i=0;i<37;i++) {
    const angle=i*2.39996
    const d=.083*Math.sqrt(i)
    const y=d*Math.sin(angle), z=d*Math.cos(angle)
    const end=i===0?.85:-.32+.17*Math.sin(i*17)
    fibres.push(strand(t=>[-1.42+(end+1.42)*t,y+.025*Math.sin(t*5),z+(i===0?.19*t*t:0),i===0?.086:.043],
      ['#b23950','#d66567','#962c48','#cc5157'][i%4],120,12,24))
  }
  for (let i=0;i<15;i++) {
    const a=2.4*i, d=.017*Math.sqrt(i)
    threads.push(strand(t=>[.85+t*(.58+.14*Math.sin(i)),d*Math.sin(a)*(1+2.6*t)-.024,
      .19+d*Math.cos(a)*(1+2.6*t),.009], i%2?'#fcab86':'#df7775',90,8,18))
  }
  const sheath=strand(t=>[-1.47+.84*t,0,0,.559+.014*Math.sin(t*7)],'#f5b5a3',48,60)
  // Open the ends of the connective tissue sleeve.
  sheath.setDrawRange(0,48*60*6)
  return [{id:'fascicle',geometry:sheath,alpha:.57},bundle('fiber',fibres),bundle('myofibril',threads)]
}

function arrangement() {
  const straight=[], oblique=[]
  for (let i=0;i<48;i++) {
    const a=i*2.4, radius=Math.sqrt(i/48)
    straight.push(strand(t=>{
      const taper=Math.sin(t*Math.PI)**1.35
      const d=(.043+.28*taper)*radius
      return [2.28*t-1.14,.55+d*Math.sin(a),d*Math.cos(a),.009+.041*taper]
    },['#c44651','#ab384b','#d4595c'][i%3]))
  }
  for(const sign of [-1,1]) {
    straight.push(strand(t=>[sign*(1.12+.34*t),.55,0,.053-.023*t],tendon))
    for (let i=0;i<22;i++) for(let layer=-2;layer<=2;layer++) {
      const x=-1.24+i*.1
      const length=.41*(.55+.45*Math.sin(i*Math.PI/21))
      oblique.push(strand(t=>[x+.34*t,-.58+sign*(length*(1-t)+.029),layer*.048*(1-.5*t),
        .014+.021*Math.sin(t*Math.PI)],(i+layer)%2?'#ae3547':'#d55555',16,8))
    }
  }
  oblique.push(strand(t=>[-1.31+2.8*t,-.58,0,.045],tendon))
  return [bundle('fusiform',straight),bundle('pennate',oblique)]
}

function sarcomere() {
  const parts=[], thick=[]
  for (const sign of [-1,1]) {
    const thin=[], disc=[]
    for (let j=0;j<12;j++) {
      const z=(j-5.5)*.043
      disc.push(strand(t=>[(t-.5)*1.12,.018*Math.sin(t*36+j),z,.024],'#b190ca',50,8))
    }
    const plate=bundle('sarcomere',disc,sign)
    plate.geometry.rotateZ(Math.PI/2)
    parts.push(plate)
    for(let i=-1;i<=1;i++) for (const z of [-.135,.135]) for(const phase of [0,Math.PI]) {
      thin.push(strand(t=>{
        const angle=t*5*tau+phase
        return [-sign*t*1.03,i*.38+.019*Math.cos(angle),z+.019*Math.sin(angle),.019+.004*Math.cos(t*32*tau)]
      },phase?'#4c96b1':'#65cee1',192,8))
    }
    parts.push(bundle('actin',thin,sign))
    const y=sign*.19
    thick.push(strand(t=>[-.77+1.54*t,y,0,.057+.007*Math.cos(t*tau*12)],'#ad3953',96,16))
    for(let j=0;j<28;j++) {
      const x=(j-13.5)*.052
      if(Math.abs(x)<.1) continue
      const a=j*tau/4+Math.PI/4
      thick.push(strand(t=>[x+Math.sign(x)*(.046*t+.023*Math.sin(t*Math.PI)),y+Math.sin(a)*(.045+.139*t),
        Math.cos(a)*(.045+.139*t),.009+.016*Math.exp(-((t-.86)**2)/.024)],'#d96560',14,8))
    }
  }
  parts.push(bundle('myosin',thick))
  return parts
}

// Revolve the profiles through half a turn, then close the cut faces separately.
function section() {
  const parts=[]
  function layer(id,color,profile,alpha=1) {
    const points=profile.map(([x,y])=>new Vector2(x,y))
    const surface=new LatheGeometry([...points,points[0]],52,Math.PI/2,Math.PI)
    parts.push({id,color,geometry:surface,alpha})
    for (const sign of [-1,1]) {
      const geometry=new ShapeGeometry(new Shape(points.map(p=>new Vector2(p.x*sign,p.y))))
      parts.push({id,color,geometry})
    }
  }
  const bone='#e7c7a1'
  layer('joint-bone',bone,[[0,.16],[.16,.19],[.32,.27],[.46,.41],[.49,.53],[.44,.68],[.34,.81],[.28,1],[.26,1.36],[0,1.36]])
  layer('joint-bone',bone,[[0,-.17],[.17,-.14],[.34,-.065],[.49,.06],[.56,.04],[.58,-.12],[.5,-.32],[.36,-.51],[.3,-.74],[.29,-1.34],[0,-1.34]])
  layer('cartilage','#72c7c1',[[0,.16],[.16,.19],[.32,.27],[.46,.41],[.49,.53],[.54,.48],[.5,.34],[.36,.2],[.18,.11],[0,.08]])
  layer('cartilage','#72c7c1',[[0,-.17],[.17,-.14],[.34,-.065],[.49,.06],[.49,.16],[.35,.03],[.18,-.045],[0,-.07]])
  layer('cavity','#368ba8',[[0,-.07],[.18,-.045],[.35,.03],[.49,.16],[.57,.22],[.5,.34],[.36,.2],[.18,.11],[0,.08]],.76)
  layer('capsule','#af89be',[[.34,.81],[.56,.62],[.64,.36],[.66,.08],[.63,-.23],[.5,-.45],[.36,-.51],[.5,-.32],[.58,-.12],[.56,.04],[.49,.16],[.57,.22],[.54,.48],[.44,.68]],.66)
  for(const sign of [-1,1]) {
    const strands=range(16).map(i=>strand(t=>[1.38*t-.54,sign*(.323+.374*Math.sin(Math.PI*t)**.85+.013*Math.cos(i)),(i-8)*.015-.035,.013],
      i%2?'#c88045':'#e7aa65'))
    const ligament=bundle('ligament',strands)
    ligament.geometry.rotateZ(Math.PI/2)
    parts.push(ligament)
  }
  // The cut trabecular region is recessed within the cortical rim.
  for (const sign of [-1,1]) {
    const grid=new PlaneGeometry(1,1,112,148)
    const p=grid.attributes.position
    const colors=[]
    const tint=new Color(), light=new Color('#ffdfa6'), marrow=new Color('#c07a52')
    for (let i=0;i<p.count;i++) {
      const t=p.getY(i)+.5
      const u=p.getX(i)*2
      const w=sign>0 ? .177+.226*Math.exp(-((t-.255)**2)/.031) : .19+.24*Math.exp(-(t*t)/.038)
      const x=u*w
      const y=sign*(.24+1.116*t)+x*x*(1-t)**5*(sign>0?2.36:.77)
      const a=85*x+1.5*Math.sin(37*y), b=82*y+1.6*Math.cos(45*x)
      const noise=Math.sin(a)*Math.cos(b)+.55*Math.cos(.6*a+b)+.4*Math.sin(1.7*b-a)
      const ridge=.5+.5*Math.tanh(3*noise)
      const medulla=Math.min(1,Math.max(0,(t-.44)*2.1))*(1-u*u)
      tint.set('#994931').lerp(light,ridge).lerp(marrow,medulla)
      colors.push(tint.r,tint.g,tint.b)
      p.setXYZ(i,x,y,.003+.005*ridge*(1-medulla))
    }
    grid.setAttribute('color',new Float32BufferAttribute(colors,3))
    grid.computeVertexNormals()
    parts.push({id:'joint-bone',geometry:grid})
  }
  return parts
}

const builders={'Przekrój stawu':section,'Budowa wewnętrzna':internal,'Układ włókien':arrangement,Sarkomer:sarcomere}

export default function Diagram({group,state,animate}) {
  const root=useRef()
  const parts=useMemo(()=>builders[group](),[group])
  useEffect(()=>()=>parts.forEach(p=>p.geometry.dispose()),[parts])
  useFrame(({clock})=>{
    if(group!=='Sarkomer') return
    const half=1.38-(animate ? .19*(1-Math.cos(clock.elapsedTime*2)):0)
    for(const node of root.current.children) node.position.x=node.userData.side*half
  })
  return <group ref={root} rotation-y={group==='Przekrój stawu' ? .06 : 0}>
    {parts.map(({id,geometry,color,alpha=1,side=0},i)=>{
      if(!state.visible(id)) return null
      const highlight=id===state.wrong?'#ff536d':state.completed?.has(id)?'#53df9d':id===state.active?'#60acff':null
      const opacity=state.opacity*alpha
      return <mesh key={i} position-x={side*1.38} geometry={geometry} userData={{structureId:id,side}}>
        <meshStandardMaterial side={2} roughness={.63} color={highlight ?? color ?? '#ffffff'} vertexColors={!highlight&&!color}
          transparent={opacity<1} opacity={opacity} depthWrite={opacity>=.98} />
      </mesh>
    })}
  </group>
}
