// Gold scratch-off foil over the gift card.
(function () {
  function createScratch(canvas, { label = "scratch here", onDone } = {}) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let W = 0, H = 0, done = false, moves = 0;
    const DPR = Math.min(devicePixelRatio || 1, 2);

    function paint() {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#8a6a32"); g.addColorStop(0.25, "#e7c987"); g.addColorStop(0.5, "#b38a45");
      g.addColorStop(0.75, "#f1d89e"); g.addColorStop(1, "#8f6c33");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // foil grain
      for (let i = 0; i < (W * H) / 40; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? "rgba(255,245,220,.18)" : "rgba(90,60,20,.16)";
        ctx.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2);
      }
      // little hearts pattern
      ctx.fillStyle = "rgba(110,75,25,.25)";
      ctx.font = "14px serif";
      for (let y = 18; y < H; y += 34) for (let x = (y / 34) % 2 ? 10 : 27; x < W; x += 34) ctx.fillText("♥", x, y);
      ctx.fillStyle = "rgba(70,45,10,.75)";
      ctx.font = `italic 400 ${Math.round(W / 13)}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, W / 2, H / 2);
    }

    function scratch(x, y, px, py) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = Math.max(34, W / 9);
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    }

    function cleared() {
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let clear = 0, total = 0;
      for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] < 40) clear++; }
      return clear / total;
    }

    let down = false, px = 0, py = 0;
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", (e) => {
      if (done) return;
      down = true; [px, py] = pos(e); canvas.setPointerCapture(e.pointerId);
      scratch(px + 0.1, py, px, py);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!down || done) return;
      const [x, y] = pos(e);
      scratch(x, y, px, py); px = x; py = y;
      if (++moves % 12 === 0 && cleared() > 0.5) finish();
    });
    const up = () => { down = false; if (!done && cleared() > 0.5) finish(); };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    function finish() {
      done = true;
      canvas.classList.add("gone");
      onDone?.();
    }

    return { paint, finish };
  }
  window.createScratch = createScratch;
})();
