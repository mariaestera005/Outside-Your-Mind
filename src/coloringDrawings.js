// Desene de colorat. Fiecare zonă e o formă SVG închisă (path); ordinea contează: ultimele stau deasupra.

const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`

// Punct pe cercul din mijlocul planșei
const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180
  return `${(250 + r * Math.cos(a)).toFixed(1)} ${(250 + r * Math.sin(a)).toFixed(1)}`
}

// Un inel de petale repetate în jurul centrului
const petals = (count, inner, outer, offset = 0) =>
  Array.from({ length: count }, (_, i) => {
    const mid = offset + (i * 360) / count
    const half = 180 / count
    return `M${polar(inner, mid - half)}Q${polar(outer * 0.85, mid - half)} ${polar(outer, mid)}Q${polar(outer * 0.85, mid + half)} ${polar(inner, mid + half)}Q${polar(inner * 0.9, mid)} ${polar(inner, mid - half)}Z`
  })

const mandala = [
  rect(0, 0, 500, 500),
  ...petals(16, 180, 242, 11.25),
  circle(250, 250, 190),
  ...petals(12, 120, 188),
  circle(250, 250, 128),
  ...petals(8, 65, 125, 22.5),
  circle(250, 250, 72),
  ...petals(8, 28, 68),
  circle(250, 250, 30),
]

const garden = [
  rect(0, 0, 500, 370), // cer
  rect(0, 370, 500, 130), // iarbă
  circle(420, 80, 45), // soare
  'M60 90a28 28 0 0 1 45-22a35 35 0 0 1 62 8a25 25 0 0 1 5 49H75a20 20 0 0 1-15-35Z', // nor
  rect(243, 250, 14, 190), // tulpină
  'M243 435Q180 432 160 385Q225 378 243 435Z',
  'M257 420Q320 418 345 375Q275 366 257 420Z',
  ...petals(8, 30, 115), // petalele florii
  circle(250, 250, 38),
  'M80 440Q55 380 80 355Q92 375 98 355Q112 375 125 355Q145 385 120 440Z', // lalea
  rect(96, 440, 8, 45),
  'M400 430Q372 390 395 365Q410 385 415 362Q428 385 445 368Q462 400 432 430Z',
  rect(410, 430, 8, 55),
]

const sea = [
  rect(0, 0, 500, 500), // apă
  'M0 440Q80 400 160 440T320 440T500 430V500H0Z', // nisip
  'M40 440Q10 390 45 350Q75 310 45 260Q95 300 72 355Q55 395 75 440Z', // alge
  'M430 432Q460 390 435 350Q410 315 445 270Q448 320 470 345Q495 390 462 432Z',
  'M120 190Q190 100 300 170L370 120Q350 190 370 260L300 215Q200 290 120 190Z', // pește mare
  'M200 140Q240 90 275 155Q235 140 200 140Z',
  'M215 245Q245 280 280 228Q245 245 215 245Z',
  'M175 157Q205 195 175 228Q120 190 175 157Z', // cap
  circle(160, 185, 9),
  'M225 165Q250 195 225 232Q205 195 225 165Z', // dungi
  'M270 165Q295 190 270 222Q250 190 270 165Z',
  'M340 340Q300 300 250 340L215 318Q225 345 215 375L250 352Q300 390 340 340Z', // pește mic
  circle(318, 335, 6),
  circle(90, 110, 16),
  circle(115, 70, 10),
  circle(100, 40, 6),
  'M250 420L262 447L292 450L269 470L276 498L250 482L224 498L231 470L208 450L238 447Z', // stea de mare
]

const butterfly = [
  rect(0, 0, 500, 500),
  'M240 220C180 60 30 60 40 160C45 240 130 270 240 250Z', // aripi sus
  'M260 220C320 60 470 60 460 160C455 240 370 270 260 250Z',
  'M240 260C130 260 70 310 100 380C130 450 220 400 240 300Z', // aripi jos
  'M260 260C370 260 430 310 400 380C370 450 280 400 260 300Z',
  circle(120, 150, 35),
  circle(380, 150, 35),
  circle(120, 150, 15),
  circle(380, 150, 15),
  circle(190, 195, 18),
  circle(310, 195, 18),
  circle(150, 345, 28),
  circle(350, 345, 28),
  'M250 160C270 160 272 200 265 250C272 320 265 390 250 390C235 390 228 320 235 250C228 200 230 160 250 160Z', // corp
  circle(250, 140, 26),
  'M235 118Q215 70 180 62a10 10 0 1 0 4 12Q210 85 228 124Z', // antene
  'M265 118Q285 70 320 62a10 10 0 1 1-4 12Q290 85 272 124Z',
]

const DRAWINGS = [
  { id: 'mandala', name: 'Mandala', regions: mandala },
  { id: 'garden', name: 'Grădină', regions: garden },
  { id: 'sea', name: 'Sub apă', regions: sea },
  { id: 'butterfly', name: 'Fluture', regions: butterfly },
]

export default DRAWINGS
