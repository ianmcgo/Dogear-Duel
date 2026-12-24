import * as THREE from './three.module.min.js';

const SIZE = 2.75, FRONT = .75;
let HOME = 1.95;
const pageY = x => { const u = Math.min(1, Math.abs(x) / 5.1); return .34 * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u * .75); };
const ease = { out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, spring: t => 1 - Math.cos(t * Math.PI * 3.2) * Math.exp(-t * 4.6) };

export async function makeArena(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xc9b29a, 2.1);
  const sun = new THREE.DirectionalLight(0xffffff, 2.9);
  sun.position.set(-4.5, 8.5, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -5, near: 1, far: 24 });
  sun.shadow.bias = -.0012; sun.shadow.normalBias = .02;
  scene.add(hemi, sun);

  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const cutMat = t => new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide });

  const table = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshLambertMaterial({ color: 0x7a4a35 }));
  table.rotation.x = -Math.PI / 2; table.position.y = -.62; table.receiveShadow = true;
  scene.add(table);
  const book = new THREE.Group();
  scene.add(book);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(10.9, .14, 7), new THREE.MeshLambertMaterial({ color: 0xc8443a }));
  cover.position.y = -.54; cover.castShadow = cover.receiveShadow = true;
  const block = new THREE.Mesh(new THREE.BoxGeometry(10.3, .46, 6.5), new THREE.MeshLambertMaterial({ color: 0xf3e9d3 }));
  block.position.y = -.24; block.castShadow = block.receiveShadow = true;
  const pg = new THREE.PlaneGeometry(10.24, 6.4, 80, 1);
  pg.rotateX(-Math.PI / 2);
  const pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, pageY(pos.getX(i)));
  pg.computeVertexNormals();
  const page = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  page.receiveShadow = true;
  book.add(cover, block, page);

  const rows = [0, 1, 2].map(i => {
    const hinge = new THREE.Group();
    hinge.position.set(0, .06, -2.95 + i * .55);
    const g = new THREE.PlaneGeometry(10.2 + (2 - i) * .3, 3.06); g.translate(0, 1.53, 0);
    const m = new THREE.Mesh(g, cutMat(null));
    m.castShadow = i > 0; m.receiveShadow = true;
    hinge.add(m); hinge.rotation.x = -Math.PI / 2; hinge.visible = false;
    book.add(hinge);
    return { hinge, m };
  });

  const geo = new THREE.PlaneGeometry(SIZE, SIZE); geo.translate(0, SIZE / 2 - SIZE * .055, 0);
  const actors = [0, 1].map(side => {
    const g = new THREE.Group(), dir = side ? -1 : 1;
    g.position.set(-dir * HOME, pageY(HOME), FRONT);
    g.scale.x = dir;
    const parts = [-.2, 0, .2].map(z => {
      const h = new THREE.Group(); h.position.z = z;
      const m = new THREE.Mesh(geo, cutMat(null));
      m.castShadow = m.receiveShadow = true;
      h.add(m); g.add(h);
      return { h, m };
    });
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.5, .05, .7), new THREE.MeshLambertMaterial({ color: 0xfffaf0 }));
    foot.position.y = .02; foot.receiveShadow = foot.castShadow = true; g.add(foot);
    g.visible = false;
    book.add(g);
    return { g, parts, dir, up: false, phase: side * 1.7, sway: 1, token: 0 };
  });

  const N = 170, bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .15), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N);
  bits.frustumCulled = false; bits.castShadow = false;
  const P = Array.from({ length: N }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 1 }));
  const O = new THREE.Object3D(), tint = new THREE.Color();
  O.scale.setScalar(0); O.updateMatrix();
  for (let i = 0; i < N; i++) { bits.setMatrixAt(i, O.matrix); bits.setColorAt(i, tint.set('#fff')); }
  scene.add(bits);
  let next = 0;

  const tweens = new Set();
  let clock = 0, speed = 1, calm = false, shake = 0, raf = 0, last = 0, lift = .16, orbit = 0;
  const tween = (ms, fn, e = ease.out, delay = 0) => new Promise(ok => tweens.add({ t: -delay, ms, fn, e, ok }));
  const wait = ms => tween(ms, () => {});

  function confetti(side, colors, n = 26, y = 1.5) {
    if (calm) n = Math.ceil(n / 3);
    const a = typeof side === 'number' ? actors[side].g.position : side;
    for (let i = 0; i < n; i++) {
      const b = P[next], k = next; next = (next + 1) % N;
      b.life = 1.1 + Math.random() * .7;
      b.p.set(a.x + (Math.random() - .5) * .7, a.y + y + (Math.random() - .5) * .6, a.z + .35);
      b.v.set((Math.random() - .5) * 4.6, 1.6 + Math.random() * 3.6, Math.random() * 2.2);
      b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      b.w.set(Math.random() * 9 - 4, Math.random() * 9 - 4, Math.random() * 9 - 4);
      b.s = .6 + Math.random() * .9;
      bits.setColorAt(k, tint.set(colors[i % colors.length]));
    }
    bits.instanceColor.needsUpdate = true;
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    tick(Math.min(.05, (ts - last) / 1000 || 0)); last = ts;
  }
  function tick(real) {
    const dt = real * speed;
    clock += real;
    for (const w of [...tweens]) {
      w.t += dt * 1000;
      if (w.t < 0) continue;
      const u = Math.min(1, w.t / w.ms);
      w.fn(w.e(u), u);
      if (u >= 1) { tweens.delete(w); w.ok(); }
    }
    for (const a of actors) {
      if (!a.up) continue;
      const s = calm ? .25 : 1, t = clock * 1.9 + a.phase;
      a.parts.forEach((p, i) => { p.m.rotation.z = Math.sin(t + i * .7) * .014 * s * (i + .4); p.m.position.y = Math.abs(Math.sin(t * .9 + i * .3)) * .018 * s; });
    }
    let live = false;
    P.forEach((b, i) => {
      if (b.life <= 0) return;
      live = true;
      b.life -= dt;
      b.v.y -= 7.5 * dt; b.v.multiplyScalar(1 - 1.5 * dt);
      b.p.addScaledVector(b.v, dt);
      if (b.p.y < .1) { b.p.y = .1; b.v.set(0, 0, 0); b.w.set(0, 0, 0); }
      b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
      O.position.copy(b.p); O.rotation.copy(b.r); O.scale.setScalar(b.life <= 0 ? 0 : b.s * Math.min(1, b.life * 3)); O.updateMatrix();
      bits.setMatrixAt(i, O.matrix);
    });
    if (live) bits.instanceMatrix.needsUpdate = true;
    shake = Math.max(0, shake - real * 1.6);
    const q = calm ? 0 : shake * shake * .22, drift = calm ? 0 : Math.sin(clock * .23) * .18 + orbit;
    cam.position.set(drift + (Math.random() - .5) * q, camY + (Math.random() - .5) * q, camZ);
    cam.lookAt(drift * .25, 1.02, -.35);
    R.render(scene, cam);
  }
  let camY = 4, camZ = 10, zoom = 1;
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, asp = w / h;
    R.setSize(w, h, false);
    cam.aspect = asp; cam.zoom = asp < .8 ? zoom : 1;
    const need = asp > 1.5 ? 9.8 : asp > 1 ? 9.8 + (1.5 - asp) * 7 : 13.3 + (1 - asp) * 15;
    HOME = asp < .8 ? 1.5 : 1.95;
    for (const a of actors) a.g.position.x = -a.dir * HOME;
    if (scene.fog) { scene.fog.near = need + 3; scene.fog.far = need + 24; }
    camZ = need * .955; camY = need * .37;
    cam.setViewOffset(w, h, 0, h * lift, w, h);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);

  let current = null;
  const A = {
    async scene(name) {
      if (current === name) return;
      current = name;
      const S = Art.SCENES[name];
      const c = await Promise.all([0, 1, 2].map(i => Art.backdrop(name, i)));
      if (current !== name) return;
      if (rows[0].hinge.visible) await Promise.all(rows.map((r, i) => tween(240, u => { r.hinge.rotation.x = -Math.PI / 2 * u; }, ease.in, (2 - i) * 60)));
      scene.background = new THREE.Color(S.sky); scene.fog = new THREE.Fog(S.fog, 13, 34); resize();
      table.material.color.set(S.table);
      sun.color.set(S.sun); hemi.color.set(S.amb); hemi.intensity = name === 'night' ? 2.5 : 2.15;
      const gt = tex(Art.ground(name));
      page.material.map?.dispose(); page.material.map = gt; page.material.needsUpdate = true;
      rows.forEach((r, i) => { r.m.material.map?.dispose(); r.m.material.map = tex(c[i]); r.m.material.needsUpdate = true; r.hinge.visible = true; });
      await Promise.all(rows.map((r, i) => tween(calm ? 200 : 900, u => { r.hinge.rotation.x = -Math.PI / 2 * (1 - u); }, calm ? ease.out : ease.spring, i * 110)));
    },
    async pop(side, key, v) {
      const a = actors[side], my = ++a.token;
      const c = await Art.cutout(key, v);
      if (my !== a.token) return;
      a.parts.forEach((p, i) => { p.m.material.map?.dispose(); p.m.material.map = tex(c[i]); p.m.material.needsUpdate = true; p.h.rotation.x = -Math.PI / 2; });
      a.g.position.set(-a.dir * HOME, pageY(HOME), FRONT); a.g.rotation.set(0, 0, 0); a.g.visible = true; a.up = true;
      await Promise.all(a.parts.map((p, i) => tween(calm ? 220 : 820, u => { p.h.rotation.x = -Math.PI / 2 * (1 - u); }, calm ? ease.out : ease.spring, i * 90)));
    },
    async fold(side) {
      const a = actors[side], my = ++a.token;
      if (!a.up) return;
      a.up = false;
      await Promise.all(a.parts.map((p, i) => tween(260, u => { p.h.rotation.x = -Math.PI / 2 * u; }, ease.in, (2 - i) * 40)));
      if (my === a.token) a.g.visible = false;
    },
    async fall(side) {
      const a = actors[side]; a.up = false;
      confetti(side, ['#fffaf0', '#e4572e', '#ffd166', '#2a7fb8'], 60);
      await tween(900, u => { a.g.rotation.z = a.dir * u * 1.5; a.g.position.y = pageY(HOME) + Math.sin(u * Math.PI) * .5; }, ease.in);
    },
    async windup(side) {
      const a = actors[side], x = -a.dir * HOME;
      await tween(230, u => { a.g.position.x = x - a.dir * .5 * u; a.g.rotation.z = a.dir * .13 * u; }, ease.out);
    },
    async lunge(side, both) {
      const a = actors[side], x0 = a.g.position.x, z0 = a.g.rotation.z, x1 = a.dir * (both ? -.95 : -.45);
      await tween(130, u => { a.g.position.x = x0 + (x1 - x0) * u; a.g.rotation.z = z0 + (-a.dir * .2 - z0) * u; a.g.position.y = pageY(HOME) + Math.sin(u * Math.PI) * .35; }, ease.in);
    },
    async back(side) {
      const a = actors[side], x0 = a.g.position.x, z0 = a.g.rotation.z, x = -a.dir * HOME;
      await tween(330, u => { a.g.position.x = x0 + (x - x0) * u; a.g.rotation.z = z0 * (1 - u); }, ease.back);
    },
    async react(side, kind, n = 1) {
      const a = actors[side], x = a.g.position.x;
      if (kind === 'hit') {
        shake = Math.min(1, .35 + n * .09);
        confetti(side, ['#fffaf0', '#e4572e', '#ffd9c2'], 10 + n * 4);
        await tween(340, (u, t) => { a.g.position.x = x - a.dir * Math.sin(t * Math.PI) * (.25 + n * .04); a.g.rotation.z = a.dir * Math.sin(t * Math.PI * 3) * .16 * (1 - t); }, ease.out);
        a.g.position.x = x; a.g.rotation.z = 0;
      } else {
        shake = Math.max(shake, .25);
        confetti(side, ['#3d5a73', '#cfe0ea', '#fffaf0'], 9);
        await tween(260, (u, t) => { a.g.scale.y = 1 - Math.sin(t * Math.PI) * .12; }, ease.out);
        a.g.scale.y = 1;
      }
    },
    async cheer(side) {
      const a = actors[side];
      confetti(side, ['#ffd166', '#e4572e', '#2a7fb8', '#4c9141', '#7a55b3'], 70, 2.4);
      for (let i = 0; i < 3; i++) await tween(300, (u, t) => { a.g.position.y = pageY(HOME) + Math.sin(t * Math.PI) * .5; }, ease.io);
    },
    burst(side, color) { shake = .3; confetti(side, [color, '#fffaf0', color], 46, 1.2); const a = actors[side]; return tween(420, (u, t) => { const s = 1 + Math.sin(t * Math.PI) * .16; a.g.scale.set(a.dir * s, s, 1); }, ease.out); },
    point(side, y = 2.2) { const a = actors[side], v = new THREE.Vector3(-a.dir * HOME, y, FRONT).project(cam); return [(v.x + 1) / 2 * canvas.clientWidth, (1 - v.y) / 2 * canvas.clientHeight]; },
    lift(v, z = 1) { const from = lift, was = zoom; tween(420, u => { lift = from + (v - from) * u; zoom = was + (z - was) * u; resize(); }, ease.io); },
    setSpeed(v) { speed = v; }, setCalm(v) { calm = v; }, wait,
    stats: () => ({ calls: R.info.render.calls, tex: R.info.memory.textures }),
    step: tick
  };
  resize();
  raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  return A;
}
