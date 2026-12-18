// Realistische 3D-taartdoos en koekzakje (three.js). Teksten en kleuren volgen de gekozen huisstijl.
import * as THREE from 'three'
import { RoomEnvironment } from './lib/RoomEnvironment.js'

const stil = matchMedia('(prefers-reduced-motion:reduce)').matches
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
const stijl = () => +document.documentElement.dataset.s || 3
const laadBeeld = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src })
// logo zonder de crèmekleurige achtergrond, zodat het als drukwerk op de doos staat
async function laadLogo(src) {
  const i = await laadBeeld(src); if (!i) return null
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0)
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, r0 = p[0], g0 = p[1], b0 = p[2]
  for (let k = 0; k < p.length; k += 4) { const v = Math.abs(p[k] - r0) + Math.abs(p[k + 1] - g0) + Math.abs(p[k + 2] - b0); if (v < 40) p[k + 3] = 0; else if (v < 90) p[k + 3] = Math.round(255 * (v - 40) / 50) }
  g.putImageData(d, 0, 0); return c
}
const easeOut = t => 1 - Math.pow(1 - t, 3)
const veer = t => 1 - Math.exp(-6 * t) * Math.cos(9 * t)

// ---------- canvas-hulpjes ----------
function doek(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function ruis(g, w, h, kracht = 10, aantal = 9000) {
  for (let i = 0; i < aantal; i++) { const v = Math.random() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * kracht / 255})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5) }
}
function vezels(g, w, h, kleur = 'rgba(120,90,50,.06)') { g.strokeStyle = kleur; for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h; g.lineWidth = .6 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 30, y + (Math.random() - .5) * 8); g.stroke() } }
function patroon(g, x, y, w, h, s, c) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  if (s === 1) { g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.fillStyle = c.primary; const q = h / 2; for (let i = 0; i * q < w; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) g.fillRect(x + i * q, y + j * q, q, q) }
  else if (s === 2) { g.fillStyle = c.accent; g.fillRect(x, y, w, h); g.fillStyle = c.paper; const r = h * .32; for (let i = r; i < w + r; i += r * 2.3) { g.beginPath(); g.arc(x + i, y, r, 0, Math.PI); g.fill() } }
  else if (s === 3) { g.fillStyle = c.primary; g.fillRect(x, y, w, h); g.fillStyle = c.accent; g.fillRect(x, y + h * .42, w, h * .16) }
  else { g.fillStyle = c.primary; g.fillRect(x, y, w, h); g.fillStyle = c.highlight; const st = h / 3; for (let i = st / 2; i < w; i += st) for (let j = st / 2; j < h; j += st) { g.beginPath(); g.arc(x + i, y + j, st * .17, 0, 7); g.fill() } }
  g.restore()
}
function tekst(g, t, x, y, px, kleur, font = 'F', gewicht = 700, spatie = 0, uitlijn = 'center') {
  g.save(); g.fillStyle = kleur; g.textAlign = uitlijn; g.textBaseline = 'middle'
  g.font = `${gewicht} ${px}px ${font === 'F' ? 'F,Georgia,serif' : 'DM,system-ui,sans-serif'}`
  if ('letterSpacing' in g) g.letterSpacing = spatie + 'px'
  g.fillText(t, x, y); g.restore()
}
function tex(c, renderer) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t }
function kleuren() { return { primary: css('--primary'), accent: css('--accent'), paper: css('--paper'), highlight: css('--highlight') } }
function papierKleur(c) { const t = document.createElement('canvas').getContext('2d'); t.fillStyle = c.paper; return t.fillStyle }

// ---------- gedeelde scène-opbouw ----------
function maakScene(canvas, camPos, kijk) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 60); cam.position.set(...camPos); cam.lookAt(...kijk)
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x8a7a66, .55))
  const zon = new THREE.DirectionalLight(0xfff1de, 2.1); zon.position.set(3.5, 7, 4.5); zon.castShadow = true
  zon.shadow.mapSize.set(2048, 2048); zon.shadow.radius = 5; zon.shadow.bias = -.0004; zon.shadow.normalBias = .025
  Object.assign(zon.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); scene.add(zon)
  const vul = new THREE.DirectionalLight(0xdfe8ff, .45); vul.position.set(-4, 2.5, 2); scene.add(vul)
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .3 }))
  vloer.rotation.x = -Math.PI / 2; vloer.position.y = -.004; vloer.receiveShadow = true; scene.add(vloer)
  function maat() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
  new ResizeObserver(maat).observe(canvas); maat()
  return { renderer, scene, cam, vloer, zon }
}
function lus(canvas, stap) {
  let zicht = false, id = 0, vorige = 0
  const draai = t => { if (!zicht || document.hidden) { id = 0; return } const dt = Math.min(.05, (t - (vorige || t)) / 1000); vorige = t; stap(dt, t / 1000); id = requestAnimationFrame(draai) }
  const start = () => { if (!id && zicht) { vorige = 0; id = requestAnimationFrame(draai) } }
  new IntersectionObserver(l => { zicht = l[0].isIntersecting; start() }, { rootMargin: '100px' }).observe(canvas)
  document.addEventListener('visibilitychange', start)
  return start
}
function sleepDraai(canvas, opKlik) {
  const st = { doel: 0, nu: 0, sleep: null, verschoven: false }
  canvas.addEventListener('pointerdown', e => { st.sleep = { x: e.clientX, y: e.clientY, d: st.doel }; st.verschoven = false })
  addEventListener('pointermove', e => { if (!st.sleep) return; const dx = e.clientX - st.sleep.x; if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - st.sleep.y)) { st.verschoven = true; st.doel = st.sleep.d + dx * .012 } })
  addEventListener('pointerup', () => { if (st.sleep && !st.verschoven) opKlik(); st.sleep = null })
  canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opKlik() } if (e.key === 'ArrowLeft') st.doel -= .3; if (e.key === 'ArrowRight') st.doel += .3 })
  canvas.style.touchAction = 'pan-y'
  return st
}

// =====================================================================
// TAARTDOOS
// =====================================================================
async function taartdoos(canvas, onschrift) {
  const W = 2.3, H = 1.05, D = 1.95, t = .028, L = .2
  const { renderer, scene, cam } = maakScene(canvas, [3.1, 4.3, 7.3], [0, 1.32, 0])
  const doos = new THREE.Group(); doos.position.y = H / 2; scene.add(doos)
  const mat = (map, rough = .62) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0 })
  const kraftC = (() => { const [c, g] = doek(256, 256); g.fillStyle = '#d6bf98'; g.fillRect(0, 0, 256, 256); vezels(g, 256, 256, 'rgba(90,60,25,.12)'); ruis(g, 256, 256, 14, 3000); return c })()
  const kraft = mat(tex(kraftC, renderer), .85), rand = new THREE.MeshStandardMaterial({ color: 0xcdb284, roughness: .9 })

  let delen = {}
  async function textures() {
    const s = stijl(), c = kleuren(), merk = await laadLogo(`img/merk_${s}.webp`), wit = papierKleur(c)
    const basis = (w, h) => { const [cv, g] = doek(w, h); g.fillStyle = wit; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.04)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); ruis(g, w, h, 7, w * h / 90); return [cv, g] }
    // voorkant
    const [vc, vg] = basis(1024, 468); patroon(vg, 0, 468 - 46, 1024, 46, s, c)
    if (merk) { const bw = 330, bh = bw * merk.height / merk.width; vg.drawImage(merk, 512 - bw / 2, 92, bw, bh) }
    tekst(vg, 'Wat Uitgeest op tafel zet', 512, 300, 36, c.primary, 'F', 700)
    tekst(vg, 'BANKETBAKKERIJ · PRINSES BEATRIXLAAN · UITGEEST', 512, 352, 15, c.primary, 'DM', 700, 4)
    // zijkant
    const [zc, zg] = basis(868, 468); patroon(zg, 0, 468 - 46, 868, 46, s, c)
    tekst(zg, 'SINDS 1975', 434, 170, 22, c.primary, 'DM', 700, 9); tekst(zg, 'Met de hand gemaakt in Uitgeest', 434, 216, 26, c.primary, 'F', 700)
    tekst(zg, 'Koel bewaren · binnen 2 dagen opeten', 434, 262, 15, c.primary, 'DM', 400, 1)
    const [ac, ag] = basis(1024, 468); patroon(ag, 0, 468 - 46, 1024, 46, s, c)
    // deksel boven
    const [dc, dg] = basis(1024, 868); dg.strokeStyle = c.primary; dg.lineWidth = 6; dg.strokeRect(46, 46, 1024 - 92, 868 - 92); dg.lineWidth = 1.5; dg.strokeRect(62, 62, 1024 - 124, 868 - 124)
    if (merk) { const bw = 470, bh = bw * merk.height / merk.width; dg.drawImage(merk, 512 - bw / 2, 330 - bh / 2, bw, bh) }
    tekst(dg, 'Wat Uitgeest op tafel zet', 512, 520, 34, c.primary, 'F', 700); tekst(dg, 'SINDS 1975', 512, 570, 15, c.primary, 'DM', 700, 8)
    // deksel binnen
    const [bc, bg] = doek(1024, 868); bg.drawImage(kraftC, 0, 0, 1024, 868); vezels(bg, 1024, 868, 'rgba(90,60,25,.08)')
    tekst(bg, 'Wie mag het', 512, 380, 58, c.primary, 'F', 700); tekst(bg, 'eerste stukje?', 512, 450, 58, c.primary, 'F', 700)
    // deksel rand
    const [lc, lg] = doek(1024, 90); patroon(lg, 0, 0, 1024, 90, s, c); lg.fillStyle = 'rgba(255,255,255,.18)'; lg.fillRect(0, 0, 1024, 6)
    const [lzc, lzg] = doek(868, 90); patroon(lzg, 0, 0, 868, 90, s, c)
    for (const k in delen) delen[k].dispose?.()
    delen = { voor: mat(tex(vc, renderer)), zij: mat(tex(zc, renderer)), achter: mat(tex(ac, renderer)), top: mat(tex(dc, renderer), .5), binnen: mat(tex(bc, renderer), .85), lip: mat(tex(lc, renderer), .5), lipz: mat(tex(lzc, renderer), .5) }
    const binnenBinnen = delen.binnen.map; binnenBinnen.center.set(.5, .5); binnenBinnen.rotation = 0
  }
  await textures()

  // wanden (BoxGeometry-volgorde: +x, -x, +y, -y, +z, -z)
  const wand = (g, m, pos) => { const w = new THREE.Mesh(g, m); w.position.set(...pos); w.castShadow = w.receiveShadow = true; doos.add(w); return w }
  const voor = wand(new THREE.BoxGeometry(W, H, t), [], [0, 0, D / 2 - t / 2])
  const achter = wand(new THREE.BoxGeometry(W, H, t), [], [0, 0, -D / 2 + t / 2])
  const rechts = wand(new THREE.BoxGeometry(t, H, D - 2 * t), [], [W / 2 - t / 2, 0, 0])
  const links = wand(new THREE.BoxGeometry(t, H, D - 2 * t), [], [-W / 2 + t / 2, 0, 0])
  wand(new THREE.BoxGeometry(W - 2 * t - .002, t, D - 2 * t - .002), [rand, rand, kraft, kraft, rand, rand], [0, -H / 2 + t / 2 + .001, 0])
  // deksel
  const scharnier = new THREE.Group(); scharnier.position.set(0, H / 2 + .006, -D / 2 - .012); doos.add(scharnier)
  const LW = W + .05, LD = D + .05
  const top = new THREE.Mesh(new THREE.BoxGeometry(LW, t, LD), []); top.position.set(0, t / 2, LD / 2 - .013); top.castShadow = top.receiveShadow = true; scharnier.add(top)
  const lipV = new THREE.Mesh(new THREE.BoxGeometry(LW, L, t), []); lipV.position.set(0, -L / 2 - .001, LD - .013 - t / 2); lipV.castShadow = true; scharnier.add(lipV)
  const lipR = new THREE.Mesh(new THREE.BoxGeometry(t, L, LD - 2 * t - .004), []); lipR.position.set(LW / 2 - t / 2, -L / 2 - .001, LD / 2 - .013); scharnier.add(lipR)
  const lipL = new THREE.Mesh(new THREE.BoxGeometry(t, L, LD - 2 * t - .004), []); lipL.position.set(-LW / 2 + t / 2, -L / 2 - .001, LD / 2 - .013); scharnier.add(lipL)
  function kleed() {
    voor.material = [rand, rand, rand, rand, delen.voor, kraft]; achter.material = [rand, rand, rand, rand, kraft, delen.achter]
    rechts.material = [delen.zij, kraft, rand, rand, rand, rand]; links.material = [kraft, delen.zij, rand, rand, rand, rand]
    top.material = [rand, rand, delen.top, delen.binnen, rand, rand]
    lipV.material = [rand, rand, rand, rand, delen.lip, kraft]; lipR.material = [delen.lipz, kraft, rand, rand, rand, rand]; lipL.material = [kraft, delen.lipz, rand, rand, rand, rand]
  }
  kleed()

  // taart
  const taart = new THREE.Group(); taart.position.set(0, -H / 2 + t, .02); doos.add(taart)
  const bord = new THREE.Mesh(new THREE.CylinderGeometry(.86, .82, .03, 64), new THREE.MeshPhysicalMaterial({ color: 0xf7f4ef, roughness: .25, clearcoat: .6 })); bord.position.y = .015; bord.receiveShadow = true; taart.add(bord)
  const [sc, sg] = doek(1024, 256); sg.fillStyle = '#f2dcb6'; sg.fillRect(0, 0, 1024, 256)
  for (let i = 0; i < 900; i++) { const x = Math.random() * 1024, y = 20 + Math.random() * 236, r = 6 + Math.random() * 7; sg.save(); sg.translate(x, y); sg.rotate(Math.random() * 6); const gr = sg.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#f6d9a2'); gr.addColorStop(1, '#c48a47'); sg.fillStyle = gr; sg.beginPath(); sg.ellipse(0, 0, r, r * .45, 0, 0, 7); sg.fill(); sg.restore() }
  sg.fillStyle = '#fbf6ee'; sg.fillRect(0, 0, 1024, 22)
  const zijTex = tex(sc, renderer); zijTex.wrapS = THREE.RepeatWrapping
  const room = new THREE.MeshPhysicalMaterial({ color: 0xfffaf2, roughness: .45, sheen: .6, sheenColor: new THREE.Color(0xffffff) })
  const romp = new THREE.Mesh(new THREE.CylinderGeometry(.74, .76, .5, 96, 1, false), [new THREE.MeshStandardMaterial({ map: zijTex, roughness: .8 }), room, room]); romp.position.y = .28; romp.castShadow = romp.receiveShadow = true; taart.add(romp)
  const kersMat = new THREE.MeshPhysicalMaterial({ color: 0xa80d16, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 })
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x4d5f22, roughness: .7 })
  const rozetGeo = new THREE.SphereGeometry(.085, 24, 16), kersGeo = new THREE.SphereGeometry(.058, 24, 16)
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, x = Math.cos(a) * .6, z = Math.sin(a) * .6
    const r = new THREE.Mesh(rozetGeo, room); r.scale.set(1, .8, 1); r.position.set(x, .56, z); r.castShadow = true; taart.add(r)
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.05, .07, 16), room); tip.position.set(x, .64, z); taart.add(tip)
    const k = new THREE.Mesh(kersGeo, kersMat); k.position.set(x, .7, z); k.castShadow = true; taart.add(k)
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .14, 6), steelMat); st.position.set(x + .03, .79, z); st.rotation.z = -.5; taart.add(st)
  }
  const choc = new THREE.MeshStandardMaterial({ color: 0x3b2114, roughness: .5 })
  for (let i = 0; i < 45; i++) { const r = Math.random() * .42, a = Math.random() * 7; const c = new THREE.Mesh(new THREE.BoxGeometry(.09, .012, .025), choc); c.position.set(Math.cos(a) * r, .54 + Math.random() * .02, Math.sin(a) * r); c.rotation.set(Math.random() * .6, Math.random() * 3, Math.random() * .6); taart.add(c) }

  // interactie
  let open = false, t0 = -9, van = 0, naar = 0, gebruikt = false
  const st = sleepDraai(canvas, () => { gebruikt = true; canvas.closest('figure').classList.add('gebruikt'); open = !open; van = scharnier.rotation.x; naar = open ? -1.95 : 0; t0 = performance.now() / 1000; onschrift(open); start() })
  const start = lus(canvas, (dt, tijd) => {
    const p = Math.min(1, (tijd - t0) / 1.25), fase = tijd % 3.6, gluur = !gebruikt && !stil && fase < .7 ? Math.sin(fase / .7 * Math.PI) * .16 : 0; scharnier.rotation.x = van + (naar - van) * (open ? veer(p) : easeOut(p)) - gluur
    st.nu += (st.doel - st.nu) * .12
    doos.rotation.y = .22 + st.nu + (stil ? 0 : Math.sin(tijd * .5) * .06)
    taart.visible = open || p < 1 || gluur > 0
    renderer.render(scene, cam)
  })
  addEventListener('stijlwissel', async () => { await textures(); kleed() })
}

// =====================================================================
// KOEKZAKJE
// =====================================================================
async function koekzakje(canvas, onschrift) {
  const BW = 1.5, BH = 2.3
  const { renderer, scene, cam } = maakScene(canvas, [0, 2.3, 8.2], [0, 1.55, 0])
  const zak = new THREE.Group(); zak.position.y = BH / 2 + .02; scene.add(zak)
  const pillow = (dir) => {
    const g = new THREE.PlaneGeometry(BW, BH, 48, 64), p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), u = x / BW + .5, v = y / BH + .5
      let b = Math.pow(Math.sin(Math.PI * u), .7) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (v - .04) / .9))), .55)
      b += Math.sin(v * 40 + u * 6) * .012 * Math.sin(Math.PI * u) + Math.sin(u * 23 + v * 9) * .008
      p.setZ(i, b * .2 * dir); p.setX(i, x * (1 - .04 * Math.sin(Math.PI * v)))
    }
    g.computeVertexNormals(); return g
  }
  let voorMat, achterMat, sealMat
  async function textures() {
    const s = stijl(), c = kleuren(), merk = await laadLogo(`img/merk_${s}.webp`), koek = await laadBeeld(`shop/assets/${s}-1.webp`), wit = papierKleur(c)
    const [fc, fg] = doek(700, 1074)
    fg.fillStyle = wit; fg.fillRect(0, 0, 700, 1074); ruis(fg, 700, 1074, 8, 9000); vezels(fg, 700, 1074, 'rgba(120,90,50,.05)')
    // venster met koekjes
    const rr = (x, y, w, h, r) => { fg.beginPath(); fg.moveTo(x + r, y); fg.arcTo(x + w, y, x + w, y + h, r); fg.arcTo(x + w, y + h, x, y + h, r); fg.arcTo(x, y + h, x, y, r); fg.arcTo(x, y, x + w, y, r); fg.closePath() }
    fg.save(); rr(170, 170, 360, 330, 44); fg.clip(); if (koek) { const sc = Math.max(360 / koek.width, 330 / koek.height) * 1.1; fg.drawImage(koek, 350 - koek.width * sc / 2, 335 - koek.height * sc / 2, koek.width * sc, koek.height * sc) }
    const gl = fg.createLinearGradient(170, 170, 530, 500); gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(.28, 'rgba(255,255,255,0)'); gl.addColorStop(.66, 'rgba(255,255,255,0)'); gl.addColorStop(.72, 'rgba(255,255,255,.25)'); gl.addColorStop(.8, 'rgba(255,255,255,0)'); fg.fillStyle = gl; fg.fillRect(170, 170, 360, 330); fg.restore()
    fg.lineWidth = 5; fg.strokeStyle = 'rgba(255,255,255,.9)'; rr(170, 170, 360, 330, 44); fg.stroke()
    // etiket
    fg.save(); fg.shadowColor = 'rgba(0,0,0,.25)'; fg.shadowBlur = 10; fg.shadowOffsetY = 4; fg.fillStyle = '#fffdf9'; rr(150, 560, 400, 230, 22); fg.fill(); fg.restore()
    if (merk) { const bw = 250, bh = bw * merk.height / merk.width; fg.drawImage(merk, 350 - bw / 2, 590, bw, bh) }
    tekst(fg, 'Molen de Kat-koeken', 350, 700, 30, c.primary, 'F', 700)
    tekst(fg, 'ROOMBOTER · 6 STUKS · 180 G', 350, 744, 13, c.primary, 'DM', 700, 3)
    // onderband met verborgen grap (ondersteboven)
    fg.fillStyle = c.primary; fg.fillRect(0, 880, 700, 194); patroon(fg, 0, 880, 700, 14, s, c)
    fg.save(); fg.translate(350, 978); fg.rotate(Math.PI); tekst(fg, 'Nog even de kruimels', 0, -16, 26, c.paper, 'F', 700); tekst(fg, 'eruit schudden.', 0, 18, 26, c.paper, 'F', 700); fg.restore()
    const [bc, bg] = doek(700, 1074); bg.fillStyle = wit; bg.fillRect(0, 0, 700, 1074); ruis(bg, 700, 1074, 8, 9000); bg.fillStyle = c.primary; bg.fillRect(0, 880, 700, 194)
    tekst(bg, 'Banketbakkerij Versteeg', 350, 300, 26, c.primary, 'F', 700); tekst(bg, 'Prinses Beatrixlaan 1D · Uitgeest', 350, 340, 15, c.primary, 'DM', 400, 1)
    tekst(bg, 'Ingrediënten: tarwebloem, roomboter, suiker,', 350, 420, 13, c.primary, 'DM', 400); tekst(bg, 'ei, vanille, zout. Kan sporen van noten bevatten.', 350, 442, 13, c.primary, 'DM', 400)
    const [kc, kg] = doek(700, 120); patroon(kg, 0, 0, 700, 120, s, c); kg.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 18; y < 120; y += 14) kg.fillRect(0, y, 700, 2)
    kg.globalCompositeOperation = 'destination-out'; kg.beginPath(); kg.moveTo(0, 0); for (let x = 0; x <= 700; x += 20) kg.lineTo(x, x % 40 ? 0 : 16); kg.lineTo(700, 0); kg.closePath(); kg.fill()
    kg.beginPath(); kg.moveTo(0, 120); for (let x = 0; x <= 700; x += 20) kg.lineTo(x, x % 40 ? 120 : 104); kg.lineTo(700, 120); kg.closePath(); kg.fill()
    voorMat?.map.dispose(); achterMat?.map.dispose(); sealMat?.map.dispose()
    const film = m => new THREE.MeshPhysicalMaterial({ map: m, roughness: .5, clearcoat: .3, clearcoatRoughness: .35, side: THREE.FrontSide })
    voorMat = film(tex(fc, renderer)); achterMat = film(tex(bc, renderer))
    sealMat = new THREE.MeshPhysicalMaterial({ map: tex(kc, renderer), roughness: .4, clearcoat: .5, transparent: true, alphaTest: .5, side: THREE.DoubleSide })
  }
  await textures()
  const voor = new THREE.Mesh(pillow(1), voorMat), achter = new THREE.Mesh(pillow(-1), achterMat)
  achter.rotation.y = Math.PI; achter.geometry = pillow(1)
  for (const m of [voor, achter]) { m.castShadow = m.receiveShadow = true; zak.add(m) }
  const sealG = new THREE.PlaneGeometry(BW * .99, .2)
  const sealT = new THREE.Mesh(sealG, sealMat), sealB = new THREE.Mesh(sealG, sealMat)
  sealT.position.y = BH / 2 + .07; sealB.position.y = -BH / 2 - .07; sealB.rotation.z = Math.PI; sealT.castShadow = sealB.castShadow = true; zak.add(sealT, sealB)
  const kleed = () => { voor.material = voorMat; achter.material = achterMat; sealT.material = sealB.material = sealMat }

  // kruimels
  const kruimGeo = new THREE.DodecahedronGeometry(1, 0), kruimMat = [0xd9a45a, 0xc58a43, 0xe8bd76].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 }))
  let kruimels = []
  function strooi() {
    const v = new THREE.Vector3(0, BH / 2 + .1, 0); zak.localToWorld(v)
    for (let i = 0; i < 16; i++) {
      const s = .018 + Math.random() * .035, m = new THREE.Mesh(kruimGeo, kruimMat[i % 3]); m.scale.set(s, s * (.6 + Math.random() * .4), s * (.7 + Math.random() * .5))
      m.position.set(v.x + (Math.random() - .5) * .9, v.y, v.z + (Math.random() - .5) * .3); m.rotation.set(Math.random() * 6, Math.random() * 6, 0); m.castShadow = true; scene.add(m)
      kruimels.push({ m, v: new THREE.Vector3((Math.random() - .5) * 1.2, -Math.random() * .5, (Math.random() - .3) * 1.1), w: (Math.random() - .5) * 12, s })
    }
  }
  let toestand = 0, t0 = -9, gestrooid = 0, weg = -1, gebruikt = false, zoom = 0
  const camBasis = cam.position.clone(), kijkBasis = new THREE.Vector3(0, 1.55, 0), camDoel = new THREE.Vector3(), kijkDoel = new THREE.Vector3(), kijk = new THREE.Vector3()
  const st = sleepDraai(canvas, () => {
    const nu = performance.now() / 1000; if (nu - t0 < 1.2) return
    gebruikt = true; canvas.closest('figure').classList.add('gebruikt')
    toestand = toestand ? 0 : 1; t0 = nu; gestrooid = 0; onschrift(!!toestand); if (!toestand) weg = nu; start()
  })
  const start = lus(canvas, (dt, tijd) => {
    const p = tijd - t0
    let rz = 0, py = 0
    if (toestand) {
      if (p < .9) { const q = easeOut(p / .9); rz = q * Math.PI; py = Math.sin(q * Math.PI) * .5 + q * .35 }
      else { const q = p - .9; rz = Math.PI + Math.sin(q * 16) * .2 * Math.exp(-q * 1.6); py = .35 + Math.abs(Math.sin(q * 16)) * .08 * Math.exp(-q * 1.6) }
      if (p > .95 && gestrooid < 3 && p > .95 + gestrooid * .35) { strooi(); gestrooid++ }
    } else if (p < 1) { const q = easeOut(Math.min(1, p / .9)); rz = Math.PI * (1 - q); py = .35 * (1 - q) + Math.sin(q * Math.PI) * .3 }
    const fase = tijd % 3.6, hup = !gebruikt && !stil && fase < .5 ? Math.sin(fase / .5 * Math.PI) * .12 : 0
    zak.rotation.z = rz + (hup ? Math.sin(fase / .5 * Math.PI * 2) * .05 : 0); zak.position.y = BH / 2 + .14 + py + hup
    // na het strooien inzoomen op de omgekeerde tekst
    const zoomDoel = toestand && p > 2.5 ? 1 : 0; zoom += (zoomDoel - zoom) * Math.min(1, dt * 2.2); const z = zoom * zoom * (3 - 2 * zoom), los = 1 - z
    st.nu += (st.doel - st.nu) * .12; if (z > .01) st.doel *= .9
    zak.rotation.y = (st.nu + (stil ? 0 : Math.sin(tijd * .6) * .12)) * los; zak.rotation.x = stil ? 0 : Math.sin(tijd * .45) * .03 * los
    const tekstY = zak.position.y + BH / 2 - BH * .09
    camDoel.set(0, tekstY + .25, 4.1); kijkDoel.set(0, tekstY, 0)
    cam.position.lerpVectors(camBasis, camDoel, z); kijk.lerpVectors(kijkBasis, kijkDoel, z); cam.lookAt(kijk)
    for (const k of kruimels) {
      if (k.rust) continue
      k.v.y -= 9.8 * dt; k.m.position.addScaledVector(k.v, dt); k.m.rotation.x += k.w * dt; k.m.rotation.z += k.w * dt * .7
      if (k.m.position.y < k.s) { k.m.position.y = k.s; k.v.y *= -.32; k.v.x *= .6; k.v.z *= .6; k.w *= .5; if (Math.abs(k.v.y) < .25) { k.v.set(0, 0, 0); k.rust = 1 } }
    }
    if (weg > 0) { const f = Math.max(0, 1 - (tijd - weg) / .5); for (const k of kruimels) k.m.scale.multiplyScalar(f > 0 ? .9 : 0); if (!f) { kruimels.forEach(k => scene.remove(k.m)); kruimels = []; weg = -1 } }
    renderer.render(scene, cam)
  })
  addEventListener('stijlwissel', async () => { await textures(); kleed() })
}

// ---------- start ----------
await document.fonts.ready
const [d, z] = [document.querySelector('#doos3d'), document.querySelector('#zak3d')]
const onder = (el, a, b) => v => { el.closest('figure').querySelector('figcaption span').textContent = v ? b : a }
try {
  await taartdoos(d, onder(d, 'Tik om hem open te doen · sleep om te draaien', 'Tik om hem dicht te doen'))
  await koekzakje(z, onder(z, 'Tik om hem om te draaien · sleep om te draaien', 'Tik om hem terug te zetten'))
  document.querySelector('.pak').classList.add('klaar')
} catch (e) { console.error(e); document.querySelector('.pak').classList.add('mislukt') }
