// The real night sky for a given date + place, rendered from the inside of the celestial sphere.
(function () {
  const D2R = Math.PI / 180;

  // Greenwich mean sidereal time in degrees
  function gmst(ms) {
    const jd = ms / 86400000 + 2440587.5;
    return (((280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360) + 360) % 360;
  }

  // RA/Dec (deg) → local horizon unit vector in three.js space: x = east, y = up, z = south
  function toLocal(ra, dec, lstDeg, latDeg) {
    const H = (lstDeg - ra) * D2R, d = dec * D2R, p = latDeg * D2R;
    const up = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H);
    const north = Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(H);
    const east = -Math.cos(d) * Math.sin(H);
    return [east, up, -north];
  }

  // B−V colour index → rough star colour
  function bvColor(bv) {
    const t = Math.max(-0.3, Math.min(1.8, bv));
    if (t < 0.3) return [0.72 + t * 0.6, 0.82 + t * 0.4, 1];
    if (t < 0.9) { const k = (t - 0.3) / 0.6; return [1, 1 - k * 0.1, 1 - k * 0.3]; }
    const k = (t - 0.9) / 0.9; return [1, 0.9 - k * 0.25, 0.7 - k * 0.35];
  }

  function textSprite(text, color, px) {
    const c = document.createElement("canvas");
    const g = c.getContext("2d");
    const font = `italic 400 ${px * 2}px "Instrument Serif", Georgia, serif`;
    g.font = font;
    c.width = Math.ceil(g.measureText(text).width) + 16;
    c.height = px * 2.6;
    g.font = font;
    g.fillStyle = color;
    g.textBaseline = "middle";
    g.fillText(text, 8, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, sizeAttenuation: false }));
    s.scale.set((c.width / c.height) * 0.045, 0.045, 1);
    s.center.set(0, 0.5);
    return s;
  }

  function createSky(canvas, { date, lat, lon }) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x05020a);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 500);

    // sky dome + ground in one shader
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(200, 48, 32),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          varying vec3 vP;
          void main(){
            float y = vP.y;
            vec3 zenith = vec3(0.02,0.01,0.05);
            vec3 horizon = vec3(0.23,0.06,0.13);
            vec3 sky = mix(horizon, zenith, smoothstep(0.0, 0.55, y));
            vec3 ground = mix(vec3(0.05,0.015,0.03), vec3(0.015,0.006,0.012), smoothstep(0.0,-0.4,y));
            vec3 col = y > 0.0 ? sky : ground;
            col += vec3(0.35,0.09,0.16) * exp(-abs(y) * 22.0) * 0.6; // horizon glow
            gl_FragColor = vec4(col, 1.0);
          }`,
      })
    );
    scene.add(dome);

    const group = new THREE.Group();
    scene.add(group);
    let stars, lineObj, labels = [];

    const ms = Date.parse(date);
    const lst = (gmst(ms) + lon + 360) % 360;
    const R = 100;
    let lookYaw = Math.PI, lookPitch = 0.45; // default: facing south, a little up

    const ready = fetch("/data/sky.json").then((r) => r.json()).then((data) => {
      const pos = [], col = [], size = [], phase = [];
      let best = null, bestMag = 99;
      for (const [ra, dec, mag, bv] of data.stars) {
        const v = toLocal(ra, dec, lst, lat);
        if (v[1] < -0.02) continue;
        pos.push(v[0] * R, v[1] * R, v[2] * R);
        const c = bvColor(bv);
        col.push(c[0], c[1], c[2]);
        size.push(Math.max(2.4, Math.min(18, 14 - mag * 2.1)));
        phase.push(Math.random() * 6.28);
        // open the view on the brightest star that is comfortably above the horizon
        if (v[1] > 0.3 && v[1] < 0.9 && mag < bestMag) { bestMag = mag; best = v; }
      }
      // face the brightest part of the sky first
      if (best) {
        lookYaw = Math.atan2(best[0], best[2]);
        lookPitch = Math.max(0.25, Math.asin(best[1]) - 0.15);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute("size", new THREE.Float32BufferAttribute(size, 1));
      geo.setAttribute("phase", new THREE.Float32BufferAttribute(phase, 1));
      stars = new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
          vertexShader: `
            attribute float size; attribute float phase; attribute vec3 color;
            uniform float uTime; uniform float uPR;
            varying vec3 vC; varying float vA;
            void main(){
              vC = color;
              float tw = 0.75 + 0.25 * sin(uTime * (1.2 + phase * 0.4) + phase * 9.0);
              vA = tw;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = size * uPR * (0.85 + 0.15 * tw);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            varying vec3 vC; varying float vA;
            void main(){
              vec2 p = gl_PointCoord - 0.5;
              float d = length(p);
              float core = smoothstep(0.5, 0.0, d);
              float glow = pow(core, 3.0);
              float halo = smoothstep(0.5, 0.15, d) * 0.25;
              gl_FragColor = vec4(vC * (glow * 2.2 + core * 0.6 + halo), clamp(glow * 1.4 + core * 0.5 + halo, 0.0, 1.0) * vA);
            }`,
        })
      );
      group.add(stars);

      // constellation lines (only segments above the horizon)
      const lp = [];
      for (const poly of data.lines) {
        for (let i = 1; i < poly.length; i++) {
          const a = toLocal(poly[i - 1][0], poly[i - 1][1], lst, lat);
          const b = toLocal(poly[i][0], poly[i][1], lst, lat);
          if (a[1] < 0 || b[1] < 0) continue;
          lp.push(a[0] * R, a[1] * R, a[2] * R, b[0] * R, b[1] * R, b[2] * R);
        }
      }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
      lineObj = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xe77f8e, transparent: true, opacity: 0.22, depthWrite: false }));
      group.add(lineObj);

      // names of the brightest stars
      for (const [ra, dec, name] of data.names) {
        const v = toLocal(ra, dec, lst, lat);
        if (v[1] < 0.05) continue;
        const s = textSprite(name, "rgba(241,194,187,.75)", 22);
        s.position.set(v[0] * R * 0.98, v[1] * R * 0.98, v[2] * R * 0.98);
        group.add(s);
        labels.push(s);
      }
    });

    // compass letters on the horizon
    [["N", 0, 0, -1], ["E", 1, 0, 0], ["S", 0, 0, 1], ["W", -1, 0, 0]].forEach(([t, x, y, z]) => {
      const s = textSprite(t, "rgba(201,164,106,.9)", 26);
      s.center.set(0.5, 0.5);
      s.position.set(x * 90, 3, z * 90);
      scene.add(s);
    });

    // shooting stars
    const shoot = { line: null, t: 0, next: 4 };
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    shoot.line = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xfff2e6, transparent: true, opacity: 0 }));
    scene.add(shoot.line);
    let sA = new THREE.Vector3(), sB = new THREE.Vector3();

    // look around by dragging
    let drag = false, lx = 0, ly = 0, vy = 0, vp = 0;
    canvas.addEventListener("pointerdown", (e) => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const k = (camera.fov * D2R) / canvas.clientHeight;
      vy = (e.clientX - lx) * k; vp = (e.clientY - ly) * k;
      lookYaw += vy; lookPitch += vp;
      lx = e.clientX; ly = e.clientY;
    });
    const end = () => (drag = false);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 80 : 64;
      camera.updateProjectionMatrix();
    }
    addEventListener("resize", resize);

    let running = false;
    const clock = new THREE.Clock();
    const dir = new THREE.Vector3();
    function frame() {
      if (!running) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      if (!drag) { vy *= 0.94; vp *= 0.94; lookYaw += vy + dt * 0.012; lookPitch += vp; }
      lookPitch = Math.max(-0.05, Math.min(1.45, lookPitch));
      dir.set(Math.sin(lookYaw) * Math.cos(lookPitch), Math.sin(lookPitch), Math.cos(lookYaw) * Math.cos(lookPitch));
      camera.lookAt(dir);
      if (stars) stars.material.uniforms.uTime.value = t;

      shoot.next -= dt;
      if (shoot.next <= 0 && shoot.t <= 0) {
        // start somewhere in front of the viewer, high-ish
        const a = lookYaw + (Math.random() - 0.5) * 1.2, p = 0.5 + Math.random() * 0.5;
        sA.set(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)).multiplyScalar(95);
        sB.copy(sA).add(new THREE.Vector3(Math.random() * 30 - 15, -12 - Math.random() * 10, Math.random() * 30 - 15));
        shoot.t = 1;
        shoot.next = 5 + Math.random() * 7;
      }
      if (shoot.t > 0) {
        shoot.t -= dt * 1.4;
        const k = 1 - shoot.t;
        const head = sA.clone().lerp(sB, k), tail = sA.clone().lerp(sB, Math.max(0, k - 0.25));
        const arr = shoot.line.geometry.attributes.position.array;
        arr.set([tail.x, tail.y, tail.z, head.x, head.y, head.z]);
        shoot.line.geometry.attributes.position.needsUpdate = true;
        shoot.line.material.opacity = Math.sin(Math.max(0, shoot.t) * Math.PI) * 0.9;
      }

      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }

    return {
      start() { if (running) return; running = true; resize(); clock.start(); frame(); },
      stop() { running = false; },
    };
  }

  window.createSky = createSky;
})();
