// [Creator Studio] 기본 디자인 템플릿 (마켓 샘플)
// 디자인 = sandbox 안에서 ZS.content(소개글 내용)를 읽어 그리는 HTML. 글자는 디자인에 들어 있지 않아 누구 작품에나 쓸 수 있다.
// 실제 제타 소개글들이 쓰는 구성(훅 → 세계 규칙 → 서열 → 인물 → 떡밥)을 장르 물건(칙서, 단말기, 커뮤니티 앱, 수첩, 도감, 메신저, 두루마리)으로 그린다.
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

    // ------------------------------------------------------------------ 로판
    {
      id: "rofan",
      name: "황실 연감",
      genre: "로판 · 궁정",
      author: "제타 스테이지",
      desc: "가문 문장과 금박 테두리의 귀족 기록부. 칙령, 작위 서열, 초상화, 봉인된 편지",
      names: { title: "연감 제목", tagline: "머리말", hook: "첫 장면", tags: "태그", rules: "칙령", ranks: "작위 서열", character: "초상화 카드", secret: "봉인된 편지", question: "마지막 질문", start: "이야기의 시작", text: "기록", image: "삽화" },
      fields: { "title.sub": "가문 이름 (예: 베르크 대공가)", "character.epithet": "별칭 (예: 북부의 겨울)", "character.rumor": "사교계에 도는 말", "character.secret": "봉인된 편지 (독자가 눌러야 열려요)", "rules.title": "칙령 이름 (예: 제국 혼인법 제3조)", "ranks.mine": "주인공 작위" },
      sample: [
        ["title", { text: "겨울 대공의 이혼 서류", sub: "베르크 대공가" }],
        ["hook", { lines: "결혼 4년.\n남편과 마주 앉아 식사한 날, 열한 번.\n그리고 오늘, 북부 대공이 처음으로 먼저 내 방 문을 두드렸다.", quote: "이혼 서류에, 아직 서명하지 않으셨더군요." }],
        ["tags", { text: "#로판 #계약결혼 #무심남주 #후회 #북부대공" }],
        ["rules", { title: "제국 혼인법 제3조", items: "귀족의 이혼은 황제의 승인이 있어야 한다.\n혼인 5년 안에 후계가 없으면 아내 쪽에서 먼저 이혼을 청할 수 있다.\n이혼한 대공비는 작위를 반납하고 친정으로 돌아간다." }],
        ["ranks", { title: "제국 작위 서열", items: "황제\n대공\n공작\n후작\n백작\n자작\n남작", mine: "대공" }],
        ["character", { name: "카일런 베르크", epithet: "북부의 겨울", desc: "북부 대공. 4년 중 3년을 전장에서 보냈다.", rumor: "대공 앞에서는 숨소리도 얼어붙는다.", info: "나이: 29\n작위: 대공" }],
        ["character", { name: "엘레노어 하트윈", epithet: "이름뿐인 대공비", desc: "남부 백작가의 셋째 딸. 내년이면 혼인 5년, 이혼을 청할 수 있다.", info: "나이: 24\n작위: 대공비", secret: "그녀는 이미 서명한 서류를 한 장 더 가지고 있다." }],
        ["question", { text: "4년 동안 집을 비웠던 남자가, 왜 하필 지금 돌아왔을까." }],
        ["start", { text: "찢긴 서류 조각이 아직 바닥에 흩어져 있다. 대공은 그 위에 무릎을 꿇었다." }],
      ],
      html: head(`
#app{--gold:#b08d57;--ink:#3b2a20;--wine:#6e1f2e;color:var(--ink);font-family:"Noto Serif KR","Nanum Myeongjo","AppleMyungjo",serif}
.pg{position:relative;padding:34px clamp(18px,5vw,40px) 30px;background:#f4ecdd;border-radius:6px;border:1px solid var(--gold);box-shadow:inset 0 0 0 6px #f4ecdd,inset 0 0 0 7px var(--gold),inset 0 0 60px rgba(176,141,87,.25)}
.crest{width:64px;height:64px;margin:0 auto;display:grid;place-items:center;border-radius:50%;border:2px solid var(--gold);color:var(--wine);font-size:30px;background:radial-gradient(#fbf6ec,#eadcc2)}
.house{margin-top:10px;text-align:center;font-size:12px;letter-spacing:6px;color:var(--gold)}
h1{margin:8px 0 0;text-align:center;font-size:clamp(26px,7vw,38px);line-height:1.25;font-weight:700}
.tl{text-align:center;font-style:italic;color:#6b5646}
.orn{margin:22px 0;text-align:center;color:var(--gold);letter-spacing:12px}
.orn:before,.orn:after{content:"";display:inline-block;width:60px;height:1px;background:var(--gold);vertical-align:middle;margin:0 10px}
.hook{text-align:center;font-size:16px;line-height:2}.hook p{margin:0}
.hook p:first-child:first-letter{font-size:2.2em;color:var(--wine);font-weight:700}
.hook .q{margin-top:14px;font-size:18px;font-weight:700;color:var(--wine)}
.tags{text-align:center;font-size:13px;color:var(--gold);margin-top:14px}
.edict{position:relative;margin:18px 0;padding:22px 22px 26px;background:#fbf6ec;border:1px solid #d9c39c}
.eh{font-size:12px;letter-spacing:4px;color:var(--gold);margin-bottom:10px}.edict ol{list-style:none;margin:0;padding:0}
.edict li{padding:6px 0;line-height:1.8;font-size:15px;border-bottom:1px dotted #d9c39c}.edict li:last-child{border:0}.edict li b{color:var(--wine);margin-right:6px}
.seal{position:absolute;right:16px;bottom:-14px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#f6d7c0;font-size:20px;background:radial-gradient(circle at 35% 35%,#b33a3a,#7a1d1d);box-shadow:0 2px 6px rgba(0,0,0,.25)}
.ranks{margin:26px 0}.rt{font-size:12px;letter-spacing:4px;color:var(--gold);margin-bottom:8px}
.rk{display:flex;justify-content:space-between;align-items:center;margin:4px 0;padding:6px 14px;border:1px solid #d9c39c;background:linear-gradient(90deg,#efe2c8,#f8f1e3);font-size:14px}
.rk small{color:#8a7560}.rk.me{background:var(--wine);color:#fbefd9;border-color:var(--wine);font-weight:700}.rk.me small{color:#f1cfa8}
.person{display:grid;grid-template-columns:120px 1fr;gap:20px;align-items:start;margin:22px 0}
.oval{width:120px;height:150px;border-radius:50%;object-fit:cover;border:3px double var(--gold);box-shadow:0 0 0 4px #f4ecdd,0 0 0 5px var(--gold);background:#d8c8ad;--sil:#5a4636}
.ttl{display:inline-block;padding:2px 10px;font-size:12px;color:#fbefd9;background:var(--gold)}
.person h2{margin:6px 0 4px;font-size:22px}.person p{margin:4px 0;font-size:14.5px;line-height:1.85}
.kv{font-size:13px;color:#7a6452}
.rumor{font-style:italic;color:var(--wine)}.rumor:before{content:"사교계에 도는 말 — ";font-style:normal;font-size:12px;color:#8a7560}
.letter{margin:12px 0;border:1px solid #d9c39c;background:#fbf6ec}
.letter summary{display:flex;align-items:center;gap:12px;padding:12px 14px;font-size:14px;font-weight:700;color:var(--wine)}
.letter summary:before{content:"❦";width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:50%;color:#f6d7c0;font-size:14px;background:radial-gradient(circle at 35% 35%,#b33a3a,#7a1d1d)}
.letter[open] summary:before{content:"✉";background:#d9c39c;color:var(--wine)}
.letter .lk{margin-left:auto;font-size:12px;font-weight:400;color:#8a7560}
.letter .sb{padding:4px 18px 18px 56px;font-size:15px;line-height:1.9;font-style:italic}
.m-box{margin:14px 0}.m-h{font-size:12px;letter-spacing:4px;color:var(--gold)}.m-box p,.m-box ul{margin:6px 0;font-size:15px;line-height:1.9}
.m-img,.pic{display:block;width:100%;margin:14px 0;border:6px solid #fbf6ec;outline:1px solid var(--gold)}
.qq,.m-q{margin:24px 0 6px;text-align:center;font-size:17px;font-weight:700;color:var(--wine)}.qq:before,.m-q:before{content:"❦ ";color:var(--gold)}
.start{margin-top:12px;text-align:center;font-style:italic;color:#6b5646}
@media(max-width:480px){.person{grid-template-columns:1fr;justify-items:center;text-align:center}}
`) + `
let h='<div class="pg"><div class="crest">❦</div>'+(c.sub?'<div class="house">'+e(c.sub)+'</div>':'')+'<h1>'+e(c.title)+'</h1>';
if(c.tagline)h+='<p class="tl">'+L(c.tagline)+'</p>';
if(H.lines.length||H.quote)h+='<div class="orn">✦</div><div class="hook">'+H.lines.map(l=>'<p>'+e(l)+'</p>').join("")+(H.quote?'<p class="q">“'+e(H.quote)+'”</p>':'')+'</div>';
if(c.tags.length)h+='<div class="tags">'+c.tags.map(t=>'#'+e(t)).join(" · ")+'</div>';
if(imgs[0])h+=pic(imgs[0].url,"pic");
(c.rules||[]).forEach(r=>{h+='<div class="edict"><div class="eh">칙령 · '+e(r.title||"")+'</div><ol>'+r.items.map((x,i)=>'<li><b>제'+(i+1)+'조</b>'+e(x)+'</li>').join("")+'</ol><div class="seal">❦</div></div>';});
(c.ranks||[]).forEach(r=>{h+='<div class="ranks"><div class="rt">'+e(r.title||"서열")+'</div>'+r.items.map((x,i)=>'<div class="rk'+(x.mine?' me':'')+'" style="margin-left:min('+(i*16)+'px,'+(i*4)+'vw)"><span>'+e(x.label)+'</span>'+(x.note?'<small>'+e(x.note)+'</small>':(x.mine?'<small>이야기의 중심</small>':''))+'</div>').join("")+'</div>';});
if(c.characters.length)h+='<div class="orn">✦</div>';
c.characters.forEach(ch=>{h+='<div class="person">'+ph(ch.image,"oval")+'<div>'+(ch.epithet?'<span class="ttl">'+e(ch.epithet)+'</span>':'')+'<h2>'+e(ch.name)+'</h2>'+(ch.desc?'<p>'+L(ch.desc)+'</p>':'')+
(ch.rumor?'<p class="rumor">'+e(ch.rumor)+'</p>':'')+(ch.info.length||ch.traits.length?'<p class="kv">'+info(ch).concat(ch.traits.map(e)).join(" · ")+'</p>':'')+'</div></div>'+(ch.secret?sec("봉인된 편지 · "+ch.name,ch.secret,"letter"):'');});
(c.secrets||[]).forEach(s=>{h+=sec(s.title||"봉인된 편지",s.text,"letter");});
h+=misc(["rules","ranks","secrets","question","start"]);
if(c.question)h+='<div class="orn">✦</div><div class="qq">'+e(c.question)+'</div>';
if(c.start)h+='<p class="start">'+L(c.start)+'</p>';
app.innerHTML=h+'</div>';` + tail,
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
    // ------------------------------------------------------------------ 대학생물
    {
      id: "board",
      name: "캠퍼스 커뮤니티",
      genre: "대학 · 캠퍼스",
      author: "제타 스테이지",
      desc: "익명 커뮤니티 앱 화면. 핫게 글과 댓글, 학생증, 겹치는 시간표, 끝에 오는 쪽지",
      names: { title: "핫게 글 제목", hook: "게시글 본문", tagline: "게시글 본문", tags: "태그", image: "게시글 사진", chat: "댓글", character: "학생증", timetable: "시간표", secret: "쪽지", question: "마지막 질문", start: "마지막 알림", text: "글" },
      fields: { "title.sub": "학교 · 게시판 이름 (예: 한결대 자유게시판)", "chat.title": "댓글 제목 (비워 둬도 돼요)", "chat.rows": "한 줄에 하나: 닉네임: 댓글 (예: 익명1: 원래 말 안 해)", "character.epithet": "별명", "character.info": "정보 (학과: 경영학과, 학번: 22, 동아리: 학생회 처럼)", "secret.title": "쪽지 미리보기 (예: 쪽지 1통)", "secret.text": "쪽지 내용 (독자가 눌러야 보여요)" },
      sample: [
        ["title", { text: "경영 22 차이현 아는 사람?", sub: "한결대 자유게시판" }],
        ["hook", { lines: "같은 조 됐는데 단톡에서 읽씹만 함.\n발표 일주일 남았는데 얼굴도 모름.\n이 사람 원래 이래?" }],
        ["tags", { text: "#캠퍼스 #조별과제 #철벽 #선배" }],
        ["chat", { title: "", rows: "익명1: 학생회 그 차이현? 원래 말 안 해\n익명2: 3년 내내 과탑인데 MT 한 번도 안 옴\n익명3: 근데 편의점 알바 할 때 엄청 웃던데\n차이현 (글쓴이 아님): 발표 자료는 다 만들어 뒀습니다. 단톡은 안 봐요." }],
        ["timetable", { title: "겹치는 수업", rows: "화 10:30 마케팅원론 · 같은 조\n목 15:00 교양 테니스 · 같은 수업\n월 13:30 회계원리\n수 10:30 경영통계" }],
        ["character", { name: "차이현", epithet: "읽씹 장인", info: "학과: 경영학과\n학번: 22\n동아리: 학생회 기획국" }],
        ["secret", { title: "쪽지 1통", text: "내일 9시, 중도 3층 스터디룸. 늦지 마요." }],
      ],
      html: head(`
#app{--pt:#6c4dff;border-radius:14px;overflow:hidden;background:#fff;color:#1f2330;border:1px solid #e6e8ef}
.top{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid #eef0f5;font-weight:800;font-size:15px}
.top i{width:22px;height:22px;border-radius:6px;background:var(--pt)}.top small{margin-left:auto;font-weight:500;color:#8a90a2}
.tabs{display:flex;gap:16px;padding:0 16px;border-bottom:1px solid #eef0f5;font-size:13px;color:#8a90a2}.tabs span{padding:9px 0}.tabs .on{color:#1f2330;font-weight:700;border-bottom:2px solid #1f2330}
.post{padding:16px}.who{display:flex;align-items:center;gap:8px;font-size:13px;color:#8a90a2}.ava{width:30px;height:30px;border-radius:8px;background:#eceef4}
.hot{display:inline-block;margin-left:auto;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:800;color:#fff;background:var(--pt)}
.post h1{margin:12px 0 8px;font-size:19px;line-height:1.4}.post p{margin:0;font-size:15px;line-height:1.75}
.pimg{display:block;width:100%;margin-top:12px;border-radius:10px}
.tg{margin-top:10px;font-size:13px;color:var(--pt)}.meta{display:flex;gap:14px;margin-top:12px;font-size:13px}.meta .l{color:#e84a6f}.meta .c{color:#3aa3c9}
.cms{border-top:8px solid #f4f5f8}.cm{padding:11px 16px;border-bottom:1px solid #f0f1f5;font-size:14px}.cm b{font-size:13px}.cm small{color:#a3a8b8;margin-left:4px}.cm p{margin:3px 0 0;line-height:1.6}
.cm.me{margin-left:22px;background:#f7f5ff;border-left:3px solid var(--pt)}.cm.me b{color:var(--pt)}
.box{margin:12px 16px;padding:14px;border-radius:12px;background:#f7f8fb}.bh{font-size:13px;font-weight:800;margin-bottom:10px}
.tt{display:grid;grid-template-columns:30px repeat(5,minmax(0,1fr));grid-template-rows:22px repeat(18,15px);gap:0 3px;font-size:10px}
.tt .d{text-align:center;color:#8a90a2;font-weight:700}.tt .hr{color:#b0b5c3;font-size:9px}
.tt .cl{position:relative;padding:3px 4px;border-radius:6px;color:#fff;font-size:10.5px;line-height:1.25;overflow:hidden;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.45)}.tt .cl small{display:block;opacity:.85;font-size:9px}
.tt .both{background:linear-gradient(135deg,var(--pt) 0 50%,#e84a6f 50%)!important;box-shadow:0 0 0 2px #fff,0 0 0 3px var(--pt)}
.tt .ln{grid-column:2/-1;border-top:1px dashed #e3e5ec}
.leg{margin-top:8px;font-size:11px;color:#8a90a2}.leg b{display:inline-block;width:10px;height:10px;border-radius:2px;vertical-align:-1px;background:linear-gradient(135deg,var(--pt) 0 50%,#e84a6f 50%)}
.ids{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin:12px 16px}
.id{display:grid;grid-template-columns:64px 1fr;gap:12px;padding:12px;border-radius:12px;color:#fff;background:linear-gradient(135deg,var(--pt),#8f7bff)}
.id .ph{width:64px;height:80px;border-radius:8px;object-fit:cover;background:#fff;--sil:#2b2f3c}.id b{font-size:16px}.id .ep{font-size:11px;opacity:.85}.id p{margin:6px 0 0;font-size:12px;line-height:1.6;opacity:.95}
.id .un{font-size:10px;letter-spacing:2px;opacity:.75}
.sec{margin:12px 16px;border-radius:12px;background:#1f2330;color:#fff}
.sec summary{display:flex;align-items:center;gap:10px;padding:12px 14px;font-size:14px;font-weight:700}.sec summary:before{content:"✉";font-size:18px}
.sec .lk{margin-left:auto;font-size:12px;font-weight:400;color:#b9bdd0}.sec .sb{padding:0 14px 14px 42px;font-size:14px;line-height:1.7}
.m-box{margin:12px 16px;padding:14px;border-radius:12px;background:#f7f8fb;font-size:14px}.m-h{font-weight:800;font-size:13px;margin-bottom:6px}.m-box p,.m-box ul{margin:0;line-height:1.7}.m-box ul{padding-left:18px}
.m-img{display:block;width:calc(100% - 32px);margin:12px 16px;border-radius:10px}
.m-q{margin:12px 16px;font-size:14px;font-weight:700;color:var(--pt)}.m-q:before{content:"? "}
.toast{margin:14px 16px 16px;padding:12px 14px;border-radius:12px;background:#1f2330;color:#fff;font-size:14px;transform:translateY(10px);opacity:0;transition:all .6s}.toast.on{transform:none;opacity:1}
`) + `
let h='<div class="top"><i></i>'+e(c.sub||"자유게시판")+'<small>검색</small></div><div class="tabs"><span class="on">자유</span><span>비밀</span><span>새내기</span><span>장터</span></div>';
const body=H.lines.length?H.lines:(c.tagline?c.tagline.split("\\n"):[]);
const cnt=CH.rows.length;
h+='<div class="post"><div class="who"><div class="ava"></div>익명 · 방금<span class="hot">HOT</span></div><h1>'+e(c.title)+'</h1><p>'+body.map(e).join("<br>")+(H.quote?'<br><b>"'+e(H.quote)+'"</b>':'')+'</p>'+imgs.map(x=>pic(x.url,"pimg")).join("")+
(c.tags.length?'<div class="tg">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>':'')+'<div class="meta"><span class="l">♥ '+(97+cnt*29)+'</span><span class="c">💬 '+cnt+'</span></div></div>';
const names=c.characters.map(ch=>ch.name);
if(cnt)h+='<div class="cms">'+CH.rows.map((r,i)=>{const me=names.some(nm=>nm&&r.name.indexOf(nm)>=0)||/글쓴이/.test(r.name);return '<div class="cm'+(me?' me':'')+'"><b>'+(me?'└ ':'')+e(r.name)+'</b><small>'+(r.time?e(r.time):(i+1)+'분 전')+'</small><p>'+e(r.text)+'</p></div>';}).join("")+'</div>';
if(TT.rows.length){const days="월화수목금".split("");const PAL=["#6c4dff","#3aa3c9","#f0a43a","#4bb38a","#e84a6f"];
let g='<div class="d"></div>'+days.map(d=>'<div class="d">'+d+'</div>').join("");
for(let k=0;k<9;k++)g+='<div class="hr" style="grid-column:1;grid-row:'+(2+k*2)+'">'+(9+k)+'</div><div class="ln" style="grid-row:'+(2+k*2)+'"></div>';
TT.rows.forEach((r,i)=>{const col=days.indexOf(r.day);if(col<0)return;const m=(r.time||"9:00").split(":");const slot=Math.max(0,(+m[0]-9)*2+(+m[1]>=30?1:0));
g+='<div class="cl'+(/같은|겹|함께/.test(r.note)?' both':'')+'" style="grid-column:'+(col+2)+';grid-row:'+(2+slot)+'/span 3;background:'+PAL[i%PAL.length]+'">'+e(r.name)+(r.note?'<small>'+e(r.note)+'</small>':'')+'</div>';});
h+='<div class="box"><div class="bh">📅 '+e(TT.title||"시간표")+'</div><div class="tt">'+g+'</div><div class="leg"><b></b> 함께 듣는 수업</div></div>';}
if(c.characters.length)h+='<div class="ids">'+c.characters.map(ch=>'<div class="id">'+ph(ch.image,"ph")+'<div><div class="un">'+e((c.sub||"").split(" ")[0]||"STUDENT ID")+'</div><b>'+e(ch.name)+'</b>'+(ch.epithet?' <span class="ep">"'+e(ch.epithet)+'"</span>':'')+'<p>'+info(ch).join("<br>")+(ch.desc?'<br>'+L(ch.desc):'')+'</p></div></div>'+(ch.secret?'':'')).join("")+'</div>';
c.characters.forEach(ch=>{if(ch.secret)h+=sec(ch.name+"의 비밀 메모",ch.secret);if(ch.rumor)h+='<div class="m-box">"'+e(ch.rumor)+'"</div>';});
(c.secrets||[]).forEach(s=>{h+=sec(s.title||"쪽지",s.text);});
h+=misc(["chat","timetable","secrets","images","start"]);
if(c.start)h+='<div class="toast">🔔 '+L(c.start)+'</div>';
app.innerHTML=h;
const toast=app.querySelector(".toast");if(toast){if(reduce)toast.classList.add("on");else{const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)toast.classList.add("on");}));io.observe(toast);setTimeout(()=>toast.classList.add("on"),2500);}}` + tail,
    },

    // ------------------------------------------------------------------ 추리
    {
      id: "casefile",
      name: "추리 노트",
      genre: "추리 · 미스터리",
      author: "제타 스테이지",
      desc: "형사의 모눈 수첩. 사건 개요, 타임라인, 클립으로 꽂은 용의자 사진과 붉은 실, 포스트잇 진술",
      names: { title: "사건명", hook: "사건 개요", tagline: "사건 개요", tags: "태그", timeline: "타임라인", character: "용의자 사진", rules: "증거 목록", secret: "포스트잇", question: "남은 질문", start: "내 역할", text: "메모", image: "증거 사진" },
      fields: { "title.sub": "사건 번호 (예: 사건 No.17)", "hook.lines": "개요 (한 줄에 하나, 언제 | 12월 3일 처럼 쓰면 표로 보여요)", "character.epithet": "관계 (예: 전 연인)", "character.rumor": "진술", "character.secret": "형사 메모 (독자가 눌러야 보여요)", "character.image": "용의자 사진", "rules.items": "증거 (한 줄에 하나, 끝에 (분석 중)이라고 쓰면 빈칸)" },
      sample: [
        ["title", { text: "704호의 닫힌 문", sub: "사건 No.17" }],
        ["hook", { lines: "언제 | 12월 3일 새벽 2시 10분\n어디서 | 한빛 오피스텔 704호\n발견자 | 옆집 주민 (\"음악 소리가 세 시간째 안 꺼졌어요\")" }],
        ["tags", { text: "#추리 #밀실 #용의자3명 #신입형사" }],
        ["timeline", { title: "그날 밤", rows: "23:40 피해자, 편의점에서 맥주 두 캔 계산\n00:15 704호 현관 도어락 열림 기록\n??:?? 음악이 켜짐\n02:10 발견. 문은 안에서 잠겨 있었다" }],
        ["character", { name: "서도윤", epithet: "전 연인", rumor: "그날은 집에서 잤어요. 증명할 사람은 없지만.", info: "나이: 29" }],
        ["character", { name: "차민혁", epithet: "동업자", rumor: "알리바이 있어요. 회식이었다고요.", info: "나이: 33", secret: "그런데 왜 도어락 번호를 알고 있었을까." }],
        ["character", { name: "한지아", epithet: "옆집 주민 · 신고자", rumor: "처음 본 사이예요.", info: "나이: 26" }],
        ["rules", { title: "증거", items: "맥주 캔 두 개 (하나는 따지 않음)\n블루투스 스피커, 연결된 휴대폰은 피해자 것이 아님\n현관 안쪽 걸쇠의 지문 (분석 중)" }],
        ["question", { text: "맥주를 하나 더 산 이유. 누가 오기로 했을까?" }],
        ["start", { text: "당신은 이 사건으로 첫 출근한 강력계 신입이다." }],
      ],
      html: head(`
#app{--ink:#1f2a44;--red:#c8323c;position:relative;padding:28px 22px 26px 46px;border-radius:8px;color:var(--ink);background-color:#fbf8ef;background-image:linear-gradient(rgba(80,120,200,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(80,120,200,.12) 1px,transparent 1px);background-size:18px 18px;box-shadow:0 2px 0 #e6dfcc,0 4px 0 #efe9da;font-size:15px;line-height:1.75}
#app:before{content:"";position:absolute;left:12px;top:14px;bottom:14px;width:14px;background:radial-gradient(circle at 7px 7px,#d6cfbd 4px,#8f8a7c 5px,transparent 6px) 0 0/14px 28px repeat-y}
.no{font-size:12px;font-weight:800;letter-spacing:2px;color:var(--red)}
h1{margin:2px 0 14px;font-size:clamp(24px,6vw,30px);line-height:1.3;display:inline;background:linear-gradient(transparent 58%,rgba(255,226,74,.75) 58%)}
.ov{margin:18px 0 0;border-top:1px solid #cfd6e6}.ov div{display:grid;grid-template-columns:70px 1fr;gap:10px;padding:6px 0;border-bottom:1px solid #cfd6e6}.ov b{font-size:13px;color:#6b7896}
.hl{margin:16px 0 0}.hl p{margin:0}.hl .q{font-weight:800;margin-top:6px}
.tg{margin-top:10px;font-size:13px;color:#6b7896}
.h{margin:26px 0 10px;font-size:16px;font-weight:800}.h:before{content:"✎ ";color:var(--red)}
.tl{position:relative;margin:0;padding:0 0 0 22px;list-style:none}.tl:before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:var(--ink);opacity:.5}
.tl li{position:relative;padding:4px 0}.tl li:before{content:"";position:absolute;left:-21px;top:11px;width:10px;height:10px;border-radius:50%;background:#fbf8ef;border:2px solid var(--ink)}
.tl b{display:inline-block;min-width:52px;font-family:ui-monospace,Menlo,monospace;font-size:13px}.tl .x b{color:var(--red)}.tl .x:before{border-color:var(--red);background:var(--red)}
.sus{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 16px;margin-top:6px}
.sus:before{content:"";position:absolute;left:8%;right:8%;top:70px;border-top:2px dashed var(--red);opacity:.8}
.pol{position:relative;padding:8px 8px 10px;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.15);transform:rotate(-1.5deg)}.pol:nth-child(2n){transform:rotate(1.8deg)}
.pol:before{content:"";position:absolute;top:-10px;left:50%;width:14px;height:26px;margin-left:-7px;border:3px solid #9aa3b5;border-radius:8px;border-bottom-color:transparent}
.pol .ph{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:#d9dde6;--sil:#2a2f3c}
.pol b{display:block;margin-top:6px;font-size:16px}.pol small{color:#6b7896}.pol .say{margin:6px 0 0;font-size:13px;line-height:1.55}
.pol .sec{margin-top:8px}
.sec summary{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;font-size:12px;font-weight:700;background:#ffe24a;box-shadow:1px 2px 0 rgba(0,0,0,.12)}
.sec .lk{font-weight:400;opacity:.7}.sec .sb{margin-top:6px;padding:8px 10px;background:#fff6b8;font-size:13px;line-height:1.6;transform:rotate(-.6deg);box-shadow:1px 2px 0 rgba(0,0,0,.1)}
.ev{margin:0;padding:0;list-style:none}.ev li{padding:4px 0 4px 28px;position:relative}.ev li:before{content:"✓";position:absolute;left:0;top:4px;width:18px;height:18px;border:1.5px solid var(--ink);font-size:13px;line-height:16px;text-align:center}
.ev li.an:before{content:"";border-style:dashed}.ev li.an{color:#6b7896}
.qq,.m-q{margin:26px auto 4px;max-width:420px;padding:16px 18px;background:#ffe24a;font-weight:700;transform:rotate(-1.2deg);box-shadow:2px 4px 0 rgba(0,0,0,.12)}
.qq:before,.m-q:before{content:"?! ";color:var(--red)}
.start{margin-top:18px;font-weight:700;color:var(--red)}.start:before{content:"→ "}
.m-box{margin-top:18px}.m-h{font-weight:800}.m-h:before{content:"✎ ";color:var(--red)}.m-box p,.m-box ul{margin:4px 0}.m-box ul{padding-left:18px}
.m-img,.ev-img{display:block;max-width:260px;width:100%;margin:16px 0;padding:6px;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.15);transform:rotate(1deg)}
`) + `
let h=(c.sub?'<div class="no">'+e(c.sub)+'</div>':'')+'<h1>'+e(c.title)+'</h1>';
const ov=H.lines.length?H.lines:(c.tagline?c.tagline.split("\\n"):[]);
const kv=ov.filter(l=>l.indexOf("|")>0);
if(kv.length)h+='<div class="ov">'+kv.map(l=>{const i=l.indexOf("|");return '<div><b>'+e(l.slice(0,i).trim())+'</b><span>'+e(l.slice(i+1).trim())+'</span></div>';}).join("")+'</div>';
const pl=ov.filter(l=>l.indexOf("|")<0);if(pl.length||H.quote)h+='<div class="hl">'+pl.map(l=>'<p>'+e(l)+'</p>').join("")+(H.quote?'<p class="q">"'+e(H.quote)+'"</p>':'')+'</div>';
if(c.tags.length)h+='<div class="tg">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>';
if(TL.rows.length)h+='<div class="h">'+e(TL.title||"타임라인")+'</div><ul class="tl">'+TL.rows.map(r=>'<li'+(/\\?/.test(r.time)?' class="x"':'')+'><b>'+e(r.time)+'</b> '+e(r.text)+'</li>').join("")+'</ul>';
if(c.characters.length)h+='<div class="h">용의자</div><div class="sus">'+c.characters.map(ch=>'<div class="pol">'+ph(ch.image,"ph")+'<b>'+e(ch.name)+'</b>'+(ch.epithet?'<small>'+e(ch.epithet)+'</small>':'')+(ch.rumor?'<p class="say">"'+e(ch.rumor)+'"</p>':'')+(ch.desc?'<p class="say">'+L(ch.desc)+'</p>':'')+(ch.info.length?'<p class="say" style="color:#6b7896">'+info(ch).join(" · ")+'</p>':'')+(ch.secret?sec("형사 메모",ch.secret):'')+'</div>').join("")+'</div>';
(c.rules||[]).forEach(r=>{h+='<div class="h">'+e(r.title||"증거")+'</div><ul class="ev">'+r.items.map(x=>'<li'+(/분석 중|미확인|\\?/.test(x)?' class="an"':'')+'>'+e(x)+'</li>').join("")+'</ul>';});
imgs.forEach(x=>{h+=pic(x.url,"ev-img");});
(c.secrets||[]).forEach(s=>{h+='<div style="margin-top:14px">'+sec(s.title||"포스트잇",s.text)+'</div>';});
h+=misc(["timeline","rules","images","secrets","question","start"]);
if(c.start)h+='<p class="start">'+L(c.start)+'</p>';
if(c.question)h+='<div class="qq">'+e(c.question)+'</div>';
app.innerHTML=h;` + tail,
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

    // ------------------------------------------------------------------ 직장물
    {
      id: "office",
      name: "사내 메신저",
      genre: "직장 · 오피스",
      author: "제타 스테이지",
      desc: "사내 메신저 대화가 하나씩 올라오고, 조직도와 사원증, 탕비실 소문, 마감 D-day",
      names: { title: "작품 제목", tagline: "회사 소개", chat: "메신저 대화", tags: "태그", ranks: "조직도", character: "사원증", secret: "탕비실 소문", question: "마지막 질문", start: "D-day", text: "사내 공지", image: "사무실 사진" },
      fields: { "title.sub": "회사 이름 (예: 주식회사 노을애드)", "chat.title": "대화방 이름 (예: # 마케팅2팀)", "ranks.items": "위에서부터 한 줄에 하나 (예: 권도하 팀장)", "ranks.mine": "나 표시할 칸", "character.epithet": "사내 별명", "character.info": "정보 (직급: 팀장, 부서: 마케팅2팀, 입사: 9년 차 처럼)", "character.secret": "사원증 뒷면 (독자가 눌러야 보여요)", "start.text": "D-day 문구 (예: D-7 경쟁 PT. 당신의 첫 프로젝트다.)" },
      sample: [
        ["title", { text: "팀장님은 퇴근하지 않는다", sub: "주식회사 노을애드" }],
        ["chat", { title: "# 마케팅2팀", rows: "09:02 팀장 권도하: 오늘부터 신입 한 명 옵니다.\n09:03 대리 유세진: 또요? 지난번 분 3주 만에 그만뒀잖아요\n09:03 팀장 권도하: 이번엔 내가 직접 맡습니다.\n09:04 대리 유세진: …팀장님이요? 직접요?" }],
        ["tagline", { text: "광고 대행사 · 직원 80명 · 경쟁 PT 승률 업계 1위" }],
        ["tags", { text: "#직장 #상사 #워커홀릭 #신입" }],
        ["ranks", { title: "조직도", items: "권도하 팀장\n유세진 대리\n나 (신입)", mine: "나 (신입)" }],
        ["character", { name: "권도하", epithet: "퇴근 없는 남자", info: "직급: 팀장\n부서: 마케팅2팀\n입사: 9년 차\n업무 스타일: 보고서는 한 장. 두 장이면 다시.", secret: "책상 서랍에 사표가 3년째 들어 있다." }],
        ["secret", { title: "탕비실에서 도는 말", text: "신입을 직접 맡는 건 이번이 처음이래." }],
        ["start", { text: "D-7 · 경쟁 PT. 당신의 첫 프로젝트다." }],
      ],
      html: head(`
#app{--nv:#1e3a8a;color:#1f2533;background:#f3f4f6;border-radius:14px;padding:14px;font-size:15px;line-height:1.7}
.co{display:flex;align-items:center;gap:12px;padding:14px 16px;background:#fff;border-radius:12px;border:1px solid #e3e6ec}
.lg{width:40px;height:40px;flex:none;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:900;background:var(--nv)}
.co b{display:block;font-size:12px;color:#6b7280}.co h1{margin:0;font-size:clamp(19px,5vw,24px);line-height:1.3}.co p{margin:2px 0 0;font-size:13px;color:#6b7280}
.tg{margin:8px 4px 0;font-size:12.5px;color:#64748b}
.ms{margin-top:12px;background:#fff;border-radius:12px;border:1px solid #e3e6ec;overflow:hidden}
.ms .hd{padding:10px 14px;font-weight:800;border-bottom:1px solid #eef0f4;font-size:14px}
.msg{display:grid;grid-template-columns:34px 1fr;gap:10px;padding:9px 14px;opacity:0;transform:translateY(8px);transition:all .5s}.msg.on{opacity:1;transform:none}
.msg .av{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:13px;font-weight:800;background:#64748b}
.msg b{font-size:13.5px}.msg small{color:#9aa3b2;margin-left:6px;font-size:11.5px}.msg p{margin:1px 0 0;font-size:14.5px}
.unread{display:inline-block;margin-left:6px;color:#eab308;font-weight:900;font-size:12px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.card,.m-box{background:#fff;border-radius:12px;border:1px solid #e3e6ec;padding:14px 16px}.ch,.m-h{font-size:13px;font-weight:800;color:var(--nv);margin-bottom:8px}
.org{display:flex;flex-direction:column;align-items:center;gap:0}.org div{padding:6px 14px;border-radius:8px;background:#f1f5f9;font-size:13.5px;border:1px solid #e2e8f0}
.org i{width:2px;height:12px;background:#cbd5e1}.org .me{background:#fff;border:2px solid var(--nv);font-weight:800;color:var(--nv)}
.ids{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
.badge{position:relative;width:180px;margin-top:22px;padding:16px 14px 12px;text-align:center;background:#fff;border-radius:12px;border:1px solid #e3e6ec;box-shadow:0 6px 16px rgba(15,23,42,.08)}
.badge:before{content:"";position:absolute;top:-24px;left:50%;width:4px;height:30px;margin-left:-2px;background:var(--nv)}
.badge:after{content:"";position:absolute;top:8px;left:50%;width:34px;height:6px;margin-left:-17px;border-radius:3px;background:#e2e8f0}
.badge .ph{display:block;width:84px;height:100px;margin:10px auto 8px;border-radius:8px;object-fit:cover;background:#cbd5e1;--sil:#1f2533}
.badge b{font-size:17px}.badge .rk{font-size:12px;color:var(--nv);font-weight:700}.badge p{margin:6px 0 0;font-size:12.5px;color:#475569;text-align:left}
.bc{height:22px;margin-top:8px;background:repeating-linear-gradient(90deg,#1f2533 0 2px,transparent 2px 4px,#1f2533 4px 5px,transparent 5px 8px)}
.ep{font-size:12px;color:#64748b}
.sec{margin-top:10px;text-align:left}.sec summary{display:inline-block;padding:6px 10px;font-size:12.5px;font-weight:700;background:#fef08a;transform:rotate(-1deg);box-shadow:1px 2px 0 rgba(0,0,0,.1)}
.sec summary:before{content:"📌 "}.sec .lk{margin-left:6px;font-weight:400;opacity:.7;font-size:11.5px}.sec .sb{margin-top:8px;padding:10px 12px;background:#fefce8;border-radius:6px;font-size:13.5px}
.secs{margin-top:12px}
.m-box{margin-top:12px}.m-box p,.m-box ul{margin:0}.m-box ul{padding-left:18px}.m-img{display:block;width:100%;margin-top:12px;border-radius:12px}
.m-q{margin-top:12px;padding:12px 16px;border-radius:12px;background:#fff;border:1px dashed var(--nv);font-weight:700}
.dday{display:flex;align-items:center;gap:14px;margin-top:12px;padding:14px 16px;border-radius:12px;color:#fff;background:var(--nv)}
.dday .cal{width:52px;flex:none;border-radius:8px;overflow:hidden;background:#fff;color:#1f2533;text-align:center}.dday .cal i{display:block;height:12px;background:#ef4444}.dday .cal b{display:block;padding:4px 0;font-size:16px}
@media(max-width:520px){.row{grid-template-columns:1fr}}
`) + `
const ini=(n)=>{const s=String(n||"").replace(/^(팀장|대리|과장|부장|사원|차장|실장|이사)\\s*/,"").trim();return e(s.slice(0,1)||"?");};
let h='<div class="co"><div class="lg">'+e((c.sub||c.title).replace(/^주식회사\\s*/,"").slice(0,1))+'</div><div>'+(c.sub?'<b>'+e(c.sub)+'</b>':'')+'<h1>'+e(c.title)+'</h1>'+(c.tagline?'<p>'+L(c.tagline)+'</p>':'')+'</div></div>';
if(c.tags.length)h+='<div class="tg">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>';
const COL=["#1e3a8a","#0f766e","#b45309","#7c3aed","#be123c"];const who=[];
if(CH.rows.length){h+='<div class="ms"><div class="hd">'+e(CH.title||"대화")+'</div>'+CH.rows.map((r,i)=>{let k=who.indexOf(r.name);if(k<0){who.push(r.name);k=who.length-1;}return '<div class="msg"><div class="av" style="background:'+COL[k%COL.length]+'">'+ini(r.name)+'</div><div><b>'+e(r.name)+'</b><small>'+e(r.time)+'</small><p>'+e(r.text)+(i===CH.rows.length-1?'<span class="unread">1</span>':'')+'</p></div></div>';}).join("")+'</div>';}
else if(H.lines.length)h+='<div class="ms"><div class="hd">공지</div>'+H.lines.map(l=>'<div class="msg on"><div class="av">!</div><div><p>'+e(l)+'</p></div></div>').join("")+'</div>';
const org=(c.ranks||[])[0];
const side=org?'<div class="card"><div class="ch">'+e(org.title||"조직도")+'</div><div class="org">'+org.items.map((x,i)=>(i?'<i></i>':'')+'<div class="'+(x.mine?'me':'')+'">'+e(x.label)+(x.note?' · '+e(x.note):'')+'</div>').join("")+'</div></div>':'';
const ids=c.characters.length?'<div class="card"><div class="ch">사원증</div><div class="ids">'+c.characters.map(ch=>{const rk=val(ch,/직급/),dp=val(ch,/부서/);return '<div class="badge">'+ph(ch.image,"ph")+'<b>'+e(ch.name)+'</b><div class="rk">'+e([dp,rk].filter(Boolean).join(" · "))+'</div>'+(ch.epithet?'<div class="ep">"'+e(ch.epithet)+'"</div>':'')+'<p>'+others(ch,/직급|부서/).map(([k,v])=>'<b style="font-size:12px">'+e(k)+'</b> '+e(v)).join("<br>")+(ch.desc?'<br>'+L(ch.desc):'')+(ch.rumor?'<br><i>"'+e(ch.rumor)+'"</i>':'')+'</p><div class="bc"></div>'+(ch.secret?sec("사원증 뒷면",ch.secret):'')+'</div>';}).join("")+'</div></div>':'';
if(side&&ids)h+='<div class="row">'+side+ids+'</div>';else h+=(side||ids?'<div style="margin-top:12px">'+side+ids+'</div>':'');
if((c.secrets||[]).length)h+='<div class="card secs"><div class="ch">탕비실</div>'+c.secrets.map(s=>sec(s.title||"소문",s.text)).join("")+'</div>';
h+=misc(["chat","secrets","start"].concat(org?["ranks"]:[]));
if(c.start){const m=c.start.match(/D-?\\s*(\\d+)/);h+='<div class="dday"><div class="cal"><i></i><b>'+(m?'D-'+e(m[1]):'D')+'</b></div><div>'+L(c.start.replace(/^D-?\\s*\\d+\\s*[·:]?\\s*/,""))+'</div></div>';}
app.innerHTML=h;
const ms=[...app.querySelectorAll(".msg:not(.on)")];ms.forEach((m,i)=>reduce?m.classList.add("on"):setTimeout(()=>m.classList.add("on"),250+i*700));` + tail,
    },

    // ------------------------------------------------------------------ 동양 판타지
    {
      id: "scroll",
      name: "수묵 두루마리",
      genre: "동양 판타지 · 무협 · 신수",
      author: "제타 스테이지",
      desc: "한지에 세로 제목과 먹 산수화. 구름 계단으로 오르는 수련 단계, 낙관 찍힌 인물 두루마리",
      names: { title: "세로 제목", sub: "세계 이름", tagline: "세계 설명", hook: "서장", tags: "태그", rules: "계율", ranks: "수련 단계", character: "인물 두루마리", secret: "속마음", question: "마지막 문장", start: "이야기의 시작", text: "기록", image: "삽화" },
      fields: { "title.sub": "세계 이름 (예: 청구산)", "ranks.items": "아래에서부터 오를 단계 순서대로, 첫 단계부터 한 줄에 하나", "ranks.mine": "지금 머문 단계", "character.epithet": "칭호", "character.rumor": "세간에 도는 말", "character.secret": "속마음 (독자가 눌러야 보여요)" },
      sample: [
        ["title", { text: "아홉 번째 꼬리", sub: "청구산" }],
        ["tagline", { text: "인간의 마을과 신선의 산 사이, 안개가 걷히지 않는 청구산.\n여우들은 이곳에서 꼬리를 하나씩 얻어 구미호가 된다." }],
        ["ranks", { title: "꼬리를 얻는 길", items: "백 년 수련 · 첫 꼬리\n둔갑 · 사람의 모습을 빚는다\n여우구슬 · 정기를 한 알로 모은다\n천벌 · 하늘의 벼락을 견딘다\n아홉 번째 꼬리", mine: "천벌" }],
        ["character", { name: "연화", epithet: "여덟 꼬리의 여우", rumor: "청구산의 여우는 웃는 얼굴로 거짓말을 한다.", desc: "꼬리 하나만 더 얻으면 구미호가 된다. 남은 시험은 하나, 천벌.", secret: "벼락을 피할 방법을 알고 있다. 대신 누군가 그 벼락을 대신 맞아야 한다." }],
        ["character", { name: "윤건", epithet: "산을 오르는 퇴마사", desc: "청구산의 마지막 여우를 잡으러 왔다.", rumor: "그가 지나간 산에는 여우 울음이 그친다." }],
        ["question", { text: "그리고 퇴마사는 아직 모른다. 자신이 그 벼락을 대신 맞을 사람이라는 것을." }],
      ],
      html: head(`
#app{--ink:#1d1a16;--seal:#b23a2e;position:relative;color:var(--ink);padding:30px clamp(16px,4vw,34px) 30px;border-radius:6px;background:radial-gradient(ellipse at 30% 0%,rgba(255,255,255,.6),transparent 50%),linear-gradient(#f2eee3,#ece5d4);font-family:"Noto Serif KR","Nanum Myeongjo","AppleMyungjo",serif;font-size:15.5px;line-height:1.9;overflow:hidden}
#app:before,#app:after{content:"";position:absolute;left:0;right:0;height:10px;background:linear-gradient(#6b4a2b,#3b2716)}#app:before{top:0}#app:after{bottom:0}
.hero{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:start}
h1{writing-mode:vertical-rl;margin:0;font-size:clamp(28px,7vw,40px);letter-spacing:6px;line-height:1.2}
.wl{position:relative}.mtn{display:block;width:100%;height:auto;opacity:.85}
.world{margin-top:-6px;font-size:13px;letter-spacing:4px;color:#7d6f5c}.world b{color:var(--ink);font-size:16px}
.tl{margin:8px 0 0;font-size:14.5px}
.hook{margin:18px 0 0}.hook p{margin:0}.hook .q{margin-top:8px;font-weight:700}
.tg{margin-top:12px;font-size:13px;color:#7d6f5c}
.brush{height:14px;margin:22px 0;background:radial-gradient(ellipse at center,rgba(29,26,22,.55) 0,rgba(29,26,22,.15) 55%,transparent 70%);opacity:.7}
.stairs{display:flex;flex-direction:column-reverse;gap:8px;margin:10px 0 0}.sh{margin:18px 0 6px;font-size:13px;letter-spacing:4px;color:#7d6f5c}
.stp{position:relative;padding:8px 14px 8px 44px;border-radius:999px;background:rgba(255,255,255,.65);border:1px solid rgba(29,26,22,.15);opacity:.35;transition:opacity .8s}
.stp.on{opacity:1}.stp b{position:absolute;left:12px;top:7px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;color:#fff;background:var(--ink)}
.stp.top{background:radial-gradient(circle at 20% 50%,rgba(255,215,120,.6),rgba(255,255,255,.7) 40%)}.stp.top b{background:#c99a2e;box-shadow:0 0 14px #f3c85a}
.stp.me{border:2px solid var(--seal)}.stp.me:after{content:"지금 여기";position:absolute;right:12px;top:9px;font-size:11px;color:var(--seal);font-weight:700}
.scr{position:relative;margin:24px 0;padding:22px 20px 18px;background:#f8f4ea;border-left:8px solid #3b2716;border-right:8px solid #3b2716;box-shadow:0 2px 10px rgba(0,0,0,.08)}
.scr .top{display:flex;gap:16px;align-items:center}.scr .ph{width:92px;height:110px;flex:none;border-radius:4px;object-fit:cover;filter:grayscale(.3) sepia(.2);background:#d8cfbc;--sil:#1d1a16}
.scr h2{margin:0;font-size:22px}.ep{font-size:13px;color:#7d6f5c;letter-spacing:2px}
.seal{position:absolute;right:16px;top:14px;width:40px;height:40px;display:grid;place-items:center;border:2px solid var(--seal);color:var(--seal);font-weight:700;font-size:18px;transform:rotate(6deg)}
.rum{margin:14px 0 0;font-size:18px;line-height:1.6;font-weight:700}.rum:before{content:"「";color:var(--seal)}.rum:after{content:"」";color:var(--seal)}
.scr p{margin:8px 0 0}.kv{font-size:13px;color:#7d6f5c}
.sec{margin-top:12px}.sec summary{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;color:var(--seal)}
.sec summary:before{content:"心";width:24px;height:24px;display:grid;place-items:center;border:1.5px solid var(--seal);font-size:12px}.sec .lk{font-weight:400;color:#7d6f5c;font-size:12px}
.sec .sb{margin-top:8px;padding:10px 14px;font-style:italic;border-left:2px solid var(--seal);background:rgba(178,58,46,.05)}
.last{margin:26px 0 4px;text-align:center;font-size:17px;font-weight:700;opacity:0;filter:blur(4px);transition:opacity 2.2s,filter 2.2s}.last.on{opacity:1;filter:none}
.m-box{margin:16px 0}.m-h{font-size:13px;letter-spacing:4px;color:#7d6f5c}.m-box p,.m-box ul{margin:4px 0}.m-box ul{padding-left:18px}
.m-img{display:block;width:100%;margin:16px 0;filter:grayscale(.4) sepia(.25)}.m-start{font-style:italic}
`) + `
const MTN='<svg class="mtn" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a16" stop-opacity=".75"/><stop offset="1" stop-color="#1d1a16" stop-opacity=".05"/></linearGradient></defs><path d="M0 150 L40 90 L70 112 L120 40 L160 96 L190 70 L240 120 L280 60 L330 104 L360 84 L400 120 L400 150Z" fill="url(#mg)"/><path d="M0 150 L60 118 L110 132 L170 100 L230 136 L300 112 L360 132 L400 126 L400 150Z" fill="#1d1a16" opacity=".35"/><circle cx="330" cy="34" r="18" fill="#b23a2e" opacity=".75"/><path d="M20 70 Q60 60 100 72 T180 70" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/></svg>';
let h='<div class="hero"><h1>'+e(c.title)+'</h1><div class="wl">'+MTN+(c.sub?'<div class="world">《 <b>'+e(c.sub)+'</b> 》</div>':'')+(c.tagline?'<p class="tl">'+L(c.tagline)+'</p>':'')+'</div></div>';
if(H.lines.length||H.quote)h+='<div class="hook">'+H.lines.map(l=>'<p>'+e(l)+'</p>').join("")+(H.quote?'<p class="q">“'+e(H.quote)+'”</p>':'')+'</div>';
if(c.tags.length)h+='<div class="tg">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>';
(c.ranks||[]).forEach(r=>{h+='<div class="sh">'+e(r.title||"단계")+'</div><div class="stairs">'+r.items.map((x,i)=>'<div class="stp'+(i===r.items.length-1?' top':'')+(x.mine?' me':'')+'"><b>'+(i+1)+'</b>'+e(x.label)+(x.note?' · '+e(x.note):'')+'</div>').join("")+'</div>';});
(c.rules||[]).forEach(r=>{h+='<div class="m-box"><div class="m-h">'+e(r.title||"계율")+'</div><ul>'+r.items.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul></div>';});
if(c.characters.length)h+='<div class="brush"></div>';
c.characters.forEach(ch=>{h+='<div class="scr"><div class="seal">'+e(ch.name.slice(0,1))+'</div><div class="top">'+ph(ch.image,"ph")+'<div>'+(ch.epithet?'<div class="ep">'+e(ch.epithet)+'</div>':'')+'<h2>'+e(ch.name)+'</h2></div></div>'+
(ch.rumor?'<p class="rum">'+e(ch.rumor)+'</p>':'')+(ch.desc?'<p>'+L(ch.desc)+'</p>':'')+(ch.info.length||ch.traits.length?'<p class="kv">'+info(ch).concat(ch.traits.map(e)).join(" · ")+'</p>':'')+(ch.secret?sec("속마음",ch.secret):'')+'</div>';});
(c.secrets||[]).forEach(s=>{h+=sec(s.title||"속마음",s.text);});
h+=misc(["ranks","rules","secrets","question"]);
if(c.question)h+='<div class="brush"></div><p class="last">'+L(c.question)+'</p>';
app.innerHTML=h;
const st=[...app.querySelectorAll(".stp")];st.forEach((s,i)=>reduce?s.classList.add("on"):setTimeout(()=>s.classList.add("on"),300+i*450));
const last=app.querySelector(".last");if(last){if(reduce)last.classList.add("on");else{const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)last.classList.add("on");}));io.observe(last);setTimeout(()=>last.classList.add("on"),3500);}}` + tail,
    },
  ];
})();
