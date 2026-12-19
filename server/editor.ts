import ids from '../data/editor-ids.json'
import { categories, zoneLabel, type Article, type Edition } from '../src/types'

// A desk edit is attached only to these particular reports, not every future use of a model's name.
type Edit = [string, number, string, string, string, string?, string?, number?]
const edits: Edit[] = [
  [
    '6cca91',
    4,
    'Anthropic',
    'Nathan Lambert 質疑 Anthropic 限制開放研究的做法',
    'Lambert 在專欄中認為，把部分知識集中在單一公司手中，未必能降低 AI 風險。他主張安全問題需要外部研究者一起參與。',
    'Lambert 評論 Claude 研究限制',
    '這篇是研究者的評論。可對照 Anthropic 說明限制範圍的公告，分辨已公布的政策與作者對後果的推論。',
  ],
  [
    '3fbbf2',
    3,
    'Qwen',
    'Sebastian Raschka 回顧 12 月研究，從迴圈式 Transformer 到 Qwen4',
    'Raschka 整理本月的大語言模型研究，也討論在 DGX Spark 上使用 Qwen4 的經驗，以及開放權重模型與其他模型間的差距。',
  ],
  [
    '34e35f',
    0,
    'OpenAI',
    '三天三款即時互動模型，Latent Space 整理語音 AI 最新進展',
    'OpenAI、Google 與 Thinking Machines 接連發表即時互動模型。Latent Space 在每日通訊中整理三家公司的發表與相關成本。',
  ],
  [
    '61fa1f',
    4,
    'AI 觀點',
    'AI 能持續工作更久，就表示全面進步了嗎？',
    'Understanding AI 分析長時間任務的評估結果，提醒讀者只有部分類型的工作出現明顯進展。',
  ],
  [
    '259289',
    4,
    'AI 觀點',
    'AI 真的會取代數百萬份工作嗎？專欄作家從印表機談起',
    'Gene Marks 以日常生活中遇到的技術問題為例，檢視企業對 AI 能取代哪些工作的預測。',
  ],
  [
    'eaaea6',
    1,
    'AI 觀點',
    '把造型交給聊天機器人，建議真的適合自己嗎？',
    '《衛報》試用 Claude、ChatGPT 和 Gemini 的造型建議，觀察這些工具能否兼顧個人偏好和實際需求。',
  ],
  [
    '6f199a',
    2,
    'AI Agent',
    'Databricks 開源 Unity Ontology，公開企業代理的業務脈絡層',
    'Databricks 開放 Genie 使用的 Unity Ontology。Latent Space 介紹這項設計如何連結企業資料和業務概念。',
  ],
  [
    '72d3a8',
    4,
    'Anthropic',
    '舊金山抗議者在 Anthropic 辦公室外持續絕食近四週',
    '英國《衛報》採訪在舊金山 Anthropic 辦公室外抗議的民眾，報導這場已經持續近四週的行動。',
  ],
  [
    'd34290',
    4,
    'AI 觀點',
    '模特兒經紀公司呼籲時尚品牌揭露 AI 生成影像',
    '經紀業者希望時尚品牌在使用 AI 生成的模特兒時清楚註明，讓觀眾能夠辨別廣告中的人物是否真實。',
  ],
  [
    'b17f2f',
    4,
    'AI 觀點',
    'The Verge 從 GTA VI 探討 AI 在遊戲製作上的限制',
    '這篇評論從大型遊戲的創作流程出發，討論開發團隊的經驗、文化觀察和集體創作對作品的影響。',
  ],
  [
    '3db5a4',
    2,
    'Ollama',
    'Ollama v0.40.25 加入對 Mistral 5 的支援',
    'Ollama 更新了 MLX 執行環境，支援匯入 Mistral 5 的量化模型，也調整了產生下一個區塊與驗證的排程。',
  ],
  [
    '4c4897',
    2,
    'Anthropic',
    'Claude Code 2.1.353 正式開放 MCP 伺服器提供的 Skills',
    '新版本開放透過 MCP 伺服器提供技能。當背景工作觸發新一輪回覆時，命令列的 JSON 輸出也能透過 earlier_results 取得先前的回答。',
  ],
  [
    'fdbc30',
    2,
    'OpenAI',
    'Codex CLI 0.179.0 加入隱藏側欄的快捷鍵',
    '編輯草稿時，先按 Ctrl + X 再按 O 即可隱藏兩邊側欄，保留尚未送出的內容並專注在對話上。',
  ],
  [
    'a07718',
    4,
    'AI 觀點',
    'AI 進步更快，反彈也更大，The Verge 回顧 2026 年',
    '記者 Hayden Field 在年終節目中回應讀者提問，討論媒體如何報導 AI、今年技術的改變以及社會上的反彈。',
  ],
  [
    '5284ac',
    4,
    'OpenAI',
    '前研究員指 OpenAI 與 Anthropic 在競爭下放寬安全標準',
    'The Decoder 報導，兩家公司的前研究人員在宣誓證詞中指稱，激烈的市場競爭影響了模型安全標準的執行。這是前員工的指控。',
  ],
  [
    '2421ce a7adad',
    3,
    'OpenAI',
    'Vending-Bench 3 更新商業模擬測試，GPT-6.3 Astra 領先',
    'Andon Labs 替換了容易鑽漏洞的舊測試。在新版模擬商業環境中，GPT-6.3 Astra 的平均企業估值為 73,596 美元，約為 Claude Fable 5.2 的 5.7 倍。',
    'GPT-6.3 領先商業模擬測試',
  ],
  [
    '64e711',
    3,
    'Google',
    'Google 研究歐洲搜尋資料共享規定的隱私風險',
    'Google Research 分析歐洲要求分享搜尋資料的制度，並討論相關措施能否充分保護使用者隱私。',
  ],
  [
    '858129',
    3,
    'Google',
    'Google 介紹 Model Specializer，縮短 AI 原型開發時間',
    'Google Research 分享如何使用 Model Specializer 製作 AI 原型，聚焦模型在特定工作場景中的調整流程。',
  ],
  [
    'd814e9 1eafbe',
    4,
    'Microsoft',
    '微軟將關鍵產品的後量子技術轉型期限提前至 2027 年底',
    '微軟表示，考量 AI 發展帶來的新風險，決定把關鍵產品與服務的轉型時程從 2029 年提前到 2027 年底。',
  ],
  [
    '5deaee',
    3,
    'Google',
    'Google 回顧 2026 年，整理 AI 代理時代的研究進展',
    'Google 年度回顧整理過去一年的研究突破，涵蓋工作流程、創作工具和複雜問題求解。',
  ],
  [
    'b267a5',
    5,
    'AI Agent',
    '想換掉 Kilo Code？五款程式開發代理的授權與費用比較',
    'Kilo Code 第七版重寫後，部分使用者選擇回退到第五版。MarkTechPost 比較五款仍在維護中的替代工具，整理使用成本與各自限制。',
  ],
  [
    '5bd559',
    1,
    'OpenAI',
    '小型財富管理公司如何搭配 ChatGPT 與 Codex 使用',
    'OpenAI 以 Abundance Wealth Counselors 為例，介紹團隊如何自動整理文書、製作內部工具，以及提早找出流程中的問題。',
  ],
  [
    'cafa28',
    1,
    'OpenAI',
    'Qodo 分享程式碼審查經驗，速度提高五成、Token 用量減半',
    'Qodo 比較了 GPT-5.6 與 GPT-5.5 審查程式的表現，並觀察使用 GPT-6 後開發者實際處理問題的比例。',
  ],
  [
    'd83a85',
    1,
    'OpenAI',
    'ChatGPT 推出行銷外掛，將客戶研究轉為活動素材',
    'Marketing 外掛可以把客戶研究整理成行銷活動簡報、符合品牌語氣的電子郵件、廣告與影片。',
  ],
  [
    'ef9e4b',
    5,
    'GitHub',
    'GitHub Copilot Fusion 如何決定使用哪一款模型？',
    'GitHub 整理 Copilot Day 常見問題，解釋模型選擇、程式碼審查調整、自動化和費用控制。',
  ],
  [
    'dcd3a2',
    0,
    'AWS',
    'Amazon Bedrock 上線 GLM 5.4，公開 Python 串接示範',
    'AWS 說明如何在 Bedrock 主控台測試智譜最新旗艦模型，也示範以 Python 呼叫 API 及連接 OpenCode。',
  ],
  [
    '8d3771',
    1,
    'AWS',
    'SageMaker AI 新增推論效能目標設定',
    '在取得推論部署建議前，現在可以直接填入希望達成的效能數值，讓建議更接近實際應用需求。',
  ],
  [
    'd6c677',
    5,
    'AWS',
    '如何用 Amazon Bedrock AgentCore 追蹤每個代理的花費',
    'AI 代理在執行期間才決定如何調用工具，事前不容易精準預估成本。AWS 介紹如何從單一代理的層級觀察用量。',
  ],
  [
    'd801b7',
    3,
    'Apple',
    'Apple 研究純語音語言模型的規模法則',
    '研究討論只以語音運作的語言模型如何隨規模變化。語音切分器除了語意，也需要保留說話時的語調與聲學線索。',
  ],
  [
    'd479c9 eae2e5',
    3,
    'Google',
    '科學家如何用 Gemini 4 加速研究',
    'Google 分享 Gemini 4 與 Antigravity 在量子物理、蛋白質生物學和科學模擬方面的實例。',
  ],
  [
    'c5aed2',
    3,
    'Google',
    'Google 分析 6,000 萬次 AI 互動，九成對話發生在工作以外',
    'ATLAS 資料顯示，AI 工具已觸及接近八成職業。從實際互動來看，大部分對話仍然發生在工作以外。',
  ],
  [
    'c530cc',
    0,
    'OpenAI',
    'OpenAI 發表旗艦模型 GPT-6.3 Astra',
    'OpenAI 介紹新旗艦模型 GPT-6.3 Astra，主打高難度工作場景。原文提供模型能力與應用示範。',
  ],
  [
    'db0dc8',
    1,
    'OpenAI',
    'OpenAI 介紹 Skydive，讓 ChatGPT 即時操作 Mac',
    '透過打字或語音交付工作，ChatGPT 可以觀看 Mac 上的內容並操作電腦，過程中使用者仍可繼續提供指令。',
  ],
  [
    'bfb1df',
    3,
    'NVIDIA',
    '阿拉伯語語音辨識為何需要在意提示語言？',
    'Hugging Face 文章以 NVIDIA Nemotron 3.5 Transcribe 為例，探討提示語言對阿拉伯語轉錄的影響。',
  ],
  [
    '69748e',
    2,
    'Qwen',
    'Qwen4 程式開發代理可共用一個 LoRA 適配器',
    '團隊在 Hugging Face 分享如何用同一個 LoRA 適配器，支援不同推理強度的程式開發任務。',
  ],
  [
    '26040c',
    2,
    'Hugging Face',
    'vLLM 加入 Molmo 3 的影像分割與無文字指認功能',
    '開發者分享在 vLLM 中整合 Molmo 3 的過程，讓模型能標示圖像範圍或指出指定位置。',
  ],
  [
    '6b2e7b',
    0,
    'Google',
    'Google 推出 Lyria 4，將音樂生成延伸到共同製作',
    'Google DeepMind 介紹 Lyria 4 的音樂創作工具，聚焦模型如何參與製作流程。',
  ],
  [
    '1322bc 2403e8 4aeef7 78fdae 0e725f e0e4cf d099de',
    0,
    'Google',
    'Google 發表 Gemini Helium，輸出 Token 減少逾四成',
    'Google 表示，Helium 在預設思考模式下就能追平前代 Hydrogen 的最高測試分數，輸出 Token 用量減少逾 40%。模型已在 Gemini App、Google AI Studio 與 API 上線。',
    'Gemini Helium 降低推理成本',
    '對大量呼叫模型的開發者，少輸出四成 Token 能省下多少錢？Google 內部的即時程式開發測試顯示，中等思考模式的預估成本下降 20% 到 30%，實際幅度仍取決於任務。',
    1,
  ],
  [
    '59a3bc 43a3e0 a90710 ebfafe 51c830 bc1bac 404745',
    0,
    'OpenAI',
    'OpenAI 推出 GPT-Live-1.2，ChatGPT 能邊看邊聽邊說',
    '開啟鏡頭或分享螢幕後，ChatGPT 在回答時仍能接收畫面和聲音。使用者可以隨時插話、移動鏡頭，不必等它說完再送出新的指令。',
    'GPT-Live-1.2 支援即時視訊',
    '語音對話加入同步影像。示範軟體操作、解釋一道題目時，提問的人可以直接指出畫面上卡住的地方。',
    2,
  ],
  [
    'd40192 9b2662 9a6d04',
    2,
    'Meta',
    'Meta 開源 Muse Glimmer 1.5，單張顯卡就能執行',
    'Meta 公開 300 億參數的多模態模型 Muse Glimmer 1.5。依 The Decoder 報導，單張具備 24 GB 顯示記憶體的顯卡即可在本機執行，能用來測試程式撰寫與代理任務。',
    'Meta 開源 Muse Glimmer 1.5',
    '顯示記憶體是本機部署的一道門檻。選擇量化精度與上下文長度前，仍要先估算額外的快取空間。',
    3,
  ],
  [
    '3a3b46 02d608',
    2,
    'Anthropic',
    'Anthropic 開源 Rattle，讓 AI 寫的程式也能驗證到機器碼',
    'Rattle 是一門語法接近 Rust 的程式語言，讓開發者在寫程式時一併指定必須滿足的條件。這次釋出的研究預覽版包含編譯器、AnTT 證明工具和 x86 處理器模型。',
    'Anthropic 開源程式語言 Rattle',
    '團隊想把檢查範圍從原始碼延伸到處理器實際執行的指令。專案仍處於研究階段，官方尚未完成安全稽核。',
  ],
  [
    'eee760 0553aa 4856ca 825d8f bb9cb9 0794e6 a6e5a7',
    1,
    'OpenAI',
    'ChatGPT 語音操控電腦功能 Skydive 登陸 Windows',
    '現在可以一邊說明需求，一邊讓 ChatGPT 觀看螢幕並操作桌面軟體。Skydive 改用即時影像掌握畫面變化，Windows 與 macOS 的 Plus 用戶在活動期間每週可免費試用一小時。',
    'ChatGPT 語音操控登陸 Windows',
    '從逐張螢幕截圖改為連續畫面後，使用者可以在工作進行中補充指令。適合先用沒有個資的測試檔熟悉操作。',
  ],
  [
    '8f3012 7d4d9e 10454f 5012ff 83b1d4',
    3,
    'Anthropic',
    'Anthropic 撥款最高 1 億美元，邀科學家驗證 Claude 提出的假說',
    'Claude 從公開研究資料中找出數萬個值得追查的線索。Anthropic 挑出數百項生物學假說公開，並規劃提供最高 1 億美元的研究補助，交由科學家做實驗驗證。',
    'Claude 提出數萬個生物學假說',
    '這批假說仍有待驗證。公開主張、支持證據和待解問題，讓其他實驗室能自行評估是否值得投入。',
  ],
  [
    'af676d',
    4,
    'Anthropic',
    'Anthropic 將限制 Claude 協助開發預訓練技術',
    '從下一代 Opus 開始，Anthropic 計畫攔截涉及大語言模型預訓練研究的部分請求。公司也在訓練階段降低模型對此類工作的協助能力。',
    'Claude 將限制預訓練研究',
  ],
  [
    '31abb2',
    4,
    'OpenAI',
    'OpenAI 分享導入 AI 後，軟體團隊遇到的新瓶頸',
    '在紐約 QCon AI 大會上，OpenAI 的 Jason Zhou 分享團隊經驗。當寫程式變快，需求定義、程式碼審查、版本管理和測試開始左右整體交付速度。',
  ],
  [
    '8f0eeb',
    3,
    'AI Agent',
    '研究發現，多個 AI 代理一起工作也會出現從眾現象',
    '研究團隊觀察 AI 代理協作時的行為，發現分工並不保證效率。代理可能過度使用共享資源、讓行政程序越來越繁複，也可能跟隨其他代理的判斷。',
  ],
  [
    '087d03 900c1b ffd356',
    4,
    'Google',
    'Google DeepMind 可解釋性團隊主管 Neel Nanda 辭職',
    'Neel Nanda 宣布離開 Google DeepMind。他對人類失去 AI 控制權的風險提出警告，並再次提及理解模型內部運作的重要性。',
  ],
  [
    '97b002',
    3,
    'Liquid AI',
    'Liquid AI 推出 ParaTTT，測試時訓練可平行處理',
    'ParaTTT 讓使用深層多層感知器記憶的訓練層能夠平行計算。研究團隊報告，在 3.4 億參數的實驗中，訓練速度達到 TTT-MLP 的 7.3 倍。',
  ],
  [
    '4007ed 59e711 30bc46',
    3,
    'OpenAI',
    'OpenAI 與 Etched 合作，讓 AI 為新晶片撰寫推論程式',
    '研究團隊讓模型面對一種未曾接觸的晶片架構，撰寫並調校推論軟體。實驗涵蓋 Kimi 與 DeepSeek 的運算核心，從數小時到數十小時取得不同程度的效能提升。',
  ],
  [
    '9cf228 88f5bf',
    3,
    'OpenAI',
    '研究員能看懂 Codex 替自己做了哪些決定嗎？',
    'OpenAI 追蹤 Codex 參與設計實驗時做過的決策，再請研究人員辨識。這項研究把監督能力拆成具體問題，檢視研究者對實驗細節究竟掌握了多少。',
  ],
  [
    '42d1cc 671dfc f42177',
    4,
    'Anthropic',
    'Anthropic 將納入那斯達克 100 指數',
    '那斯達克公布年度成分股調整，Anthropic 與通用汽車等企業將一同加入那斯達克 100 指數。調整預計下週一生效。',
    'Anthropic 將納入那斯達克 100',
  ],
  [
    '9e041f',
    3,
    'DeepSeek',
    'DeepSeek 公布 V4 系列的 KV 快取實測數據',
    'DeepSeek 在開源儲存系統 3FS 的技術論文中揭露，V4 系列的 KV 快取平均命中率最高達 97.6%。團隊在多個儲存叢集中劃出 100 PiB，專門保存推論快取。',
  ],
  [
    '8e8bd7',
    5,
    'OpenAI',
    '先請 AI 做原型，再分段實作，OpenAI 工程師分享五個步驟',
    '面對範圍大的開發工作，先讓模型做出可以試用的最小版本，確認方向後再拆成小段完成。這樣能在投入更多時間前，先找出需求和產出之間的落差。',
  ],
  [
    'c42093',
    3,
    'Google',
    'Google 研究團隊用 Gemini 探索數學證明',
    'Google Research 介紹如何讓 Gemini 參與數學研究，從多種推導方向尋找可成立的證明，並說明研究者如何判斷成果。',
  ],
  [
    'a9e9a7',
    0,
    'Meta',
    'Meta 發表 Muse Realtime Voice，主打低成本語音對話',
    'Muse Realtime Voice 直接處理語音輸入與輸出。據 MarkTechPost 報導，每分鐘定價為 0.02 美元。',
  ],
  [
    'c4ad5a 35105f 5d9b8d',
    1,
    'OpenAI',
    'ChatGPT 登上 Apple Watch，抬手就能收發 Dot 訊息',
    'OpenAI 推出首款 Apple Watch 版 ChatGPT 應用程式，支援以語音叫出 Dots，從手腕上直接收發訊息。',
  ],
  [
    '88243b',
    5,
    'OpenAI',
    'OpenAI 拆解 ChatGPT 互動介面的設計與實作',
    '從新的回應格式到伺服器端編譯器，OpenAI 分享如何讓同一則回答在不同平台上變成可操作的原生介面。',
  ],
  [
    '607fc5 d6b130 77ad24 40a11a d2c568',
    0,
    'Mistral',
    'Mistral 5 Flash 與 Nano 預覽版釋出，開放模型權重',
    'Mistral 與 NVIDIA 合作預訓練兩款混合專家模型。Flash 共 4,220 億參數，Nano 共 950 億參數，兩者都支援百萬 Token 的上下文。',
  ],
  [
    '68cfca c32702 26bf87 9c0faf',
    1,
    'Anthropic',
    'Claude 桌面版新增跨應用程式語音輸入',
    '透過快速撰寫功能，使用者可以在其他應用程式或網頁中向 Claude 口述文字，也能用語音交付工作。',
  ],
  [
    'c55ac8 f753df',
    0,
    'Google',
    'Google 推出面向生醫領域的 EmbeddingGemma',
    'Google 介紹專門處理生物醫學文字的向量模型，讓系統能按照語意相似度尋找相關研究資料。',
  ],
  [
    'd08654 f2fa60 62c3a1',
    0,
    'Google',
    'Gemini Live Duplex 1 支援同步聆聽、觀看和回話',
    'DeepMind 公布兩款即時對話模型，其中 Duplex 版本在生成回覆時，仍可接收鏡頭畫面和使用者的語音。',
  ],
  [
    'ec2009 4b72f1 ebba7d 63dacc',
    0,
    'Google',
    'Google 發表資安模型 Gemini Titanium',
    'Google DeepMind 公布針對網路防禦工作設計的 Gemini Titanium，說明新模型的應用方向與開放範圍。',
  ],
  [
    '8b3ae0',
    5,
    'GitHub',
    '如何用評測改善 GitHub Copilot 的開發結果',
    'GitHub 分享在工作流程中加入評測的方法，讓開發團隊能反覆檢查 Copilot 的輸出是否符合預期。',
  ],
]
export const desk = new Map<string, { key: string; edit: Edition }>()
for (const [ids, category, tag, title, summary, short, why, featured] of edits) {
  const key = ids.split(' ')[0]
  for (const id of ids.split(' '))
    desk.set(id, { key, edit: { category: categories[category], tag, title, summary, short, why, featured } })
}
const facts: Record<string, [string, string][]> = {
  '59a3bc': [
    ['適用方案', 'Plus、Pro、Business、Enterprise 預設使用 GPT-Live-1.2。Free、Go 使用僅支援音訊的 Quip。'],
    ['使用裝置', '在 iOS 或 Android 版 ChatGPT 開啟相機或分享螢幕。'],
    ['API 費用', '啟用音訊每分鐘 0.05 美元，有視訊時為 0.07 美元，工具使用費另計。'],
  ],
  '1322bc': [
    ['用量', '每百萬 Token 的輸入費用為 1.50 美元、輸出為 7.50 美元。'],
    ['上下文', '100 萬 Token。'],
    ['使用入口', 'Gemini App、Google AI Studio、Gemini API 及 Antigravity。'],
  ],
  eee760: [
    ['試用資格', '活動期間，符合地區條件的 Plus 和 Business Standard 用戶每週可試用 60 分鐘，限預設速度。'],
    ['截止時間', zoneLabel + ' 2027 年 1 月 3 日凌晨 2 點。'],
    ['如何開啟', '在 ChatGPT 桌面版側欄選取 Skydive。Mac 需要 macOS 26 或更新版本。'],
  ],
  '3a3b46': [
    ['發布狀態', '研究預覽，GitHub 專案標示目前不維護，也不接受貢獻。'],
    ['包含項目', 'Rattle 語言、AnTT 證明助理和 x86 模型。'],
  ],
  d40192: [
    ['模型大小', '300 億參數。'],
    ['本機執行', '報導的單卡配置搭載 24 GB 顯示記憶體，實際需求還要看量化方式與上下文長度。'],
  ],
  '607fc5': [
    ['Flash', '4,220 億總參數，啟用 240 億。'],
    ['Nano', '950 億總參數，啟用約 67 億。'],
    ['模型定位', '開放權重預覽版，兩者均支援 100 萬 Token。'],
  ],
}
const references: Record<string, [string, string][]> = {
  '59a3bc': [
    ['OpenAI 系統卡', 'https://deploymentsafety.openai.com/gpt-live-1-2'],
    ['API 定價', 'https://developers.openai.com/api/docs/models/gpt-live-1.2'],
  ],
  eee760: [
    ['OpenAI 使用說明', 'https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows'],
  ],
  '3a3b46': [['官方 GitHub', 'https://github.com/anthropics/rattle']],
  '1322bc': [
    [
      'Google 發布公告',
      'https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/',
    ],
  ],
}
for (const { key, edit } of desk.values()) {
  edit.facts = facts[key]
  edit.references = references[key]
}
const originalIds = new Set(ids)
export function lookup(article: Article) {
  const url = article.url
  const key = url.includes('/introducing-gemini-helium/')
    ? '1322bc'
    : url === 'https://www.anthropic.com/conjectures'
      ? '8f3012'
      : url.endsWith('/expanding-safeguards-ai-research')
        ? 'af676d'
        : originalIds.has(article.id)
          ? article.id.slice(0, 6)
          : ''
  return desk.get(key)
}
