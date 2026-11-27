(function () {
  const C = window.BIRTHDAY || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  // the server decides: preview only counts when you're logged in at /inbox
  const preview = !!C.__preview;
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ESC[c]);

  /* ---------------- feedback → /api/feedback → Supabase ---------------- */
  // one id per visit, so the inbox can group what she did in each sitting
  const visitId = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
  function send(kind, data = {}) {
    return fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ visitId, kind, preview, ...data }),
    })
      .then((r) => r.ok)
      .catch(() => false);
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- ambient ---------------- */
  const dust = FX.startDust($("#dust"));
  FX.initFx($("#fx"));
  if (!reduce) FX.followGlow($(".glow"));

  /* ---------------- music ---------------- */
  const music = $("#music");
  const soundBtn = $("#soundBtn");
  let musicWanted = false;
  if (C.music) {
    music.src = C.music;
    soundBtn.hidden = false;
    music.volume = 0.7;
  }
  function playMusic() {
    if (!C.music) return;
    musicWanted = true;
    music.play().then(() => soundBtn.classList.add("playing")).catch(() => {});
  }
  function pauseMusic(user) {
    if (user) musicWanted = false;
    music.pause();
    soundBtn.classList.remove("playing");
  }
  soundBtn.addEventListener("click", () => (music.paused ? playMusic() : pauseMusic(true)));

  /* ---------------- scene order ---------------- */
  const birthday = new Date(C.birthday || "2026-12-18T00:00:00+00:00");
  const locked = !!C.__locked;
  const hasVideos = (C.videos || []).length > 0;
  const has = {
    video: hasVideos || preview,
    sky: !!(C.sky && C.sky.date),
    gift: !!(C.gift && C.gift.reveal),
    openwhen: (C.openWhen || []).length > 0,
    quiz: (C.quiz || []).length > 0,
  };

  const order = ["intro", "hello", "quiz", "reasons", "memories", "sky", "video", "cake", "letter", "wishes", "gift", "openwhen", "reply", "finale"].filter(
    (id) => has[id] !== false
  );
  const scenes = Object.fromEntries($$(".scene").map((s) => [s.dataset.id, s]));
  let current = null;
  const hooks = { enter: {}, leave: {} };

  function go(id) {
    if (current === id) return;
    const prev = scenes[current];
    if (prev) {
      prev.classList.add("leaving");
      prev.classList.remove("active");
      hooks.leave[current]?.();
      setTimeout(() => prev.classList.remove("leaving"), 1100);
    }
    current = id;
    const el = scenes[id];
    el.scrollTop = 0;
    el.classList.add("active");
    const paper = el.classList.contains("paper");
    document.body.classList.toggle("on-paper", paper);
    dust.setTone(paper ? "paper" : "dark");
    const i = order.indexOf(id);
    $("#folioNow").textContent = i < 0 ? "00" : String(i + 1).padStart(2, "0");
    $(".folio").style.visibility = i < 0 ? "hidden" : "";
    hooks.enter[id]?.();
  }
  function next() {
    const i = order.indexOf(current);
    if (i < order.length - 1) go(order[i + 1]);
  }
  $("#folioAll").textContent = String(order.length).padStart(2, "0");
  $$("[data-next]").forEach((b) => b.addEventListener("click", next));

  /* ---------------- countdown ---------------- */
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  // show the date as written in the config (its own time zone), not the viewer's
  const bdParts = (C.birthday || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  $("#cdDate").textContent = bdParts ? `${+bdParts[3]} · ${ROMAN[+bdParts[2] - 1]}` : "";
  function tickClock() {
    const ms = Math.max(0, birthday - Date.now());
    const s = Math.floor(ms / 1000);
    const set = (id, v) => ($(id).textContent = String(v).padStart(2, "0"));
    set("#cdD", Math.floor(s / 86400));
    set("#cdH", Math.floor((s % 86400) / 3600));
    set("#cdM", Math.floor((s % 3600) / 60));
    set("#cdS", s % 60);
    if (ms <= 0 && current === "countdown") {
      // the server holds the gift until the moment; reload to receive it (at most every 20s,
      // in case this phone's clock runs a little fast)
      const last = +sessionStorage.getItem("bday-reload") || 0;
      if (Date.now() - last > 20000) {
        sessionStorage.setItem("bday-reload", String(Date.now()));
        FX.confetti({ count: 200 });
        setTimeout(() => location.reload(), 1200);
      }
    }
  }

  /* ---------------- countdown clues ---------------- */
  const teasers = C.teasers || [];
  function showTeaser(i) {
    const t = teasers[i];
    if (!t) return;
    $("#teaser").hidden = false;
    $("#teaserKicker").textContent = `clue ${i + 1} of ${C.teaserTotal || teasers.length}`;
    $("#teaserText").textContent = t.text;
    $("#teaserPhotoWrap").hidden = !t.photo;
    if (t.photo) {
      $("#teaserPhoto").src = t.photo;
      $("#teaserPhoto").style.filter = `blur(${Math.max(0, Math.min(20, t.blur ?? 10))}px)`;
    }
    $$("#teaserDots button").forEach((b, k) => b.classList.toggle("on", k === i));
  }
  if (locked && teasers.length) {
    const total = Math.max(C.teaserTotal || 0, teasers.length);
    for (let k = 0; k < total; k++) {
      const b = document.createElement("button");
      b.textContent = k + 1;
      if (k >= teasers.length) { b.classList.add("locked"); b.setAttribute("aria-label", "not yet"); }
      else b.addEventListener("click", () => showTeaser(k));
      $("#teaserDots").appendChild(b);
    }
    showTeaser(teasers.length - 1);
    // tell you once per day per phone that she came to peek
    const key = "bday-peek-" + new Date().toDateString();
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, "1");
      send("teaser", { question: "Countdown", answer: `clue ${teasers.length}` });
    }
  }

  /* ---------------- intro ---------------- */
  const name = C.herName || "My Love";
  let li = 0;
  $("#introName").innerHTML = name
    .split(/\s+/)
    .map((w) => `<span class="word">${[...w].map((ch) => `<span style="animation-delay:${0.6 + li++ * 0.06}s">${esc(ch)}</span>`).join("")}</span>`)
    .join(" ");
  const sizeClass = name.length > 22 ? "xlong" : name.length > 12 ? "long" : "";
  if (sizeClass) ["#introName", "#finaleName"].forEach((id) => $(id).classList.add(sizeClass));
  if (name.length > 16) $("#cakeName").classList.add("long");
  $("#introNick").textContent = C.nickname ? `happy birthday, ${C.nickname}` : "happy birthday";
  scenes.intro.querySelector("[data-next]").addEventListener("click", () => {
    playMusic();
    send("opened");
  });
  // she's been all the way through before → offer a shortcut to her letters
  if (has.openwhen && localStorage.getItem("bday-finished")) {
    $("#jumpLetters").hidden = false;
    $("#jumpLetters").addEventListener("click", () => { playMusic(); go("openwhen"); });
  }

  /* ---------------- hello ---------------- */
  $("#helloTitle").textContent = C.hello?.title || "Hey, beautiful.";
  $("#helloText").textContent = C.hello?.text || "";

  /* ---------------- quiz ---------------- */
  const quiz = C.quiz || [];
  let qi = 0;
  $("#quizAll").textContent = quiz.length;
  function renderQuiz() {
    const q = quiz[qi];
    $("#quizStep").textContent = qi + 1;
    $("#quizQ").textContent = q.q;
    $("#quizReply").hidden = true;
    const box = $("#quizOpts");
    box.innerHTML = "";
    q.options.forEach((o, i) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.style.animationDelay = `${0.15 + i * 0.09}s`;
      b.innerHTML = `<b>${"abcd"[i] || "·"}</b><span></span>`;
      b.querySelector("span").textContent = o;
      b.addEventListener("click", () => {
        if (box.dataset.done) return;
        box.dataset.done = 1;
        $$(".opt", box).forEach((x) => x.classList.add(x === b ? "picked" : "dim"));
        const r = b.getBoundingClientRect();
        FX.confetti({ x: r.left + r.width / 2, y: r.top, count: 40, spread: 0.6 });
        send("quiz", { question: q.q, answer: o });
        $("#quizReply p").textContent = q.reply || "Correct.";
        $("#quizReply").hidden = false;
      });
      box.appendChild(b);
    });
    delete box.dataset.done;
  }
  $("#quizNext").addEventListener("click", () => {
    if (qi < quiz.length - 1) { qi++; renderQuiz(); }
    else next();
  });
  if (quiz.length) renderQuiz();


  /* ---------------- reasons ---------------- */
  const deck = $("#deck");
  const reasons = C.reasons || [];
  reasons.forEach((text, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.setProperty("--r", `${(Math.random() - 0.5) * 5}deg`);
    card.style.animationDelay = `${0.3 + i * 0.12}s`;
    card.innerHTML = `
      <div class="face back"><b>${i + 1}</b><small>reason</small></div>
      <div class="face front"><small>no. ${i + 1}</small><p></p></div>`;
    card.querySelector("p").textContent = text;
    card.addEventListener("click", () => {
      if (card.classList.contains("flipped")) return;
      card.classList.add("flipped");
      const r = card.getBoundingClientRect();
      FX.confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 18, spread: 0.8 });
      if ($$(".card.flipped", deck).length === reasons.length) $("#reasonsNext").hidden = false;
    });
    deck.appendChild(card);
  });
  hooks.enter.reasons = () => {
    // let her move on even before flipping every card
    setTimeout(() => ($("#reasonsNext").hidden = false), 14000);
  };

  /* ---------------- memories ring ---------------- */
  const photos = C.photos || [];
  const ring = $("#ring");
  const stage = $("#ringStage");
  const items = photos.map((p, i) => {
    const f = document.createElement("figure");
    f.className = "polaroid";
    const img = new Image();
    img.alt = p.caption || "";
    img.loading = "eager";
    img.decoding = "async";
    img.src = p.src;
    img.onerror = () => (img.style.background = "linear-gradient(#e9b7a2,#5a1426)");
    const cap = document.createElement("figcaption");
    cap.textContent = p.caption || "";
    f.append(img, cap);
    f.dataset.i = i;
    ring.appendChild(f);
    return f;
  });
  let angle = 0, vel = 0, drag = false, lx = 0, moved = 0, radius = 300;
  function layoutRing() {
    const w = stage.clientWidth || innerWidth;
    const pw = Math.max(120, Math.min(220, w * 0.34));
    ring.style.setProperty("--pw", pw + "px");
    stage.style.setProperty("--pw", pw + "px");
    const n = Math.max(items.length, 1);
    radius = Math.max((pw * 1.15 * n) / (2 * Math.PI), pw * 1.1);
    items.forEach((f, i) => {
      f.style.setProperty("--pw", pw + "px");
      f.dataset.a = (360 / n) * i;
    });
  }
  function drawRing() {
    const n = items.length;
    items.forEach((f, i) => {
      const a = (360 / n) * i + angle;
      const rad = (a * Math.PI) / 180;
      const z = Math.cos(rad); // 1 = front
      f.style.transform = `rotateY(${a}deg) translateZ(${radius}px) rotateZ(${Math.sin(i * 1.7) * 4}deg)`;
      f.style.filter = `brightness(${0.45 + 0.55 * ((z + 1) / 2)})`;
      f.style.zIndex = Math.round(z * 100) + 100;
    });
    ring.style.transform = `translateZ(${-radius * 0.55}px) rotateX(-7deg)`;
  }
  let ringRunning = false;
  function ringLoop() {
    if (!ringRunning) return;
    if (!drag) { vel *= 0.94; angle += vel + (reduce ? 0 : 0.12); }
    drawRing();
    requestAnimationFrame(ringLoop);
  }
  stage.addEventListener("pointerdown", (e) => { drag = true; lx = e.clientX; moved = 0; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx);
    vel = dx * 0.25; angle += vel;
  });
  stage.addEventListener("pointerup", (e) => {
    drag = false;
    if (moved > 6) return;
    // tap: find the polaroid under the finger
    stage.releasePointerCapture(e.pointerId);
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".polaroid");
    if (el) openLightbox(photos[+el.dataset.i]);
  });
  stage.addEventListener("pointercancel", () => (drag = false));
  hooks.enter.memories = () => { layoutRing(); ringRunning = true; ringLoop(); };
  hooks.leave.memories = () => (ringRunning = false);
  addEventListener("resize", () => current === "memories" && layoutRing());

  const lb = $("#lightbox");
  function openLightbox(p) {
    if (!p) return;
    $("#lbImg").src = p.src;
    $("#lbCap").textContent = p.caption || "";
    lb.hidden = false;
  }
  lb.addEventListener("click", () => (lb.hidden = true));

  /* ---------------- video ---------------- */
  const reel = $("#reel");
  const vids = C.videos || [];
  function loadVid(i) {
    reel.src = vids[i].src;
    $("#reelCap").textContent = vids[i].caption || "";
    $$("#reelTabs button").forEach((b, k) => b.classList.toggle("on", k === i));
  }
  if (vids.length) {
    if (vids.length > 1) {
      vids.forEach((v, i) => {
        const b = document.createElement("button");
        b.textContent = v.caption || `video ${i + 1}`;
        b.addEventListener("click", () => { loadVid(i); reel.play(); });
        $("#reelTabs").appendChild(b);
      });
    }
    loadVid(0);
  } else {
    reel.hidden = true;
    $("#reelEmpty").hidden = false;
    $("#reelCap").textContent = "your video goes here";
  }
  reel.addEventListener("play", () => pauseMusic(false));
  reel.addEventListener("pause", () => musicWanted && playMusic());
  reel.addEventListener("ended", () => musicWanted && playMusic());
  hooks.leave.video = () => reel.pause();

  /* ---------------- night sky ---------------- */
  let sky = null;
  if (has.sky) {
    const S = C.sky;
    const m = S.date.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    if (m) {
      const h = +m[4], ampm = h >= 12 ? "pm" : "am", h12 = h % 12 || 12;
      $("#skyKicker").textContent = `${S.place ? S.place + " · " : ""}${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]} · ${h12}:${m[5]} ${ampm}`;
    }
    $("#skyTitle").textContent = S.title || "The sky that night.";
    hooks.enter.sky = () => {
      if (!window.THREE || !window.createSky) return;
      if (!sky) sky = createSky($("#skyCanvas"), { date: S.date, lat: S.lat, lon: S.lon });
      sky.start();
      setTimeout(() => ($("#skyHint").textContent = "every star is exactly where it was that night"), 7000);
    };
    hooks.leave.sky = () => sky?.stop();
  }

  /* ---------------- cake ---------------- */
  $("#cakeName").textContent = name;
  let cake = null;
  function cakeDone() {
    send("cake", { answer: "Blew out the candles and made a wish" });
    FX.confetti({ count: 220 });
    setTimeout(() => FX.confetti({ x: innerWidth * 0.2, y: innerHeight * 0.6, count: 90, spread: 0.7 }), 300);
    setTimeout(() => FX.confetti({ x: innerWidth * 0.8, y: innerHeight * 0.6, count: 90, spread: 0.7 }), 500);
    $("#cakeHint").innerHTML = "Wish received.<br/>I hope every bit of it comes true.";
    $(".cake-actions").hidden = true;
    $("#cakeNext").hidden = false;
  }
  hooks.enter.cake = () => {
    if (!window.THREE) { cakeDone(); return; }
    if (!cake) cake = createCake($("#cakeCanvas"), { onAllOut: cakeDone, candleCount: C.candles || 7 });
    cake.start();
  };
  hooks.leave.cake = () => cake?.stop();
  $("#micBtn").addEventListener("click", async () => {
    const ok = await cake?.enableMic();
    const btn = $("#micBtn");
    if (ok) { btn.classList.add("listening"); btn.lastChild.textContent = " Listening… blow!"; }
    else { btn.lastChild.textContent = " No mic — tap the flames"; btn.disabled = true; }
  });

  /* ---------------- letter ---------------- */
  const env = $("#envelope");
  const inner = $("#letterInner");
  let typed = false, skip = false;
  function openLetter() {
    if (env.classList.contains("open")) return;
    env.classList.add("open");
    $("#envHint").hidden = true;
    const r = $("#seal").getBoundingClientRect();
    FX.confetti({ x: r.left + r.width / 2, y: r.top, count: 50, spread: 0.7 });
    setTimeout(() => { env.classList.add("out"); typeLetter(); }, 1700);
  }
  $("#seal").addEventListener("click", openLetter);
  env.addEventListener("click", (e) => {
    if (!env.classList.contains("open")) openLetter();
    else skip = true;
  });
  async function typeLetter() {
    if (typed) return;
    typed = true;
    const paras = [...(C.letter || []), "__sign__"];
    const caret = document.createElement("span");
    caret.className = "caret";
    for (const text of paras) {
      const p = document.createElement("p");
      if (text === "__sign__") { p.className = "sign"; p.textContent = `— forever yours, ${C.fromName || ""}`; inner.appendChild(p); break; }
      inner.appendChild(p);
      for (let i = 0; i <= text.length; i++) {
        if (skip) { p.textContent = text; break; }
        p.textContent = text.slice(0, i);
        p.appendChild(caret);
        inner.scrollTop = inner.scrollHeight;
        const ch = text[i - 1];
        await new Promise((r) => setTimeout(r, ch === "." || ch === "," ? 220 : reduce ? 0 : 24));
      }
      caret.remove();
      if (!skip) await new Promise((r) => setTimeout(r, 380));
    }
    inner.scrollTop = 0;
    $("#letterNext").hidden = false;
  }

  /* ---------------- wishes ---------------- */
  (C.wishes || []).forEach((w) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = w;
    b.addEventListener("click", () => {
      b.classList.toggle("on");
      if (b.classList.contains("on")) {
        const r = b.getBoundingClientRect();
        FX.confetti({ x: r.left + r.width / 2, y: r.top, count: 16, spread: 0.5 });
      }
    });
    $("#chips").appendChild(b);
  });
  $("#wishesNext").addEventListener("click", () => {
    const picked = $$(".chip.on").map((c) => c.textContent);
    send("wishes", { question: "Wishes for the year ahead", answer: picked.length ? picked.join(", ") : "(none picked)" });
    next();
  });

  /* ---------------- scratch-card gift ---------------- */
  if (has.gift) {
    const G = C.gift;
    $("#giftTitle").textContent = G.title || "One more thing…";
    $("#giftHint").textContent = G.hint || "scratch the gold";
    $("#giftReveal").textContent = G.reveal;
    (G.lines || []).forEach((l) => {
      const p = document.createElement("p");
      p.textContent = l;
      $("#giftLines").appendChild(p);
    });
    let card = null;
    hooks.enter.gift = () => {
      if (card) return;
      // wait for the page transition so the canvas has its real size
      setTimeout(() => {
        card = createScratch($("#scratchCanvas"), {
          label: G.hint || "scratch the gold",
          onDone: () => {
            const r = $("#scratch").getBoundingClientRect();
            FX.confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 160 });
            send("gift", { question: G.reveal, answer: "Scratched it off" });
            $("#giftNext").hidden = false;
          },
        });
        card.paint();
      }, 450);
    };
  }

  /* ---------------- open-when letters ---------------- */
  let owReturnTo = null;
  const readSet = new Set(JSON.parse(localStorage.getItem("bday-ow-read") || "[]"));
  (C.openWhen || []).forEach((ow, i) => {
    const b = document.createElement("button");
    b.className = "ow-env" + (readSet.has(i) ? " read" : "");
    b.style.animationDelay = `${0.2 + i * 0.08}s`;
    b.innerHTML = `<span><small>open when</small>${esc(ow.label)}</span>`;
    b.addEventListener("click", () => {
      $("#owLabel").textContent = `open when ${ow.label}`;
      $("#owText").textContent = ow.text;
      $("#owSign").textContent = `— ${C.fromName || ""}`;
      $("#owModal").hidden = false;
      if (!readSet.has(i)) {
        readSet.add(i);
        localStorage.setItem("bday-ow-read", JSON.stringify([...readSet]));
        b.classList.add("read");
      }
      send("openwhen", { question: "Open when…", answer: ow.label });
    });
    $("#owGrid").appendChild(b);
  });
  const closeOw = () => ($("#owModal").hidden = true);
  $("#owClose").addEventListener("click", closeOw);
  $("#owModal").addEventListener("click", (e) => e.target === $("#owModal") && closeOw());
  $("#owNext").addEventListener("click", () => {
    if (owReturnTo) {
      const t = owReturnTo;
      owReturnTo = null;
      go(t);
    } else next();
  });

  /* ---------------- her reply ---------------- */
  $("#replyTitle").textContent = C.replyPage?.title || "Your turn.";
  $("#replyPrompt").textContent = C.replyPage?.prompt || "";

  let photoBlob = null, voiceBlob = null;
  const attErr = (msg) => { $("#attErr").textContent = msg; $("#attErr").hidden = !msg; };
  function showAttachments() {
    $("#attPreview").hidden = !photoBlob && !voiceBlob;
    $("#photoPreview").hidden = !photoBlob;
    $("#voicePreview").hidden = !voiceBlob;
    if (photoBlob) $("#photoPreview").src = URL.createObjectURL(photoBlob);
    if (voiceBlob) $("#voicePreview").src = URL.createObjectURL(voiceBlob);
  }
  // shrink phone photos (often 5–10 MB) to a crisp ~1600px JPEG before upload
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = url;
      });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((res) => c.toBlob(res, "image/jpeg", 0.86));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  $("#replyPhoto").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    attErr("");
    try { photoBlob = await shrink(f); showAttachments(); }
    catch { attErr("That photo couldn't be opened — try a different one."); }
  });
  let rec = null, recChunks = [], recTimer = null;
  $("#recBtn").addEventListener("click", async () => {
    if (rec && rec.state === "recording") { rec.stop(); return; }
    attErr("");
    if (!window.MediaRecorder || !navigator.mediaDevices) { attErr("Voice notes aren't supported in this browser."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      recChunks = [];
      rec.ondataavailable = (ev) => ev.data.size && recChunks.push(ev.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(recTimer);
        $("#recBtn").classList.remove("recording");
        $("#recLabel").textContent = "Record again";
        voiceBlob = new Blob(recChunks, { type: (rec.mimeType || "audio/webm").split(";")[0] });
        showAttachments();
      };
      rec.start();
      const t0 = Date.now();
      $("#recBtn").classList.add("recording");
      recTimer = setInterval(() => {
        const sec = Math.floor((Date.now() - t0) / 1000);
        $("#recLabel").textContent = `Recording… ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")} · tap to stop`;
        if (sec >= 120) rec.stop(); // 2 minutes max
      }, 250);
    } catch {
      attErr("I couldn't reach the microphone. Allow it in your browser and try again.");
    }
  });
  $("#attRemove").addEventListener("click", () => {
    photoBlob = null;
    voiceBlob = null;
    $("#replyPhoto").value = "";
    showAttachments();
  });

  async function upload(blob) {
    const fd = new FormData();
    const ext = blob.type.includes("jpeg") ? "jpg" : blob.type.split("/")[1] || "bin";
    fd.append("file", blob, `reply.${ext}`);
    fd.append("visitId", visitId);
    fd.append("preview", String(preview));
    try { return (await fetch("/api/upload", { method: "POST", body: fd })).ok; } catch { return false; }
  }

  $("#replyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $("#replyText").value.trim();
    if (!text && !photoBlob && !voiceBlob) { $("#replyText").focus(); return; }
    if (rec && rec.state === "recording") {
      await new Promise((r) => { rec.addEventListener("stop", r, { once: true }); rec.stop(); });
    }
    const btn = $("#replySend");
    btn.disabled = true;
    btn.textContent = "Sending…";
    attErr("");
    const jobs = [];
    if (text) jobs.push(send("reply", { question: C.replyPage?.prompt || "", answer: text }));
    if (photoBlob) jobs.push(upload(photoBlob));
    if (voiceBlob) jobs.push(upload(voiceBlob));
    const ok = (await Promise.all(jobs)).every(Boolean);
    if (!ok) {
      btn.disabled = false;
      btn.textContent = "Try again ♥";
      return;
    }
    $("#replyForm").hidden = true;
    $("#replySent").hidden = false;
    $("#replySkip").textContent = "One last thing →";
    $("#replySkip").classList.remove("small");
    const r = $("#replySent").getBoundingClientRect();
    FX.confetti({ x: r.left + r.width / 2, y: r.top, count: 60, spread: 0.7 });
  });

  /* ---------------- finale ---------------- */
  $("#finaleLine").textContent = C.finale?.line || "";
  $("#finaleName").textContent = name;
  $("#finaleSign").textContent = `with all my love, ${C.fromName || ""}`;
  hooks.enter.finale = () => {
    send("finished");
    localStorage.setItem("bday-finished", "1");
    FX.fireworks(true);
    FX.confetti({ count: 180 });
  };
  hooks.leave.finale = () => FX.fireworks(false);
  $("#replay").addEventListener("click", () => location.reload());
  if (has.openwhen) {
    $("#toLetters").addEventListener("click", () => { owReturnTo = "finale"; go("openwhen"); });
  } else $("#toLetters").hidden = true;

  /* ---------------- start ---------------- */
  if (locked) {
    tickClock();
    setInterval(tickClock, 1000);
    go("countdown");
  } else {
    go("intro");
  }

  // dev helper: ?scene=cake jumps straight to a page (only with ?preview)
  if (preview && params.get("scene") && scenes[params.get("scene")]) go(params.get("scene"));
})();
