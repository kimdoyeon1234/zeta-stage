// [Creator Studio] 색 고르기 창. 브라우저 기본 색 선택 창 대신 제타 편집 화면과 같은 모양으로 띄운다.
// 채도·밝기 사각형, 색상 막대, HEX 입력, 추천 색으로 고르고, 바뀔 때마다 onChange(hex)를 부른다.
window.ZSC = window.ZSC || {};

ZSC.colorPicker = {
  SWATCHES: ["#ffffff", "#e5e5e5", "#8e8e93", "#2c2c2e", "#151516", "#0b0b0d", "#6728ff", "#9b7bff",
    "#ff5c8a", "#ff9f43", "#ffd166", "#3ddc97", "#38e8e0", "#4d8dff", "#c48b5c", "#7a1f3d"],

  toHsv(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  },
  toHex({ h, s, v }) {
    const f = (k) => { const x = (k + h / 60) % 6; return v - v * s * Math.max(0, Math.min(x, 4 - x, 1)); };
    return "#" + [f(5), f(3), f(1)].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
  },
  valid(hex) {
    return /^#[0-9a-f]{6}$/i.test(hex);
  },

  close() {
    if (this.el) { this.el.remove(); this.el = null; }
    this.key = null;
    document.querySelectorAll(".zsc-st-pick.zsc-st-on").forEach((b) => b.classList.remove("zsc-st-on"));
    document.removeEventListener("pointerdown", this.outside, true);
    document.removeEventListener("keydown", this.esc, true);
    window.removeEventListener("blur", this.blur);
  },

  // anchor: 누른 동그라미, root: 창을 붙일 곳(편집기 모달)
  open(anchor, root, value, onChange) {
    this.close();
    let hsv = this.toHsv(this.valid(value) ? value : "#6728ff");
    const el = document.createElement("div");
    el.className = "zsc-cp";
    el.innerHTML = `
      <div class="zsc-cp-sv"><i class="zsc-cp-knob"></i></div>
      <div class="zsc-cp-hue"><i class="zsc-cp-knob"></i></div>
      <div class="zsc-cp-row"><span class="zsc-cp-now"></span><input class="zsc-cp-hex" maxlength="7" spellcheck="false"></div>
      <div class="zsc-cp-sw">${this.SWATCHES.map((c) => `<button type="button" data-cp="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}</div>`;
    root.appendChild(el);
    this.el = el;

    const sv = el.querySelector(".zsc-cp-sv");
    const hue = el.querySelector(".zsc-cp-hue");
    const hex = el.querySelector(".zsc-cp-hex");
    const paint = (from) => {
      const now = this.toHex(hsv);
      sv.style.background = `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`;
      sv.firstElementChild.style.cssText = `left:${hsv.s * 100}%;top:${(1 - hsv.v) * 100}%;background:${now}`;
      hue.firstElementChild.style.cssText = `left:${hsv.h / 3.6}%;background:hsl(${hsv.h} 100% 50%)`;
      el.querySelector(".zsc-cp-now").style.background = now;
      if (from !== "hex") hex.value = now;
      el.querySelectorAll("[data-cp]").forEach((b) => b.classList.toggle("on", b.dataset.cp === now));
      if (from) onChange(now);
    };
    const drag = (area, move) => area.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      area.setPointerCapture(event.pointerId);
      const at = (e) => {
        const r = area.getBoundingClientRect();
        move(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
        paint("drag");
      };
      at(event);
      area.onpointermove = at;
      area.onpointerup = () => { area.onpointermove = null; };
    });
    drag(sv, (x, y) => { hsv.s = x; hsv.v = 1 - y; });
    drag(hue, (x) => { hsv.h = Math.min(359.9, x * 360); });
    hex.addEventListener("focus", () => hex.select());
    hex.addEventListener("input", () => {
      const v = hex.value.trim().startsWith("#") ? hex.value.trim() : "#" + hex.value.trim();
      if (this.valid(v)) { hsv = this.toHsv(v.toLowerCase()); paint("hex"); }
    });
    el.addEventListener("click", (event) => {
      const b = event.target.closest("[data-cp]");
      if (b) { hsv = this.toHsv(b.dataset.cp); paint("swatch"); }
    });
    // 클릭이 편집기의 다른 버튼 처리로 번지지 않게 막는다.
    el.addEventListener("click", (event) => event.stopPropagation());

    // 위치: 누른 동그라미 아래, 화면 밖으로 나가면 위로
    const a = anchor.getBoundingClientRect();
    const w = 232;
    el.style.left = Math.max(8, Math.min(innerWidth - w - 8, a.left + a.width / 2 - w / 2)) + "px";
    const below = a.bottom + 8;
    el.style.top = (below + 300 > innerHeight ? Math.max(8, a.top - 8 - el.offsetHeight) : below) + "px";

    this.outside = (event) => { if (!el.contains(event.target) && !anchor.contains(event.target)) this.close(); };
    this.esc = (event) => { if (event.key === "Escape") { event.stopPropagation(); this.close(); } };
    document.addEventListener("pointerdown", this.outside, true);
    document.addEventListener("keydown", this.esc, true);
    // 미리보기(iframe)를 누르면 이 문서에는 클릭이 오지 않고 창 포커스만 빠진다.
    this.blur = () => setTimeout(() => { if (document.activeElement && document.activeElement.tagName === "IFRAME") this.close(); }, 0);
    window.addEventListener("blur", this.blur);
    paint();
  },
};
