// [Creator Studio] 기본 디자인 템플릿 (마켓 샘플)
// 디자인 = sandbox 안에서 ZS.content(소개글 내용)를 읽어 그리는 HTML. 글자는 디자인에 들어 있지 않아 누구 작품에나 쓸 수 있다.
// 여기에는 필름 표지, 관리국 단말기, 수인 도감이 있고, 장르별 기본·연출 템플릿은 designs-genre.js에 있다.
// sample: 이 디자인의 블록 구성과 예시 내용. 디자인을 고르면 이 순서대로 블록이 바뀐다. 예시 문장은 모두 새로 지은 것이다.
// names / fields: 이 디자인에서 블록과 입력칸이 화면의 어느 부분인지 알 수 있게 붙이는 이름
// 접는 칸(details)은 기밀, 숨긴 이야기처럼 독자가 궁금해서 눌러 보는 내용에만 쓴다.

(() => {
  // 모든 디자인이 같이 쓰는 머리 부분: 여백 없이 제타 작품 설명 칸 너비를 꽉 채운다.
  const head = (css) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box;min-width:0}html,body{margin:0;padding:0;background:transparent}body{font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all;overflow-wrap:anywhere}
.sil{display:block;overflow:hidden}.sil svg{display:block;width:100%;height:100%}
details.sec>summary{list-style:none;cursor:pointer;user-select:none}details.sec>summary::-webkit-details-marker{display:none}
details.sec>summary .lk:after{content:"눌러서 보기"}details.sec[open]>summary .lk:after{content:"접기"}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
${css}</style></head><body><div id="app"></div><script>
const c=ZS.content,e=ZS.esc,app=document.getElementById("app");
const L=(t)=>e(t).replace(/\\n/g,"<br>");
const info=(ch)=>ch.info.map(([k,v])=>v?e(k)+" "+e(v):e(k));
const val=(ch,re)=>{const f=(ch.info||[]).find(([k])=>re.test(k));return f?f[1]:"";};
const others=(ch,re)=>(ch.info||[]).filter(([k])=>!re.test(k));
const num=(v)=>{const n=parseFloat(String(v||"").replace(/[^0-9.]/g,""));return isNaN(n)?null:n;};
const src=(u)=>String(u||"").replace(/["'<>\\s]/g,"");
const pic=(u,cls)=>u?'<img class="'+(cls||"")+'" src="'+src(u)+'" alt="">':"";
const SIL='<svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMax slice"><path d="M150 70c38 0 62 30 62 72 0 30-12 56-28 70v18c40 8 76 30 86 70l6 70H24l6-70c10-40 46-62 86-70v-18c-16-14-28-40-28-70 0-42 24-72 62-72z" style="fill:var(--sil,#05070b)"/></svg>';
const ph=(u,cls)=>u?'<img class="'+(cls||"")+'" src="'+src(u)+'" alt="">':'<div class="'+(cls||"")+' sil">'+SIL+'</div>';
const sec=(t,b,cls)=>'<details class="sec '+(cls||"")+'"><summary><span class="st">'+e(t||"기밀")+'</span><span class="lk"></span></summary><div class="sb">'+L(b)+'</div></details>';
const imgs=c.images||[],H=c.hook||{lines:[],quote:""},TT=c.timetable||{rows:[]},TL=c.timeline||{rows:[]},CH=c.chat||{rows:[]};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const misc=(done)=>{let h="";const has=(k)=>done.indexOf(k)<0;
if(has("sections"))c.sections.forEach(s=>{h+='<div class="m-box">'+(s.title?'<div class="m-h">'+e(s.title)+'</div>':'')+'<p>'+L(s.text)+'</p></div>';});
if(has("rules"))(c.rules||[]).forEach(r=>{h+='<div class="m-box"><div class="m-h">'+e(r.title||"규칙")+'</div><ul>'+r.items.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul></div>';});
if(has("ranks"))(c.ranks||[]).forEach(r=>{h+='<div class="m-box"><div class="m-h">'+e(r.title||"서열")+'</div><p>'+r.items.map(x=>x.mine?'<b>'+e(x.label)+'</b>':e(x.label)).join(" › ")+'</p></div>';});
if(has("relations")&&c.relations.length)h+='<div class="m-box"><div class="m-h">관계</div><p>'+c.relations.map(r=>e(r[0])+' — '+e(r[1])+' — '+e(r[2])).join("<br>")+'</p></div>';
if(has("timeline")&&TL.rows.length)h+='<div class="m-box"><div class="m-h">'+e(TL.title||"타임라인")+'</div><ul>'+TL.rows.map(r=>'<li><b>'+e(r.time)+'</b> '+e(r.text)+'</li>').join("")+'</ul></div>';
if(has("timetable")&&TT.rows.length)h+='<div class="m-box"><div class="m-h">'+e(TT.title||"시간표")+'</div><ul>'+TT.rows.map(r=>'<li><b>'+e(r.day+" "+r.time)+'</b> '+e(r.name)+(r.note?' · '+e(r.note):'')+'</li>').join("")+'</ul></div>';
if(has("chat")&&CH.rows.length)h+='<div class="m-box"><div class="m-h">'+e(CH.title||"대화")+'</div><p>'+CH.rows.map(r=>(r.time?'<small>'+e(r.time)+'</small> ':'')+'<b>'+e(r.name)+'</b> '+e(r.text)).join("<br>")+'</p></div>';
if(has("notices")&&c.notices.length)h+='<div class="m-box"><div class="m-h">주의사항</div><ul>'+c.notices.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul></div>';
if(has("secrets"))(c.secrets||[]).forEach(s=>{h+=sec(s.title,s.text);});
if(has("images"))imgs.forEach(x=>{h+=pic(x.url,"m-img");});
if(has("question")&&c.question)h+='<div class="m-q">'+e(c.question)+'</div>';
if(has("start")&&c.start)h+='<div class="m-box m-start">'+L(c.start)+'</div>';
return h;};`;
  const tail = `</script></body></html>`;

  ZSC.studio.designHead = head;
  ZSC.studio.designTail = tail;
  ZSC.studio.DESIGNS = [
    // ------------------------------------------------------------------ 현대 로맨스
    {
      id: "film",
      name: "필름 표지",
      genre: "현대 로맨스 · 드라마",
      author: "제타 스테이지",
      desc: "필름 프레임 표지에 한 줄씩 나타나는 첫 장면, 인물 카드와 숨긴 속마음",
      names: { title: "표지 제목", tagline: "표지 문구", hook: "첫 장면", tags: "해시태그 칩", image: "표지 사진", character: "인물 카드", text: "STORY 카드", question: "마지막 질문", start: "START 장면", secret: "숨긴 이야기" },
      fields: { "title.sub": "표지 위 작은 글씨 (예: REC · 장소)", "image.url": "표지 배경 사진", "character.secret": "속마음 (독자가 눌러야 보여요)" },
      sample: [
        ["title", { text: "너에게만 늦는 사람", sub: "REC · YEONNAM-DONG" }],
        ["hook", { lines: "십 년 지기 소꿉친구.\n하루 열 번 하던 연락이, 이번 달엔 세 번.\n그마저 내 메시지에만 답이 늦다.", quote: "바빴어. 너 말고 다른 사람들한테." }],
        ["tags", { text: "#소꿉친구 #10년지기 #숨긴짝사랑 #츤데레 #현대로맨스" }],
        ["image", {}],
        ["character", { name: "서이준", epithet: "연남동 타투이스트", desc: "무심한 척하지만 네 일엔 제일 먼저 달려오는 사람.", rumor: "걔 손님한텐 엄청 친절해. 너한테만 저래.", info: "나이: 25\n성격: 무뚝뚝함, 질투 많음, 다정함을 숨김", secret: "답장이 늦는 건 바빠서가 아니다. 보내기 전에 몇 번이고 지우느라 그렇다." }],
        ["text", { title: "STORY", text: "같은 골목에서 자란 지 십 년. 네가 다른 사람과 웃는 걸 본 날부터 그의 답장이 조금씩 늦어지기 시작했다." }],
        ["question", { text: "그가 지운 메시지에는 뭐라고 적혀 있었을까." }],
        ["start", { text: "비 오는 밤, 작업실 문을 두드리자 그가 우산도 없이 나왔다." }],
      ],
      html: head(`
#app{color:#e6e9f2}
.cover{position:relative;padding:40px 34px 34px;text-align:center;color:#e8ebf2;border-radius:12px;background:linear-gradient(180deg,#1a2133,#141826 60%,#111318)}
.cover:before,.cover:after{content:"";position:absolute;top:14px;bottom:14px;width:14px;background:repeating-linear-gradient(#0b0e15 0 14px,transparent 14px 26px);border-radius:3px}
.cover:before{left:8px}.cover:after{right:8px}
.rec{font-size:12px;font-weight:700;letter-spacing:6px;color:#8b9bc4;margin-bottom:20px}
h1{margin:0;font-size:clamp(30px,8vw,44px);font-weight:900;line-height:1.15;color:#fff}
h1 b{display:block;color:#7cb8ff;text-shadow:0 0 18px rgba(124,184,255,.55)}
.hook{margin:22px 0 0;font-size:15px;line-height:1.9;color:#c9cfdc}
.hook p{margin:0;opacity:0;transform:translateY(6px);transition:opacity .7s,transform .7s}.hook p.on{opacity:1;transform:none}
.hook .q{margin-top:10px;color:#fff;font-weight:700;font-size:16px}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:20px}
.chips span{padding:6px 13px;border:1px solid #33405e;border-radius:999px;font-size:13px;color:#d4dae8}
.card,.m-box{margin-top:12px;padding:22px 20px;border:1px solid #2b3550;border-radius:12px;background:#141826;color:#e6e9f2}
.card h2,.m-h{margin:0 0 10px;font-size:15px;font-weight:800;color:#7cb8ff;letter-spacing:2px}
.name{font-size:20px;font-weight:800}.ep{font-size:13px;color:#8b9bc4;margin:2px 0 8px}
.card p,.m-box p,.m-box ul{margin:0;font-size:14.5px;line-height:1.9;color:#cfd5e3}.m-box ul{padding-left:18px}
.age{margin-top:6px;font-size:13px;font-weight:800;letter-spacing:4px;color:#ff8fa3}
.rumor{margin:12px 0 0;padding-left:12px;border-left:2px solid #ff8fa3;font-style:italic;color:#ffd2db!important}
.ph{float:right;width:84px;height:84px;margin:0 0 8px 12px;border-radius:50%;object-fit:cover;border:2px solid #7cb8ff;--sil:#0b0e15;background:#26304a}
.sec{margin-top:12px;border:1px solid #4a3a5e;border-radius:10px;background:#1a1626}
.sec summary{display:flex;gap:8px;align-items:center;padding:11px 14px;font-size:13px;font-weight:700;color:#e3b8ff}
.sec summary:before{content:"♡";font-size:14px}.sec .lk{margin-left:auto;font-size:12px;font-weight:400;color:#9d8bb0}
.sec .sb{padding:0 14px 14px;font-size:14px;line-height:1.85;color:#f1e6ff}
.start{background:linear-gradient(135deg,#1d2440,#141826)}.start p{color:#fff;font-style:italic}
.shot,.m-img{display:block;width:100%;margin-top:12px;border-radius:12px}
.m-q,.qq{margin-top:12px;padding:18px;border-radius:12px;text-align:center;font-size:15px;color:#fff;background:#141826;border:1px dashed #7cb8ff}
.m-q:before,.qq:before{content:"? ";color:#7cb8ff;font-weight:900}
`) + `
const words=c.title.split(" ");const last=words.length>1?words.pop():"";
const bg=imgs[0]?' style="background:linear-gradient(180deg,rgba(17,19,24,.45),#111318 92%),url(&quot;'+src(imgs[0].url)+'&quot;) center/cover"':'';
let h='<div class="cover"'+bg+'>'+(c.sub?'<div class="rec">'+e(c.sub)+'</div>':'')+'<h1>'+e(words.join(" "))+(last?'<b>'+e(last)+'</b>':'')+'</h1>';
const hl=H.lines.length?H.lines:(c.tagline?c.tagline.split("\\n"):[]);
if(hl.length||H.quote)h+='<div class="hook">'+hl.map(l=>'<p>'+e(l)+'</p>').join("")+(H.quote?'<p class="q">"'+e(H.quote)+'"</p>':'')+'</div>';
if(c.tags.length)h+='<div class="chips">'+c.tags.map(t=>'<span>#'+e(t)+'</span>').join("")+'</div>';
h+='</div>';
c.characters.forEach(ch=>{const age=val(ch,/나이|AGE/i);
h+='<div class="card">'+ph(ch.image,"ph")+'<h2>PROFILE</h2><div class="name">'+e(ch.name)+'</div>'+(ch.epithet?'<div class="ep">'+e(ch.epithet)+'</div>':'')+(age?'<div class="age">AGE '+e(age)+'</div>':'')+
'<p style="margin-top:10px">'+info({info:others(ch,/나이|AGE/i)}).join(" · ")+'</p>'+(ch.traits.length?'<p>'+ch.traits.map(e).join(" · ")+'</p>':'')+(ch.desc?'<p style="margin-top:8px">'+e(ch.desc)+'</p>':'')+
(ch.rumor?'<p class="rumor">"'+e(ch.rumor)+'"</p>':'')+(ch.secret?sec(ch.name+"의 속마음",ch.secret):'')+'</div>';});
c.sections.forEach(s=>{h+='<div class="card"><h2>'+e(s.title||"STORY")+'</h2><p>'+L(s.text)+'</p></div>';});
imgs.slice(1).forEach(x=>{h+=pic(x.url,"shot");});
h+=misc(["sections","images","question","start"]);
if(c.question)h+='<div class="qq">'+e(c.question)+'</div>';
if(c.start)h+='<div class="card start"><h2>START</h2><p>"'+L(c.start)+'"</p></div>';
app.innerHTML=h;
const ps=[...app.querySelectorAll(".hook p")];ps.forEach((p,i)=>reduce?p.classList.add("on"):setTimeout(()=>p.classList.add("on"),300+i*650));` + tail,
    },

    // ------------------------------------------------------------------ 에스퍼 (확정 시안)
    {
      id: "esper",
      name: "관리국 단말기",
      genre: "에스퍼 · 헌터 · 초능력",
      author: "제타 스테이지",
      desc: "능력자 관리국 단말기 화면. 경보 띠, 등급 분포, 인물 파일, 안정도·적합률 게이지와 기밀 메모",
      names: { title: "작품 제목", tagline: "경보 띠 문구", hook: "경보 문장", tags: "태그", rules: "관리 규정", ranks: "등급 분포", character: "인물 파일", secret: "기밀 메모", text: "관리국 기록", question: "마지막 질문", start: "현장 출동", image: "현장 사진" },
      fields: { "title.sub": "단말 표시 (예: 능력자 관리국 · 단말 #K-0317)", "character.epithet": "코드네임", "character.info": "정보 (등급: S, 능력: 빛 조작, 안정도: 23, 적합률: 98.7 처럼 쓰면 게이지로 보여요)", "character.secret": "관리국 메모 · 기밀 (독자가 눌러야 보여요)", "character.rumor": "관리국에 도는 말", "ranks.items": "높은 등급부터 한 줄에 하나 (예: S: 0.01%)" },
      sample: [
        ["title", { text: "백야는 가이드를 거부했다", sub: "능력자 관리국 · 단말 #K-0317" }],
        ["tagline", { text: "WARNING · 서울 3구역 게이트 발생" }],
        ["hook", { lines: "S급 에스퍼 한 명이 현장에서 연락이 끊겼다.\n마지막 통신:", quote: "가이드 보내지 마. 아무도." }],
        ["tags", { text: "#에스퍼 #가이드버스 #S급 #까칠공 #구원" }],
        ["rules", { title: "관리 규정", items: "에스퍼는 능력을 쓸수록 정신이 불안정해진다.\n가이드만이 그 불안정을 가라앉힐 수 있다. 이를 가이딩이라 부른다.\n안정도 20% 아래는 폭주. 반경 2km가 즉시 통제된다." }],
        ["ranks", { title: "등급 분포", items: "S: 0.01%\nA: 0.8%\nB: 6%\nC: 24%\nD~F: 69%", mine: "S" }],
        ["character", { name: "서이결", epithet: "백야", info: "등급: S\n능력: 빛 조작\n소속: 관리국 특수대응 1팀\n폭주 이력: 2회 (마지막 4개월 전)\n안정도: 23", secret: "가이드 교체 7번째. 전원 3일 안에 사직했고, 사유는 모두 \"기억나지 않음\"." }],
        ["character", { name: "당신", epithet: "신입 가이드", info: "등급: C\n적합률: 98.7" }],
        ["secret", { title: "폭주 기록 · 2회", text: "1회 · 마포 게이트. 반경 1.2km 정전. 부상자 0명.\n2회 · 4개월 전. 기록 삭제됨. 삭제 승인자: 국장." }],
        ["start", { text: "지금, 당신은 3구역으로 가는 차에 타고 있다. 무전 너머로 마지막 통신이 반복된다." }],
      ],
      html: head(`
#app{--line:#1d2a3a;--cy:#3be3ff;--am:#ffb23d;--red:#ff4d5e;--gold:#ffcc4d;--mut:#7f8ea3;--mono:"JetBrains Mono","D2Coding",ui-monospace,Menlo,Consolas,monospace;position:relative;color:#d8e3f0;background:#0b0f17;border:1px solid var(--line);border-radius:14px;overflow:hidden;font-size:15px;line-height:1.7}
#app:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
.alert{display:flex;align-items:center;gap:10px;padding:9px 16px;background:repeating-linear-gradient(135deg,rgba(255,77,94,.18) 0 12px,rgba(255,77,94,.08) 12px 24px);border-bottom:1px solid rgba(255,77,94,.5);color:#ffd0d5;font:600 12px/1.4 var(--mono);letter-spacing:.06em}
.alert i{width:8px;height:8px;flex:none;border-radius:50%;background:var(--red);box-shadow:0 0 10px var(--red);animation:bl 1s steps(2) infinite}.alert b{margin-left:auto;color:#ff8a95;font-weight:600}
@keyframes bl{50%{opacity:.2}}
.hero{padding:26px 22px 20px;background:radial-gradient(ellipse at 80% 0%,rgba(59,227,255,.12),transparent 60%)}
.sys{font:11px/1.6 var(--mono);color:var(--mut);letter-spacing:.12em}
h1{margin:6px 0 14px;font-size:clamp(24px,6vw,30px);line-height:1.25;color:#fff}h1 em{font-style:normal;color:var(--cy);text-shadow:0 0 18px rgba(59,227,255,.45)}
.hook{font:14px/1.9 var(--mono);color:#b9c7d8;min-height:1.9em}.hook .q{color:#fff;font-weight:600}
.caret{display:inline-block;width:8px;height:1em;background:var(--cy);vertical-align:-2px;animation:bl .9s steps(2) infinite}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:16px}.chips span{font:11px/1 var(--mono);padding:6px 9px;border:1px solid var(--line);border-radius:999px;color:var(--mut)}
.pn,.m-box{margin:0 16px 12px;border:1px solid var(--line);border-radius:10px;background:#0f1622}
.ph{display:flex;align-items:center;gap:10px;padding:13px 14px;border-bottom:1px dashed var(--line)}
.no{font:600 11px var(--mono);color:var(--cy);border:1px solid rgba(59,227,255,.4);border-radius:4px;padding:2px 6px}.ti,.m-h{font-weight:700;color:#fff;font-size:15px}
.sub{font:11px var(--mono);color:var(--mut);margin-left:auto;text-align:right}
.bd{padding:14px 16px 16px}.m-h{padding:13px 14px 0}.m-box p,.m-box ul{margin:0;padding:8px 16px 14px;font-size:14px}.m-box ul{padding-left:32px}
.rules{margin:0;padding:0;list-style:none}
.rules li{position:relative;padding:8px 0 8px 40px;border-bottom:1px solid rgba(29,42,58,.7)}.rules li:last-child{border:0}
.rules li span{position:absolute;left:0;top:9px;font:600 11px var(--mono);color:var(--cy)}.rules .w{color:#ffd8a0}
.rank{display:grid;grid-template-columns:40px 1fr 64px;gap:10px;align-items:center;margin:7px 0;font:12px var(--mono)}
.rank .g{font-weight:700;font-size:14px;text-align:center}.rank .p{color:var(--mut);text-align:right}
.bar{height:10px;background:#0a111b;border:1px solid var(--line);border-radius:3px;overflow:hidden}.bar i{display:block;height:100%;width:0;transition:width 1.4s cubic-bezier(.2,.8,.2,1)}
.hint{font:10px var(--mono);color:var(--mut);margin-top:6px}
.file{display:grid;grid-template-columns:150px 1fr;gap:16px}
.photo{position:relative;border-radius:8px;overflow:hidden;border:1px solid rgba(59,227,255,.5);aspect-ratio:5/6;background:#1a2230;--sil:#05070b}
.photo img,.photo .sil{width:100%;height:100%;object-fit:cover;display:block}
.photo:before,.photo:after{content:"";position:absolute;z-index:1;width:14px;height:14px;border:2px solid var(--cy)}
.photo:before{top:4px;left:4px;border-right:0;border-bottom:0}.photo:after{bottom:4px;right:4px;border-left:0;border-top:0}
.photo .tag{position:absolute;left:0;right:0;bottom:0;padding:4px 8px;background:linear-gradient(transparent,rgba(0,0,0,.85));font:10px var(--mono);color:var(--cy)}
.grade{display:flex;align-items:baseline;gap:10px}.grade .big{font:800 56px/1 var(--mono);color:var(--gold);text-shadow:0 0 24px rgba(255,204,77,.5)}
.grade .nm{font-size:20px;font-weight:800;color:#fff}.grade .cd{font:12px var(--mono);color:var(--mut)}
.kv{display:grid;grid-template-columns:76px 1fr;gap:4px 10px;margin:10px 0;font-size:13px}.kv dt{font:11px/2 var(--mono);color:var(--mut)}.kv dd{margin:0}
.desc{margin:8px 0 0;font-size:14px}.rumor{margin:8px 0 0;font-size:13px;color:#9fdcff;font-style:italic}
.gauge .lab{display:flex;justify-content:space-between;font:11px var(--mono);color:var(--mut);margin:6px 0 4px}.gauge .lab b{color:var(--red)}
.gauge .bar{height:12px}.gauge .bar i{background:linear-gradient(90deg,#ff2d45,#ff7a59);box-shadow:0 0 12px rgba(255,77,94,.7)}
.gauge.ok .lab b{color:var(--cy)}.gauge.ok .bar i{background:linear-gradient(90deg,#1aa6c4,var(--cy));box-shadow:0 0 12px rgba(59,227,255,.5)}
.ticks{display:flex;justify-content:space-between;font:9px var(--mono);color:#4c5a6d;margin-top:3px}
.sec{margin:12px 16px 12px;border:1px solid rgba(255,178,61,.45);border-radius:8px;background:rgba(255,178,61,.05)}.bd .sec{margin:12px 0 0}
.sec summary{display:flex;align-items:center;gap:8px;padding:10px 12px;font:600 12px var(--mono);color:var(--am);letter-spacing:.04em}
.sec summary:before{content:"▶";font-size:9px;transition:transform .2s}.sec[open] summary:before{transform:rotate(90deg)}
.sec .st:before{content:"■ "}.sec .lk{margin-left:auto;font-size:11px;color:#c9a46a;font-weight:400}
.sec .sb{padding:10px 12px 12px;font-size:13px;color:#ffe2b8;border-top:1px dashed rgba(255,178,61,.3)}
.match{display:grid;grid-template-columns:1fr 150px 1fr;align-items:center;gap:8px;text-align:center}
.pp{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px}.pp small{font:10px var(--mono);color:var(--mut)}
.pp .av{width:88px;height:88px;border-radius:50%;object-fit:cover;border:2px solid var(--cy);box-shadow:0 0 16px rgba(59,227,255,.35);background:#1a2230;--sil:#05070b}.pp.g .av{border-color:#b28cff}
.ring{position:relative;width:150px;height:150px}.ring svg{transform:rotate(-90deg)}
.ring .v{position:absolute;inset:0;display:grid;place-items:center;align-content:center}.ring .v b{font:800 28px/1 var(--mono);color:#fff}.ring .v span{font:10px var(--mono);color:var(--cy);margin-top:4px}
.log{margin:0;padding:0;list-style:none;font:13px var(--mono)}.log li{padding:4px 0}.log b{color:var(--cy);margin-right:8px}
.m-img,.shot{display:block;width:calc(100% - 32px);margin:0 16px 12px;border-radius:10px;border:1px solid var(--line)}
.m-q,.qq{margin:0 16px 12px;padding:12px 14px;border-left:2px solid var(--am);background:rgba(255,178,61,.06);color:#ffe2b8;font-size:14px}
.start,.m-start{margin:0 16px 18px;padding:16px;border-radius:10px;border:1px solid var(--cy);background:linear-gradient(135deg,rgba(59,227,255,.12),rgba(59,227,255,.02));display:flex;gap:14px;align-items:center}
.start .ic{flex:none;font:700 11px var(--mono);color:#05222b;background:var(--cy);border-radius:6px;padding:8px 10px;white-space:nowrap;box-shadow:0 0 18px rgba(59,227,255,.5)}.start p{margin:0;color:#fff}
.foot{padding:10px 16px;border-top:1px solid var(--line);font:10px var(--mono);color:#4c5a6d}
@media(max-width:520px){.file{grid-template-columns:1fr}.photo{max-width:200px;width:100%;margin:0 auto}.match{grid-template-columns:1fr 1fr}.ring{grid-column:1/-1;order:-1;margin:0 auto}}
`) + `
const GR=/등급|GRADE/i,AB=/능력|ABILITY/i,ST=/안정도/,MT=/적합률|매칭/,SKIP=/등급|GRADE|능력|ABILITY|안정도|적합률|매칭/i;
let n=0;const pn=(t,s,b)=>'<section class="pn"><div class="ph"><span class="no">'+String(++n).padStart(2,"0")+'</span><span class="ti">'+e(t)+'</span><span class="sub">'+e(s||"")+'</span></div><div class="bd">'+b+'</div></section>';
const words=c.title.split(" ");const hi=words.length>2?1:words.length-1;
let h='';if(c.tagline)h+='<div class="alert"><i></i><span>'+e(c.tagline.split("\\n")[0])+'</span><b class="clk"></b></div>';
h+='<div class="hero">'+(c.sub?'<div class="sys">'+e(c.sub)+'</div>':'')+'<h1>'+words.map((w,i)=>i===hi?'<em>'+e(w)+'</em>':e(w)).join(" ")+'</h1><div class="hook"></div>'+
(c.tags.length?'<div class="chips">'+c.tags.map(t=>'<span>#'+e(t)+'</span>').join("")+'</div>':'')+'</div>';
(c.rules||[]).forEach(r=>{h+=pn(r.title||"관리 규정",r.items.length+"항",'<ul class="rules">'+r.items.map((x,i)=>'<li'+(/폭주|통제|금지|위험|즉시/.test(x)?' class="w"':'')+'><span>§'+String(i+1).padStart(2,"0")+'</span>'+e(x)+'</li>').join("")+'</ul>');});
const COL=["#ffcc4d","#ff9f6b","#3be3ff","#5d8bb5","#3a4a5e","#2e3a4a"];
(c.ranks||[]).forEach(r=>{const vs=r.items.map(x=>num(x.note));const mx=Math.max(1,...vs.filter(v=>v!=null));
h+=pn(r.title||"등급 분포","",r.items.map((x,i)=>{const v=vs[i];const w=v==null?100-i*15:Math.max(v/mx*100,1.2);return '<div class="rank"><span class="g" style="color:'+(x.mine?"#ffcc4d":COL[i%COL.length])+'">'+e(x.label)+'</span><div class="bar"><i data-w="'+w+'" style="background:'+(x.mine?"#ffcc4d":COL[i%COL.length])+'"></i></div><span class="p">'+e(x.note)+'</span></div>';}).join("")+(vs.some(v=>v!=null)?'<div class="hint">막대는 가장 많은 등급 대비 인원</div>':''));});
const gauge=(v,label,ok)=>'<div class="gauge'+(ok?' ok':'')+'"><div class="lab"><span>'+label+'</span><b data-count="'+v+'" data-d="0">0%</b></div><div class="bar"><i data-w="'+v+'"></i></div><div class="ticks"><span>0</span><span>폭주 20</span><span>50</span><span>100</span></div></div>';
c.characters.forEach((ch,ci)=>{if(val(ch,MT)&&ci>0)return;const g=val(ch,GR);const big=(String(g).match(/^[A-Z][+]?/)||[g||"?"])[0];const st=num(val(ch,ST));const ab=val(ch,AB);
h+=pn("인물 파일",(g?big+"-"+String(ci+1).padStart(2,"0")+" · ":"")+ch.name,'<div class="file"><div class="photo">'+ph(ch.image)+'<div class="tag">ID '+e((big||"X")+"-"+String(ci+1).padStart(2,"0"))+'</div></div><div><div class="grade"><span class="big">'+e(big)+'</span><div><div class="nm">'+e(ch.name)+'</div><div class="cd">'+(ch.epithet?'CODE 「'+e(ch.epithet)+'」':'')+(ab?' · '+e(ab):'')+'</div></div></div>'+
'<dl class="kv">'+others(ch,SKIP).map(([k,v])=>'<dt>'+e(k)+'</dt><dd>'+e(v)+'</dd>').join("")+(ch.traits.length?'<dt>성격</dt><dd>'+ch.traits.map(e).join(", ")+'</dd>':'')+'</dl>'+(st!=null?gauge(Math.min(100,st),"정신 안정도",st>50):'')+
(ch.desc?'<p class="desc">'+L(ch.desc)+'</p>':'')+(ch.rumor?'<p class="rumor">"'+e(ch.rumor)+'"</p>':'')+'</div></div>'+(ch.secret?sec("관리국 메모 · 기밀",ch.secret):''));});
const mc=c.characters.find(ch=>val(ch,MT));
if(mc&&c.characters.length>1){const a=c.characters[0]===mc?c.characters[1]:c.characters[0];const v=Math.min(100,num(val(mc,MT))||0);
h+=pn("가이딩 매칭","측정 1회차",'<div class="match"><div class="pp">'+ph(a.image,"av")+'<b>'+e(a.name)+'</b><small>'+e(val(a,GR)?val(a,GR)+"급":"")+'</small></div><div class="ring"><svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" fill="none" stroke="#132131" stroke-width="10"/><circle class="arc" cx="75" cy="75" r="62" fill="none" stroke="url(#zg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="389.6" stroke-dashoffset="389.6" data-v="'+v+'"/><defs><linearGradient id="zg"><stop offset="0" stop-color="#3be3ff"/><stop offset="1" stop-color="#b28cff"/></linearGradient></defs></svg><div class="v"><b data-count="'+v+'" data-d="1">0%</b><span>적합률</span></div></div><div class="pp g">'+ph(mc.image,"av")+'<b>'+e(mc.name)+'</b><small>'+e([mc.epithet,val(mc,GR)?val(mc,GR)+"급":""].filter(Boolean).join(" · "))+'</small></div></div>'+(mc.desc?'<p class="desc" style="text-align:center">'+L(mc.desc)+'</p>':'')+(mc.secret?sec("측정 비고 · 대외비",mc.secret):''));}
(c.secrets||[]).forEach(s=>{h+=sec(s.title,s.text);});
c.sections.forEach(s=>{h+=pn(s.title||"관리국 기록","",'<p style="margin:0">'+L(s.text)+'</p>');});
if(TL.rows.length)h+=pn(TL.title||"통신 기록","",'<ul class="log">'+TL.rows.map(r=>'<li><b>'+e(r.time)+'</b>'+e(r.text)+'</li>').join("")+'</ul>');
if(CH.rows.length)h+=pn(CH.title||"무전","",'<ul class="log">'+CH.rows.map(r=>'<li><b>'+e(r.time)+'</b>'+e(r.name)+': '+e(r.text)+'</li>').join("")+'</ul>');
imgs.forEach(x=>{h+=pic(x.url,"shot");});
h+=misc(["rules","ranks","secrets","sections","timeline","chat","images","question","start"]);
if(c.question)h+='<div class="qq">'+e(c.question)+'</div>';
if(c.start)h+='<div class="start"><span class="ic">현장 출동</span><p>'+L(c.start)+'</p></div>';
h+='<div class="foot">AWAKENED MANAGEMENT AGENCY · TERMINAL</div>';
app.innerHTML=h;
const clk=app.querySelector(".clk");const tick=()=>{if(clk)clk.textContent=new Date().toTimeString().slice(0,8);};tick();setInterval(tick,1000);
const hook=app.querySelector(".hook");const lines=H.lines.map(t=>[t,""]).concat(H.quote?[['"'+H.quote+'"',"q"]]:[]);
if(reduce||!lines.length)hook.innerHTML=lines.map(([t,k])=>'<div class="'+k+'">'+e(t)+'</div>').join("");
else{let i=0,j=0,done="";(function step(){if(i>=lines.length){hook.innerHTML=done;return;}const [t,k]=lines[i];j++;hook.innerHTML=done+'<div class="'+k+'">'+e(t.slice(0,j))+'<span class="caret"></span></div>';if(j>=t.length){done+='<div class="'+k+'">'+e(t)+'</div>';i++;j=0;setTimeout(step,380);}else setTimeout(step,38);})();}
requestAnimationFrame(()=>{app.querySelectorAll(".bar i[data-w]").forEach(b=>{b.style.width=b.dataset.w+"%";});app.querySelectorAll(".arc").forEach(a=>{a.style.transition="stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)";a.style.strokeDashoffset=389.6*(1-a.dataset.v/100);});});
app.querySelectorAll("[data-count]").forEach(el=>{const v=+el.dataset.count,d=+el.dataset.d;if(reduce){el.textContent=v.toFixed(d)+"%";return;}const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1500),q=1-Math.pow(1-k,3);el.textContent=(v*q).toFixed(d)+"%";if(k<1)requestAnimationFrame(f);})(t0);});` + tail,
    },
    // ------------------------------------------------------------------ 수인물
    {
      id: "beast",
      name: "수인 도감",
      genre: "수인 · 판타지",
      author: "제타 스테이지",
      desc: "크라프트지 도감. 관찰 노트, 먹이사슬 서열, 테이프로 붙인 사진과 습성 체크, 주의 스티커",
      names: { title: "도감 제목", tagline: "학명 한 줄", hook: "첫 만남", tags: "태그", rules: "관찰 노트", ranks: "먹이사슬 서열", character: "도감 항목", secret: "주의 스티커", question: "마지막 질문", start: "시작", text: "기록", image: "서식지 사진" },
      fields: { "title.sub": "도감 번호 (예: 수인 도감 No.042)", "character.epithet": "종족 (예: 회색늑대 수인)", "character.info": "정보 (귀: …, 꼬리: …, 습성: A / B / C 처럼)", "character.secret": "주의 스티커 (독자가 눌러야 보여요)", "character.rumor": "무리에서 도는 말" },
      sample: [
        ["title", { text: "늑대는 토끼 구역에 산다", sub: "수인 도감 No.042" }],
        ["tagline", { text: "Canis lupus · 회색늑대과" }],
        ["hook", { lines: "비 오는 골목, 우산 아래로 회색 귀가 먼저 보였다.\n귀가 한 번, 내 쪽으로 돌아갔다.", quote: "…토끼 냄새가 나는데." }],
        ["tags", { text: "#수인 #늑대 #토끼 #포식자와피식자 #동거" }],
        ["rules", { title: "관찰 노트", items: "수인은 성인이 되면 시청에 종족을 등록해야 한다.\n맹수과 수인은 피식과 수인의 거주 구역에 밤 10시 이후 들어갈 수 없다.\n수인은 감정이 크게 흔들리면 귀와 꼬리를 숨기지 못한다." }],
        ["ranks", { title: "먹이사슬 서열", items: "맹수과\n갯과\n조류\n초식과" }],
        ["character", { name: "강태오", epithet: "회색늑대 수인", info: "귀: 한쪽 끝이 찢어짐\n꼬리: 기분 좋으면 본인도 모르게 흔들림\n습성: 밤에 잠을 못 잠 / 무리 밖 사람에게 냉정함 / 한 번 정한 사람은 끝까지 지킴", secret: "꼬리 만지지 말 것. 만지면 각인으로 간주된다." }],
        ["character", { name: "당신", epithet: "토끼 수인", desc: "동물병원 야간 수의사." }],
        ["question", { text: "무리를 떠난 늑대가, 왜 하필 피식과 구역에 집을 구했을까." }],
      ],
      html: head(`
#app{--ink:#3a2f22;--moss:#5b7b4a;--kraft:#e9dcc4;color:var(--ink);padding:28px clamp(16px,4vw,30px) 26px;border-radius:10px;background:radial-gradient(circle at 20% 10%,rgba(255,255,255,.35),transparent 40%),radial-gradient(circle at 80% 70%,rgba(91,123,74,.12),transparent 45%),var(--kraft);font-size:15px;line-height:1.75}
.no{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:3px;color:var(--moss)}
.no:after{content:"";flex:1;height:1px;background:var(--moss);opacity:.5}
h1{margin:10px 0 2px;font-size:clamp(24px,6vw,32px);line-height:1.3}.lat{font-style:italic;color:#7a6a52;font-size:14px}
.paw{margin:20px 0;text-align:center;letter-spacing:10px;color:rgba(58,47,34,.35);font-size:13px}
.hook p{margin:0}.hook .q{margin-top:8px;font-weight:800;color:var(--moss)}
.tg{margin-top:10px;font-size:13px;color:var(--moss)}
.note{margin:18px 0;padding:16px 18px;background:rgba(255,255,255,.45);border:1px solid rgba(58,47,34,.2);border-radius:4px}
.nh{font-weight:800;margin-bottom:6px;color:var(--moss)}.nh:before{content:"🐾 "}.note ul{margin:0;padding-left:18px}.note li{margin:4px 0;text-decoration:underline;text-decoration-color:rgba(91,123,74,.35);text-underline-offset:4px}
.pyr{margin:18px 0;text-align:center}.pyr .ph{margin-bottom:8px}.pyr div{margin:4px auto;padding:6px 10px;font-size:13.5px;color:#fff;background:var(--moss);clip-path:polygon(6% 0,94% 0,100% 100%,0 100%)}
.pyr .me{background:#b0553a}
.sp{display:grid;grid-template-columns:150px 1fr;gap:18px;margin:22px 0;padding:18px;background:rgba(255,255,255,.4);border-radius:6px;border:1px solid rgba(58,47,34,.15)}
.tape{position:relative;align-self:start;padding:6px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.15);transform:rotate(-2deg)}
.tape:before,.tape:after{content:"";position:absolute;width:50px;height:16px;background:rgba(240,230,180,.8);top:-8px}.tape:before{left:-10px;transform:rotate(-30deg)}.tape:after{right:-10px;transform:rotate(30deg)}
.tape .pp{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#cfc2a8;--sil:#3a2f22}
.sp h2{margin:0;font-size:21px}.sp .sps{font-size:13px;color:var(--moss);font-weight:700}
.sp table{width:100%;margin-top:8px;border-collapse:collapse;font-size:14px}.sp td{padding:5px 0;border-bottom:1px dashed rgba(58,47,34,.25);vertical-align:top}.sp td:first-child{width:56px;color:#7a6a52;font-size:12.5px}
.hb{margin:0;padding:0;list-style:none}.hb li:before{content:"✓";display:inline-block;width:16px;height:16px;margin-right:6px;border-radius:50%;background:var(--moss);color:#fff;font-size:10px;text-align:center;line-height:16px}
.sp p{margin:8px 0 0}.rumor{font-style:italic;color:#7a6a52}
.sec{margin-top:10px}.sec summary{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:#ffd84a;color:#3a2f22;font-size:13px;font-weight:800;transform:rotate(-2deg);box-shadow:0 2px 0 rgba(0,0,0,.15)}
.sec summary:before{content:"⚠"}.sec .lk{font-weight:400;font-size:11.5px;opacity:.75}
.sec .sb{margin-top:8px;padding:10px 12px;border-left:3px solid #ffd84a;background:rgba(255,255,255,.55);font-size:14px}
.m-box{margin:16px 0}.m-h{font-weight:800;color:var(--moss)}.m-box p,.m-box ul{margin:4px 0}.m-box ul{padding-left:18px}
.m-img{display:block;width:100%;margin:16px 0;padding:6px;background:#fff;transform:rotate(.6deg)}
.m-q{margin:20px 0 0;text-align:center;font-weight:800;font-size:16px}.m-q:before{content:"? ";color:var(--moss)}
.m-start{font-style:italic}
@media(max-width:480px){.sp{grid-template-columns:1fr}.tape{max-width:180px;margin:0 auto}}
`) + `
let h=(c.sub?'<div class="no">'+e(c.sub)+'</div>':'')+'<h1>'+e(c.title)+'</h1>'+(c.tagline?'<div class="lat">'+L(c.tagline)+'</div>':'');
if(H.lines.length||H.quote)h+='<div class="paw">🐾 🐾 🐾</div><div class="hook">'+H.lines.map(l=>'<p>'+e(l)+'</p>').join("")+(H.quote?'<p class="q">"'+e(H.quote)+'"</p>':'')+'</div>';
if(c.tags.length)h+='<div class="tg">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>';
(c.rules||[]).forEach(r=>{h+='<div class="note"><div class="nh">'+e(r.title||"관찰 노트")+'</div><ul>'+r.items.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul></div>';});
(c.ranks||[]).forEach(r=>{const n=r.items.length;h+='<div class="pyr"><div class="nh" style="background:none;color:var(--moss);clip-path:none">'+e(r.title||"서열")+'</div>'+r.items.map((x,i)=>'<div class="'+(x.mine?'me':'')+'" style="width:'+(34+i*(60/Math.max(1,n-1)))+'%">'+e(x.label)+(x.note?' · '+e(x.note):'')+'</div>').join("")+'</div>';});
c.characters.forEach(ch=>{const hb=val(ch,/습성/);const rows=others(ch,/습성/);
h+='<div class="paw">🐾 🐾 🐾</div><div class="sp"><div class="tape">'+ph(ch.image,"pp")+'</div><div><h2>'+e(ch.name)+'</h2>'+(ch.epithet?'<div class="sps">'+e(ch.epithet)+'</div>':'')+
'<table>'+rows.map(([k,v])=>'<tr><td>'+e(k)+'</td><td>'+e(v)+'</td></tr>').join("")+(hb?'<tr><td>습성</td><td><ul class="hb">'+hb.split(/\\s*\\/\\s*/).map(x=>'<li>'+e(x)+'</li>').join("")+'</ul></td></tr>':'')+(ch.traits.length?'<tr><td>성격</td><td>'+ch.traits.map(e).join(", ")+'</td></tr>':'')+'</table>'+
(ch.desc?'<p>'+L(ch.desc)+'</p>':'')+(ch.rumor?'<p class="rumor">"'+e(ch.rumor)+'"</p>':'')+(ch.secret?sec("주의",ch.secret):'')+'</div></div>';});
(c.secrets||[]).forEach(s=>{h+=sec(s.title||"주의",s.text);});
h+=misc(["rules","ranks","secrets"]);
app.innerHTML=h;` + tail,
    },

  ];
})();
