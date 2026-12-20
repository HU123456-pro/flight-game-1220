const white = '#ebfff9'
const teal = '#5fffe1'
const amber = '#ffca49'
const navy = '#0b2132'
const hash = n => abs(sin(n*331.7)*7919) % 1
let skyline

function box(x,y,w,h,color) {
  ctx.fillStyle = color
  ctx.fillRect(x,y,w,h)
}
function shape(color,...coords) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (let j=0; j<coords.length; j+=2) ctx.lineTo(coords[j],coords[j+1])
  ctx.closePath()
  ctx.fill()
}
function circle(x,y,r,color,width=0) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,2*PI)
  if (width) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  } else {
    ctx.fillStyle = color
    ctx.fill()
  }
}
function fade(start,end,...colors) {
  const fill = ctx.createLinearGradient(0,start,0,end)
  colors.forEach((color,n) => fill.addColorStop(n/(colors.length-1),color))
  return fill
}
function camera(east,height,north) {
  const dx = east - plane.x
  const dz = north - plane.z
  const s = sin(plane.yaw)
  const c = cos(plane.yaw)
  const depth = dz*c + dx*s + 32
  const scale = 850/max(depth,1)
  const u = 640 + (dx*c - dz*s)*scale
  const w = skyline + (plane.alt+11-height)*scale
  return [u,w,depth]
}
function strip(color,left,right,near,far,a=left,b=right) {
  const corners = [
    camera(left,0,near), camera(right,0,near),
    camera(b,0,far), camera(a,0,far)
  ]
  if (corners.some(point => point[2]>1)) {
    shape(color,...corners.flatMap(([u,w]) => [u,w]))
  }
}

function mountainRange(layer) {
  const shift = plane.yaw*(550 + layer*90)
  const shadow = ['#84aaca','#527e9e','#336c78'][layer]
  const light = ['#c2d9e2','#8ab6bf','#549389'][layer]
  for (let i=Math.floor(shift/180)-2; i<shift/180+10; i++) {
    const u = i*180 - shift + hash(i+2)*70
    const height = (80 + hash(i+layer*13)*150)*(1-layer*.28)
    ctx.save()
    ctx.translate(u,skyline+30-height)
    ctx.scale(1,height/180)
    shape(shadow,-265,180,0,0,245,180)
    shape(light,-265,180,0,0,-35,81,-17,70,-113,180)
    if (layer<2) {
      shape('#fff9ec',-111,76,0,0,87,64,33,44,39,64,0,39,-54,84,-41,54)
      shape('#cce4ee',0,0,87,64,33,44,39,64,0,39,-28,62)
    }
    ctx.restore()
  }
}

function atmosphere() {
  box(0,0,1280,800,fade(0,skyline+60,'#197ebe','#75d6ee','#fff1c4'))
  const sunX = 1020 - plane.yaw*500
  const halo = ctx.createRadialGradient(sunX,130,26,sunX,130,205)
  halo.addColorStop(0,'#fffadc')
  halo.addColorStop(1,'#fff3bc00')
  box(0,0,1280,420,halo)
  circle(sunX,130,35,'#fffde8')
  for (let i=0; i<16; i++) {
    const center = (hash(i)*1800 - plane.yaw*380 + 1800)%1800 - 240
    const y = 50 + hash(i+32)*145
    for (let j=0; j<7; j++) {
      const x = center + j*21
      const top = y - 8 - hash(i*7+j)*22
      shape('#ffffff99',x-40,y,x,top,x+32,top,x+75,y)
    }
  }
  for (let layer=0; layer<3; layer++) mountainRange(layer)
}

const stream = z => -310 + sin(z/212)*173
const crops = ['#88b653','#adca61','#dbbf57','#70aa5e','#509557','#c8d578']
const banks = [[72,'#ebdc9a'],[65,'#55dfcf'],[56,'#259fc2']]

function valleyFloor() {
  box(0,skyline+29,1280,800,'#85b47a')
  const row = Math.floor(plane.z/100)
  for (let j=row+29; j>=row-9; j--) {
    const z = 100*j
    for (let i=-12; i<=12; i++) {
      const fill = crops[Math.floor(hash(i*57+j)*6)]
      strip(fill,i*130,i*130+131,z,z+101)
    }
    const a = stream(z)
    const b = stream(z+100)
    for (const [width,color] of banks) {
      strip(color,a-width,a+width,z,z+100,b-width,b+width)
    }
    strip('#ebd9a2',172,180,z,z+100)
  }
  const haze = fade(skyline+28,skyline+225,'#bfdfdd','#bbddd900')
  box(0,skyline+28,1280,250,haze)
}

function village() {
  const first = Math.floor(plane.z/1.2) + 1650
  for (let id=first; id>first-1900; id--) {
    const z = id*1.2
    const x = (hash(id+832)-.5)*2100
    if (abs(x-stream(z))<92 || abs(x)<54 || abs(x-175)<12) continue
    const [u,w,d] = camera(x,0,z)
    if (d<20 || u< -50 || u>1330 || w>900) continue
    const r = 4200/d
    shape('#274f4955',u-r,w,u+r,w,u-2*r,w+r,u-4*r,w+r)
    if (abs(x-255)<65 || abs(x+105)<42) {
      box(u-r,w-r*1.5,r*2,r*1.5,'#fff3ce')
      box(u,w-r*1.5,r,r*1.5,'#b49d83')
      shape('#ba4831',u-1.3*r,w-r,u-.6*r,w-2*r,u+.6*r,w-2*r,u+1.3*r,w-r)
    } else {
      shape('#155647',u-r,w,u,w-3*r,u+r,w)
      shape('#318054',u-r,w,u,w-3*r,u,w)
    }
  }
  box(0,skyline+28,1280,160,fade(skyline+28,skyline+85,'#bfdfdd','#bbddd900'))
}

function airstrip() {
  strip('#454f5c',-42,42,650,1450)
  for (let z=650; z<1450; z+=45) {
    strip(white,-1,1,z,z+24)
    for (const side of [-40,40]) {
      strip(white,side-1,side+1,z,z+45)
      const [u,w,d] = camera(side,0,z)
      if (d>1) circle(u,w,2.8,amber)
    }
  }
  for (let n=-6; n<=6; n++) strip(white,n*6-2,n*6+2,655,686)
}

function rainAndLights() {
  box(0,0,1280,800,fade(0,800,'#10214ea8','#32437966'))
  for (let i=0; i<160; i++) {
    const x = hash(i)*1280
    const y = (hash(i+32)*800 + plane.clock*640)%800
    shape('#cce8ff60',x,y,x+1,y,x-7,y+20)
  }
  for (let z=650; z<1450; z+=45) {
    for (const edge of [-40,40]) {
      const [u,w,d] = camera(edge,0,z)
      if (d<=10) continue
      circle(u,w,6,'#ffcf5866')
      circle(u,w,3,z===650 ? teal : amber)
    }
  }
}

function beacons() {
  const last = min(route.length-1,plane.gate+2)
  for (let i=last; i>=plane.gate; i--) {
    const [u,w,depth] = camera(...route[i])
    if (depth<28) continue
    const radius = 850*(task ? 85 : 61)/depth
    const active = i===plane.gate
    ctx.save()
    ctx.translate(u,w)
    if (task) ctx.scale(1,max(.1,plane.alt/depth))
    ctx.shadowColor = amber
    ctx.shadowBlur = 16
    circle(0,0,radius,active ? amber : white,max(2,radius*.085))
    circle(0,0,radius*.95,'#fffbd3',max(1,radius*.02))
    if (active) {
      ctx.scale(radius,radius)
      for (let j=1; j<=16; j++) {
        ctx.rotate(PI/8)
        box(-.034,.951,.068,.097,'#fffcd9')
        if (j%4===0) shape(amber,-.08,1.17,0,1.07,.08,1.17)
      }
    }
    ctx.restore()
  }
}

function paintWorld() {
  skyline = 252 - plane.climb*5
  atmosphere()
  valleyFloor()
  if (task===2) airstrip()
  village()
  if (task===2) rainAndLights()
  else beacons()
}
