// [대화 장면] 제타 대화창(frame.pingpong.ai) 화면 읽기
// 화면 구조 (2026-12 기준):
//   [role="log"] 안에 [data-index] 줄이 하나씩 있다. (data-key는 message-..., local-reply-N 등)
//   - 내 메시지: .ml-auto 줄, 내 프로필 사진(alt=내 이름)
//   - 지문: 본문만 있는 .chat
//   - 캐릭터 대사: 작은 동그란 프로필 사진 img(alt=캐릭터 이름, size-8) + 이름 + .chat 말풍선
//   - 답변을 여러 개 만들면 swiper로 넘겨 보는데, 지금 보이는 건 .swiper-slide-active
(function () {
  const DEFAULT_PROFILE = /default-profile/;
  const log = () => document.querySelector('[role="log"]');

  const rows = () =>
    [...document.querySelectorAll('[role="log"] [data-index]')]
      .sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
  const visiblePart = (row) => row.querySelector(".swiper-slide-active") || row;
  const isMine = (row) => !!row.querySelector(".ml-auto .chat");

  // 프로필 사진 주소의 크기(w=32)를 키워서 선명하게
  const bigger = (src) => src.replace(/([?&])w=\d+/, "$1w=512").replace(/([?&])q=\d+/, "$1q=90");

  // 메시지마다 고유한 key: 메시지 id + (답변이 여러 개면) 몇 번째 답인지 + 말풍선 앞부분
  const keyOf = (img) => {
    const msg = img.closest('[id^="message-"]') || img.closest("[data-key]");
    const slide = img.closest(".swiper-slide");
    const index = slide ? [...slide.parentNode.children].indexOf(slide) : 0;
    const bubble = img.parentElement.closest(".flex.flex-row") || img.parentElement;
    // 답변 끝의 ⟦장면⟧ 표시는 읽은 뒤 지우므로, 지우기 전후에 key가 같도록 빼고 센다.
    const text = (bubble.querySelector(".chat") || bubble).textContent.replace(/⟦[^⟧]*⟧?/g, "").trim().slice(0, 40);
    return [msg ? msg.id || msg.dataset.key : "", index, text].join("|");
  };

  // 프로필 사진이 있는 캐릭터 대사 사진들 (엑스트라 기본 사진과 내 사진은 제외)
  const avatarsIn = (root) =>
    [...root.querySelectorAll("img[alt].size-8")]
      .filter((img) => img.alt && !img.closest(".ml-auto") && !DEFAULT_PROFILE.test(img.src))
      .map((img) => ({ img, name: img.alt.trim(), key: keyOf(img), baseImage: bigger(img.src) }));

  ZSC.scene.mount({
    avatars() {
      const root = log();
      return root ? avatarsIn(root) : [];
    },
    // 가장 최근 줄(내 메시지 제외)에 캐릭터 대사가 있으면 그 대사가 대상. 상황 파악용으로 바로 앞 줄도 같이 읽는다.
    latestTarget() {
      const list = rows().filter((row) => !isMine(row)).map(visiblePart).filter((part) => part.querySelector(".chat"));
      const last = list[list.length - 1];
      if (!last) return null;
      const faces = avatarsIn(last);
      if (!faces.length) return null;
      const face = faces[faces.length - 1];
      // 본문(.chat)과 말한 사람 이름만 읽는다. (사진 위 표시 글자는 빼고)
      // 지문(기울임 글씨 em)은 *...*로 감싸서, 장소는 지문에서만 읽을 수 있게 한다.
      const textOf = (chat) => {
        const copy = chat.cloneNode(true);
        copy.querySelectorAll("em").forEach((em) => em.replaceWith(`*${em.textContent.trim()}*`));
        copy.querySelectorAll("p").forEach((p) => p.append("\n"));
        return copy.textContent.replace(/\n{2,}/g, "\n").trim();
      };
      const read = (part) => [...part.querySelectorAll("img[alt].size-8, .chat")]
        .map((el) => (el.tagName === "IMG" ? `[${el.alt}]` : textOf(el))).join("\n");
      const text = list.slice(-2).map(read).join("\n").slice(-2000);
      return { ...face, text };
    },
  });
})();
