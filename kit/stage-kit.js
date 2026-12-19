// 제타 스테이지 연출 키트 (window.ZS)
// AI가 만든 연출 HTML이 sandbox 안에서 가져다 쓰는 부품 모음.
// 오프닝, 날씨, 환경음, 프로필 카드처럼 AI가 매번 새로 짜기 어렵거나 자주 틀리는 부분을 여기서 맡는다.
// AI 프롬프트(background.js)에 이 파일의 사용법이 적혀 있다.

(function () {
  const ZS = (window.ZS = window.ZS || {});
  ZS.data = window.ZS_DATA || { profile: null };

  // Creator Studio 디자인 템플릿이 쓰는 소개글 내용. (블록 편집기 또는 작품 설명에서 읽어 온 값)
  // { title, sub, tagline, tags[], characters[{ name, desc, info[[라벨,값]], traits[] }], relations[[이름,관계,이름]],
  //   sections[{ title, text }], start, notices[] }
  ZS.content = Object.assign({ title: "", sub: "", tagline: "", tags: [], characters: [], relations: [], sections: [], start: "", notices: [], images: [],
    hook: { lines: [], quote: "" }, rules: [], ranks: [], secrets: [], question: "",
    timetable: { title: "", rows: [] }, timeline: { title: "", rows: [] }, chat: { title: "", rows: [] } },
    (window.ZS_DATA && window.ZS_DATA.content) || {});
  // 템플릿에서 글자를 HTML에 넣을 때 쓰는 이스케이프. 줄바꿈은 <br>로 바꾼다.
  ZS.esc = (text) => String(text == null ? "" : text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "<br>");

  const $ = (target) => (typeof target === "string" ? document.querySelector(target) : target);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const css = (text) => {
    const style = document.createElement("style");
    style.textContent = text;
    document.head.appendChild(style);
  };

  // 받침이 있으면 a("이"), 없으면 b("가")를 붙인다. 예) 차예서가, 유진이
  ZS.josa = function (word, a, b) {
    const code = (word || "").charCodeAt(word.length - 1) - 0xac00;
    if (code < 0 || code > 11171) return b;
    return code % 28 ? a : b;
  };

  // ---------------------------------------------------------------- 시간대
  // 지금 시각으로 dawn / day / evening / night 중 하나를 돌려준다.
  ZS.timeOfDay = function (date = new Date()) {
    const h = date.getHours();
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 17) return "day";
    if (h >= 17 && h < 20) return "evening";
    return "night";
  };

  const SKIES = {
    dawn: "linear-gradient(180deg,#2b3a67 0%,#c56c86 60%,#f6b48f 100%)",
    day: "linear-gradient(180deg,#5aa0e6 0%,#a9d3f5 70%,#e8f3fb 100%)",
    evening: "linear-gradient(180deg,#2d1b4e 0%,#b5476b 55%,#f39a5b 100%)",
    night: "linear-gradient(180deg,#05060f 0%,#141a3a 60%,#2a2350 100%)",
  };
  // 요소 배경을 지금 시간대 하늘로 칠한다. time을 주면 그 시간대로 고정.
  ZS.sky = function (target, time) {
    const el = $(target);
    el.style.background = SKIES[time || ZS.timeOfDay()];
    el.style.transition = "background 2s";
    return el;
  };

  // ---------------------------------------------------------------- 날씨·빛 효과
  // ZS.weather(요소, "snow" | "rain" | "sakura" | "fireflies" | "sparkle", { amount: 0.5~2 })
  // 요소 위에 canvas를 깔아 효과를 그린다. 돌려받은 객체의 stop()으로 끌 수 있다.
  ZS.weather = function (target, type, options = {}) {
    const host = $(target);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5";
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const amount = options.amount || 1;
    let w = 0, h = 0;
    const resize = () => {
      w = canvas.width = host.clientWidth;
      h = canvas.height = host.clientHeight;
    };
    resize();
    new ResizeObserver(resize).observe(host);

    const count = Math.round({ snow: 90, rain: 140, sakura: 40, fireflies: 30, sparkle: 50 }[type] * amount) || 60;
    const rand = (a, b) => a + Math.random() * (b - a);
    const make = () => ({
      x: rand(0, w), y: rand(-h, h), r: rand(1, 3.5), s: rand(0.4, 1.4),
      a: rand(0, Math.PI * 2), spin: rand(-0.03, 0.03), life: rand(0, 1),
    });
    const parts = Array.from({ length: count }, make);

    const draw = {
      snow(p) {
        p.y += p.s; p.x += Math.sin((p.a += 0.01)) * 0.4;
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      },
      rain(p) {
        p.y += p.s * 9; p.x -= p.s * 1.2;
        ctx.strokeStyle = "rgba(190,210,255,.45)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 2, p.y - 12 * p.s); ctx.stroke();
      },
      sakura(p) {
        p.y += p.s * 0.9; p.x += Math.sin((p.a += 0.02)) * 0.8 + 0.3; p.spin += 0.0005;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a * 2);
        ctx.fillStyle = "rgba(255,183,204,.9)";
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * 2.2, p.r * 1.3, 0, 0, 7); ctx.fill();
        ctx.restore();
      },
      fireflies(p) {
        p.x += Math.cos((p.a += 0.01)) * 0.5; p.y += Math.sin(p.a * 1.3) * 0.3; p.life += 0.01;
        const glow = (Math.sin(p.life * 3) + 1) / 2;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10);
        g.addColorStop(0, `rgba(255,240,140,${0.9 * glow})`); g.addColorStop(1, "rgba(255,240,140,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, 7); ctx.fill();
      },
      sparkle(p) {
        p.life += 0.015;
        const a = Math.max(0, Math.sin(p.life * 2));
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.save(); ctx.translate(p.x, p.y);
        ctx.fillRect(-p.r / 2, -p.r * 2, p.r, p.r * 4); ctx.fillRect(-p.r * 2, -p.r / 2, p.r * 4, p.r);
        ctx.restore();
        if (p.life > Math.PI) Object.assign(p, make(), { y: rand(0, h), life: 0 });
      },
    }[type] || (() => {});

    let running = true;
    (function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        draw(p);
        if (p.y > h + 20 || p.x < -30 || p.x > w + 30) Object.assign(p, make(), { y: -10 });
        if (type === "fireflies" && (p.y < 0 || p.y > h)) p.y = rand(0, h);
      }
      requestAnimationFrame(loop);
    })();
    return { stop() { running = false; canvas.remove(); } };
  };

  // 은은한 조명. "spotlight"는 가운데만 밝게, "warm"/"cold"는 색 필터.
  ZS.light = function (target, type = "spotlight") {
    const host = $(target);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const layer = document.createElement("div");
    const bg = {
      spotlight: "radial-gradient(ellipse at 50% 35%, rgba(255,255,255,0) 30%, rgba(0,0,0,.65) 100%)",
      warm: "linear-gradient(180deg, rgba(255,170,90,.18), rgba(255,120,60,.08))",
      cold: "linear-gradient(180deg, rgba(120,170,255,.18), rgba(60,90,160,.1))",
    }[type];
    layer.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:4;background:${bg}`;
    host.appendChild(layer);
    return layer;
  };

  // ---------------------------------------------------------------- 소리
  // 브라우저는 사용자가 한 번 눌러야 소리를 낼 수 있다. 그래서 소리는 항상 버튼으로 켠다.
  let audioCtx = null;
  const getAudio = () => (audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)());

  // 저작권 걱정 없는 환경음을 브라우저에서 직접 만든다. type: "rain" | "wind" | "fire" | "waves"
  ZS.ambient = function (type, volume = 0.3) {
    const ac = getAudio();
    const seconds = 4;
    const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // 갈색 잡음(낮고 부드러운 소리)
      data[i] = type === "rain" ? white * 0.5 : last * 3.5;
      // 모닥불: 가끔 튀는 '탁' 소리
      if (type === "fire" && Math.random() < 0.0004) {
        for (let k = 0; k < 300 && i + k < data.length; k++) data[i + k] += (Math.random() * 2 - 1) * (1 - k / 300);
      }
    }
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = type === "rain" ? "highpass" : "lowpass";
    filter.frequency.value = { rain: 1200, wind: 500, fire: 900, waves: 400 }[type] || 600;
    const gain = ac.createGain();
    gain.gain.value = volume;
    // 바람·파도는 소리 크기를 천천히 오르내리게 한다.
    if (type === "wind" || type === "waves") {
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.frequency.value = type === "wind" ? 0.15 : 0.09;
      lfoGain.gain.value = volume * 0.8;
      lfo.connect(lfoGain).connect(gain.gain);
      lfo.start();
    }
    source.connect(filter).connect(gain).connect(ac.destination);
    source.start();
    return { stop() { source.stop(); } };
  };

  // 작가가 넣은 음원 주소를 반복 재생한다.
  ZS.bgm = function (url, volume = 0.5) {
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = volume;
    audio.play().catch(() => {});
    return { stop() { audio.pause(); }, audio };
  };

  // ♪ 버튼 하나로 BGM과 환경음을 같이 켜고 끈다.
  // ZS.soundButton(요소, { bgm: "https://...mp3", ambient: "rain" })
  ZS.soundButton = function (target, { bgm, ambient, label = "소리 켜기" } = {}) {
    const button = document.createElement("button");
    button.className = "zs-sound";
    button.textContent = "♪ " + label;
    css(".zs-sound{position:absolute;left:12px;bottom:12px;z-index:20;border:0;border-radius:999px;padding:6px 12px;background:rgba(0,0,0,.55);color:#fff;font:13px sans-serif;cursor:pointer}");
    let playing = [];
    button.onclick = () => {
      if (playing.length) {
        playing.forEach((p) => p.stop());
        playing = [];
        button.textContent = "♪ " + label;
        return;
      }
      if (bgm) playing.push(ZS.bgm(bgm));
      if (ambient) playing.push(ZS.ambient(ambient));
      button.textContent = "♪ 소리 끄기";
    };
    const host = $(target);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.appendChild(button);
    return button;
  };

  // ---------------------------------------------------------------- 게임 오프닝
  // ZS.opening(요소, { scenes: [{ title, text, image, weather, time }], onEnd })
  // 장면을 하나씩 보여 주는 오프닝. 건너뛰기·처음부터·단계 버튼이 항상 붙는다.
  css(`
    .zs-op{position:relative;min-height:420px;border-radius:14px;overflow:hidden;color:#fff;font:15px/1.7 sans-serif}
    .zs-op-scene{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:28px;opacity:0;transition:opacity .8s;background-size:cover;background-position:center}
    .zs-op-scene.on{opacity:1;position:relative;min-height:420px}
    .zs-op-scene h2{margin:0 0 8px;font-size:26px;letter-spacing:.04em;text-shadow:0 2px 12px rgba(0,0,0,.6)}
    .zs-op-scene p{margin:0;max-width:520px;text-shadow:0 1px 8px rgba(0,0,0,.8);white-space:pre-line}
    .zs-op-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 30%,rgba(0,0,0,.75));pointer-events:none}
    .zs-op-ui{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:6px;z-index:30;align-items:center}
    .zs-op-ui button{border:0;border-radius:999px;padding:4px 10px;background:rgba(0,0,0,.5);color:#fff;font:12px sans-serif;cursor:pointer}
    .zs-op-ui button.on{background:#8b5cf6}
    .zs-op-ui .sp{flex:1}
    .zs-op-next{position:absolute;right:16px;bottom:14px;z-index:30;border:0;background:none;color:#fff;font:14px sans-serif;cursor:pointer;opacity:.85}
  `);
  ZS.opening = function (target, { scenes = [], onEnd, typing = true } = {}) {
    const host = $(target);
    host.classList.add("zs-op");
    host.innerHTML = "";
    let index = -1;
    let timer = null;
    const effects = [];
    const sceneEls = scenes.map((scene) => {
      const el = document.createElement("section");
      el.className = "zs-op-scene";
      if (scene.image) el.style.backgroundImage = `url("${scene.image}")`;
      else ZS.sky(el, scene.time);
      el.innerHTML = `<div class="zs-op-shade"></div><div style="position:relative;z-index:6"><h2></h2><p></p></div>`;
      el.querySelector("h2").textContent = scene.title || "";
      host.appendChild(el);
      return el;
    });
    const ui = document.createElement("div");
    ui.className = "zs-op-ui";
    ui.innerHTML = scenes.map((s, i) => `<button data-go="${i}">${i + 1}</button>`).join("") +
      `<span class="sp"></span><button data-act="restart">처음부터 ↺</button><button data-act="skip">건너뛰기 ⏭</button>`;
    host.appendChild(ui);
    const next = document.createElement("button");
    next.className = "zs-op-next";
    next.textContent = "다음 ▸";
    host.appendChild(next);

    const type = (p, text, instant) => {
      clearInterval(timer);
      if (instant || !typing) { p.textContent = text; return; }
      let i = 0;
      p.textContent = "";
      timer = setInterval(() => {
        p.textContent = text.slice(0, ++i);
        if (i >= text.length) clearInterval(timer);
      }, 28);
    };
    const go = (i, instant) => {
      index = clamp(i, 0, scenes.length - 1);
      effects.splice(0).forEach((e) => e.stop());
      sceneEls.forEach((el, k) => el.classList.toggle("on", k === index));
      ui.querySelectorAll("[data-go]").forEach((b) => b.classList.toggle("on", Number(b.dataset.go) === index));
      const scene = scenes[index];
      if (scene.weather) effects.push(ZS.weather(sceneEls[index], scene.weather));
      type(sceneEls[index].querySelector("p"), scene.text || "", instant);
      next.textContent = index === scenes.length - 1 ? "끝 ✓" : "다음 ▸";
    };
    ui.onclick = (e) => {
      if (e.target.dataset.go) go(Number(e.target.dataset.go));
      if (e.target.dataset.act === "restart") go(0);
      if (e.target.dataset.act === "skip") { go(scenes.length - 1, true); if (onEnd) onEnd(); }
    };
    next.onclick = () => {
      if (index === scenes.length - 1) { if (onEnd) onEnd(); return; }
      go(index + 1);
    };
    if (scenes.length) go(0);
    return { go, skip: () => ui.querySelector('[data-act="skip"]').click() };
  };

  // ---------------------------------------------------------------- 프로필 카드
  // ZS.profileCard(요소, 캐릭터) : 구조화된 캐릭터 정보로 프로필 카드를 그린다. (ZS.data.profile.characters의 한 명)
  css(`
    .zs-card{background:rgba(20,20,28,.85);border-radius:14px;padding:16px;color:#eee;font:14px/1.6 sans-serif}
    .zs-card h3{margin:0;font-size:20px}.zs-card .m{color:#aaa;font-size:13px}
    .zs-card .t{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
    .zs-card .t span{background:#322a45;color:#d8ccff;border-radius:999px;padding:2px 10px;font-size:12px}
    .zs-card q{display:block;margin-top:10px;color:#e9e3ff}
  `);
  ZS.profileCard = function (target, c) {
    const host = $(target);
    const card = document.createElement("div");
    card.className = "zs-card";
    const meta = [c.age, c.gender, c.height_cm ? c.height_cm + "cm" : "", c.affiliation].filter(Boolean).join(" · ");
    card.innerHTML = "<h3></h3><div class=m></div><div class=t></div><q></q>";
    card.querySelector("h3").textContent = c.name || "";
    card.querySelector(".m").textContent = meta;
    (c.personality || []).forEach((t) => {
      const s = document.createElement("span");
      s.textContent = t;
      card.querySelector(".t").appendChild(s);
    });
    if (c.sample_line) card.querySelector("q").textContent = c.sample_line;
    else card.querySelector("q").remove();
    host.appendChild(card);
    return card;
  };
})();
