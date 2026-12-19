// [Creator Studio] 기본 디자인 템플릿 (마켓 샘플)
// 디자인 = sandbox 안에서 ZS.content(소개글 내용)를 읽어 그리는 HTML. 글자는 디자인에 들어 있지 않아 누구 작품에나 쓸 수 있다.
// 제타 인기 작품 소개글에서 자주 보이는 형식(필름 표지, PROFILE 카드, 익명 게시판, 사건 파일, 양피지)을 참고해 새로 만든 것이다.
// sample: 이 디자인의 블록 구성과 예시 내용. 디자인을 고르면 이 순서대로 블록이 바뀐다. (실제 작품 문장을 옮기지 않은 창작 예시)
// names / fields: 이 디자인에서 블록과 입력칸이 화면의 어느 부분인지 알 수 있게 붙이는 이름

(() => {
  // 모든 디자인이 같이 쓰는 머리 부분: 여백 없이 제타 작품 설명 칸 너비를 꽉 채운다.
  const head = (css) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}html,body{margin:0;padding:0;background:transparent}body{font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}${css}</style></head><body><div id="app"></div><script>
const c=ZS.content,e=ZS.esc,app=document.getElementById("app");
const info=(ch)=>ch.info.map(([k,v])=>v?e(k)+" "+e(v):e(k));
const src=(u)=>String(u||"").replace(/["'<>\\s]/g,"");
const pic=(u,cls)=>u?'<img class="'+(cls||"")+'" src="'+src(u)+'" alt="">':"";
const imgs=c.images||[];`;
  const tail = `</script></body></html>`;

  ZSC.studio.DESIGNS = [
    {
      id: "film",
      name: "필름 표지",
      genre: "로맨스 · 드라마",
      author: "제타 스테이지",
      desc: "필름 프레임 표지에 빛나는 제목, 해시태그 칩, 인물 카드",
      names: { title: "표지 제목", tagline: "표지 문구", tags: "해시태그 칩", image: "표지 사진", character: "PROFILE 카드", text: "STORY 카드", relation: "RELATION 카드", start: "START 장면" },
      fields: { "title.sub": "표지 위 작은 글씨 (예: REC · 장소)", "image.url": "표지 배경 사진" },
      sample: [
        ["title", { text: "너에게만 늦는 사람", sub: "REC · YEONNAM-DONG" }],
        ["tagline", { text: "십 년 지기 소꿉친구가\n오늘따라 내 연락만 늦게 본다." }],
        ["tags", { text: "#소꿉친구 #10년지기 #숨긴짝사랑 #츤데레 #현대로맨스" }],
        ["image", {}],
        ["character", { name: "서이준", desc: "무심한 척하지만 네 일엔 제일 먼저 달려오는 사람.", info: "나이: 25\n직업: 타투이스트\n성격: 무뚝뚝함, 질투 많음, 다정함을 숨김" }],
        ["text", { title: "STORY", text: "같은 골목에서 자란 지 십 년. 네가 다른 사람과 웃는 걸 본 날부터 그의 답장이 조금씩 늦어지기 시작했다." }],
        ["start", { text: "비 오는 밤, 작업실 문을 두드리자 그가 우산도 없이 나왔다." }],
      ],
      html: head(`
.cover{position:relative;padding:40px 30px 34px;text-align:center;color:#e8ebf2;border-radius:12px;background:linear-gradient(180deg,#1a2133,#141826 60%,#111318)}
.cover:before,.cover:after{content:"";position:absolute;top:14px;bottom:14px;width:14px;background:repeating-linear-gradient(#0b0e15 0 14px,transparent 14px 26px);border-radius:3px}
.cover:before{left:8px}.cover:after{right:8px}
.rec{font-size:12px;font-weight:700;letter-spacing:6px;color:#8b9bc4;margin-bottom:20px}
h1{margin:0;font-size:clamp(30px,8vw,44px);font-weight:900;line-height:1.15;color:#fff}
h1 b{display:block;color:#7cb8ff;text-shadow:0 0 18px rgba(124,184,255,.55)}
.tag{margin:20px 0 0;font-size:15px;line-height:1.8;color:#c9cfdc}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:20px}
.chips span{padding:6px 13px;border:1px solid #33405e;border-radius:999px;font-size:13px;color:#d4dae8}
.card{margin-top:12px;padding:22px 20px;border:1px solid #2b3550;border-radius:12px;background:#141826;color:#e6e9f2}
.card h2{margin:0 0 10px;font-size:18px;font-weight:800;color:#7cb8ff;letter-spacing:1px}
.card .name{font-size:20px;font-weight:800;margin-bottom:6px}.card p{margin:0;font-size:14.5px;line-height:1.9;color:#cfd5e3}
.age{margin-top:8px;font-size:13px;font-weight:800;letter-spacing:4px;color:#ff8fa3}
.start{background:linear-gradient(135deg,#1d2440,#141826)}.start p{color:#fff;font-style:italic}
.card .ph{float:right;width:84px;height:84px;margin:0 0 8px 12px;border-radius:50%;object-fit:cover;border:2px solid #7cb8ff}
.shot{display:block;width:100%;margin-top:12px;border-radius:12px}
`) + `
const words=c.title.split(" ");const last=words.length>1?words.pop():"";
const bg=imgs[0]?' style="background:linear-gradient(180deg,rgba(17,19,24,.45),#111318 92%),url(&quot;'+src(imgs[0].url)+'&quot;) center/cover"':'';
let h='<div class="cover"'+bg+'>'+(c.sub?'<div class="rec">'+e(c.sub)+'</div>':'')+'<h1>'+e(words.join(" "))+(last?'<b>'+e(last)+'</b>':'')+'</h1>';
if(c.tagline)h+='<p class="tag">'+e(c.tagline)+'</p>';
if(c.tags.length)h+='<div class="chips">'+c.tags.map(t=>'<span>#'+e(t)+'</span>').join("")+'</div>';
h+='</div>';
c.characters.forEach(ch=>{const age=ch.info.find(([k])=>/나이|AGE/i.test(k));
h+='<div class="card">'+pic(ch.image,"ph")+'<h2>PROFILE</h2><div class="name">'+e(ch.name)+'</div>'+(age?'<div class="age">AGE '+e(age[1])+'</div>':'')+
'<p style="margin-top:10px">'+info({info:ch.info.filter(x=>x!==age)}).join(" · ")+'</p>'+(ch.traits.length?'<p>'+ch.traits.map(e).join(" · ")+'</p>':'')+(ch.desc?'<p style="margin-top:8px">'+e(ch.desc)+'</p>':'')+'</div>';});
c.sections.forEach(s=>{h+='<div class="card"><h2>'+e(s.title||"STORY")+'</h2><p>'+e(s.text)+'</p></div>';});
if(c.relations.length)h+='<div class="card"><h2>RELATION</h2><p>'+c.relations.map(r=>e(r[0])+' — '+e(r[1])+' — '+e(r[2])).join("<br>")+'</p></div>';
imgs.slice(1).forEach(x=>{h+=pic(x.url,"shot");});
if(c.start)h+='<div class="card start"><h2>START</h2><p>"'+e(c.start)+'"</p></div>';
app.innerHTML=h;` + tail,
    },
    {
      id: "esper",
      name: "프로필 카드",
      genre: "헌터 · 에스퍼 · 현대판타지",
      author: "제타 스테이지",
      desc: "보라색 PROFILE · PERSONALITY · STORY 카드와 성격 칩",
      names: { title: "상단 제목", tagline: "한 줄 소개", tags: "태그 칩", character: "PROFILE · 성격 카드", text: "STORY 카드", start: "START 카드", image: "사진" },
      fields: { "character.desc": "속마음 (성격 카드를 누르면 보여요)" },
      sample: [
        ["title", { text: "S급 에스퍼의 비밀 연애", sub: "은월 길드 기록" }],
        ["tagline", { text: "모두에게 다정한 S급 에스퍼가\n나한테만 연기를 그만둔다." }],
        ["tags", { text: "#에스퍼 #가이드 #여우 #능글 #길드" }],
        ["character", { name: "한도윤", desc: "웃는 얼굴로 선을 긋는 사람. 진심을 보이는 건 단 한 명뿐이다.", info: "키: 192cm\n등급: S급 에스퍼\n능력: 염력\n거주: 은월 길드 숙소 2층\n성격: 여우, 연기능숙, 일부에게만 진심" }],
        ["text", { title: "STORY", text: "각성한 지 2년, 그는 늘 완벽한 미소를 지었다. 폭주 직전의 그를 가이딩한 날, 처음으로 그 미소가 무너졌다." }],
        ["start", { text: "새벽 세 시, 긴급 가이딩 요청이 울렸다." }],
      ],
      html: head(`
#app{display:flex;flex-direction:column;gap:12px;color:#e6e4ee}
.hero{padding:30px 22px;border-radius:12px;text-align:center;background:radial-gradient(120% 90% at 50% 0%,#2a2145,#16151f 70%);border:1px solid #3a3456}
.hero small{font-size:12px;letter-spacing:5px;color:#9d8fd1}.hero h1{margin:10px 0 0;font-size:clamp(26px,7vw,36px);font-weight:900;color:#fff}
.hero p{margin:14px 0 0;line-height:1.8;color:#cfc9e6}
.card{padding:22px 20px;border:1px solid #3a3456;border-radius:12px;background:#16151f}
.card h2{margin:0 0 12px;font-size:20px;font-weight:800;color:#c4b5fd}.card p{margin:0;font-size:15px;line-height:1.9}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.chips span{padding:6px 12px;border:1px solid #5b4b8a;border-radius:8px;background:#221d33;font-size:14px;font-weight:700;color:#e9e3ff}
.who{font-size:22px;font-weight:900;margin-bottom:8px;color:#fff}
.flip{cursor:pointer;transition:transform .25s}.flip:hover{transform:translateY(-2px)}.flip .back{display:none;margin-top:10px;color:#c4b5fd}.flip.on .back{display:block}
.hint{font-size:12px;color:#8a82a8;margin-top:8px}
.pro{display:flex;gap:16px;align-items:flex-start}.pro .ph{width:96px;height:128px;border-radius:10px;object-fit:cover;border:1px solid #5b4b8a;flex:none}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}.shots img{width:100%;border-radius:12px;display:block}
`) + `
let h='<div class="hero">'+(c.sub?'<small>'+e(c.sub)+'</small>':'')+'<h1>'+e(c.title)+'</h1>'+(c.tagline?'<p>'+e(c.tagline)+'</p>':'')+
(c.tags.length?'<div class="chips" style="justify-content:center;margin:16px 0 0">'+c.tags.map(t=>'<span>#'+e(t)+'</span>').join("")+'</div>':'')+'</div>';
if(imgs.length)h+='<div class="shots">'+imgs.map(x=>pic(x.url)).join("")+'</div>';
c.characters.forEach(ch=>{
h+='<div class="card"><h2>PROFILE</h2><div class="pro">'+pic(ch.image,"ph")+'<div><div class="who">'+e(ch.name)+'</div><p>'+info(ch).join("<br>")+'</p></div></div></div>';
if(ch.traits.length||ch.desc)h+='<div class="card flip"><h2>PERSONALITY</h2><div class="chips">'+ch.traits.map(t=>'<span>'+e(t)+'</span>').join("")+'</div>'+(ch.desc?'<div class="back">'+e(ch.desc)+'</div><div class="hint">눌러서 속마음 보기</div>':'')+'</div>';});
c.sections.forEach(s=>{h+='<div class="card"><h2>'+e((s.title||"STORY").toUpperCase())+'</h2><p>'+e(s.text)+'</p></div>';});
if(c.start)h+='<div class="card" style="background:linear-gradient(135deg,#231a3a,#16151f)"><h2>START</h2><p style="font-style:italic;color:#fff">"'+e(c.start)+'"</p></div>';
app.innerHTML=h;
app.querySelectorAll(".flip").forEach(el=>el.addEventListener("click",()=>{el.classList.toggle("on");const t=el.querySelector(".hint");if(t)t.textContent=el.classList.contains("on")?"다시 누르면 접혀요":"눌러서 속마음 보기";}));` + tail,
    },
    {
      id: "board",
      name: "익명 게시판",
      genre: "학원 · 캠퍼스",
      author: "제타 스테이지",
      desc: "캠퍼스 익명 게시판 글과 댓글로 보는 소개. 끝까지 읽으면 알림이 떠요",
      names: { title: "게시글 제목", tagline: "게시글 본문", tags: "태그", image: "게시글 사진", character: "인물 언급 댓글", text: "댓글", start: "마지막 알림" },
      fields: { "title.sub": "게시판 이름", "text.title": "닉네임", "text.text": "댓글 내용", "character.desc": "본인 등판 댓글 (선택)", "start.text": "알림 내용" },
      sample: [
        ["title", { text: "경영학과 과수석 아는 사람?", sub: "울림대 자유게시판" }],
        ["tagline", { text: "이번에 과수석으로 들어온 1학년 있잖아. OT 때 아무하고도 말 안 하던데 원래 그런 거야?" }],
        ["tags", { text: "#캠퍼스 #냉미녀 #철벽 #동기" }],
        ["image", {}],
        ["character", { name: "차예서", desc: "용건만 말해.", info: "학과: 경영학과 1학년\n키: 168cm\n성격: 도도함, 철벽, 은근 허당" }],
        ["text", { title: "익명1", text: "아 그 냉미녀? 과 OT 때 아무하고도 말 안 하던데" }],
        ["text", { title: "익명2", text: "사는 곳까지 묻는 건 좀 선 넘었다 ㅋㅋ" }],
        ["start", { text: "단톡방 알림 · 차예서: 게시판에 제 얘기 쓴 사람, 누군지 압니다." }],
      ],
      html: head(`
#app{border-radius:12px;overflow:hidden;background:#fff;color:#222}
.bar{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid #eee;font-weight:800}.bar i{width:10px;height:10px;border-radius:50%;background:#e8473c}
.post{padding:18px 16px;border-bottom:8px solid #f4f4f6}.who{display:flex;gap:10px;align-items:center;font-size:13px;color:#888}.ava{width:34px;height:34px;border-radius:8px;background:#ddd}
.post h1{margin:14px 0 8px;font-size:19px;font-weight:800;color:#111}.post p{margin:0;font-size:15px;line-height:1.75;color:#333}
.meta{display:flex;gap:12px;margin-top:14px;font-size:13px}.meta .l{color:#e8473c}.meta .c{color:#21a1c4}
.tags{margin-top:10px;font-size:13px;color:#21a1c4}
.cm{padding:12px 16px;border-bottom:1px solid #f0f0f0}.cm b{font-size:13px}.cm p{margin:4px 0 0;font-size:14px;line-height:1.6;color:#333}.cm small{color:#aaa;font-size:12px}
.cm.sub{padding-left:36px;background:#fafafa}
.pimg{display:block;width:100%;margin-top:12px;border-radius:8px}.cm .av{width:22px;height:22px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-right:6px}
.toast{margin:14px;padding:14px 16px;border-radius:14px;background:#222;color:#fff;font-size:14px;line-height:1.6;opacity:0;transform:translateY(10px);transition:.5s}.toast.on{opacity:1;transform:none}
.more{display:block;margin:12px auto;padding:8px 16px;border:1px solid #ddd;border-radius:999px;background:#fff;font:inherit;font-size:13px;cursor:pointer}
`) + `
let n=0;const cm=(name,text,sub,av)=>'<div class="cm'+(sub?' sub':'')+'">'+pic(av,"av")+'<b>'+e(name)+'</b> <small>'+(++n)+'분 전</small><p>'+e(text)+'</p></div>';
let h='<div class="bar"><i></i>'+e(c.sub||"자유게시판")+'</div><div class="post"><div class="who"><div class="ava"></div>익명 · 방금</div><h1>'+e(c.title)+'</h1><p>'+e(c.tagline)+'</p>'+imgs.map(x=>pic(x.url,"pimg")).join("")+
(c.tags.length?'<div class="tags">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>':'')+'<div class="meta"><span class="l">♥ 128</span><span class="c">💬 '+(c.characters.length+c.sections.length)+'</span></div></div>';
let comments=[];c.sections.forEach((s,i)=>comments.push(cm(s.title||("익명"+(i+1)),s.text)));
c.characters.forEach(ch=>{comments.push(cm("익명"+(comments.length+1),ch.name+"? "+info(ch).join(", ")));if(ch.desc)comments.push(cm(ch.name+" (글쓴이 아님)",ch.desc,true,ch.image));});
h+=comments.join("");if(c.start)h+='<div class="toast">🔔 '+e(c.start)+'</div>';
app.innerHTML=h;
const toast=app.querySelector(".toast");if(toast){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)toast.classList.add("on");}));io.observe(toast);setTimeout(()=>toast.classList.add("on"),2500);}` + tail,
    },
    {
      id: "casefile",
      name: "사건 파일",
      genre: "추리 · 미스터리",
      author: "제타 스테이지",
      desc: "기밀 도장이 찍힌 사건 파일. 용의자 카드를 눌러 진술을 열어요",
      names: { title: "사건명", tagline: "사건 요약", tags: "태그", character: "용의자 카드", text: "사건 기록", notice: "수사 규칙", start: "수사 시작", image: "증거 사진" },
      fields: { "title.sub": "파일 번호", "character.desc": "진술 (카드를 누르면 보여요)", "character.image": "용의자 사진", "notice.items": "규칙 (한 줄에 하나)" },
      sample: [
        ["title", { text: "눈 덮인 산장 살인사건", sub: "CASE FILE No.07" }],
        ["tagline", { text: "폭설로 고립된 산장. 아침이 되자 주인이 서재에서 발견되었다." }],
        ["tags", { text: "#추리 #클로즈드서클 #용의자4명" }],
        ["character", { name: "윤재희", desc: "그날 밤엔 일찍 잤어요. 정말이에요.", info: "나이: 31\n직업: 변호사\n특징: 사건 전날 주인과 다툼" }],
        ["character", { name: "민서후", desc: "서재 불은 자정까지 켜져 있었어요.", info: "나이: 24\n직업: 대학원생\n특징: 서재 열쇠를 가진 유일한 손님" }],
        ["image", { caption: "서재 책상 위 찢긴 편지" }],
        ["notice", { items: "범인은 처음부터 등장인물 중에 있어요\n단서는 대화로 물어봐야 나와요" }],
        ["start", { text: "당신은 산장에 마지막으로 도착한 탐정이다." }],
      ],
      html: head(`
#app{position:relative;padding:26px 20px;border-radius:12px;background:#d9c9a3;color:#2b2418;font-family:"Courier New","Nanum Gothic Coding",monospace}
.stamp{position:absolute;top:18px;right:16px;padding:4px 10px;border:3px solid #8b1e1e;color:#8b1e1e;font-weight:900;letter-spacing:2px;transform:rotate(8deg);opacity:.85}
small{letter-spacing:3px;font-weight:700}h1{margin:8px 0 12px;font-size:clamp(22px,6vw,30px);font-weight:900;line-height:1.3}
.sum{padding:14px;border:1px dashed #7a6a4b;background:#e8dcbc;line-height:1.8;font-size:14.5px}
h2{margin:22px 0 10px;font-size:15px;letter-spacing:2px;border-bottom:2px solid #2b2418;padding-bottom:4px}
.sus{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
.s{padding:12px;background:#f4ecd6;border:1px solid #b8a67e;box-shadow:2px 2px 0 #b8a67e;cursor:pointer;font-size:13.5px;line-height:1.7}
.s b{display:block;font-size:16px;margin-bottom:4px}.s q{display:none;margin-top:8px;color:#8b1e1e;font-style:italic}.s.on q{display:block}
.s em{display:block;margin-top:6px;font-size:11px;color:#7a6a4b;font-style:normal}
ul{margin:0;padding-left:18px;line-height:1.9;font-size:14px}.go{margin-top:18px;padding:14px;background:#2b2418;color:#f4ecd6;line-height:1.7}
.tags{margin-top:10px;font-size:12px;letter-spacing:1px}
.s .ph{display:block;width:100%;height:150px;object-fit:cover;margin-bottom:8px;border:6px solid #fff;border-bottom-width:18px;box-shadow:0 1px 3px rgba(0,0,0,.3);transform:rotate(-1.5deg)}
.ev{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}.ev figure{margin:0;padding:6px 6px 8px;background:#fff;box-shadow:2px 2px 0 #b8a67e}.ev img{width:100%;display:block}.ev figcaption{font-size:12px;margin-top:6px}
`) + `
let h='<div class="stamp">CONFIDENTIAL</div>'+(c.sub?'<small>'+e(c.sub)+'</small>':'')+'<h1>'+e(c.title)+'</h1>'+(c.tagline?'<div class="sum">'+e(c.tagline)+'</div>':'')+
(c.tags.length?'<div class="tags">'+c.tags.map(t=>'['+e(t)+']').join(" ")+'</div>':'');
c.sections.forEach(s=>{h+='<h2>'+e(s.title||"사건 개요")+'</h2><div class="sum">'+e(s.text)+'</div>';});
if(c.characters.length)h+='<h2>용의자</h2><div class="sus">'+c.characters.map(ch=>'<div class="s">'+pic(ch.image,"ph")+'<b>'+e(ch.name)+'</b>'+info(ch).join("<br>")+(ch.traits.length?'<br>'+ch.traits.map(e).join(", "):'')+(ch.desc?'<q>'+e(ch.desc)+'</q><em>▶ 눌러서 진술 보기</em>':'')+'</div>').join("")+'</div>';
if(imgs.length)h+='<h2>증거 사진</h2><div class="ev">'+imgs.map(x=>'<figure>'+pic(x.url)+(x.caption?'<figcaption>'+e(x.caption)+'</figcaption>':'')+'</figure>').join("")+'</div>';
if(c.notices.length)h+='<h2>수사 규칙</h2><ul>'+c.notices.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>';
if(c.start)h+='<div class="go">▶ '+e(c.start)+'</div>';
app.innerHTML=h;app.querySelectorAll(".s").forEach(el=>el.addEventListener("click",()=>el.classList.toggle("on")));` + tail,
    },
    {
      id: "scroll",
      name: "양피지 연대기",
      genre: "판타지 · 로판",
      author: "제타 스테이지",
      desc: "금장 테두리 양피지에 세계관을 장(章)으로 나눠 보여 줘요",
      names: { title: "연대기 제목", tagline: "서문", tags: "태그", image: "삽화", text: "장(章)", character: "인물", relation: "맺어진 운명", start: "서막" },
      fields: { "title.sub": "권·장 표시 (예: 연대기 · 제1장)", "text.title": "장 제목", "character.desc": "대사", "character.image": "초상화" },
      sample: [
        ["title", { text: "몰락한 기사와 적국의 성녀", sub: "에르시아 연대기 · 제1장" }],
        ["tagline", { text: "멸망한 왕국의 마지막 기사가\n적국의 성녀를 지키게 되었다." }],
        ["tags", { text: "#판타지 #기사 #성녀 #호위 #적에서연인" }],
        ["image", {}],
        ["text", { title: "세계", text: "다섯 왕국이 마력석을 두고 다투는 대륙. 백 년 전의 저주 이후, 마법은 피를 대가로만 쓸 수 있다." }],
        ["character", { name: "레온 아르덴", desc: "맹세는 한 번뿐이다. 그게 적이라도.", info: "나이: 24\n소속: 몰락한 아르덴 기사단\n능력: 마력을 끊는 검술\n성격: 냉정함, 맹세에 집착" }],
        ["relation", { rows: "레온 - 호위 - 성녀 세라" }],
        ["start", { text: "국경의 눈보라 속, 성녀의 마차가 습격당했다." }],
      ],
      html: head(`
#app{padding:30px 24px;border-radius:12px;background:radial-gradient(120% 100% at 50% 0%,#f6ecd2,#e9d8ae);color:#3b2a14;font-family:"Nanum Myeongjo","Noto Serif KR",serif;border:3px double #8a6a2a;box-shadow:inset 0 0 40px rgba(120,80,20,.25)}
.top{text-align:center}.top small{letter-spacing:4px;color:#8a6a2a;font-size:12px}
h1{margin:10px 0;font-size:clamp(24px,6.5vw,34px);font-weight:800;line-height:1.35}
.orn{color:#8a6a2a;letter-spacing:6px;margin:10px 0}.lead{font-size:16px;line-height:1.9;font-style:italic}
h2{margin:26px 0 8px;text-align:center;font-size:17px;color:#6b4f1d}h2:before,h2:after{content:" ✦ ";color:#b08d43}
p{margin:0;line-height:1.95;font-size:15px}
.ch{margin-top:12px;padding:16px;border:1px solid #b08d43;background:rgba(255,250,235,.55)}
.ch b{font-size:18px}.ch .ph{float:left;width:84px;height:104px;margin:0 14px 6px 0;object-fit:cover;border:3px double #8a6a2a}.ch:after{content:"";display:block;clear:both}
.ill{margin:18px 0 0;text-align:center}.ill img{max-width:100%;border:3px double #8a6a2a}.ill figcaption{font-size:13px;font-style:italic;color:#6b4f1d;margin-top:4px}.ch .q{margin-top:8px;font-style:italic;color:#6b4f1d}.tags{text-align:center;color:#8a6a2a;font-size:13px;margin-top:6px}
`) + `
let h='<div class="top">'+(c.sub?'<small>'+e(c.sub)+'</small>':'')+'<h1>'+e(c.title)+'</h1><div class="orn">— ✦ —</div>'+(c.tagline?'<p class="lead">'+e(c.tagline)+'</p>':'')+
(c.tags.length?'<div class="tags">'+c.tags.map(t=>'#'+e(t)).join(" ")+'</div>':'')+'</div>';
imgs.forEach(x=>{h+='<figure class="ill">'+pic(x.url)+(x.caption?'<figcaption>'+e(x.caption)+'</figcaption>':'')+'</figure>';});
c.sections.forEach((s,i)=>{h+='<h2>제'+(i+1)+'장 · '+e(s.title||"이야기")+'</h2><p>'+e(s.text)+'</p>';});
if(c.characters.length){h+='<h2>인물</h2>';c.characters.forEach(ch=>{h+='<div class="ch">'+pic(ch.image,"ph")+'<b>'+e(ch.name)+'</b><p>'+info(ch).join(" · ")+(ch.traits.length?'<br>'+ch.traits.map(e).join(" · "):'')+'</p>'+(ch.desc?'<div class="q">“'+e(ch.desc)+'”</div>':'')+'</div>';});}
if(c.relations.length)h+='<h2>맺어진 운명</h2><p style="text-align:center">'+c.relations.map(r=>e(r[0])+' ⟡ '+e(r[1])+' ⟡ '+e(r[2])).join("<br>")+'</p>';
if(c.start)h+='<h2>서막</h2><p style="text-align:center;font-style:italic">'+e(c.start)+'</p>';
app.innerHTML=h;` + tail,
    },
  ];
})();
