# 제타 스테이지 (Zeta Stage)

제타 웹(zeta-ai.io)에서 동작하는 크롬 확장 프로그램이에요.

## 기능

### 1. 몰입형 소개 연출
제작자가 플롯 소개 페이지에서 "어떤 느낌으로 보여 주고 싶은지" 적으면, AI(Gemini 또는 Claude)가 소개 글을 읽고 인터랙티브 연출 페이지로 만들어 원래 소개 자리에 보여 줘요.

예) "마법 학교 입학 통지서처럼. 낡은 양피지, 붉은 밀랍을 누르면 봉투가 열리고 편지가 펼쳐지게"

- 열기 연출, 숨은 페이지, 독자 이름 넣기, 웹툰 컷, 배경 효과를 골라 넣을 수 있어요
- 만든 연출은 플롯마다 저장돼서 다시 들어와도 보여요
- "원본 소개 보기"로 언제든 원래 소개로 돌아갈 수 있어요
- "HTML 저장"으로 결과물을 파일로 받을 수 있어요

## 설치 방법

1. 이 저장소를 내려받아요 (Code → Download ZIP 후 압축 풀기, 또는 `git clone`)
2. 크롬 주소창에 `chrome://extensions` 를 입력해요
3. 오른쪽 위 **개발자 모드**를 켜요
4. **압축해제된 확장 프로그램을 로드합니다**를 누르고, `manifest.json`이 있는 폴더를 골라요
5. 크롬 툴바의 확장 프로그램 아이콘을 눌러 AI와 API 키를 저장해요
   - **Claude (기본):** [console.anthropic.com](https://console.anthropic.com) → API Keys에서 발급
   - **Gemini (선택, 무료 사용량 있음):** [Google AI Studio](https://aistudio.google.com)에서 "Get API key"로 발급

## 사용 방법

1. [zeta-ai.io](https://zeta-ai.io)에서 아무 플롯이나 눌러 소개 페이지로 들어가요
2. "소개" 제목 아래 **✨ 연출 만들기**를 눌러요
3. 원하는 느낌을 적고 연출 옵션을 고른 뒤 **만들기**를 눌러요 (1~2분 걸려요)

## 구조

```
manifest.json       확장 프로그램 설정 (권한, 어떤 페이지에서 실행할지)
src/content.js      시작점. 제타는 SPA라 화면이 바뀔 때마다 기능을 다시 붙임
src/common.js       공통 도우미 (플롯 ID 찾기, 저장소)
src/stage.js        소개 연출 기능 (툴바, 입력 창, 결과 표시)
src/background.js   AI 호출 (Gemini 또는 Claude, API 키를 제타 페이지 코드와 분리)
sandbox.html        AI가 만든 HTML을 격리해서 실행하는 페이지
src/page.css        제타 화면에 붙는 스타일 (모두 zsc- 접두사)
options.html/js     API 키 설정 화면
```

## 설계에서 신경 쓴 점

- **AI가 만든 코드는 격리해서 실행해요.** 생성된 HTML은 `sandbox.html`(manifest의 sandbox 페이지) 안에서만 돌아가요. 그래서 제타 페이지의 로그인 정보나 쿠키, 확장 프로그램 API에 접근할 수 없어요.
- **API 키는 백그라운드에서만 써요.** 제타 페이지에서 실행되는 코드에는 키가 전달되지 않아요.
- **제타 화면 구조에 덜 의존해요.** 화면에서 "소개"라는 제목 글자를 기준으로 위치를 찾아서, CSS 클래스 이름이 바뀌어도 잘 동작해요.

## 기술

순수 JavaScript, Chrome Extension Manifest V3, Claude API (`claude-opus-5-5`, 기본) 또는 Gemini API. 빌드 도구 없이 바로 로드할 수 있어요.
