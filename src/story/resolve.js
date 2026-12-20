// [Story Manager] 미해결 사건이 대화에서 풀렸는지 브라우저 안에서만 판단한다. (AI 호출 없음)
// 사건 이름과 내용에서 "대상"(을/를 앞 단어, 이름의 명사)과 "행동"(동사 어간)을 뽑고,
// 행동이 끝난 꼴(찾았, 건넸, 받았, 찾아 줬 …)이 대상과 같은 메시지에 나오면 풀린 것으로 본다.
// 부정(못, 안, 않), 질문(?), 앞으로의 일(-려고, -ㄹ게, -다고)이 섞인 문장은 빼서 잘못 풀리는 일을 줄인다.
window.ZSC = window.ZSC || {};

ZSC.resolve = {
  BASE: 0xac00,
  split(ch) {
    const c = ch.charCodeAt(0) - this.BASE;
    if (c < 0 || c > 11171) return null;
    return { l: Math.floor(c / 588), v: Math.floor((c % 588) / 28), t: c % 28 };
  },
  join(l, v, t) {
    return String.fromCharCode(this.BASE + l * 588 + v * 28 + t);
  },

  // 같은 뜻으로 자주 쓰는 동사. 어간끼리 묶는다.
  SAME: [["찾", "발견하"], ["건네", "주", "내밀", "건네주"], ["받", "건네받"], ["사", "사 주"], ["고백하", "털어놓"], ["화해하", "사과하"], ["돕", "도와주"], ["끝내", "마치", "마무리하"]],

  // 어간 + 아/어 꼴 (찾 → 찾아, 건네 → 건네, 주 → 줘, 하 → 해, 돕 → 도와)
  conn(stem) {
    const last = stem.slice(-1);
    const head = stem.slice(0, -1);
    if (last === "하") return head + "해";
    if (last === "돕") return head + "도와";
    const j = this.split(last);
    if (!j) return stem + "어";
    if (j.t) return stem + (j.v === 0 || j.v === 8 ? "아" : "어");
    const map = { 0: 0, 4: 4, 1: 1, 5: 5, 6: 6, 9: 9, 14: 14, 8: 9, 13: 14, 20: 6, 18: 4 };
    if (map[j.v] === undefined) return stem + "어";
    return head + this.join(j.l, map[j.v], 0);
  },
  // 받침 ㅆ을 붙여 지난 꼴로 (찾아 → 찾았, 건네 → 건넸)
  past(conn) {
    const j = this.split(conn.slice(-1));
    if (!j || j.t) return conn + "었";
    return conn.slice(0, -1) + this.join(j.l, j.v, 20);
  },
  // 어간 하나로 "이미 일어난 일" 꼴을 만든다.
  forms(stem) {
    const c = this.conn(stem);
    const out = [this.past(c), c + " 줬", c + "줬", c + " 드렸", c + "드렸", c + " 냈", c + "냈", c + "들었"];
    const j = this.split(stem.slice(-1));
    // 지금 일어나는 서술 (한결이 커피를 건넨다, 서류를 찾는다)
    if (j && !j.t) out.push(stem.slice(0, -1) + this.join(j.l, j.v, 4) + "다");
    else out.push(stem + "는다", stem + "은 ");
    return out;
  },
  stems(stem) {
    const group = this.SAME.find((g) => g.includes(stem));
    return group ? group : [stem];
  },

  // 사건에서 대상과 행동을 뽑는다.
  analyze(ev) {
    const targets = new Set();
    const verbs = new Set();
    const words = (s) => String(s || "").replace(/[.,!?"'“”‘’]/g, " ").split(/\s+/).filter(Boolean);
    const verbOf = (w) => {
      if (/(는다|ㄴ다)$/.test(w)) return w.replace(/는다$/, "");
      const m = w.match(/^(.+?)(한다|하다|하기)$/);
      if (m) return m[1] + "하";
      if (/다$/.test(w) || /기$/.test(w)) {
        const s = w.slice(0, -1);
        const j = this.split(s.slice(-1));
        // 건넨다 → 건네 (받침 ㄴ을 뗀다)
        if (/다$/.test(w) && j && j.t === 4) return s.slice(0, -1) + this.join(j.l, j.v, 0);
        return s;
      }
      return null;
    };
    const title = words(ev.title);
    const text = words(ev.text);
    // 이름: 마지막 단어가 동사(받기, 찾기)면 행동, 나머지는 대상
    title.forEach((w, i) => {
      const v = i === title.length - 1 ? verbOf(w) : null;
      if (v && v.length) verbs.add(v);
      // 누구에게 받는지(한결에게)는 대상이 아니다. 인물 이름은 대화에 늘 나와서 판단에 도움이 안 된다.
      else if (w.length >= 2 && !/(에게|한테|께|랑|하고)$/.test(w)) targets.add(w.replace(/(을|를|이|가|은|는)$/, ""));
    });
    // 내용: 을/를이 붙은 단어는 대상, 마지막 동사는 행동
    text.forEach((w) => { if (/[을를]$/.test(w) && w.length >= 3) targets.add(w.slice(0, -1)); });
    for (let i = text.length - 1; i >= 0; i--) {
      const v = verbOf(text[i]);
      if (v && v.length) { verbs.add(v); break; }
    }
    const done = String(ev.done || "").split(",").map((w) => w.trim()).filter(Boolean);
    // 비밀 사건: 누군가 모르는 사실이 밝혀지면 풀린다. 행동 대신 "알게 됨/털어놓음" 꼴을 보고,
    // 대상은 이름의 명사와 내용 속 장소·물건(에서/에/을/를/로가 붙은 단어)으로 잡는다.
    if (this.SECRET.test(ev.title + " " + ev.text)) {
      const detail = new Set([...targets].filter((t) => !/(과|와|의)$/.test(t)));
      title.forEach((w) => { if (/(과|와|의)$/.test(w)) detail.delete(w); });
      text.forEach((w) => {
        const m = w.match(/^(.{2,}?)(에서|에게|에|을|를|으로|로)$/);
        if (m && !/(에게)$/.test(w)) detail.add(m[1]);
      });
      ["비밀", "이전", "예전", "옛날", "오늘", "어제", "나중", "지금", "사실"].forEach((w) => detail.delete(w));
      [...detail].forEach((t) => (this.SAME_NOUN.find((g) => g.includes(t)) || []).forEach((x) => detail.add(x)));
      return { secret: true, targets: [...detail], verbs: [], forms: this.KNOW, done };
    }
    const forms = [...verbs].flatMap((v) => this.stems(v)).flatMap((v) => this.forms(v));
    return { targets: [...targets].filter((t) => t.length >= 1), verbs: [...verbs], forms: [...new Set(forms)], done };
  },

  SECRET: /(모르|몰라|모른|숨기|숨긴|숨겨|비밀)/,
  // 모르던 사실이 드러났다는 꼴
  KNOW: ["알았", "알게 됐", "알게 되었", "알게 된", "알아챘", "알아차렸", "눈치챘", "깨달았", "알아봤", "기억났", "기억해 냈", "기억해냈",
    "들켰", "들통", "털어놨", "털어놓았", "고백했", "밝혔", "말해 줬", "말해줬", "얘기했", "이야기했", "사실은", "사실 "],
  SAME_NOUN: [["아래집", "아랫집", "윗집", "위층", "아래층", "아랫층"], ["원룸촌", "원룸"]],
  BLOCK: /(못|안 |않|없었|없어|아직|려고|ㄹ게|을게|줄게|줄래|주세요|해 주|다고|대요|래요|싶|면 |거예요|거야|게요)/,
  sentences(text) {
    return String(text).split(/(?<=[.!?。\n…~])\s*/).map((s) => s.trim()).filter(Boolean);
  },
  // 메시지 하나가 사건을 풀었는지. 풀었으면 근거 문장을 돌려준다.
  check(info, text) {
    for (const s of this.sentences(text)) {
      if (info.done.some((w) => s.includes(w))) return s;
    }
    if (!info.forms.length) return null;
    const hasTarget = !info.targets.length || info.targets.some((t) => text.includes(t));
    if (!hasTarget) return null;
    for (const s of this.sentences(text)) {
      if (/\?\s*$/.test(s) || this.BLOCK.test(s)) continue;
      if (info.forms.some((f) => s.includes(f))) return s;
    }
    return null;
  },
};
