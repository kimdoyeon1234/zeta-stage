// 설정 화면: 어떤 AI를 쓸지, API 키, 모델 이름을 chrome.storage.local에 저장한다.
const providerSelect = document.getElementById("provider");
const keyInput = document.getElementById("apiKey");
const modelInput = document.getElementById("geminiModel");
const geminiBox = document.getElementById("geminiBox");
const keyHelp = document.getElementById("keyHelp");
const status = document.getElementById("status");

const HELP = {
  gemini: 'Google AI Studio → "Get API key"에서 무료로 만들 수 있어요.',
  claude: "console.anthropic.com → API Keys에서 만들 수 있어요. 크레딧 충전이 필요해요.",
};

function refresh() {
  const provider = providerSelect.value;
  geminiBox.hidden = provider !== "gemini";
  keyHelp.textContent = HELP[provider];
}

chrome.storage.local.get(["provider", "apiKey", "geminiModel"]).then((saved) => {
  providerSelect.value = saved.provider || "claude";
  modelInput.value = saved.geminiModel || "";
  if (saved.apiKey) keyInput.placeholder = "저장된 키가 있어요 (바꾸려면 새로 입력)";
  refresh();
});

providerSelect.addEventListener("change", refresh);

document.getElementById("save").addEventListener("click", async () => {
  const update = {
    provider: providerSelect.value,
    geminiModel: modelInput.value.trim(),
  };
  const key = keyInput.value.trim();
  if (key) update.apiKey = key;
  await chrome.storage.local.set(update);
  keyInput.value = "";
  status.textContent = "저장했어요.";
});

// 대화 장면 설정 화면은 넓은 화면이 필요해서 새 탭으로 연다.
document.getElementById("openScene").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("scene-setup.html") });
});
