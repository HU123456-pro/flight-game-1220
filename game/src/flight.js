const { sin, cos, abs, min, max, round, hypot, PI } = Math
const limit = (n, low, high) => min(high, max(low, n))
const titles = ['Ring Run', 'Cargo Drop', 'Storm Landing']
const courses = [
  [
    [0,180,300], [110,215,930], [-80,130,1570],
    [-320,95,2180], [0,190,2980], [90,120,3600]
  ],
  [[0,0,850], [-190,0,1750], [100,0,2700]],
  [[0,0,750]]
]
let plane, route, task, mode
let pressed = {}
let anchor = null
let stick = [0,0]

function launch(index) {
  task = index
  route = courses[index]
  mode = 'fly'
  plane = {
    x: 0, z: 0, alt: [180,110,61][index],
    speed: index === 2 ? 37 : 55,
    power: index === 2 ? .36 : .68,
    climb: 0, roll: 0, yaw: 0,
    fuel: 100, hull: 100, grounded: false,
    gate: 0, clock: 0, score: 0,
    reason: '', cue: '', expires: 0
  }
}

function debrief(reason = '') {
  plane.reason = reason
  mode = reason ? 'lost' : 'win'
  if (!reason) plane.score += round(plane.fuel * 10 + plane.hull * 5)
}

function announce(text) {
  plane.cue = text
  plane.expires = plane.clock + 1.6
}

function checkpoint(error) {
  const points = round(1000 - 8 * error)
  plane.score += points
  announce('+' + points + '   /   CLEAR')
  plane.gate++
  if (plane.gate === route.length) debrief()
}

function parcelDistance(p) {
  const [east,,north] = route[p.gate]
  const drift = p.speed * Math.sqrt(p.alt / 4.9)
  return hypot(p.x + drift*sin(p.yaw) - east, p.z + drift*cos(p.yaw) - north)
}

function runway(p) {
  if (p.z > 1450) return debrief('Overran runway • brake with SPACE')
  if (p.alt > 0) return
  if (p.z < 650 || abs(p.x) > 42) return debrief('Off runway • aim between lights')
  if (p.speed > 44) return debrief('Too fast • approach below 44 m/s')
  if (p.climb < -9 || abs(p.roll) > .4) return debrief('Gear collapsed • flare earlier')
  if (!p.grounded) {
    p.hull -= round(max(0, -p.climb - 3) * 14)
    p.score = round(3000 - abs(p.x)*20 + p.climb*100)
  }
  p.grounded = true
  p.alt = 0
  p.climb = 0
}

function checkCourse(p) {
  if (task === 2) return runway(p)
  if (p.alt <= 0) return debrief('Terrain strike • pull up sooner')
  const [east, height, north] = route[p.gate]
  if (task === 1) {
    if (p.z > north + 80) debrief('Delivery missed • release earlier')
    return
  }
  if (p.z < north) return
  const offset = hypot(p.x-east, p.alt-height)
  if (offset >= 72) return debrief('Missed gate by ' + round(offset-61) + ' m')
  if (offset < 61) return checkpoint(offset)
  p.hull -= 35
  if (p.hull <= 0) return debrief('Wing failure • repeated rim strikes')
  checkpoint(offset)
  announce('RIM STRIKE   /   −35 HULL')
}

const down = (...codes) => Number(codes.some(code => pressed[code]))

function simulate(dt) {
  const p = plane
  p.clock += dt
  const boost = down('ShiftLeft','ShiftRight','Equal','NumpadAdd')
  const cut = down('ControlLeft','ControlRight','Minus','NumpadSubtract')
  p.power = limit(p.power + (boost-cut)*dt*.42, 0, 1)
  p.fuel = max(0, p.fuel - dt*(.24 + 1.18*p.power**2))
  if (!p.fuel) p.power = 0
  const turn = stick[0] + down('KeyD','ArrowRight') - down('KeyA','ArrowLeft')
  const pitch = stick[1] + down('KeyW','ArrowUp') - down('KeyS','ArrowDown')
  p.roll += (limit(turn,-1,1)*.95 - p.roll)*dt*4
  p.yaw = limit(p.yaw + p.roll*dt*16/max(30,p.speed), -1.05, 1.05)
  let wind = 1.2*sin(p.clock*.52)
  if (task === 2) wind = 4*sin(p.clock*.68) + 2*cos(p.clock*.33)
  if (p.grounded) {
    wind = 0
    p.speed = max(0, p.speed - dt*(pressed.Space ? 10 : 1.4))
    if (!p.speed) {
      p.gate = 1
      return debrief()
    }
  } else {
    const lift = limit(pitch,-1,1)*p.speed*.35
    const sink = max(0,30-p.speed)*1.8 + p.roll**2*4
    p.climb += (lift - sink - p.climb)*dt*3
    const thrust = (18 + 55*p.power - p.speed)*.48
    p.speed += dt*(thrust - p.climb*.32 - p.roll**2*5)
    p.alt = min(600, p.alt + dt*p.climb)
  }
  p.x += dt*(sin(p.yaw)*p.speed + wind)
  p.z += dt*cos(p.yaw)*p.speed
  checkCourse(p)
}

window.onkeydown = event => {
  const key = event.code
  pressed[key] = true
  if (event.ctrlKey || key === 'Space') event.preventDefault()
  if (event.repeat) return
  if (key === 'Escape') mode = 'title'
  if (mode === 'title' && /^Digit[123]$/.test(key)) {
    launch(Number(key.slice(-1))-1)
    mode = 'title'
  }
  if (key === 'KeyR') launch(task)
  if (key === 'Enter' && mode !== 'fly') {
    if (mode === 'pause') mode = 'fly'
    else launch(task)
  }
  if (key === 'KeyP' && ['pause','fly'].includes(mode)) {
    mode = mode === 'fly' ? 'pause' : 'fly'
  }
  if (key === 'Space' && task === 1 && mode === 'fly') {
    const distance = parcelDistance(plane)
    if (plane.alt <= 150 && distance < 85) checkpoint(distance)
    else announce('HOLD   /   WAIT FOR DROP CUE')
  }
}
window.onkeyup = event => delete pressed[event.code]
screenCanvas.onpointerdown = event => {
  const bounds = screenCanvas.getBoundingClientRect()
  const u = (event.clientX - bounds.left)*1280/bounds.width
  const w = (event.clientY - bounds.top)*800/bounds.height
  if (mode === 'title' && w > 280 && w < 350 && u > 80 && u < 660) {
    launch(u < 271 ? 0 : u < 455 ? 1 : 2)
    mode = 'title'
    return
  }
  if (mode === 'pause') return void (mode = 'fly')
  if (mode !== 'fly') return launch(task)
  anchor = [event.clientX, event.clientY]
}
window.onpointermove = event => {
  if (!anchor) return
  stick = [(event.clientX-anchor[0])/90, (anchor[1]-event.clientY)/90]
}
function releaseStick() {
  anchor = null
  stick = [0,0]
}
window.onpointerup = releaseStick
window.onpointercancel = releaseStick
window.onblur = () => {
  releaseStick()
  pressed = {}
  if (!still && mode === 'fly') mode = 'pause'
}
