import { THREE, makeKit, HUES, INK_HEX, clamp01 } from './kit.js';
import { DEFAULTS, solveCircuit } from './math.js';
import { LESSONS } from './lessons.js';

const canvas = document.getElementById('gl');
const kit = makeKit(canvas);
const { scene, camera, controls, renderer, part, ghost, toon, M, lineMat, inkRing, markLine } = kit;

// Inkworks phase materials (flat 3-step toon, zero env map)
const P_MAT = {
  blue: toon(HUES.blue),
  ochre: toon(HUES.ochre),
  red: toon(HUES.red),
  grey: toon(HUES.grey),
  copper: M.copper,
  glass: M.glass,
  steel: M.steel,
  alloy: M.alloy,
  foam: toon('#f4b4a8'),
};

const state = {
  lessonIdx: 0,
  phaseIdx: 0,
  playing: true,
  slow: 1,
  theta: 0,
  showLabels: true,
  layout: 'sheet',
  params: { ...DEFAULTS },
  audioTour: false,
  quizIdx: 0,
  quizAnswered: 0,
  quizCorrect: 0,
};

const roots = {};
let activeCallouts = [];
let transcriptSegs = [];
const tmpVec = new THREE.Vector3();

// Helper: Inkworks arrow along +X inside a group
function makeArrow(len, colorMat, radius = 0.09) {
  const g = new THREE.Group();
  const safe = Math.max(0.28, len);
  const head = Math.min(0.42, safe * 0.28);
  const shaft = Math.max(0.08, safe - head);

  const sGeo = new THREE.CylinderGeometry(radius, radius, shaft, 18);
  sGeo.rotateZ(-Math.PI / 2);
  sGeo.translate(shaft / 2, 0, 0);
  g.add(part(sGeo, colorMat));

  const hGeo = new THREE.ConeGeometry(radius * 2.1, head, 20);
  hGeo.rotateZ(-Math.PI / 2);
  hGeo.translate(shaft + head / 2, 0, 0);
  g.add(part(hGeo, colorMat));
  return g;
}

// Helper: Resistor, Inductor, Capacitor toon models
function makeResistor() {
  const g = new THREE.Group();
  const lead = new THREE.CylinderGeometry(0.04, 0.04, 1.8, 12);
  lead.rotateZ(Math.PI / 2);
  g.add(part(lead, P_MAT.steel, { edges: 0 }));
  const body = new THREE.CylinderGeometry(0.22, 0.22, 0.92, 18);
  body.rotateZ(Math.PI / 2);
  g.add(part(body, P_MAT.blue));
  [-0.25, 0, 0.25].forEach((x) => {
    const r = inkRing(0.23, 0);
    r.rotation.z = Math.PI / 2;
    r.position.x = x;
    g.add(r);
  });
  return g;
}

function makeInductor() {
  const g = new THREE.Group();
  const lead = new THREE.CylinderGeometry(0.04, 0.04, 1.8, 10);
  lead.rotateZ(Math.PI / 2);
  g.add(part(lead, P_MAT.steel, { edges: 0 }));
  const pts = [];
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const a = t * 5 * Math.PI * 2;
    pts.push(new THREE.Vector3(-0.62 + t * 1.24, Math.sin(a) * 0.23, Math.cos(a) * 0.23));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, 0.055, 8, false);
  g.add(part(geo, P_MAT.copper, { edges: 45 }));
  return g;
}

function makeCapacitor() {
  const g = new THREE.Group();
  const l1 = new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10); l1.rotateZ(Math.PI / 2); l1.translate(-0.5, 0, 0);
  const l2 = new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10); l2.rotateZ(Math.PI / 2); l2.translate(0.5, 0, 0);
  g.add(part(l1, P_MAT.steel, { edges: 0 }), part(l2, P_MAT.steel, { edges: 0 }));
  [-0.12, 0.12].forEach((x) => {
    const p = new THREE.BoxGeometry(0.08, 0.82, 0.56);
    const mesh = part(p, P_MAT.glass, { outline: false });
    mesh.position.x = x;
    g.add(mesh);
  });
  return g;
}

function makeTriangleMesh(base, height, depth = 0.5, mat = P_MAT.alloy) {
  const safeH = Math.abs(height) < 0.08 ? (height >= 0 ? 0.08 : -0.08) : height;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(base, 0);
  shape.lineTo(base, safeH);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return part(geo, mat, { edges: 25 });
}

function makeEngravedCard(text, sub, hue) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = hue; ctx.lineWidth = 14; ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = '#161b26'; ctx.font = '700 100px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 112);
  ctx.fillStyle = hue; ctx.font = '600 30px monospace';
  ctx.fillText(sub, 256, 192);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tex });
}

// =========================================================================
// BUILD ALL 5 INTERACTIVE 3D ASSEMBLIES
// =========================================================================
function buildLessons() {
  // ---- LESSON 1: AC & j-OPERATOR ----
  {
    const g = new THREE.Group();
    const dcA = part(new THREE.BoxGeometry(1.4, 0.5, 0.6), P_MAT.blue);
    const dcB = part(new THREE.BoxGeometry(2.1, 0.5, 0.6), P_MAT.ochre);
    dcA.position.set(-1.3, -1.35, 0.8);
    dcB.position.set(1.1, -1.35, 0.8);
    g.add(dcA, dcB);

    const axes = new THREE.Group();
    const axX = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.6, 0, 0), new THREE.Vector3(2.6, 0, 0)]);
    const axY = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -2.0, 0), new THREE.Vector3(0, 2.2, 0)]);
    axes.add(new THREE.Line(axX, lineMat), new THREE.Line(axY, lineMat));
    const circle = inkRing(1.85, 0); circle.rotation.x = Math.PI / 2;
    axes.add(circle);
    g.add(axes);

    const arrow = makeArrow(1.85, P_MAT.red, 0.085);
    arrow.add(markLine(0.32, 1.82));
    g.add(arrow);

    const waveGrp = new THREE.Group();
    waveGrp.position.set(0, 0.1, -1.0);
    g.add(waveGrp);
    let wave1 = null, wave2 = null;

    roots.ac_j = {
      group: g,
      cam: [5.4, 3.2, 10.2],
      target: [0, -0.15, 0],
      update(theta, _m, phase) {
        const slide = phase === 0 ? Math.min(1, theta / 60) : 1;
        dcA.position.x = -1.6 + slide * 0.9;
        dcB.position.x = 1.6 - slide * 0.55;
        dcA.visible = dcB.visible = phase <= 1;

        let ang = 0;
        if (phase === 2) ang = (Math.PI / 2) * clamp01((theta - 180) / 70);
        else if (phase === 3) ang = Math.PI / 2 + (Math.PI / 2) * clamp01((theta - 270) / 70);
        else if (phase === 1) ang = (theta * 0.015) % (Math.PI * 0.5);
        arrow.rotation.z = ang;

        if (wave1) { waveGrp.remove(wave1); wave1.traverse((o) => o.geometry?.dispose()); }
        if (wave2) { waveGrp.remove(wave2); wave2.traverse((o) => o.geometry?.dispose()); }
        const pts1 = [], pts2 = [];
        const off = theta * 0.03;
        for (let i = 0; i <= 50; i++) {
          const u = i / 50;
          pts1.push(new THREE.Vector3(-2.6 + u * 5.2, Math.sin(u * Math.PI * 2.5 - off) * 0.85, 0.2));
          pts2.push(new THREE.Vector3(-2.6 + u * 5.2, Math.sin(u * Math.PI * 2.5 - off - Math.PI * 0.45) * 0.85, -0.2));
        }
        wave1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts1), new THREE.LineBasicMaterial({ color: HUES.ochre }));
        wave2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), new THREE.LineBasicMaterial({ color: HUES.blue }));
        waveGrp.add(wave1, wave2);
      },
      callouts: [
        { n: 1, name: '+R Axis (Real)', at: (v) => v.set(2.4, 0, 0) },
        { n: 2, name: '+j Axis (+90°)', at: (v) => v.set(0, 2.0, 0) },
        { n: 3, name: 'Rotating Phasor', at: (v) => v.set(Math.cos(arrow.rotation.z) * 1.4, Math.sin(arrow.rotation.z) * 1.4, 0) },
        { n: 4, name: 'Phase Gap φ', at: (v) => v.set(1.2, 0.75, -1.0) },
      ],
    };
    scene.add(g);
  }

  // ---- LESSON 2: SERIES RLC & IMPEDANCE TRIANGLE ----
  {
    const g = new THREE.Group();
    const basePlate = part(new THREE.BoxGeometry(5.8, 0.14, 1.35), P_MAT.alloy);
    basePlate.position.set(0, -1.4, 0.9);
    const res = makeResistor(); res.position.set(-1.9, -1.0, 0.9);
    const ind = makeInductor(); ind.position.set(0, -1.0, 0.9);
    const cap = makeCapacitor(); cap.position.set(1.9, -1.0, 0.9);
    g.add(basePlate, res, ind, cap);

    const triGrp = new THREE.Group();
    triGrp.position.set(-1.3, 0.25, -0.2);
    g.add(triGrp);
    let triMesh = null;
    const iVec = makeArrow(2.1, P_MAT.blue, 0.065); iVec.position.set(0, 0, 0.35);
    const vVec = makeArrow(2.5, P_MAT.ochre, 0.075); vVec.position.set(0, 0, 0.4);
    triGrp.add(iVec, vVec);

    roots.series_rlc = {
      group: g,
      cam: [4.2, 2.6, 8.2],
      target: [0, -0.1, 0.2],
      update(_theta, s) {
        const bw = Math.min(2.6, 0.9 + (s.R / 40) * 1.7);
        const h = clamp01(Math.abs(s.Xnet) / 45) * 1.85 * Math.sign(s.Xnet || 1);
        if (triMesh) { triGrp.remove(triMesh); triMesh.traverse((o) => o.geometry?.dispose()); }
        triMesh = makeTriangleMesh(bw, h, 0.48, s.Xnet >= 0 ? P_MAT.ochre : P_MAT.blue);
        triGrp.add(triMesh);
        vVec.rotation.z = Math.atan2(h, bw);
        vVec.scale.set(Math.hypot(bw, h) / 2.5, 1, 1);
        iVec.scale.set(bw / 2.1, 1, 1);
      },
      callouts: [
        { n: 1, name: 'Resistor (R)', at: (v) => v.set(-1.9, -0.78, 0.9) },
        { n: 2, name: 'Inductor (L)', at: (v) => v.set(0, -0.75, 0.9) },
        { n: 3, name: 'Capacitor (C)', at: (v) => v.set(1.9, -0.62, 0.9) },
        { n: 4, name: 'Impedance Z', at: (v) => v.set(-0.2, 0.9, -0.2) },
      ],
    };
    scene.add(g);
  }

  // ---- LESSON 3: POWER TRIANGLE & COLD DRINK BEAKER ----
  {
    const g = new THREE.Group();
    const triGrp = new THREE.Group();
    triGrp.position.set(-2.7, -0.7, 0);
    g.add(triGrp);
    let triMesh = null;

    // Translucent Glass Beaker
    const beakerGrp = new THREE.Group();
    beakerGrp.position.set(1.35, -1.45, 0.2);
    const glassShell = ghost(new THREE.CylinderGeometry(0.92, 0.92, 3.0, 28, 1, true));
    glassShell.position.y = 1.5;
    beakerGrp.add(glassShell, inkRing(0.92, 3.0), inkRing(0.92, 0.02));
    const liq = part(new THREE.CylinderGeometry(0.84, 0.84, 1, 24), P_MAT.blue, { edges: 0 });
    const foam = part(new THREE.CylinderGeometry(0.85, 0.85, 1, 24), P_MAT.foam, { edges: 0 });
    beakerGrp.add(liq, foam);
    g.add(beakerGrp);

    roots.power_beaker = {
      group: g,
      cam: [3.6, 2.5, 8.6],
      target: [-0.2, 0.0, 0],
      update(_theta, s) {
        const pf = s.pf;
        const pH = Math.max(0.25, pf * 2.45);
        const qH = Math.max(0.06, Math.sqrt(Math.max(0, 1 - pf * pf)) * 1.45);
        liq.scale.set(1, pH, 1); liq.position.y = pH / 2 + 0.03;
        foam.scale.set(1, qH, 1); foam.position.y = pH + qH / 2 + 0.03;

        if (triMesh) { triGrp.remove(triMesh); triMesh.traverse((o) => o.geometry?.dispose()); }
        triMesh = makeTriangleMesh(Math.max(0.8, pf * 2.5), qH * 1.15, 0.55, P_MAT.alloy);
        triGrp.add(triMesh);
      },
      callouts: [
        { n: 1, name: 'P · Liquid (kW)', at: (v) => v.set(1.35, -0.4, 0.9) },
        { n: 2, name: 'Q · Foam (kVAR)', at: (v) => v.set(1.35, 1.1, 0.9) },
        { n: 3, name: 'S · Full Glass (kVA)', at: (v) => v.set(2.28, 1.55, 0.2) },
        { n: 4, name: 'Power Triangle', at: (v) => v.set(-1.5, 0.2, 0) },
      ],
    };
    scene.add(g);
  }

  // ---- LESSON 4: PARALLEL LADDER & ADMITTANCE Y ----
  {
    const g = new THREE.Group();
    const busTop = part(new THREE.BoxGeometry(4.2, 0.14, 0.26), P_MAT.ochre); busTop.position.set(-1.2, 1.15, -0.2);
    const busBot = part(new THREE.BoxGeometry(4.2, 0.14, 0.26), P_MAT.steel); busBot.position.set(-1.2, -1.15, -0.2);
    const r = makeResistor(); r.position.set(-2.5, 0, -0.2); r.rotation.z = Math.PI / 2;
    const l = makeInductor(); l.position.set(-1.2, 0, -0.2); l.rotation.z = Math.PI / 2;
    const c = makeCapacitor(); c.position.set(0.1, 0, -0.2); c.rotation.z = Math.PI / 2;
    g.add(busTop, busBot, r, l, c);

    // Flipping Z <-> 1/Z = Y medallion
    const flipGrp = new THREE.Group();
    flipGrp.position.set(1.85, 0.3, 0.35);
    flipGrp.add(part(new THREE.BoxGeometry(1.9, 0.96, 0.2), P_MAT.alloy));
    const fZ = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 0.9), makeEngravedCard('Z', 'IMPEDANCE Ω', HUES.ochre));
    fZ.position.z = 0.106;
    const fY = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 0.9), makeEngravedCard('1/Z = Y', 'SIEMENS [S]', HUES.blue));
    fY.position.z = -0.106; fY.rotation.x = Math.PI;
    flipGrp.add(fZ, fY);
    g.add(flipGrp);

    roots.parallel_y = {
      group: g,
      cam: [4.0, 2.2, 8.2],
      target: [0, 0.0, 0],
      update(_theta, _s, phase) {
        const flipped = phase >= 1 ? 1 : 0;
        flipGrp.rotation.x += (flipped * Math.PI - flipGrp.rotation.x) * 0.12;
      },
      callouts: [
        { n: 1, name: 'Shared Busbar V', at: (v) => v.set(-1.2, 1.2, -0.2) },
        { n: 2, name: 'Branch R (G)', at: (v) => v.set(-2.5, 0, -0.2) },
        { n: 3, name: 'Branch L (−B_L)', at: (v) => v.set(-1.2, 0, -0.2) },
        { n: 4, name: '1/Z = Y Flip', at: (v) => v.set(1.85, 0.85, 0.35) },
      ],
    };
    scene.add(g);
  }

  // ---- LESSON 5: SERIES vs PARALLEL RESONANCE ----
  {
    const g = new THREE.Group();
    const plateS = part(new THREE.BoxGeometry(3.8, 0.1, 1.4), P_MAT.alloy); plateS.position.set(-2.2, -1.0, 0);
    const plateP = part(new THREE.BoxGeometry(3.8, 0.1, 1.4), P_MAT.alloy); plateP.position.set(2.2, -1.0, 0);
    g.add(plateS, plateP);

    const curveHolder = new THREE.Group();
    g.add(curveHolder);
    const beadS = part(new THREE.SphereGeometry(0.14, 16, 16), P_MAT.blue);
    const beadP = part(new THREE.SphereGeometry(0.14, 16, 16), P_MAT.red);
    g.add(beadS, beadP);

    let lastSig = '';
    const fMin = 15, fMax = 110;
    const xOf = (f, cx) => cx + ((f - fMin) / (fMax - fMin) - 0.5) * 3.4;

    roots.resonance = {
      group: g,
      cam: [0, 3.2, 13.0],
      target: [0, 0.05, 0],
      update(_theta, s) {
        const sig = `${s.R}|${s.L}|${s.C}`;
        if (sig !== lastSig) {
          lastSig = sig;
          while (curveHolder.children.length) {
            const ch = curveHolder.children.pop();
            ch.traverse((o) => o.geometry?.dispose());
          }
          const ptsS = [], ptsP = [];
          const iPeak = Math.max(0.01, s.V / s.R);
          const qNorm = Math.max(1.5, Math.min(8, s.qSeries));
          for (let i = 0; i <= 60; i++) {
            const fi = fMin + (i / 60) * (fMax - fMin);
            const si = solveCircuit({ ...state.params, f: fi });
            ptsS.push(new THREE.Vector3(xOf(fi, -2.2), -0.92 + (si.I / iPeak) * 2.2, 0));
            const bell = 1 / Math.sqrt(1 + (((fi - s.fr) / (s.fr / (qNorm * 1.4)))) ** 2);
            const parNorm = 1 - bell * 0.85;
            ptsP.push(new THREE.Vector3(xOf(fi, 2.2), -0.92 + parNorm * 2.1, 0));
          }
          curveHolder.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsS), 60, 0.055, 8, false), P_MAT.blue, { edges: 0 }));
          curveHolder.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsP), 60, 0.055, 8, false), P_MAT.red, { edges: 0 }));

          // 0.707 half-power horizontal rule on series plate
          const y707 = -0.92 + 0.707 * 2.2;
          const hpLine = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.9, y707, 0), new THREE.Vector3(-0.5, y707, 0)]);
          curveHolder.add(new THREE.Line(hpLine, new THREE.LineDashedMaterial({ color: INK_HEX, dashSize: 0.1, gapSize: 0.08 })));
        }

        const iPeak = Math.max(0.01, s.V / s.R);
        const qNorm = Math.max(1.5, Math.min(8, s.qSeries));
        const bellCur = 1 / Math.sqrt(1 + (((s.f - s.fr) / (s.fr / (qNorm * 1.4)))) ** 2);
        const parNormCur = 1 - bellCur * 0.85;
        beadS.position.set(xOf(s.f, -2.2), -0.92 + (s.I / iPeak) * 2.2, 0);
        beadP.position.set(xOf(s.f, 2.2), -0.92 + parNormCur * 2.1, 0);
      },
      callouts: [
        { n: 1, name: 'Series Peak (Acceptor)', at: (v) => v.copy(beadS.position) },
        { n: 2, name: '0.707 I_max Line', at: (v) => v.set(-3.4, -0.92 + 0.707 * 2.2, 0) },
        { n: 3, name: 'Parallel Dip (Rejector)', at: (v) => v.copy(beadP.position) },
      ],
    };
    scene.add(g);
  }
}

// =========================================================================
// UI WIRING: TABS, PHASES, GAUGE, CHART, CALLOUTS, QUIZ, AUDIO TOUR
// =========================================================================
function setLesson(idx, jumpPhase = 0) {
  state.lessonIdx = idx;
  state.phaseIdx = jumpPhase;
  const lesson = LESSONS[idx];

  Object.entries(roots).forEach(([k, obj]) => { obj.group.visible = k === lesson.id; });
  activeCallouts = roots[lesson.id].callouts;
  const [cx, cy, cz] = roots[lesson.id].cam;
  camera.position.set(cx, cy, cz);
  const [tx, ty, tz] = roots[lesson.id].target;
  controls.target.set(tx, ty, tz);
  controls.update();

  document.getElementById('fig-tag').textContent = lesson.fig;
  document.getElementById('fig-cap').textContent = lesson.caption;
  document.getElementById('headline').innerHTML = lesson.title;
  document.getElementById('lede').textContent = lesson.lede;
  document.getElementById('chart-label').textContent = lesson.chartLabel;

  document.querySelectorAll('.lesson-tab').forEach((b, i) => b.classList.toggle('on', i === idx));
  renderPhaseUI();
}

function renderPhaseUI() {
  const lesson = LESSONS[state.lessonIdx];
  const ph = lesson.phases[state.phaseIdx] || lesson.phases[0];
  document.getElementById('phase-num').textContent = String(state.phaseIdx + 1).padStart(2, '0');
  document.getElementById('phase-num').style.color = ph.color;
  document.getElementById('phase-name').textContent = ph.name;
  document.getElementById('phase-nick').textContent = ph.nick;
  document.getElementById('phase-text').textContent = ph.text;
  document.getElementById('why-text').textContent = ph.why;
  document.getElementById('phase-chip').textContent = `${ph.name} · ${ph.nick}`;
  document.getElementById('phase-chip').style.background = ph.color;

  const list = document.getElementById('phase-list');
  list.innerHTML = '';
  lesson.phases.forEach((p, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `phase-item ${i === state.phaseIdx ? 'on' : ''}`;
    btn.innerHTML = `<span><span class="phase-dot" style="background:${p.color}"></span>${p.name}</span><span>${p.nick}</span>`;
    btn.onclick = () => { state.phaseIdx = i; renderPhaseUI(); };
    list.appendChild(btn);
  });
}

let activeTheme = 'field-guide';
function getPalette() {
  return activeTheme === 'cyber'
    ? { ink: '#f4f4f5', rule: 'rgba(255,255,255,0.22)', muted: '#a1a1aa', series: '#38bdf8', parallel: '#ff7a33', accent: '#f59e0b', leader: '#e2e8f0' }
    : { ink: '#0b2545', rule: 'rgba(11,37,69,0.25)', muted: '#475569', series: '#1e5b88', parallel: '#d75c2a', accent: '#b45309', leader: '#0b2545' };
}
function applyTheme(mode) {
  activeTheme = mode === 'cyber' ? 'cyber' : 'field-guide';
  document.body.dataset.theme = activeTheme;
  if (typeof kit.setTheme === 'function') kit.setTheme(activeTheme);
}

function drawGauge(pf, isResonant) {
  const pal = getPalette();
  const svg = document.getElementById('gauge-svg');
  const cx = 110, cy = 96, r = 74;
  const ang = Math.PI - clamp01(pf) * Math.PI;
  const nx = cx + Math.cos(ang) * (r - 12);
  const ny = cy - Math.sin(ang) * (r - 12);
  svg.innerHTML = `
    <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${pal.rule}" stroke-width="10"/>
    <path d="M ${cx + r * 0.65} ${cy - r * 0.76} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${pal.series}" stroke-width="10" opacity="0.65"/>
    <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${isResonant ? pal.parallel : pal.ink}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="${pal.ink}"/>
  `;
  document.getElementById('gauge-val').textContent = pf.toFixed(2);
}

function renderReadouts(s) {
  const items = [
    ['fᵣ (Resonance)', `${s.fr.toFixed(2)} Hz`, s.isResonant ? 'hot' : ''],
    ['X_L / X_C', `${s.XL.toFixed(1)} / ${s.XC.toFixed(1)} Ω`, ''],
    ['Series |Z|', `${s.Z.toFixed(2)} Ω`, 'on'],
    ['Angle θ', `${s.thetaDeg.toFixed(1)}°`, ''],
    ['Series I', `${s.I.toFixed(2)} A`, s.isResonant ? 'hot' : ''],
    ['Bandwidth / Q', `${s.bw.toFixed(1)}Hz · Q${s.qSeries.toFixed(2)}`, ''],
    ['Active P / App S', `${(s.P / 1000).toFixed(2)} / ${(s.S / 1000).toFixed(2)} k`, 'on'],
    ['Admittance Y', `${(s.Y * 1000).toFixed(1)} mS`, ''],
  ];
  document.getElementById('readouts').innerHTML = items.map(([k, v, cls]) =>
    `<div class="ro"><div class="ro-k">${k}</div><div class="ro-v ${cls}">${v}</div></div>`
  ).join('');
}

function drawChart(s) {
  const ch = document.getElementById('chart-canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = ch.clientWidth || 600, h = ch.clientHeight || 112;
  if (ch.width !== w * dpr || ch.height !== h * dpr) { ch.width = w * dpr; ch.height = h * dpr; }
  const ctx = ch.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const fMin = 15, fMax = 110;
  const px = (f) => 36 + ((f - fMin) / (fMax - fMin)) * (w - 54);
  const iPeak = Math.max(0.01, s.V / s.R);

  const pal = getPalette();

  // Baseline grid
  ctx.strokeStyle = pal.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(36, h - 22); ctx.lineTo(w - 18, h - 22); ctx.stroke();

  // Resonance line f_r
  const rx = px(s.fr);
  ctx.setLineDash([4, 4]); ctx.strokeStyle = pal.ink;
  ctx.beginPath(); ctx.moveTo(rx, 8); ctx.lineTo(rx, h - 22); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = pal.ink; ctx.font = '600 10px monospace';
  ctx.fillText(`fᵣ ${s.fr.toFixed(1)}Hz`, Math.min(w - 92, Math.max(40, rx + 4)), 16);

  // Series current curve
  ctx.strokeStyle = pal.series; ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const fi = fMin + (i / 120) * (fMax - fMin);
    const si = solveCircuit({ ...state.params, f: fi });
    const y = (h - 22) - (si.I / iPeak) * (h - 36);
    if (i === 0) ctx.moveTo(px(fi), y); else ctx.lineTo(px(fi), y);
  }
  ctx.stroke();

  // Parallel tank current curve (true rejector dip at fᵣ)
  const qNorm = Math.max(1.5, Math.min(8, s.qSeries));
  ctx.strokeStyle = pal.parallel; ctx.lineWidth = 2.0;
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const fi = fMin + (i / 120) * (fMax - fMin);
    const bell = 1 / Math.sqrt(1 + (((fi - s.fr) / (s.fr / (qNorm * 1.4)))) ** 2);
    const parNorm = 1 - bell * 0.85;
    const y = (h - 22) - parNorm * (h - 36);
    if (i === 0) ctx.moveTo(px(fi), y); else ctx.lineTo(px(fi), y);
  }
  ctx.stroke();

  // Playhead cursor at current f
  const fx = px(state.params.f);
  ctx.strokeStyle = pal.accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(fx, 4); ctx.lineTo(fx, h - 22); ctx.stroke();
  ctx.fillStyle = pal.accent; ctx.beginPath(); ctx.arc(fx, (h - 22) - (s.I / iPeak) * (h - 36), 4, 0, Math.PI * 2); ctx.fill();

  // Axis ticks
  ctx.fillStyle = pal.muted; ctx.font = '10px monospace';
  [15, 35, 50, 70, 90, 110].forEach((ft) => ctx.fillText(`${ft}`, px(ft) - 6, h - 7));
  document.getElementById('chart-key').innerHTML =
    `<span style="color:${pal.series}">● Series I</span><span style="color:${pal.parallel}">● Parallel I</span><span style="color:${pal.accent}">│ f=${state.params.f}Hz</span>`;
}

function updateCallouts() {
  const wrap = document.getElementById('stage-wrap');
  const svg = document.getElementById('leaders');
  const holder = document.getElementById('callouts');
  if (!state.showLabels) { svg.innerHTML = ''; holder.innerHTML = ''; return; }
  const w = wrap.clientWidth, h = wrap.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  const left = [], right = [];
  activeCallouts.forEach((c) => {
    c.at(tmpVec);
    const p = tmpVec.clone().project(camera);
    const sx = (p.x * 0.5 + 0.5) * w;
    const sy = (-p.y * 0.5 + 0.5) * h;
    (sx < w / 2 ? left : right).push({ c, sx, sy });
  });

  const place = (arr, side) => {
    arr.sort((a, b) => a.sy - b.sy);
    let lastY = 48;
    return arr.map((it) => {
      const ly = Math.max(lastY, Math.min(h - 68, it.sy - 11));
      lastY = ly + 30;
      const lx = side === 'left' ? 14 : w - 168;
      return { ...it, lx, ly, side };
    });
  };
  const pal = getPalette();
  const all = [...place(left, 'left'), ...place(right, 'right')];
  svg.innerHTML = all.map((a) => {
    const ax = a.side === 'left' ? a.lx + 152 : a.lx;
    return `<line x1="${ax}" y1="${a.ly + 11}" x2="${a.sx.toFixed(1)}" y2="${a.sy.toFixed(1)}" stroke="${pal.leader}" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/><circle cx="${a.sx.toFixed(1)}" cy="${a.sy.toFixed(1)}" r="3" fill="${pal.leader}"/>`;
  }).join('');
  holder.innerHTML = all.map((a) =>
    `<div class="callout" style="left:${a.lx}px;top:${a.ly}px;width:152px"><span class="callout-n">${a.c.n}</span><span>${a.c.name}</span></div>`
  ).join('');
}

function syncControlsUI() {
  document.getElementById('val-freq').textContent = `${Number(state.params.f).toFixed(1)} Hz`;
  document.getElementById('val-r').textContent = `${state.params.R} Ω`;
  document.getElementById('val-l').textContent = `${state.params.L_mH} mH`;
  document.getElementById('val-c').textContent = `${state.params.C_uF} µF`;
  document.getElementById('sl-freq').value = state.params.f;
  document.getElementById('sl-r').value = state.params.R;
  document.getElementById('sl-l').value = state.params.L_mH;
  document.getElementById('sl-c').value = state.params.C_uF;
}

// Quiz drawer
function openQuiz() {
  state.quizIdx = 0;
  renderQuizQuestion();
  document.getElementById('quiz-modal').hidden = false;
}
function renderQuizQuestion() {
  const lesson = LESSONS[state.lessonIdx];
  const q = lesson.quiz[state.quizIdx % lesson.quiz.length];
  document.getElementById('quiz-lesson-label').textContent = `${lesson.fig} · ${lesson.short} · Question ${(state.quizIdx % lesson.quiz.length) + 1}/${lesson.quiz.length}`;
  document.getElementById('quiz-body').innerHTML = `
    <div class="quiz-q">${q.q}</div>
    <div class="quiz-opts">${q.opts.map((o, i) => `<button type="button" class="quiz-opt" data-i="${i}">${o}</button>`).join('')}</div>
    <div class="quiz-exp" id="quiz-exp" hidden>${q.exp}</div>
  `;
  document.querySelectorAll('.quiz-opt').forEach((btn) => {
    btn.onclick = () => {
      const pick = Number(btn.dataset.i);
      document.querySelectorAll('.quiz-opt').forEach((b, j) => {
        b.disabled = true;
        if (j === q.ans) b.classList.add('right');
        else if (j === pick) b.classList.add('wrong');
      });
      state.quizAnswered += 1;
      if (pick === q.ans) state.quizCorrect += 1;
      document.getElementById('quiz-score').textContent = `Score: ${state.quizCorrect} / ${state.quizAnswered}`;
      document.getElementById('quiz-exp').hidden = false;
    };
  });
}

// Audio Tour synced to Whisper timestamps
const audioEl = document.getElementById('lecture-audio');
function toggleAudioTour() {
  const dock = document.getElementById('audio-dock');
  const btn = document.getElementById('btn-audio-tour');
  state.audioTour = !state.audioTour;
  dock.hidden = !state.audioTour;
  btn.classList.toggle('active', state.audioTour);
  document.getElementById('audio-caption').hidden = !state.audioTour;
  if (state.audioTour) {
    audioEl.play().catch(() => {});
    document.getElementById('audio-toggle').textContent = 'Pause';
  } else {
    audioEl.pause();
  }
}

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Resize & Render loop
function resize() {
  const wrap = document.getElementById('stage-wrap');
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (w < 10 || h < 10) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

let lastMs = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastMs) / 1000);
  lastMs = now;
  if (state.playing) state.theta += (60 * dt) / state.slow;

  // Audio tour auto-sync
  if (state.audioTour && !audioEl.paused) {
    const t = audioEl.currentTime;
    document.getElementById('audio-seek').value = t;
    document.getElementById('audio-time').textContent = `${fmt(t)} / ${fmt(316.15)}`;
    const idx = LESSONS.findIndex((l) => t >= l.audioStart && t < l.audioEnd);
    if (idx !== -1 && idx !== state.lessonIdx) setLesson(idx, 0);
    const seg = transcriptSegs.find((sg) => t >= sg.start - 0.1 && t <= sg.end + 0.25);
    document.getElementById('audio-caption').textContent = seg ? seg.text : '';
  }

  const s = solveCircuit(state.params, state.lessonIdx === 3 ? 'parallel' : 'series');
  const lesson = LESSONS[state.lessonIdx];
  roots[lesson.id].update(state.theta, s, state.phaseIdx);

  controls.update();
  renderer.render(scene, camera);

  drawGauge(s.pf, s.isResonant);
  renderReadouts(s);
  drawChart(s);
  updateCallouts();

  document.getElementById('status-line').textContent = state.playing
    ? `Running at ${state.slow === 1 ? '1×' : `1/${state.slow}×`} speed · ${s.stateLabel}`
    : `Paused · ${s.stateLabel}`;

  requestAnimationFrame(tick);
}

// Init
function init() {
  buildLessons();
  const tabs = document.getElementById('lesson-tabs');
  LESSONS.forEach((l, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lesson-tab';
    b.textContent = l.short;
    b.onclick = () => setLesson(i, 0);
    tabs.appendChild(b);
  });

  ['sl-freq', 'sl-r', 'sl-l', 'sl-c'].forEach((id) => {
    const key = { 'sl-freq': 'f', 'sl-r': 'R', 'sl-l': 'L_mH', 'sl-c': 'C_uF' }[id];
    document.getElementById(id).addEventListener('input', (e) => {
      state.params[key] = Number(e.target.value);
      syncControlsUI();
    });
  });
  document.getElementById('btn-snap-res').onclick = () => {
    const s = solveCircuit(state.params);
    state.params.f = Math.round(Math.min(110, Math.max(15, s.fr)) * 2) / 2;
    syncControlsUI();
  };
  document.getElementById('btn-reset-rlc').onclick = () => {
    state.params = { ...DEFAULTS };
    syncControlsUI();
  };
  document.querySelectorAll('#speed-seg button').forEach((b) => {
    b.onclick = () => {
      state.slow = Number(b.dataset.speed);
      document.querySelectorAll('#speed-seg button').forEach((x) => x.classList.toggle('on', x === b));
    };
  });
  document.getElementById('chk-labels').onchange = (e) => { state.showLabels = e.target.checked; };
  document.getElementById('chk-orbit').onchange = (e) => { controls.autoRotate = e.target.checked; };
  document.getElementById('btn-play').onclick = () => {
    state.playing = !state.playing;
    document.getElementById('btn-play').textContent = state.playing ? '❚❚' : '▶';
  };
  document.getElementById('btn-prev').onclick = () => {
    state.phaseIdx = (state.phaseIdx + 3) % 4;
    renderPhaseUI();
  };
  document.getElementById('btn-next').onclick = () => {
    state.phaseIdx = (state.phaseIdx + 1) % 4;
    renderPhaseUI();
  };
  document.getElementById('btn-layout').onclick = () => {
    state.layout = state.layout === 'sheet' ? 'figure' : 'sheet';
    document.body.dataset.layout = state.layout;
    document.getElementById('btn-layout').textContent = state.layout === 'sheet' ? 'Figure' : 'Sheet';
    setTimeout(resize, 30);
  };
  document.getElementById('btn-audio-tour').onclick = toggleAudioTour;
  document.getElementById('audio-close').onclick = toggleAudioTour;
  document.getElementById('audio-toggle').onclick = () => {
    if (audioEl.paused) { audioEl.play(); document.getElementById('audio-toggle').textContent = 'Pause'; }
    else { audioEl.pause(); document.getElementById('audio-toggle').textContent = 'Play'; }
  };
  document.getElementById('audio-seek').oninput = (e) => { audioEl.currentTime = Number(e.target.value); };

  document.getElementById('btn-quiz').onclick = openQuiz;
  document.getElementById('quiz-close').onclick = () => { document.getElementById('quiz-modal').hidden = true; };
  document.getElementById('quiz-next').onclick = () => { state.quizIdx += 1; renderQuizQuestion(); };

  // Scrub frequency directly on the bottom Block C chart
  const chart = document.getElementById('chart-canvas');
  let scrubbing = false;
  const scrubTo = (ev) => {
    const rect = chart.getBoundingClientRect();
    const x = clamp01((ev.clientX - rect.left - 36) / Math.max(1, rect.width - 54));
    state.params.f = Math.round((15 + x * 95) * 2) / 2;
    syncControlsUI();
  };
  chart.addEventListener('pointerdown', (e) => { scrubbing = true; scrubTo(e); });
  window.addEventListener('pointermove', (e) => { if (scrubbing) scrubTo(e); });
  window.addEventListener('pointerup', () => { scrubbing = false; });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); document.getElementById('btn-play').click(); }
    if (e.code === 'ArrowRight') document.getElementById('btn-next').click();
    if (e.code === 'ArrowLeft') document.getElementById('btn-prev').click();
  });
  window.addEventListener('resize', resize);

  fetch('assets/transcript.json').then((r) => r.json()).then((d) => { transcriptSegs = d.segments || []; }).catch(() => {});

  const params = new URLSearchParams(location.search);
  const urlLayout = params.get('layout');
  if (urlLayout === 'figure' || urlLayout === 'sheet') {
    state.layout = urlLayout;
    document.body.dataset.layout = urlLayout;
    document.getElementById('btn-layout').textContent = urlLayout === 'sheet' ? 'Figure' : 'Sheet';
  }
  applyTheme(params.get('theme') === 'cyber' ? 'cyber' : 'field-guide');

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin) return;
    const data = event.data;
    if (data && data.type === 'technhit-theme' && (data.theme === 'cyber' || data.theme === 'field-guide')) {
      applyTheme(data.theme);
    }
  });

  window.__lab = { state, setLesson, solveCircuit, kit, applyTheme };
  syncControlsUI();
  setLesson(0, 0);
  resize();
  requestAnimationFrame(tick);
}

init();
