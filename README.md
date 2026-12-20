![Zeta Stage](docs/images/banner.png)

# 제타 스테이지 (Zeta Stage)

> 채팅만으로는 부족했던 순간을 위한 제타 확장 프로그램입니다.
> 작가는 소개글을 **보고 싶어지는 첫 화면**으로, 사용자는 대화를 **원하는 방향으로** 이어 갈 수 있습니다.


<table>
  <tr>
    <th>Creator Studio</th>
    <th>Story Manager</th>
  </tr>
  <tr>
    <td><img src="docs/images/gif/zeta-stage-demo.gif" width="500" alt="Creator Studio 시연"></td>
    <td><img src="docs/images/gif/story-manager-demo.gif" width="260" alt="Story Manager 시연"></td>
  </tr>
</table>

▶ **시연 영상**: (유튜브 링크) · 📄 **개발 과정 설명서**: (PDF)

## 무엇을 만들었나요

| | Creator Studio | Story Manager |
|---|---|---|
| 누구를 위해 | 플롯을 만드는 크리에이터 | 대화하는 사용자 |
| 불편했던 점 | 소개글을 꾸미려면 마크다운을 직접 써야 해서 불편해요, 보여주고 싶은것들은 많은데 단순히 글로만은 전달에 한계가 있어요. | 작가가 만든 캐릭터가 아닌 본인이 만든 캐릭터는 제타 AI가 오랫동안 기억하지 못하고 캐릭터에 대한 정보를 다시 주입해야 해요. |
| 해결 | 블록과 디자인 템플릿으로 소개글을 꾸미고, 제타 화면 그대로 미리 본 뒤 한 번에 넣습니다. | 자주 쓰는 지시를 패치로 켜 두고, 내가 만든 인물을 카드로 등록하면 메시지를 보낼 때 함께 전달됩니다. |
| 어디서 | 플롯 편집 화면 → Creator Studio | 대화방 입력창 위 Story Manager 버튼 |
| API 키 | 필요 없음 (AI로 새 디자인만 선택) | 필요 없음 |

## 설치 방법 (1분)

1. 이 저장소를 내려받습니다. (Code → Download ZIP 후 압축 해제, 또는 `git clone`)
2. 크롬 주소창에 `chrome://extensions` 를 입력합니다.
3. 오른쪽 위 **개발자 모드**를 켭니다.
4. **압축해제된 확장 프로그램을 로드합니다**를 누르고 `manifest.json`이 있는 폴더를 선택합니다.
5. 이미 열려 있던 제타 탭은 새로고침합니다.

## 실행 방법

### Creator Studio (크리에이터용)
1. [zeta-ai.io](https://zeta-ai.io)에 로그인하고 내 플롯의 편집 화면으로 들어갑니다.
2. "소개글" 아래 **Creator Studio** 카드에서 **디자인 편집기**를 누릅니다.
3. 템플릿을 고르고 블록에 내용을 채운 뒤 **소개글에 넣기**를 누릅니다.
4. 플롯 소개 페이지에서 디자인이 적용된 소개글을 확인합니다. 확장 프로그램이 없는 사용자에게는 원래 소개글이 그대로 보입니다.

<details>
<summary>단계별 화면 보기</summary>

**템플릿 고르기와 색 바꾸기**

<img src="docs/images/gif/1-studio-templates.gif" width="640" alt="템플릿과 색">

**디자인 둘러보기**

<img src="docs/images/gif/2-studio-designs.gif" width="640" alt="디자인 목록">

**블록 채우기와 사진 넣기, 프롬프트 캐릭터 불러오기**

<img src="docs/images/gif/3-studio-blocks-photo.gif" width="640" alt="블록 입력">

**블록 옮기기와 지우기**

<img src="docs/images/gif/5-block-move-delete.gif" width="640" alt="블록 편집">

**소개글에 넣고 결과 확인하기**

<img src="docs/images/gif/4-insert-result.gif" width="640" alt="소개글 결과">

</details>

### Story Manager (사용자용)
1. 제타 대화방에 들어갑니다.
2. 입력창 위 **Story Manager** 버튼을 누릅니다.
3. **패치 마켓**에서 원하는 패치를 켜고 적용 범위(모든 대화방 / 이 대화방 / 특정 캐릭터)를 고릅니다.
4. 원하는 패치가 없으면 **내 패치 만들기**로 직접 만들고, **마켓에 올리기**나 **공유 코드 복사**로 나눌 수 있습니다.
5. **내 인물** 탭에서 이야기에 넣을 인물(사진, 이름, 설명)을 등록합니다.
6. 평소처럼 메시지를 보내면 켜 둔 내용이 함께 전달되고, 내 말풍선에는 내가 쓴 말만 보입니다. 함께 전달되는 글은 아래 **미리 보기**에서 확인할 수 있습니다.

<details>
<summary>단계별 화면 보기</summary>

**패치 찾기, 내 패치 만들기, 적용 범위 고르기**

<img src="docs/images/gif/story-1-patch-market.gif" width="420" alt="패치 마켓">

**내 인물 등록과 미리 보기**

<img src="docs/images/gif/story-2-people.gif" width="420" alt="내 인물">

**대화 보내기**

<img src="docs/images/gif/story-3-chat.gif" width="420" alt="대화">

</details>

## AI 기능 (선택)

Creator Studio의 **AI로 새 디자인**만 AI를 사용합니다.

1. 크롬 툴바에서 제타 스테이지 아이콘을 누릅니다.
2. AI(Claude 또는 Gemini)를 고르고 본인의 API 키를 저장합니다.
   - Claude: [console.anthropic.com](https://console.anthropic.com) → API Keys
   - Gemini: [Google AI Studio](https://aistudio.google.com) → Get API key

API 키는 브라우저(chrome.storage)에만 저장되며, 선택한 AI의 API 외에는 어디에도 전송되지 않습니다.

<details>
<summary>AI로 새 디자인 화면 보기</summary>

원하는 분위기를 적으면 AI가 소개글 디자인을 새로 만들고, 사진을 넣은 뒤 소개글에 넣는 과정입니다. (AI가 만드는 동안 기다린 시간은 잘랐습니다.)

<img src="docs/images/gif/6-ai-design.gif" width="640" alt="AI로 새 디자인">

</details>

## 만들면서 지킨 원칙

- **제타 화면을 해치지 않습니다.** 제타의 색과 컴포넌트 모양을 그대로 따르고, 확장이 없는 독자에게는 원래 화면이 보입니다.
- **AI가 만든 코드는 격리합니다.** AI가 만든 디자인은 확장의 sandbox iframe 안에서만 실행되어 로그인 정보에 닿지 않습니다.
- **돈이 드는 기능은 선택으로 둡니다.** 대화할 때마다 AI 비용이 드는 기능은 만들었다가 직접 써 본 뒤 뺐습니다. 자세한 과정은 설명서에 있습니다.

## 기술

Chrome Extension Manifest V3, 순수 JavaScript (빌드 과정 없음), Claude API / Gemini API
