const tint = '#081d30df'
const headings = {
  title: 'Kestrel Post',
  pause: 'Paused',
  win: 'Route complete',
  lost: 'Flight lost'
}
const buttons = {
  title: 'ENTER    /    LAUNCH',
  pause: 'P    RESUME',
  win: 'ENTER    /    FLY AGAIN',
  lost: 'R    /    RETRY'
}
const briefing = [
  'Fly through all six gates in order',
  'Drop three parcels below 150 m',
  'Touch down below 44 m/s and brake'
]

function textAt(value,x,y,size=18,color=white,align='center') {
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.font = 'bold '+size+'px Arial'
  ctx.fillText(value,x,y)
}

function dispatchPanel(p) {
  const summary = round(p.clock)+' SEC    /    '+round(p.fuel)+'% FUEL    /    '
  const stats = summary + max(0,p.hull)+'% HULL'
  const list = '1   Ring Run      2   Cargo Drop      3   Storm Landing'
  const result = p.reason || 'Score   '+p.score
  box(0,0,1280,800,mode==='lost' ? '#86222066' : '#09223b28')
  box(68,96,604,596,tint)
  textAt('A L P I N E    /    A I R M A I L',370,163,19,amber)
  textAt(headings[mode],370,250,65)
  textAt(mode==='title' ? list : result,370,321,20)
  textAt(titles[task],370,387,36,teal)
  textAt(mode==='win' || mode==='lost' ? stats : briefing[task],370,431,22)
  box(160,472,420,63,amber)
  textAt(buttons[mode],370,513,24,navy)
  textAt('W S   Pitch     A D   Bank     + −   Power     SPACE   Action',370,599)
  textAt('P   Pause      R   Retry      ESC   Dispatch      M   Audio',370,638,17,teal)
}

function compassMap(p) {
  ctx.save()
  ctx.translate(1150,536)
  circle(0,0,94,tint)
  circle(0,0,93,'#aceee6',2)
  circle(0,0,47,'#538181',1)
  box(-86,0,172,1,'#538181')
  box(0,-86,1,172,'#538181')
  textAt('N',0,-69,14,teal)
  for (let i=p.gate; i<route.length; i++) {
    const dx = route[i][0]-p.x
    const dz = p.z-route[i][2]
    const scale = min(.074,83/max(1,hypot(dx,dz)))
    if (i===p.gate || scale===.074) {
      circle(dx*scale,dz*scale,6,i===p.gate ? amber : white,3)
    }
  }
  ctx.rotate(p.yaw)
  shape(teal,0,-14,10,12,0,7,-10,12)
  ctx.restore()
}

function dial(index,name,value,level,color=teal) {
  const x = 137+201*index
  box(x-96,675,192,101,tint)
  textAt(name,x,705,17,teal)
  textAt(value,x,754,43)
  for (let i=0; i<20; i++) {
    const segment = i < level*20 ? color : '#375964'
    box(x-79+i*8,762,6,6,segment)
  }
}

function engineStrip(p) {
  dial(0,'SPEED  M/S',round(p.speed),p.speed/80)
  dial(1,'THRUST',round(p.power*100)+'%',p.power,amber)
  dial(2,'FUEL',round(p.fuel)+'%',p.fuel/100,p.fuel<20 ? amber : teal)
  dial(3,'HULL',p.hull+'%',p.hull/100)
  dial(4,'V/S  M/S',p.climb.toFixed(1),.5+p.climb/44)
  dial(5,'ALTITUDE  M',round(p.alt),p.alt/400)
}

function radio(p) {
  if (p.grounded) return 'SPACE   /   BRAKE'
  if (task===2 && p.alt<11) return 'FLARE   /   LEVEL WINGS'
  if (p.clock<p.expires) return p.cue
  if (p.speed<29) return 'STALL   /   POWER UP'
  if (task===2) return 'GEAR DOWN   •   SINK ≤ 9 M/S'
  if (task===1) {
    if (p.alt>150) return 'DESCEND BELOW 150 M'
    if (parcelDistance(p)<85) return 'SPACE   /   DROP NOW'
    return 'APPROACH DROP ZONE'
  }
  return ''
}

function paintInstruments() {
  const p = plane
  if (mode!=='fly') return dispatchPanel(p)
  const [x,height,z] = route[p.gate]
  const meters = round(hypot(x-p.x,z-p.z))
  const degrees = (round(p.yaw*180/PI)+360)%360
  box(30,30,267,86,tint)
  textAt(titles[task].toUpperCase(),51,65,26,white,'left')
  textAt('WAYPOINT    '+(p.gate+1)+' / '+route.length,51,96,18,amber,'left')
  box(530,30,220,58,tint)
  for (let j=-5; j<=5; j++) box(639+j*19,31,2,j%3===0 ? 10 : 5,teal)
  shape(amber,633,89,640,98,647,89)
  textAt('HDG   '+String(degrees).padStart(3,'0')+'°',640,69,29)
  box(974,30,276,86,tint)
  textAt(meters+' M    /    '+height+' M ALT',1112,66,21,teal)
  textAt('SCORE    '+p.score,1112,96)
  compassMap(p)
  engineStrip(p)
  const cue = radio(p)
  if (cue) {
    box(442,117,396,42,tint)
    textAt(cue,640,146,20,amber)
  }
  const [u,,depth] = camera(x,height,z)
  if (depth<1 || u<50 || u>1230) {
    const left = sin(Math.atan2(x-p.x,z-p.z)-p.yaw)<0
    textAt(left ? '◀   TURN LEFT' : 'TURN RIGHT   ▶',left ? 148 : 1132,368,26,amber)
  }
}
