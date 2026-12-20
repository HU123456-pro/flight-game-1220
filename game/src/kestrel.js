const paintRed = '#f33622'
const underside = '#981f26'
const enamel = '#fff6d5'

function wheel() {
  shape(navy,72,-9,78,-9,107,69,98,69)
  box(94,62,20,38,navy)
  box(98,68,3,24,'#567486')
}

function wing(side) {
  ctx.save()
  ctx.scale(side,1)
  if (task===2) wheel()
  const surface = fade(-65,10,'#ff9670',paintRed,'#cb1820')
  shape(underside,0,-40,254,-38,249,-19,22,14)
  shape(surface,0,-62,226,-61,254,-49,254,-36,20,6)
  shape(enamel,157,-61,209,-61,222,-30,163,-20)
  shape(paintRed,170,-61,183,-61,192,-25,177,-22)
  shape('#792735',39,-12,244,-39,243,-37,39,-10)
  shape(enamel,42,-57,146,-55,42,-49)
  circle(251,-43,5,side===1 ? teal : '#ff6651')
  for (let x=58; x<150; x+=12) circle(x,-19-x*.095,1.3,'#ffb296')
  shape('#6d2026',57,-13,58,-13,61,-2,59,-2)
  if (abs(plane.roll)>.48) shape('#ffffff70',249,-39,253,-39,287,170)
  ctx.restore()
}

function cabin() {
  const body = fade(-90,68,'#ff7250',paintRed,underside)
  const glass = fade(-87,-34,'#b9fbff','#4488ac','#17304a')
  shape(navy,-44,-37,-39,-77,-23,-96,23,-96,39,-77,44,-37,16,74,-16,74)
  shape(body,-41,-39,-29,-88,29,-88,41,-39,14,73,-14,73)
  shape(navy,-33,-45,-27,-82,-15,-91,15,-91,27,-82,33,-45,19,-27,-19,-27)
  shape(glass,-28,-47,-21,-82,21,-82,28,-47,16,-35,-16,-35)
  shape('#ffffff70',-25,-52,-21,-82,3,-82,-17,-52)
  shape(enamel,-37,-18,37,-18,31,3,-31,3)
}

function tailAssembly() {
  shape(underside,-112,71,-96,49,96,49,112,71,16,89,-16,89)
  shape(paintRed,-112,65,-94,44,94,44,112,65,16,80,-16,80)
  shape(enamel,-84,44,-65,44,-71,72,-91,69)
  shape(enamel,84,44,65,44,71,72,91,69)
  shape(underside,-12,79,-7,-23,5,-30,13,77,0,94)
  shape('#ff6341',0,91,-9,75,-6,-22,0,-28)
  circle(0,-26,4,white)
}

function paintKestrel() {
  const display = mode==='title' || mode==='win'
  ctx.save()
  ctx.translate(display ? 955 : 640,548+sin(plane.clock*5)*1.5)
  ctx.rotate(display ? -.21 : plane.roll*.75)
  ctx.scale(1,1+plane.climb*.009)
  circle(0,-59,83,'#efffff26')
  circle(0,-59,83,'#ffffff55',2)
  wing(-1)
  wing(1)
  cabin()
  tailAssembly()
  if (plane.hull<100) {
    for (let j=0; j<12; j++) {
      const age = (plane.clock*2+j/12)%1
      circle(-45-15*sin(j),age*180,4+age*16,'#3c343453')
    }
  }
  ctx.restore()
}
