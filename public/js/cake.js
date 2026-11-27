(function(){

function radialTexture(inner, outer, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stripeTexture() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#fbf1e6"; g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#e77f8e";
  for (let y = -64; y < 320; y += 40) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 32); g.lineTo(64, y + 46); g.lineTo(0, y + 14); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createCake(canvas, { onAllOut, candleCount = 7 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x14070b, 9, 20);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  // light
  scene.add(new THREE.HemisphereLight(0xffe4d6, 0x2a0711, 0.9));
  const key = new THREE.DirectionalLight(0xfff0e0, 1.4);
  key.position.set(3, 6, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe77f8e, 1.6);
  rim.position.set(-4, 2, -4);
  scene.add(rim);
  const candleLight = new THREE.PointLight(0xffb36b, 6, 6, 1.6);
  candleLight.position.set(0, 3.2, 0);
  scene.add(candleLight);

  const cake = new THREE.Group();
  scene.add(cake);

  const cream = new THREE.MeshStandardMaterial({ color: 0xf7e6d4, roughness: 0.75 });
  const blush = new THREE.MeshStandardMaterial({ color: 0xf0b3b0, roughness: 0.6 });
  const berry = new THREE.MeshStandardMaterial({ color: 0x9e2a43, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4ae6c, metalness: 0.9, roughness: 0.3 });

  // plate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.1, 0.12, 64), gold);
  plate.position.y = 0.06;
  cake.add(plate);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshBasicMaterial({ map: radialTexture("rgba(0,0,0,.55)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.001;
  scene.add(shadow);

  // tiers
  function tier(r, h, y, mat, dripMat) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72), mat);
    body.position.y = y + h / 2;
    cake.add(body);
    // top frosting cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.08, 72), dripMat);
    cap.position.y = y + h;
    cake.add(cap);
    // drips
    const n = Math.round(r * 14);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.15;
      const len = 0.12 + Math.random() * h * 0.45;
      const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, len, 4, 10), dripMat);
      d.position.set(Math.cos(a) * (r + 0.02), y + h - len / 2, Math.sin(a) * (r + 0.02));
      cake.add(d);
    }
    // piped pearls around the base
    const m = Math.round(r * 22);
    const pearlGeo = new THREE.SphereGeometry(0.075, 12, 10);
    for (let i = 0; i < m; i++) {
      const a = (i / m) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, i % 2 ? cream : blush);
      p.position.set(Math.cos(a) * (r + 0.03), y + 0.06, Math.sin(a) * (r + 0.03));
      cake.add(p);
    }
  }
  tier(1.65, 1.1, 0.12, cream, blush);
  tier(1.1, 0.9, 1.3, blush, berry);

  // berries + sprinkles on top
  const topY = 2.24;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), berry);
    b.position.set(Math.cos(a) * 0.9, topY + 0.06, Math.sin(a) * 0.9);
    cake.add(b);
  }
  const sprGeo = new THREE.CapsuleGeometry(0.018, 0.07, 2, 6);
  const sprMats = [gold, cream, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })];
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 0.75;
    const s = new THREE.Mesh(sprGeo, sprMats[i % 3]);
    s.position.set(Math.cos(a) * rr, topY + 0.02, Math.sin(a) * rr);
    s.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
    cake.add(s);
  }

  // candles
  const stripe = stripeTexture();
  const candleMat = new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.5 });
  const flameTex = radialTexture("rgba(255,214,150,1)", "rgba(255,140,60,0)");
  const glowTex = radialTexture("rgba(255,170,90,.55)", "rgba(255,120,60,0)");
  const smokeTex = radialTexture("rgba(220,200,200,.35)", "rgba(220,200,200,0)");
  const flameGeo = new THREE.LatheGeometry(
    Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      return new THREE.Vector2(Math.sin(t * Math.PI) * 0.07 * (1 - t * 0.55), t * 0.32);
    }),
    16
  );
  const candles = [];
  const hit = [];
  for (let i = 0; i < candleCount; i++) {
    const a = (i / candleCount) * Math.PI * 2 + 0.3;
    const rr = candleCount > 1 ? 0.5 : 0;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * rr, topY, Math.sin(a) * rr);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.62, 16), candleMat);
    stick.position.y = 0.31;
    g.add(stick);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), new THREE.MeshBasicMaterial({ color: 0x2a1a10 }));
    wick.position.y = 0.655;
    g.add(wick);
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    flame.position.y = 0.66;
    g.add(flame);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.scale.setScalar(0.9);
    halo.position.y = 0.8;
    g.add(halo);
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    core.scale.setScalar(0.22);
    core.position.y = 0.76;
    g.add(core);
    // invisible, generous hit target for fingers
    const target = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    target.position.y = 0.75;
    g.add(target);
    cake.add(g);
    const c = { g, flame, halo, core, lit: true, k: 1, seed: Math.random() * 10 };
    target.userData.candle = c;
    hit.push(target);
    candles.push(c);
  }

  // floating gold motes
  const motes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(Array.from({ length: 360 }, (_, i) => (i % 3 === 1 ? Math.random() * 6 : (Math.random() - 0.5) * 12)), 3)
    ),
    new THREE.PointsMaterial({ size: 0.05, map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0 })
  );
  scene.add(motes);

  const smoke = [];
  function puff(c) {
    const wp = new THREE.Vector3();
    c.flame.getWorldPosition(wp);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
      s.position.copy(wp).add(new THREE.Vector3((Math.random() - 0.5) * 0.05, i * 0.04, (Math.random() - 0.5) * 0.05));
      s.scale.setScalar(0.15);
      s.userData = { life: 1 + i * 0.12, vx: (Math.random() - 0.5) * 0.004 };
      scene.add(s);
      smoke.push(s);
    }
  }

  let litCount = candles.length;
  let finished = false;
  function blowOut(c) {
    if (!c.lit) return;
    c.lit = false;
    litCount--;
    puff(c);
    if (litCount === 0 && !finished) {
      finished = true;
      setTimeout(() => onAllOut?.(), 650);
    }
  }
  function blowSome(strength) {
    // stronger breath extinguishes more at once
    const lit = candles.filter((c) => c.lit);
    const n = Math.max(1, Math.round(lit.length * Math.min(1, strength)));
    lit.sort(() => Math.random() - 0.5).slice(0, n).forEach((c, i) => setTimeout(() => blowOut(c), i * 90));
  }
  function relight() {
    candles.forEach((c) => (c.lit = true));
    litCount = candles.length;
    finished = false;
  }

  // interaction: drag to rotate, tap flame to blow
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let dragging = false, lastX = 0, vel = 0, moved = 0;
  canvas.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    vel = dx * 0.008; cake.rotation.y += vel;
  });
  canvas.addEventListener("pointerup", (e) => {
    dragging = false;
    if (moved > 8) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(hit, false).find((x) => x.object.userData.candle.lit);
    if (h) return blowOut(h.object.userData.candle);
    // forgiving for fingers: blow out the lit flame closest to the tap
    const v = new THREE.Vector3();
    let best = null, bestD = Infinity;
    for (const c of candles) {
      if (!c.lit) continue;
      c.flame.getWorldPosition(v).project(camera);
      const dx = ((v.x + 1) / 2) * r.width - (e.clientX - r.left);
      const dy = ((1 - v.y) / 2) * r.height - (e.clientY - r.top);
      const d = Math.hypot(dx, dy);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best && bestD < Math.max(90, r.width * 0.25)) blowOut(best);
  });

  // mic blowing
  let micStream, analyser, micOn = false, loud = 0;
  async function enableMic() {
    if (micOn) return true;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const src = ac.createMediaStreamSource(micStream);
      analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      micOn = true;
      return true;
    } catch {
      return false;
    }
  }
  function stopMic() {
    micStream?.getTracks().forEach((t) => t.stop());
    micOn = false;
  }
  const buf = new Uint8Array(256);
  function listen() {
    if (!micOn || !analyser) return;
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) sum += ((v - 128) / 128) ** 2;
    const rms = Math.sqrt(sum / buf.length);
    // wind noise on a mic is loud and broadband — count sustained frames above threshold
    loud = rms > 0.14 ? loud + 1 : Math.max(0, loud - 1);
    if (loud > 6) { blowSome(rms * 1.6); loud = 0; }
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const portrait = w / h < 0.8;
    camera.fov = portrait ? 43 : 30;
    camera.position.set(0, portrait ? 5.4 : 5.2, portrait ? 12.2 : 13.5);
    camera.lookAt(0, 1.45, 0);
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);

  let running = false;
  const clock = new THREE.Clock();
  function frame() {
    if (!running) return;
    const t = clock.getElapsedTime();
    if (!dragging) { vel *= 0.95; cake.rotation.y += vel + 0.0025; }
    cake.position.y = Math.sin(t * 0.8) * 0.04;

    let glow = 0;
    for (const c of candles) {
      c.k += ((c.lit ? 1 : 0) - c.k) * 0.18;
      const fl = 1 + Math.sin(t * 18 + c.seed) * 0.06 + Math.sin(t * 7.3 + c.seed * 2) * 0.08;
      c.flame.scale.set(c.k, c.k * fl, c.k);
      c.flame.rotation.z = Math.sin(t * 5 + c.seed) * 0.08;
      c.halo.material.opacity = c.k * (0.8 + Math.sin(t * 11 + c.seed) * 0.2);
      c.core.material.opacity = c.k;
      glow += c.k;
    }
    candleLight.intensity = (glow / candles.length) * (6 + Math.sin(t * 13) * 0.6);

    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i];
      s.userData.life -= 0.012;
      s.position.y += 0.012;
      s.position.x += s.userData.vx + Math.sin(t * 3 + i) * 0.002;
      s.scale.setScalar(0.15 + (1.2 - s.userData.life) * 0.5);
      s.material.opacity = Math.max(0, Math.min(1, s.userData.life)) * 0.8;
      if (s.userData.life <= 0) { scene.remove(s); smoke.splice(i, 1); }
    }
    motes.rotation.y = t * 0.02;
    motes.position.y = Math.sin(t * 0.3) * 0.2;

    listen();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  return {
    start() { if (running) return; running = true; resize(); clock.start(); frame(); },
    stop() { running = false; stopMic(); },
    enableMic,
    relight,
  };
}

window.createCake=createCake;
})();
