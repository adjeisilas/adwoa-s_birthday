(function(){
// Ambient dust, confetti and fireworks on 2D canvases.
const DPR = Math.min(window.devicePixelRatio || 1, 2);

function fit(c) {
  c.width = innerWidth * DPR;
  c.height = innerHeight * DPR;
  c.getContext("2d").setTransform(DPR, 0, 0, DPR, 0, 0);
}

/* ---------- floating dust / embers ---------- */
function startDust(canvas) {
  const ctx = canvas.getContext("2d");
  let W, H, parts = [];
  let tone = "dark";
  const make = (y) => ({
    x: Math.random() * W,
    y: y ?? Math.random() * H,
    r: Math.random() * 1.8 + 0.4,
    vy: -(Math.random() * 0.25 + 0.06),
    vx: (Math.random() - 0.5) * 0.12,
    a: Math.random() * 0.6 + 0.2,
    tw: Math.random() * Math.PI * 2,
  });
  const resize = () => {
    fit(canvas);
    W = innerWidth; H = innerHeight;
    const n = Math.round(Math.min(90, (W * H) / 14000));
    parts = Array.from({ length: n }, () => make());
  };
  resize();
  addEventListener("resize", resize);
  (function loop(t) {
    ctx.clearRect(0, 0, W, H);
    const col = tone === "dark" ? "255,190,180" : "166,58,79";
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.tw += 0.02;
      if (p.y < -10) Object.assign(p, make(H + 10));
      const a = p.a * (0.6 + 0.4 * Math.sin(p.tw)) * (tone === "dark" ? 1 : 0.35);
      ctx.beginPath();
      ctx.fillStyle = `rgba(${col},${a})`;
      ctx.shadowColor = `rgba(${col},${a})`;
      ctx.shadowBlur = tone === "dark" ? 8 : 0;
      ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fill();
    }
    requestAnimationFrame(loop);
  })();
  return { setTone: (t) => (tone = t) };
}

/* ---------- confetti + fireworks share the top canvas ---------- */
const PALETTE = ["#f1c2bb", "#e77f8e", "#c9a46a", "#fbe7e1", "#a63a4f", "#ffd9a0"];
let fxCtx, FW, FH, bits = [], sparks = [], rockets = [], fireworksOn = false, running = false;

function initFx(canvas) {
  fxCtx = canvas.getContext("2d");
  const r = () => { fit(canvas); FW = innerWidth; FH = innerHeight; };
  r(); addEventListener("resize", r);
}

function kick() {
  if (running) return;
  running = true;
  requestAnimationFrame(tick);
}

function tick() {
  fxCtx.clearRect(0, 0, FW, FH);

  // confetti
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.vy += 0.12; b.vx *= 0.99; b.vy *= 0.99;
    b.x += b.vx + Math.sin(b.y * 0.02 + b.s) * 0.6; b.y += b.vy; b.rot += b.vr;
    if (b.y > FH + 30) { bits.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.translate(b.x, b.y);
    fxCtx.rotate(b.rot);
    fxCtx.scale(1, Math.cos(b.rot * 1.7));
    fxCtx.fillStyle = b.c;
    if (b.heart) {
      fxCtx.font = `${b.w * 2}px serif`;
      fxCtx.fillText("♥", -b.w, b.w);
    } else fxCtx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    fxCtx.restore();
  }

  // fireworks
  if (fireworksOn && Math.random() < 0.035 && rockets.length < 4) {
    rockets.push({ x: FW * (0.15 + Math.random() * 0.7), y: FH + 10, vy: -(FH * 0.012 + Math.random() * 3), c: PALETTE[(Math.random() * PALETTE.length) | 0] });
  }
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.y += r.vy; r.vy += 0.09;
    fxCtx.fillStyle = "rgba(255,220,200,.8)";
    fxCtx.fillRect(r.x, r.y, 1.5, 6);
    if (r.vy > -1.2) {
      const n = 70, heart = Math.random() < 0.4;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        let vx, vy;
        if (heart) { // heart curve
          vx = 16 * Math.sin(a) ** 3 * 0.18;
          vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.18;
        } else { const s = 1.5 + Math.random() * 2.5; vx = Math.cos(a) * s; vy = Math.sin(a) * s; }
        sparks.push({ x: r.x, y: r.y, vx, vy, life: 1, c: r.c });
      }
      rockets.splice(i, 1);
    }
  }
  fxCtx.globalCompositeOperation = "lighter";
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.vy += 0.03; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx; s.y += s.vy; s.life -= 0.012;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    fxCtx.globalAlpha = s.life;
    fxCtx.fillStyle = s.c;
    fxCtx.beginPath(); fxCtx.arc(s.x, s.y, 1.8, 0, 7); fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  fxCtx.globalCompositeOperation = "source-over";

  if (bits.length || sparks.length || rockets.length || fireworksOn) requestAnimationFrame(tick);
  else { running = false; fxCtx.clearRect(0, 0, FW, FH); }
}

function confetti({ x = FW / 2, y = FH * 0.45, count = 160, spread = 1, hearts = true } = {}) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
    const s = 6 + Math.random() * 9;
    bits.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: Math.random() * 6,
      c: PALETTE[(Math.random() * PALETTE.length) | 0],
      heart: hearts && Math.random() < 0.18,
    });
  }
  kick();
}

function fireworks(on) {
  fireworksOn = on;
  if (on) kick();
}

/* ---------- soft glow follows pointer ---------- */
function followGlow(el) {
  let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y;
  addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function loop() {
    x += (tx - x) * 0.06; y += (ty - y) * 0.06;
    el.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(loop);
  })();
}

window.FX={startDust,initFx,confetti,fireworks,followGlow};
})();
