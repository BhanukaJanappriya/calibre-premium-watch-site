(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Page controls ---------- */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // The exploded view sits inside the pinned scene, so its link scrolls to a point in the pin.
  document.querySelectorAll('a[href="#movement"]').forEach((a) => a.addEventListener('click', (e) => {
    if (calm.matches) return;
    e.preventDefault();
    const pin = $('.pin');
    scrollTo({ top: pin.offsetTop + (pin.offsetHeight - innerHeight) * .78 });
  }));

  // A photo that has not been added yet leaves the drawn finish behind it on show.
  document.querySelectorAll('.photo img').forEach((img) => {
    const hide = () => img.classList.add('missing');
    if (img.complete && !img.naturalWidth) hide();
    img.addEventListener('error', hide);
  });

  $('.visit').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    $('.visit p').textContent = 'This form is a demo, so nothing was sent.';
  });

  /* ---------- Winding ---------- */
  const turns = $('#turns'), crown = $('.winder__crown');
  const wind = () => {
    const n = +turns.value, h = Math.round(n * 2.4);
    $('#hours').textContent = h;
    $('#turnsOut').textContent = n;
    crown.style.setProperty('--turn', n * 22 + 'px');
    $('#until').textContent = h
      ? 'Runs until ' + new Date(Date.now() + h * 36e5).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
      : 'Stopped. Give the crown a turn.';
  };
  turns.addEventListener('input', wind);
  let grab = null;
  crown.addEventListener('pointerdown', (e) => { grab = { y: e.clientY, n: +turns.value }; crown.setPointerCapture(e.pointerId); });
  crown.addEventListener('pointermove', (e) => { if (grab) { turns.value = grab.n + (e.clientY - grab.y) / 11; wind(); } });
  ['pointerup', 'pointercancel'].forEach((t) => crown.addEventListener(t, () => { grab = null; }));
  wind();

  /* ---------- Clock text ---------- */
  const nowText = $('.now time');
  const showNow = () => { nowText.textContent = new Date().toLocaleTimeString('en-GB'); };
  showNow(); setInterval(showNow, 1000);

  /* ---------- 3D watch ---------- */
  const canvas = $('.watch');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch (err) { document.documentElement.classList.add('no-webgl'); return; }
  const T = THREE, PI = Math.PI;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, .1, 60);
  camera.position.z = 13;

  // Studio: a dark room with soft light panels. The metal only looks like metal because of these.
  {
    const room = new T.Scene();
    room.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x23282c, side: T.BackSide })));
    const panel = (x, y, z, w, h, power, tint = 0xffffff) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    };
    panel(0, 9, 3, 11, 3.5, 9);
    panel(-9, 2, 3, 2.4, 10, 7);
    panel(9, 0, 1, 1.4, 12, 6, 0xffe9c6);
    panel(3, -8, 5, 9, 1.4, 2.2, 0xbfd0ff);
    panel(-3, 4, 9, 4, 1.2, 5);
    panel(-1.5, 1.8, 9.6, 8, 5, 1.5);
    panel(-9, 1, -5, 7, 9, 1.5, 0xfff1dc);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, .025).texture;
  }
  const key = new T.DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 5, 7); scene.add(key);

  const metal = (color, roughness = .25, extra = {}) => new T.MeshStandardMaterial({ color, metalness: 1, roughness, ...extra });
  const steel = metal(0xc9ced0, .2), satin = metal(0xaab1b5, .42), brass = metal(0xd3a553, .27);
  const blued = metal(0x3f68ea, .22), ruby = new T.MeshStandardMaterial({ color: 0xc01540, roughness: .12, metalness: .1, emissive: 0x4a0012 });

  const draw = (size, paint) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    paint(c.getContext('2d'), size);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    t.center.set(.5, .5); t.rotation = PI / 2; return t; // the flat end of a cylinder is mapped a quarter turn round
  };
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const disc = (r, h, seg = 96) => new T.CylinderGeometry(r, r, h, seg).rotateX(PI / 2);
  const ring = (pts, seg = 160) => new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r, z)), seg).rotateX(PI / 2);

  // Layers from front to back. rest = position in the closed watch, open = position when apart.
  const names = ['crystal', 'bezel', 'hands', 'dial', 'train', 'plate', 'case'];
  const rest = [.31, .21, .2, .1, -.26, -.34, 0], open = [3.7, 2.65, 1.65, .6, -.75, -2.1, -3.5];
  const watch = new T.Group(), L = {};
  names.forEach((n) => { L[n] = new T.Group(); watch.add(L[n]); });
  scene.add(watch);

  // Crystal
  add(L.crystal, disc(1.7, .05), new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .02, transparent: true, opacity: .07, clearcoat: 1, envMapIntensity: .55, depthWrite: false }));
  const crystalRim = add(L.crystal, new T.TorusGeometry(1.7, .018, 10, 160), new T.MeshStandardMaterial({ color: 0xe8f2f5, roughness: .1, metalness: .4, transparent: true, opacity: 0 }));

  // Bezel and case, turned on a lathe
  add(L.bezel, ring([[1.7, -.06], [2, -.06], [1.98, 0], [1.86, .1], [1.74, .13], [1.7, .1], [1.7, -.06]]), steel);
  add(L.case, ring([[1.72, -.42], [1.9, -.42], [2.02, -.3], [2.05, -.1], [2.04, .1], [2, .14], [1.76, .14], [1.76, -.3], [1.72, -.42]]), satin);
  add(L.case, disc(1.78, .06), satin, 0, 0, -.4);
  const lug = new T.Shape();
  lug.moveTo(-.2, 0); lug.lineTo(.22, 0); lug.quadraticCurveTo(.2, .5, .1, .78); lug.quadraticCurveTo(0, .84, -.12, .78); lug.quadraticCurveTo(-.2, .4, -.2, 0);
  const lugGeo = new T.ExtrudeGeometry(lug, { depth: .26, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 16 });
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
    const m = add(L.case, lugGeo, satin, sx * 1.12, sy * 1.42, -.3);
    m.scale.set(sx, sy, 1);
    if (sx * sy < 0) { m.material = satin.clone(); m.material.side = T.DoubleSide; }
  });

  // Gears. Real tooth counts, so every pair stays in mesh as it turns.
  const M = .03;
  const gearGeo = (n, depth, spokes = 5) => {
    const r = n * M / 2, s = new T.Shape(), ro = r + M * .9, ri = r - M * 1.1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI, w = 2 * PI / n;
      [[-.3, ri], [-.14, ro], [.14, ro], [.3, ri]].forEach(([o, q], j) => {
        const x = Math.cos(a + o * w) * q, y = Math.sin(a + o * w) * q;
        i || j ? s.lineTo(x, y) : s.moveTo(x, y);
      });
    }
    s.closePath();
    if (spokes) for (let i = 0; i < spokes; i++) {
      const h = new T.Path(), a0 = (i / spokes) * 2 * PI + .13, a1 = ((i + 1) / spokes) * 2 * PI - .13;
      h.absarc(0, 0, r * .8, a0, a1, false); h.absarc(0, 0, r * .32, a1 - .12, a0 + .12, true); h.closePath(); s.holes.push(h);
    }
    return new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .005, bevelThickness: .006, bevelSegments: 1, curveSegments: 20 });
  };
  const arbors = [ // x, y, wheel teeth, pinion teeth, wheel height, pinion height
    [-.5, .712, 48, 0, .06, 0], [0, 0, 48, 10, .13, .06], [.815, .304, 44, 10, .2, .13], [.545, -.428, 40, 8, .06, .2], [-.12, -.62, 16, 7, .14, .06],
  ].map(([x, y, w, p, zw, zp], i) => {
    const g = new T.Group(); g.position.set(x, y, 0); L.train.add(g);
    add(g, gearGeo(w, .03, i ? 5 : 0), i === 4 ? steel : brass, 0, 0, zw);
    if (p) add(g, gearGeo(p, .06, 0), steel, 0, 0, zp - .015);
    add(g, disc(.035, .32, 20), steel, 0, 0, .13);
    if (!i) { add(g, disc(.5, .04), brass, 0, 0, .1); add(g, disc(.16, .05, 40), steel, 0, 0, .13); }
    return { g, x, y, w, p };
  });
  const turnTrain = (a) => {
    let th = a; arbors[0].g.rotation.z = th;
    for (let i = 1; i < arbors.length; i++) {
      const A = arbors[i - 1], B = arbors[i], al = Math.atan2(B.y - A.y, B.x - A.x);
      const u = (al - th) * A.w / (2 * PI);
      th = al + PI - (.5 - u) * 2 * PI / B.p;
      B.g.rotation.z = th;
    }
  };
  // Balance wheel with its hairspring
  const balance = new T.Group(); balance.position.set(-.85, -.74, .22); L.train.add(balance);
  add(balance, new T.TorusGeometry(.5, .038, 12, 100), brass);
  [0, PI / 2].forEach((r) => { add(balance, new T.BoxGeometry(1, .06, .03), brass).rotation.z = r; });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; const s = add(balance, disc(.028, .07, 14).rotateX(PI / 2).rotateZ(PI / 2 + a), steel, Math.cos(a) * .55, Math.sin(a) * .55, 0); s.castShadow = false; }
  const coil = []; for (let i = 0; i <= 260; i++) { const a = i / 260 * 2 * PI * 6, r = .06 + .27 * i / 260; coil.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, .05)); }
  const spring = add(balance, new T.TubeGeometry(new T.CatmullRomCurve3(coil), 420, .0065, 5), blued);
  add(balance, disc(.05, .16, 24), ruby, 0, 0, .02);

  // Main plate with circular graining, bridge screws and jewels
  const graining = draw(1024, (c, s) => {
    c.fillStyle = '#a9afb2'; c.fillRect(0, 0, s, s);
    for (let y = 0; y < s + 60; y += 60) for (let x = 0; x < s + 60; x += 60) {
      const cx = x + (y / 60 % 2) * 30, g = c.createConicGradient(.6, cx, y);
      ['#f4f6f6', '#b4babd', '#eef0f0', '#aab1b4', '#f4f6f6'].forEach((k, i) => g.addColorStop(i / 4, k));
      c.fillStyle = g; c.beginPath(); c.arc(cx, y, 40, 0, 7); c.fill();
      c.strokeStyle = 'rgba(60,68,72,.35)'; c.lineWidth = 1; c.stroke();
    }
  });
  const plate = add(L.plate, disc(1.68, .1, 160), [satin, metal(0xffffff, .36, { map: graining }), satin]);
  plate.geometry.attributes.uv.needsUpdate = true;
  add(L.plate, new T.TorusGeometry(1.68, .025, 8, 160), steel, 0, 0, .05);
  arbors.forEach((a) => { add(L.plate, disc(.1, .04, 32), brass, a.x, a.y, .06); add(L.plate, disc(.065, .05, 32), ruby, a.x, a.y, .065); });
  [[1.35, .62], [-1.4, .1], [.1, 1.45], [.35, -1.4], [1.42, -.55], [-1.12, 1.02]].forEach(([x, y], i) => {
    add(L.plate, disc(.085, .06, 28), blued, x, y, .07);
    add(L.plate, new T.BoxGeometry(.16, .022, .01), new T.MeshBasicMaterial({ color: 0x050a20 }), x, y, .101).rotation.z = i * 1.3;
  });

  // Dial
  const looks = {
    graphite: { base: '#30363a', lit: '#69737a', ink: '#eef1f1', marks: 0xe3e7e7 },
    silver: { base: '#c3c8c8', lit: '#ffffff', ink: '#23282b', marks: 0x5e686d },
    blue: { base: '#132a6b', lit: '#3f66cc', ink: '#eef2ff', marks: 0xe3e7e7 },
  };
  const paintDial = (look) => draw(1536, (c, s) => {
    const h = s / 2, R = h / 1.72, g = c.createConicGradient(-.7, h, h);
    [look.lit, look.base, look.base, look.lit, look.base, look.base, look.lit].forEach((k, i) => g.addColorStop([0, .14, .36, .5, .64, .86, 1][i], k));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.globalAlpha = .05;
    for (let i = 0; i < 900; i++) { c.strokeStyle = i % 2 ? '#fff' : '#000'; c.beginPath(); c.moveTo(h, h); c.lineTo(h + Math.cos(i * 2.399) * h, h + Math.sin(i * 2.399) * h); c.stroke(); }
    c.globalAlpha = 1; c.strokeStyle = c.fillStyle = look.ink;
    for (let i = 0; i < 240; i++) {
      const a = i / 240 * 2 * PI, big = i % 4 === 0;
      c.lineWidth = big ? 3.4 : 1.4; c.beginPath();
      c.moveTo(h + Math.cos(a) * R * 1.62, h + Math.sin(a) * R * 1.62);
      c.lineTo(h + Math.cos(a) * R * (big ? 1.53 : 1.575), h + Math.sin(a) * R * (big ? 1.53 : 1.575)); c.stroke();
    }
    c.textAlign = 'center';
    c.font = '600 62px Archivo, Arial, sans-serif'; c.fillText('Calibre', h, h - R * .62);
    c.font = '400 30px Archivo, Arial, sans-serif'; c.fillText('Hand wound', h, h + R * .72); c.fillText('72 hours', h, h + R * .8);
  });
  const dialMat = metal(0xffffff, .34, { metalness: .55 }), markMat = metal(0xe3e7e7, .14);
  add(L.dial, disc(1.72, .05, 160), [steel, dialMat, satin]);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * PI, top = i === 0;
    (top ? [-.065, .065] : [0]).forEach((o) => {
      const m = add(L.dial, new T.BoxGeometry(top ? .075 : .07, .34, .05), markMat);
      m.position.set(Math.sin(a) * 1.29 + o, Math.cos(a) * 1.29, .045); m.rotation.z = -a;
    });
  }
  const textures = {};
  let currentDial = 'graphite';
  const setDial = (n) => {
    currentDial = n;
    dialMat.map = textures[n] || (textures[n] = paintDial(looks[n])); dialMat.needsUpdate = true;
    markMat.color.set(looks[n].marks);
  };
  setDial('graphite');

  // Hands: faceted, blued on the silver dial and polished on the dark ones
  const handMat = metal(0xe9eded, .16);
  const hand = (len, w, z) => {
    const g = new T.Group(), v = [-w * .55, -.3, 0, 0, -.3, .035, 0, len, .012, -w, len * .55, 0, w * .55, -.3, 0, w, len * .55, 0];
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2]);
    const flat = geo.toNonIndexed(); flat.computeVertexNormals();
    const m = handMat.clone(); m.side = T.DoubleSide; g.userData.mat = m;
    add(g, flat, m); g.position.z = z; L.hands.add(g); return g;
  };
  const hH = hand(.86, .07, .0), mH = hand(1.36, .055, .035);
  const sH = new T.Group(); sH.position.z = .075; L.hands.add(sH);
  add(sH, new T.BoxGeometry(.016, 1.86, .012), blued, 0, .56, 0); add(sH, disc(.05, .02, 32), blued, 0, -.27, 0);
  add(L.hands, disc(.075, .12, 40), steel, 0, 0, .04);

  // Crown
  const crownG = new T.Group(); crownG.position.set(2.2, 0, -.1); L.case.add(crownG);
  { const g = gearGeo(30, .24, 0); g.scale(.5, .5, 1); g.rotateY(PI / 2); add(crownG, g, steel, -.06, 0, 0); add(crownG, new T.CylinderGeometry(.1, .1, .2, 24).rotateZ(PI / 2), steel, -.1, 0, 0); }

  const setHands = () => {
    const d = new Date(), s = d.getSeconds() + Math.floor(d.getMilliseconds() / 125) / 8, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
    sH.rotation.z = -s / 60 * 2 * PI; mH.rotation.z = -m / 60 * 2 * PI; hH.rotation.z = -h / 12 * 2 * PI;
  };
  const colourHands = () => [hH, mH].forEach((h) => h.userData.mat.color.set(currentDial === 'silver' ? 0x2348c0 : 0xeef1f1));

  /* ---------- Scene state ---------- */
  const pin = $('.pin'), word = $('.word'), intro = $('.intro'), reveal = $('.reveal'), labelBox = $('.labels');
  const labels = [...labelBox.children], v3 = new T.Vector3();
  let W = 0, H = 0, tall = false, vis = true;
  let p = 0, target = 0, mx = 0, my = 0, gx = 0, gy = 0;

  const pose = (e) => {
    names.forEach((n, i) => { L[n].position.z = rest[i] + (open[i] * (tall ? 1 : 1.28) - rest[i]) * e; });
    crystalRim.material.opacity = e * .9;
  };
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; tall = W / H < 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  const frame = (t) => {
    const s = t / 1000, still = calm.matches;
    target = still ? 0 : clamp(-pin.getBoundingClientRect().top / Math.max(1, pin.offsetHeight - innerHeight));
    p += (target - p) * .1; if (Math.abs(target - p) < .0003) p = target;
    gx += (mx - gx) * .07; gy += (my - gy) * .07;

    const e = ease(.16, .68, p), turn = ease(.02, .6, p), viewW = 6.48 * W / H;
    pose(e); L.train.visible = L.plate.visible = e > .001;
    const s0 = Math.min(1, viewW / 5), s1 = tall ? Math.min(.5, viewW / 6.2) : Math.min(.84, viewW / 13);
    watch.scale.setScalar(s0 + (s1 - s0) * turn);
    if (tall) {
      watch.rotation.set(-.12 + gy * .16 - turn * 1.02, gx * .22 * (1 - turn * .6), 0);
      watch.position.set(-viewW * .14 * turn, -.35 - .6 * turn, 0);
    } else {
      watch.rotation.set(-.12 + gy * .16 + turn * .27, gx * .24 - turn * 1.06, 0);
      watch.position.set(turn * .12, -.72 + .42 * turn, 0);
    }
    setHands();
    turnTrain(s * .006);
    balance.rotation.z = Math.sin(s * 2 * PI * 1.6) * 2.2;
    spring.scale.setScalar(1 + Math.sin(s * 2 * PI * 1.6) * .04);
    key.position.set(-3 + gx * 4, 5 - gy * 3, 7);

    if (!still) {
      const out = 1 - ease(.02, .2, p), inn = ease(.42, .64, p), lab = ease(.62, .74, p);
      word.style.opacity = 1 - ease(.08, .34, p);
      word.style.transform = `translateY(${(-26 * ease(0, .34, p)).toFixed(2)}svh)`;
      intro.style.opacity = out;
      reveal.style.opacity = inn; reveal.style.transform = `translateY(${(5 * (1 - inn)).toFixed(2)}svh)`;
      labelBox.style.opacity = lab;
      if (lab > 0) {
        watch.updateMatrixWorld();
        labels.forEach((el, i) => {
          tall ? v3.set(i === 6 ? 2.45 : 1.75, 0, 0) : v3.set(0, [-1.75, -2.05, -1.5, -1.8, -1.45, -1.75, -2.35][i], 0);
          v3.applyMatrix4(L[names[i]].matrixWorld).project(camera);
          el.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px, ${((1 - v3.y) / 2 * H + (tall ? 0 : 8)).toFixed(1)}px)`;
        });
      }
    } else [word, intro, reveal, labelBox].forEach((el) => { el.style.opacity = el.style.transform = ''; });
    colourHands();
    renderer.render(scene, camera);
  };

  // The dial picker borrows the same watch for one still picture.
  const view = $('#dialView');
  const snap = (n) => {
    const hero = currentDial, keep = [watch.rotation.clone(), watch.position.clone(), watch.scale.x];
    setDial(n); colourHands(); pose(0); setHands();
    watch.rotation.set(-.3, -.42, .06); watch.position.set(0, 0, 0); watch.scale.setScalar(1);
    renderer.setPixelRatio(1); renderer.setSize(1000, 1000, false);
    camera.aspect = 1; camera.fov = 23; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const c = view.getContext('2d'); c.clearRect(0, 0, 1000, 1000); c.drawImage(canvas, 0, 0, 1000, 1000);
    view.setAttribute('aria-label', `Calibre with a ${n === 'blue' ? 'night blue' : n} dial`);
    setDial(hero); camera.fov = 28;
    watch.rotation.copy(keep[0]); watch.position.copy(keep[1]); watch.scale.setScalar(keep[2]);
    size(); frame(performance.now());
  };
  document.querySelectorAll('[name=dial]').forEach((r) => r.addEventListener('change', () => { snap(r.value); }));

  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = 0; });
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(canvas);

  let last = 0;
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!vis || document.hidden) return;
    if (calm.matches && t - last < 1000) return; // reduced motion: the hands step once a second
    last = t; frame(t);
  };
  const start = () => { delete textures.graphite; setDial('graphite'); size(); frame(0); snap('graphite'); requestAnimationFrame(loop); };
  (document.fonts ? document.fonts.load('600 62px Archivo').catch(() => {}) : Promise.resolve()).then(start, start);
})();
