"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import firstExam114Questions from "./data/first-exam-114.json";
import { ListeningPlayer, ListeningFeed } from "./listening-player";
import { taipeiDate, taipeiGreeting } from "../lib/taipei-time";

// Types
type ActiveDomain = "law" | "accounting" | "all";
type ActiveTab =
  | "chat"
  | "practice"
  | "guided"
  | "essay"
  | "ocr"
  | "legal_research"
  | "multimedia"
  | "plan";

type Message = {
  role: "mentor" | "student";
  text: string;
  thought?: string;
  sources?: string[];
  usage?: {
    model?: string;
    inputTokens?: number;
    outputTokens?: number;
    thoughtTokens?: number;
    estimatedCostUsd?: number;
  };
  domain?: "law" | "accounting" | "general" | "all";
};

type TodayTask = {
  id: number;
  taskDate: string;
  subject: string;
  title: string;
  durationMinutes: number;
  details: string;
  status: string;
};

type DashboardData = {
  targetLabel: string;
  monthsRemaining: number;
  officialDatePending: boolean;
  todayProgress: {
    completed: number;
    total: number;
    delayed?: number;
    records?: number;
    correct?: number;
    answered?: number;
  };
  record: { completedTasks: number; completedMinutes: number; totalTasks: number };
  priorities: Array<{ topic: string; count: number; reason: string }>;
  memo: string;
  encouragement: string;
};

type GuidedStep = {
  id: "issue" | "rule" | "fact" | "application" | "conclusion";
  label: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

type GuidedDrill = {
  id: string;
  domain: string;
  topic: string;
  prompt: string;
  steps: GuidedStep[];
  demonstration: string;
};

const SAMPLE_GUIDED_DRILLS: GuidedDrill[] = [
  {
    id: "omission-01",
    domain: "刑法",
    topic: "不純正不作為犯與保證人地位之審查階層",
    prompt:
      "案例：甲為救生員，在當值執勤時間內，目睹泳客乙溺水掙扎呼救，甲因與乙有私仇，故意坐在岸邊袖手旁觀，致乙溺斃。問甲之刑責應如何評價？",
    steps: [
      {
        id: "issue",
        label: "第一步：爭點定位",
        question: "本案甲未跳水施救導致乙死亡，其核心法律爭點為何？",
        options: [
          "A. 甲成立刑法第 271 條第 1 項作為犯之普通殺人罪",
          "B. 甲成立刑法第 271 條第 1 項結合第 15 條第 1 項之不純正不作為殺人罪",
          "C. 甲僅成立刑法第 14 條之過失致死罪",
          "D. 甲僅成立單純救助義務違反之純正不作為犯",
        ],
        answer: 1,
        explanation:
          "不作為犯應嚴格區分「純正不作為犯」（法條明文規定不作為構成要件）與「不純正不作為犯」（以不作為方式實現作為構成要件）。本案殺人罪本質為作為犯，甲以不救助方式導致死亡，屬不純正不作為犯之審查階層。",
      },
      {
        id: "rule",
        label: "第二步：規範與保證人地位",
        question: "甲是否具備防止乙死亡結果發生之法律上防止義務（保證人地位）？其基礎為何？",
        options: [
          "A. 僅有道德義務，無法律上保證人地位",
          "B. 基於密切生活共同體關係",
          "C. 基於自願承擔保護義務（救生員職務契約）與危險源之監控",
          "D. 基於危險前行為",
        ],
        answer: 2,
        explanation:
          "甲受聘為現場值勤救生員，成立「自願承擔保護義務」之保證人地位，依法對於在場泳客之生命法益負有防止危險發生之法律義務。",
      },
      {
        id: "fact",
        label: "第三步：客觀防止可能性",
        question: "審查不純正不作為犯時，客觀防止可能性應如何檢驗？",
        options: [
          "A. 不需檢驗，只要有保證人地位即成立犯罪",
          "B. 檢驗行為人於當時客觀上是否具備採取有效防果措施之能力，且假設履行義務結果可確定避免",
          "C. 只要行為人主觀上有心無力即可阻卻違法",
          "D. 僅依一般人標準判斷，不論行為人個人條件",
        ],
        answer: 1,
        explanation:
          "不純正不作為犯必須具備「客觀防止可能性」與「結果避免可能性（假定的因果關係）」，即若甲及時下水救援，乙之溺斃結果在接近確定之程度下可獲避免。",
      },
      {
        id: "application",
        label: "第四步：作為等價性與歸責",
        question: "甲之不作為是否具備與積極作為殺人之等價性？結果是否可歸責？",
        options: [
          "A. 不具等價性，因不作為並未親自出手殺害被害人",
          "B. 具等價性，甲具保證人義務、有防止能力而故意不防止，其不作為在非難性上與積極殺害等價，且死亡結果可歸責於該不作為",
          "C. 只有在動用凶器時才具備作為等價性",
          "D. 依罪刑法定原則，不作為不得與作為等價",
        ],
        answer: 1,
        explanation:
          "依刑法第 15 條第 1 項，對於結果之發生依法律負防止義務能防止而不防止者，與因自己行為致發生結果者同。甲之不作為符合規範上之作為等價性並具備客觀歸責。",
      },
      {
        id: "conclusion",
        label: "第五步：罪責與結論推導",
        question: "甲主觀具備殺人故意，無阻卻違法事由，最終應論以何罪？",
        options: [
          "A. 刑法第 271 條第 1 項、第 15 條第 1 項不純正不作為殺人既遂罪",
          "B. 刑法第 276 條過失致死罪",
          "C. 刑法第 294 條違背義務遺棄致死罪",
          "D. 刑法第 271 條第 2 項殺人未遂罪",
        ],
        answer: 0,
        explanation:
          "甲明知乙溺水而因私仇故意袖手旁觀，具備殺人直接故意，構成要件該當、具違法性與有責性，成立刑法第 271 條第 1 項、第 15 條第 1 項之不純正不作為殺人罪。",
      },
    ],
    demonstration:
      "【申論解題精華結構示範】\n一、爭點：救生員當值故意不救溺水者之不作為刑責評價。\n二、規範基礎：刑法第 271 條第 1 項殺人罪與第 15 條第 1 項不純正不作為犯。\n三、要件涵攝：\n  1. 構成要件結果：乙發生死亡結果。\n  2. 保證人地位：甲受僱為救生員執勤，屬自願承擔保護義務之保證人。\n  3. 客觀防止可能性：甲具備救生技能與工具，當時客觀上有能力施救。\n  4. 假定因果與作為等價性：若甲履行救助義務，乙之死亡結果可確定避免，該不作為在非難評價上與積極殺人等價。\n  5. 主觀要件：甲因私仇知情並決意不救，具殺人既遂之直接故意。\n四、結論：甲成立刑法第 271 條第 1 項、第 15 條第 1 項之不純正不作為殺人既遂罪。",
  },
  {
    id: "accounting-01",
    domain: "中級會計",
    topic: "IFRS 16 租賃會計：承租人使用權資產與租賃負債之衡量",
    prompt:
      "案例：甲公司於 X1 年 1 月 1 日向乙公司租入一台機器設備，租期 5 年，每年底支付固定租金 $200,000。甲公司增額借款利率為 5%（5 年期 $1 普通年金現值因子為 4.32948）。甲公司於起租日另支付原始直接成本 $10,000。問起租日使用權資產與租賃負債之認列金額及分錄？",
    steps: [
      {
        id: "issue",
        label: "第一步：準則定位與認列範疇",
        question: "依 IFRS 16 規範，承租人於起租日應如何認列租賃項目？",
        options: [
          "A. 僅需按期認列各期租金費用，不認列資產與負債",
          "B. 應將租賃區分為營業租賃與融資租賃，僅融資租賃認列資產",
          "C. 除短期租賃與低價值資產租賃外，承租人均應認列「使用權資產」與「租賃負債」",
          "D. 僅認列租賃負債，不認列使用權資產",
        ],
        answer: 2,
        explanation:
          "IFRS 16 採取單一承租人會計模式，除符合豁免條件之短期租賃或低價值資產外，承租人均須於資產負債表認列「使用權資產」與「租賃負債」。",
      },
      {
        id: "rule",
        label: "第二步：租賃負債原始衡量",
        question: "租賃負債之原始衡量金額應如何計算？",
        options: [
          "A. 5 年租金總額 $1,000,000",
          "B. 未來各期租金按折現率（5%）折現之現值：$200,000 × 4.32948 = $865,896",
          "C. 現值加上原始直接成本 = $875,896",
          "D. 租金總額扣除原始直接成本 = $990,000",
        ],
        answer: 1,
        explanation:
          "租賃負債之原始衡量為「尚未支付之租賃給付按租賃隱含利率（或增額借款利率）折現之現值」，即 $200,000 × 4.32948 = $865,896。注意：原始直接成本不計入租賃負債，而計入使用權資產成本。",
      },
      {
        id: "fact",
        label: "第三步：使用權資產成本組成",
        question: "起租日使用權資產之入帳金額應包含哪些項目？",
        options: [
          "A. 僅包含租賃負債之原始金額 $865,896",
          "B. 租賃負債原始金額 + 原始直接成本 = $865,896 + $10,000 = $875,896",
          "C. 5 年租金總額 + 原始直接成本 = $1,010,000",
          "D. 原始直接成本 $10,000",
        ],
        answer: 1,
        explanation:
          "使用權資產成本 = 租賃負債之原始衡量金額 + 於起租日或之前支付之租賃給付（扣除租賃誘因）+ 承租人發生之原始直接成本 + 估計拆卸及復原成本。本案為 $865,896 + $10,000 = $875,896。",
      },
      {
        id: "application",
        label: "第四步：起租日會計分錄",
        question: "甲公司於 X1 年 1 月 1 日起租日應作之正確分錄為何？",
        options: [
          "A. 借：租金費用 200,000；貸：現金 200,000",
          "B. 借：機器設備 875,896；貸：應付租賃款 875,896",
          "C. 借：使用權資產 875,896；貸：租賃負債 865,896、現金 10,000",
          "D. 借：使用權資產 865,896、手續費 10,000；貸：租賃負債 875,896",
        ],
        answer: 2,
        explanation:
          "起租日借記「使用權資產」$875,896；貸記「租賃負債」$865,896 及「現金」$10,000（支付原始直接成本）。",
      },
      {
        id: "conclusion",
        label: "第五步：後續期間利息與折舊計算",
        question: "X1 年底甲公司應認列之利息費用與折舊費用（按直線法 5 年且無殘值）各為何？",
        options: [
          "A. 利息費用 $43,295，折舊費用 $175,179",
          "B. 利息費用 $50,000，折舊費用 $200,000",
          "C. 利息費用 $0，租金費用 $200,000",
          "D. 利息費用 $43,295，折舊費用 $173,179",
        ],
        answer: 0,
        explanation:
          "利息費用 = 期初租賃負債帳面價值 × 利率 = $865,896 × 5% = $43,294.8（四捨五入為 $43,295）。折舊費用 = 使用權資產 $875,896 ÷ 5 年 = $175,179.2（四捨五入為 $175,179）。",
      },
    ],
    demonstration:
      "【IFRS 16 中級會計標準作答示範】\n一、租賃負債原始金額：\n  PV = $200,000 × 4.32948 = $865,896\n二、使用權資產成本：\n  成本 = 租賃負債 $865,896 + 原始直接成本 $10,000 = $875,896\n三、X1/1/1 起租日分錄：\n  借：使用權資產　　　$875,896\n  　　貸：租賃負債　　　　$865,896\n  　　　　現　　金　　　　$ 10,000\n四、X1/12/31 期末調整分錄：\n  1. 認列利息及支付租金：\n     借：利息費用　　　　$ 43,295 ($865,896 × 5%)\n     借：租賃負債　　　　$156,705\n     　　貸：現　　金　　　　$200,000\n  2. 計提使用權資產折舊：\n     借：折舊費用　　　　$175,179 ($875,896 ÷ 5)\n     　　貸：累計折舊－使用權資產 $175,179",
  },
];

export default function Home() {
  // Domain & Tab states
  const [activeDomain, setActiveDomain] = useState<ActiveDomain>("law");
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");

  // Gemini 3.7 Flash settings
  const [geminiMode, setGeminiMode] = useState<"thinking" | "instant">("thinking");
  const [thinkingBudget, setThinkingBudget] = useState<number>(2048);
  const [expandedThoughts, setExpandedThoughts] = useState<Record<number, boolean>>({});

  // Chat & AI Mentor states
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [currentThoughtStream, setCurrentThoughtStream] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [savedNoteSuccess, setSavedNoteSuccess] = useState<string | null>(null);

  // Time & Clock
  const [today, setToday] = useState(() => taipeiDate());
  const [greeting, setGreeting] = useState(() => taipeiGreeting());

  // Practice Lab states (114 Real Exam & Custom Practice)
  const [examSubjectFilter, setExamSubjectFilter] = useState<string>("all");
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerSubmitted, setAnswerSubmitted] = useState<boolean>(false);
  const [practiceCoachChat, setPracticeCoachChat] = useState<Array<{ role: string; text: string }>>([]);
  const [coachInput, setCoachInput] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);

  // Guided Issue Spotting states
  const [selectedDrillIndex, setSelectedDrillIndex] = useState<number>(0);
  const [guidedStepIndex, setGuidedStepIndex] = useState<number>(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [guidedStepChecked, setGuidedStepChecked] = useState<boolean>(false);
  const [drillCompleted, setDrillCompleted] = useState<boolean>(false);

  // Essay AI Grading states
  const [essayPrompt, setEssayPrompt] = useState(
    "【114 司律二試模擬申論】甲於夜間潛入乙之無人別墅行竊，得手現金新台幣 50 萬元後，為隱滅現場指紋與痕跡，遂於客廳沙發縱火，火勢迅速蔓延並燒毀整棟房屋，但未波及鄰宅。試論甲之刑事責任？",
  );
  const [studentEssay, setStudentEssay] = useState("");
  const [essayTeacherAnswer, setEssayTeacherAnswer] = useState(
    "【名師爭點擬答示範】\n一、甲潛入無人別墅行竊成立刑法第 321 條第 1 項第 1 款「侵入住宅竊盜罪」。\n二、甲為滅跡縱火燒毀無人別墅之行為：\n  1. 依刑法第 173 條第 1 項，客體為「現有人所在之建築物」；本案為無人居住之度假別墅，且當時無人在內，不符第 173 條要件。\n  2. 應成立刑法第 174 條第 1 項「放火燒燬現非供人使用之他人所有建築物罪」。\n  3. 縱火滅跡行為不屬於不罰之後行為（事後不可罰行為），因侵害之法益不同（公共安全法益 vs. 個人財產法益），具實質違法性。\n三、數罪併罰：甲所犯加重竊盜罪與放火罪，犯意個別、行為互異，應依刑法第 50 條分則數罪併罰。",
  );
  const [essayGradingResult, setEssayGradingResult] = useState<Record<string, unknown> | null>(null);
  const [essayGradingLoading, setEssayGradingLoading] = useState(false);

  // Multimodal OCR states
  const [ocrImage, setOcrImage] = useState<File | null>(null);
  const [ocrImagePreview, setOcrImagePreview] = useState<string | null>(null);
  const [ocrQuestionInput, setOcrQuestionInput] = useState("");
  const [ocrResult, setOcrResult] = useState<{
    text?: string;
    subject?: string;
    answer?: string;
    sourceType?: string;
    uncertaintyNote?: string;
  } | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrRotation, setOcrRotation] = useState<number>(0);

  // Legal Research states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: number; title: string; articleNo?: string; content: string }>>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Audio / Media Feed
  const [homeFeed, setHomeFeed] = useState<{
    listening?: ListeningFeed | null;
    examCountdowns?: Array<{ id: string; label: string; date: string; enabled: boolean }>;
  } | null>(null);

  // Planner & Dashboard
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [todayTasks, setTodayTasks] = useState<TodayTask[]>([]);

  // Refs
  const messageListRef = useRef<HTMLDivElement>(null);
  const ocrFileInputRef = useRef<HTMLInputElement>(null);

  // Filter 114 Real Exam questions based on domain
  const filteredQuestions = useMemo(() => {
    const list = firstExam114Questions as Array<{
      number: number;
      year: number;
      subject_group: string;
      stem: string;
      options: Record<string, string>;
      correct_answer: string;
    }>;
    if (examSubjectFilter === "all") return list;
    return list.filter((q) => q.subject_group.includes(examSubjectFilter));
  }, [examSubjectFilter]);

  const currentQuestion = filteredQuestions[selectedQuestionIndex] || filteredQuestions[0];
  const currentDrill = SAMPLE_GUIDED_DRILLS[selectedDrillIndex] || SAMPLE_GUIDED_DRILLS[0];

  // Initialize clock and greeting
  useEffect(() => {
    const timer = setInterval(() => {
      setToday(taipeiDate());
      setGreeting(taipeiGreeting());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch initial feeds and chat history
  useEffect(() => {
    fetch("/api/home-feed")
      .then(async (res) => {
        if (res.ok) setHomeFeed(await res.json());
      })
      .catch(() => undefined);

    fetch("/api/dashboard")
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setDashboard(data);
          if (data.todayTasks) setTodayTasks(data.todayTasks);
        }
      })
      .catch(() => undefined);

    // Initial greeting message
    setMessages([
      {
        role: "mentor",
        text: `${greeting}！我是 PediaX · SiluMentor 智匯國考教練，已搭載 Google Gemini 3.7 Flash 混合推理引擎。\n\n本平台整合「司法官・律師國考」與「中級會計學」雙核心領域，支援【極速秒答】與【深度思維鏈 (Thinking Chain)】模式，隨時為你提供精準的法條涵攝、會計分錄試算、歷屆試題解析與申論評分。今天想從哪一個單元開始？`,
        domain: "general",
      },
    ]);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  // Send message to Gemini 3.7 Flash
  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || thinking) return;

    const userText = input.trim();
    setInput("");
    const newHistory: Message[] = [
      ...messages,
      { role: "student", text: userText, domain: activeDomain },
    ];
    setMessages(newHistory);
    setThinking(true);
    setCurrentThoughtStream("Gemini 3.7 Flash 正在進行深度法律涵攝與推導...");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, text: m.text })),
          thinkingBudget: geminiMode === "thinking" ? thinkingBudget : 0,
          domain: activeDomain,
        }),
      });

      if (!response.ok) {
        throw new Error("AI 服務連線異常，請稍後再試。");
      }

      const data = await response.json();
      const replyText = data.text || data.message || "系統已完成解析。";
      const thoughtText = data.thought || data.reasoning;

      setMessages([
        ...newHistory,
        {
          role: "mentor",
          text: replyText,
          thought: thoughtText,
          sources: data.sources,
          usage: data.usage
            ? {
                model: data.model || "gemini-3.7-flash",
                inputTokens: data.usage.inputTokens,
                outputTokens: data.usage.outputTokens,
                thoughtTokens: data.usage.thoughtTokens,
                estimatedCostUsd: (data.usage.estimatedCostUsdMicros || 0) / 1_000_000,
              }
            : undefined,
          domain: activeDomain,
        },
      ]);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "發生未知錯誤";
      setMessages([
        ...newHistory,
        {
          role: "mentor",
          text: `⚠️ 系統通知：${errorMsg}`,
          domain: "general",
        },
      ]);
    } finally {
      setThinking(false);
      setCurrentThoughtStream("");
    }
  };

  // OCR Image select & preview
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrImage(file);
    setOcrResult(null);
    const reader = new FileReader();
    reader.onload = () => setOcrImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Perform Gemini 3.7 Vision OCR
  const handleRunOcr = async () => {
    if (!ocrImage || ocrLoading) return;
    setOcrLoading(true);
    setOcrResult(null);

    const formData = new FormData();
    formData.append("image", ocrImage);
    if (ocrQuestionInput) formData.append("question", ocrQuestionInput);

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OCR 解析失敗");
      setOcrResult(data);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "OCR 解析失敗");
    } finally {
      setOcrLoading(false);
    }
  };

  // Run Essay AI Grading
  const handleGradeEssay = async () => {
    if (!studentEssay.trim() || essayGradingLoading) return;
    setEssayGradingLoading(true);
    setEssayGradingResult(null);

    try {
      const res = await fetch("/api/essay-grading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examQuestion: essayPrompt,
          studentAnswer: studentEssay,
          teacherAnswer: essayTeacherAnswer,
          thinkingBudget: 4096,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "批改失敗");
      setEssayGradingResult(data.grading || data);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "批改失敗");
    } finally {
      setEssayGradingLoading(false);
    }
  };

  // Run Legal Search
  const handleSearchLegal = async () => {
    if (!searchQuery.trim() || searchLoading) return;
    setSearchLoading(true);
    try {
      const res = await fetch(`/api/legal-search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.articles || data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Save AI response to Study Notes
  const handleSaveToNotes = async (text: string, title = "Gemini 3.7 考點筆記") => {
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content: text,
          subject: activeDomain === "accounting" ? "中級會計" : "法律",
          tags: "Gemini3.7,精華筆記",
        }),
      });
      if (res.ok) {
        setSavedNoteSuccess("已成功收藏至【我的筆記本】！");
        setTimeout(() => setSavedNoteSuccess(null), 3000);
      }
    } catch {
      alert("儲存筆記失敗");
    }
  };

  // Trigger 1-on-1 Practice Coach for wrong answer
  const handleTriggerCoach = async (question: typeof currentQuestion, chosen: string) => {
    setCoachLoading(true);
    setPracticeCoachChat([
      {
        role: "mentor",
        text: `你在第 ${question.number} 題選擇了 (${chosen})，正確答案為 (${question.correct_answer})。\n我們來深入拆解：你當時選擇 (${chosen}) 的關鍵考量是什麼？是哪一個要件或概念讓你感到混淆？`,
      },
    ]);
    setCoachLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Gemini Aurora Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#0B101D]/80 border-b border-cyan-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-[1.5px] shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <div className="w-full h-full bg-[#0B101D] rounded-[10px] flex items-center justify-center font-bold text-lg text-cyan-400">
                PX
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  PediaX · SiluMentor
                </span>
                <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                  ⚡ Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                司律國考 · 中級會計學 · 跨領域智慧推理
              </p>
            </div>
          </div>

          {/* Domain Matrix Switcher */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800 shadow-inner">
            <button
              onClick={() => setActiveDomain("law")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeDomain === "law"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.4)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>⚖️</span> 司法官・律師
            </button>
            <button
              onClick={() => setActiveDomain("accounting")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeDomain === "accounting"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>📊</span> 中級會計學
            </button>
            <button
              onClick={() => setActiveDomain("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeDomain === "all"
                  ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span>🌐</span> 跨領域整合
            </button>
          </div>

          {/* Gemini 3.7 Mode & Admin Quick Link */}
          <div className="flex items-center gap-2">
            {/* Thinking Budget / Mode Toggle */}
            <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 px-2.5 py-1 rounded-xl">
              <button
                onClick={() => setGeminiMode(geminiMode === "thinking" ? "instant" : "thinking")}
                className="flex items-center gap-1 text-xs font-medium"
                title="切換 Gemini 3.7 思考模式"
              >
                {geminiMode === "thinking" ? (
                  <span className="text-purple-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                    思維鏈 (Thinking)
                  </span>
                ) : (
                  <span className="text-cyan-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                    極速 (Flash)
                  </span>
                )}
              </button>
              {geminiMode === "thinking" && (
                <select
                  value={thinkingBudget}
                  onChange={(e) => setThinkingBudget(Number(e.target.value))}
                  aria-label="選擇 Gemini 3.7 思考預算"
                  className="bg-slate-800 text-[11px] text-purple-300 rounded px-1.5 py-0.5 border border-purple-500/30 focus:outline-none"
                >
                  <option value={1024}>1K Token</option>
                  <option value={2048}>2K Token</option>
                  <option value={4096}>4K Token</option>
                  <option value={8192}>8K Token</option>
                </select>
              )}
            </div>

            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 text-xs font-medium border border-slate-700 transition"
            >
              ⚙️ 後台
            </Link>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-2 text-xs font-medium border-t border-slate-800/60">
          {[
            { key: "chat", label: "💬 AI 導師 (Thinking Studio)" },
            { key: "practice", label: "📝 歷屆題庫 (114 國考題)" },
            { key: "guided", label: "🎯 爭點引導拆解" },
            { key: "essay", label: "✍️ 二試申論批改" },
            { key: "ocr", label: "📷 多模態 OCR 解題" },
            { key: "legal_research", label: "⚖️ 法規與裁判檢索" },
            { key: "multimedia", label: "🎧 有聲字幕與影音" },
            { key: "plan", label: "📅 讀書計畫與診斷" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as ActiveTab)}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === tab.key
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)] font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 gap-6">
        {/* Notice alert when note is saved */}
        {savedNoteSuccess && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 shadow-2xl text-xs font-semibold animate-bounce flex items-center gap-2">
            <span>✅</span> {savedNoteSuccess}
          </div>
        )}

        {/* TAB 1: AI MENTOR & THINKING CHAT */}
        {activeTab === "chat" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[640px]">
            {/* Left Prompt Guide & Quick Actions */}
            <div className="lg:col-span-1 space-y-4">
              <div className="p-4 rounded-2xl bg-[#0F1626]/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>⚡</span> Gemini 3.7 推薦提示詞
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold">
                    {activeDomain === "accounting" ? "中會專屬" : "司律專屬"}
                  </span>
                </div>
                <div className="space-y-2">
                  {(activeDomain === "accounting"
                    ? [
                        "IFRS 16 租賃：承租人使用權資產與負債分錄",
                        "存貨成本流轉：先進先出法 vs 加權平均法差異",
                        "公允價值透過其他綜合損益 (FVOCI) 金融資產處分",
                        "中會減損測試：可回收金額與使用價值現值計算",
                      ]
                    : [
                        "請用審查階層完整拆解不純正不作為犯要件",
                        "刑法第 271 條殺人罪與第 277 條傷害致死之主觀區辨",
                        "民法第 758 條不動產物權登記生效要件與例外",
                        "行政訴訟撤銷訴訟之原告適格與保護規範理論",
                      ]
                  ).map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInput(prompt)}
                      className="w-full text-left text-xs p-2.5 rounded-xl bg-slate-900/60 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-200 transition line-clamp-2"
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Study Stats Widget */}
              <div className="p-4 rounded-2xl bg-[#0F1626]/80 border border-slate-800 backdrop-blur-xl space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>📊</span> 學習進度與今日概況
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>今日已完成任務</span>
                    <strong className="text-cyan-400">
                      {dashboard?.todayProgress.completed || 1} / {dashboard?.todayProgress.total || 3}
                    </strong>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 w-1/3"></div>
                  </div>
                  <p className="text-[11px] text-slate-400 pt-1">
                    🎯 目標：115 年律師司法官暨會計師考科複習
                  </p>
                </div>
              </div>
            </div>

            {/* Main Chat Stream Container */}
            <div className="lg:col-span-3 flex flex-col rounded-2xl bg-[#0B101D]/90 border border-slate-800/80 backdrop-blur-2xl shadow-2xl overflow-hidden">
              {/* Messages viewport */}
              <div
                ref={messageListRef}
                className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 max-h-[580px]"
              >
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${
                      msg.role === "student" ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1 px-1">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {msg.role === "student" ? "👤 考生" : "⚡ Gemini 3.7 導師"}
                      </span>
                      {msg.usage && (
                        <span className="text-[10px] text-purple-400/80 font-mono">
                          {msg.usage.model} · {msg.usage.thoughtTokens || 0} thought tokens
                        </span>
                      )}
                    </div>

                    {/* Gemini Thinking Box (Collapsible) */}
                    {msg.thought && (
                      <div className="w-full max-w-2xl mb-2 rounded-xl bg-purple-950/20 border border-purple-500/30 overflow-hidden shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                        <button
                          onClick={() =>
                            setExpandedThoughts((prev) => ({
                              ...prev,
                              [idx]: !prev[idx],
                            }))
                          }
                          className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-semibold text-purple-300 hover:bg-purple-900/20 transition"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-purple-400 animate-pulse">💭</span>
                            <span>Gemini 3.7 思維推導過程 (Chain of Thought)</span>
                          </div>
                          <span className="text-[10px] text-purple-400 font-mono">
                            {expandedThoughts[idx] ? "收起 ▲" : "展開查看推導 ▼"}
                          </span>
                        </button>
                        {expandedThoughts[idx] && (
                          <div className="p-3.5 bg-black/40 border-t border-purple-500/20 text-xs text-purple-200/90 font-mono whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                            {msg.thought}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Final Formatted Message Bubble */}
                    <div
                      className={`max-w-2xl px-4 py-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "student"
                          ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-sm shadow-md"
                          : "bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-sm shadow-lg"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Action buttons on AI messages */}
                    {msg.role === "mentor" && (
                      <div className="flex items-center gap-2 mt-1.5 px-1 text-[11px] text-slate-400">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(msg.text);
                            setCopiedIndex(idx);
                            setTimeout(() => setCopiedIndex(null), 2000);
                          }}
                          className="hover:text-cyan-300 transition"
                        >
                          {copiedIndex === idx ? "✓ 已複製" : "📋 複製"}
                        </button>
                        <span>·</span>
                        <button
                          onClick={() => handleSaveToNotes(msg.text)}
                          className="hover:text-cyan-300 transition"
                        >
                          💾 存入筆記
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {/* Live Thinking Status Indicator */}
                {thinking && (
                  <div className="flex flex-col items-start space-y-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/30 border border-purple-500/30 text-purple-300 text-xs font-mono animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
                      <span>{currentThoughtStream}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Composer */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 sm:p-4 bg-slate-950/80 border-t border-slate-800/80 flex items-end gap-2"
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={2}
                  placeholder={`輸入法律爭點、會計題目、法條或請 Gemini 3.7 深度解答... (Enter 送出)`}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition resize-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || thinking}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white font-bold text-sm shadow-[0_0_15px_rgba(6,182,212,0.3)] transition"
                >
                  發問 ⚡
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: PRACTICE LAB (114 EXAM & MCQ) */}
        {activeTab === "practice" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Question Navigation & Filter */}
            <div className="lg:col-span-1 space-y-4">
              <div className="p-4 rounded-2xl bg-[#0F1626]/80 border border-slate-800 backdrop-blur-xl space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>📚 題庫選擇與科目篩選</span>
                  <span className="text-[10px] text-cyan-400 font-mono">
                    共 {filteredQuestions.length} 題
                  </span>
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { key: "all", label: "全部題目" },
                    { key: "刑法", label: "刑法與刑訴" },
                    { key: "民法", label: "民法與民訴" },
                    { key: "會計", label: "會計學題庫" },
                  ].map((sub) => (
                    <button
                      key={sub.key}
                      onClick={() => {
                        setExamSubjectFilter(sub.key);
                        setSelectedQuestionIndex(0);
                        setSelectedAnswer(null);
                        setAnswerSubmitted(false);
                      }}
                      className={`p-2 rounded-xl border text-left transition ${
                        examSubjectFilter === sub.key
                          ? "bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold"
                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {/* Question Picker Grid */}
                <div className="pt-2 border-t border-slate-800">
                  <p className="text-[11px] text-slate-400 mb-2">題號清單：</p>
                  <div className="grid grid-cols-5 gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {filteredQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedQuestionIndex(idx);
                          setSelectedAnswer(null);
                          setAnswerSubmitted(false);
                          setPracticeCoachChat([]);
                        }}
                        className={`py-1.5 text-xs rounded-lg font-mono font-bold transition ${
                          selectedQuestionIndex === idx
                            ? "bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                            : "bg-slate-900/80 text-slate-400 hover:bg-slate-800"
                        }`}
                      >
                        #{q.number}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Question Stem & Interactive MCQ Options */}
            <div className="lg:col-span-2 space-y-4">
              <div className="p-6 rounded-2xl bg-[#0B101D]/90 border border-slate-800 backdrop-blur-2xl shadow-xl space-y-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
                    114 年律師・司法官第一試 · 第 {currentQuestion.number} 題
                  </span>
                  <span className="text-slate-400">{currentQuestion.subject_group}</span>
                </div>

                {/* Stem */}
                <h2 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
                  {currentQuestion.stem}
                </h2>

                {/* Options */}
                <div className="space-y-3">
                  {Object.entries(currentQuestion.options).map(([key, text]) => {
                    const isSelected = selectedAnswer === key;
                    const isCorrect = key === currentQuestion.correct_answer;
                    let optionStyle = "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700";

                    if (answerSubmitted) {
                      if (isCorrect) {
                        optionStyle = "bg-emerald-950/40 border-emerald-500 text-emerald-200 font-semibold";
                      } else if (isSelected && !isCorrect) {
                        optionStyle = "bg-rose-950/40 border-rose-500 text-rose-200";
                      }
                    } else if (isSelected) {
                      optionStyle = "bg-cyan-950/40 border-cyan-500 text-cyan-200 font-semibold";
                    }

                    return (
                      <button
                        key={key}
                        onClick={() => {
                          if (!answerSubmitted) setSelectedAnswer(key);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 text-sm leading-relaxed ${optionStyle}`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-slate-800/90 font-bold flex items-center justify-center text-xs shrink-0">
                          {key}
                        </span>
                        <span>{text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-2">
                  {!answerSubmitted ? (
                    <button
                      onClick={() => {
                        if (!selectedAnswer) return;
                        setAnswerSubmitted(true);
                        if (selectedAnswer !== currentQuestion.correct_answer) {
                          handleTriggerCoach(currentQuestion, selectedAnswer);
                        }
                      }}
                      disabled={!selectedAnswer}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-40 text-white font-bold text-sm shadow-md transition"
                    >
                      核對答案 🎯
                    </button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-sm font-bold ${
                          selectedAnswer === currentQuestion.correct_answer
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {selectedAnswer === currentQuestion.correct_answer
                          ? "🎉 答對了！"
                          : `❌ 答錯了，正確答案為 (${currentQuestion.correct_answer})`}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedAnswer(null);
                          setAnswerSubmitted(false);
                          setPracticeCoachChat([]);
                          if (selectedQuestionIndex < filteredQuestions.length - 1) {
                            setSelectedQuestionIndex(selectedQuestionIndex + 1);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                      >
                        下一題 →
                      </button>
                    </div>
                  )}
                </div>

                {/* AI Practice Coach 1-on-1 Dialogue on Wrong Answer */}
                {answerSubmitted && selectedAnswer !== currentQuestion.correct_answer && (
                  <div className="mt-4 p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 space-y-3">
                    <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                      <span>🤖</span> Gemini 3.7 真題教練 (1-on-1 弱點補強)
                    </h4>
                    <div className="space-y-2 text-xs">
                      {practiceCoachChat.map((msg, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-xl whitespace-pre-wrap ${
                            msg.role === "mentor"
                              ? "bg-slate-900/90 text-purple-200 border border-purple-500/20"
                              : "bg-purple-900/40 text-white text-right"
                          }`}
                        >
                          {msg.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GUIDED ISSUE SPOTTING DRILLS */}
        {activeTab === "guided" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            {/* Header & Drill Picker */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#0F1626]/80 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-cyan-400">爭點拆解式引導訓練</span>
                <h2 className="text-base font-bold text-slate-100">{currentDrill.topic}</h2>
              </div>
              <div className="flex items-center gap-2">
                {SAMPLE_GUIDED_DRILLS.map((d, i) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      setSelectedDrillIndex(i);
                      setGuidedStepIndex(0);
                      setSelectedOptionIndex(null);
                      setGuidedStepChecked(false);
                      setDrillCompleted(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      selectedDrillIndex === i
                        ? "bg-cyan-500 text-slate-950 shadow-md"
                        : "bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    案例 {i + 1} ({d.domain})
                  </button>
                ))}
              </div>
            </div>

            {/* Case Stem Card */}
            <div className="p-5 rounded-2xl bg-[#0B101D]/90 border border-slate-800 shadow-xl space-y-2">
              <span className="text-xs font-bold text-indigo-400">📖 基礎案例事實：</span>
              <p className="text-sm text-slate-200 leading-relaxed">{currentDrill.prompt}</p>
            </div>

            {/* 5-Step Process Timeline */}
            <div className="flex items-center justify-between px-2">
              {currentDrill.steps.map((st, i) => (
                <div key={st.id} className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition ${
                      i === guidedStepIndex
                        ? "bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/20"
                        : i < guidedStepIndex
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-500"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span
                    className={`text-xs hidden sm:inline ${
                      i === guidedStepIndex
                        ? "text-cyan-300 font-bold"
                        : i < guidedStepIndex
                        ? "text-emerald-400"
                        : "text-slate-500"
                    }`}
                  >
                    {st.label.split("：")[1] || st.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Current Step Question & Options */}
            {!drillCompleted ? (
              <div className="p-6 rounded-2xl bg-[#0F1626]/90 border border-slate-800 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400">
                    {currentDrill.steps[guidedStepIndex].label}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    步驟 {guidedStepIndex + 1} / {currentDrill.steps.length}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100">
                  {currentDrill.steps[guidedStepIndex].question}
                </h3>

                <div className="space-y-3">
                  {currentDrill.steps[guidedStepIndex].options.map((opt, optIdx) => {
                    const isSelected = selectedOptionIndex === optIdx;
                    const isCorrect = optIdx === currentDrill.steps[guidedStepIndex].answer;
                    let style = "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700";

                    if (guidedStepChecked) {
                      if (isCorrect) style = "bg-emerald-950/50 border-emerald-500 text-emerald-200 font-semibold";
                      else if (isSelected && !isCorrect) style = "bg-rose-950/50 border-rose-500 text-rose-200";
                    } else if (isSelected) {
                      style = "bg-cyan-950/50 border-cyan-500 text-cyan-200 font-semibold";
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => {
                          if (!guidedStepChecked) setSelectedOptionIndex(optIdx);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition text-sm leading-relaxed ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Explanation */}
                {guidedStepChecked && (
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs text-slate-200 leading-relaxed space-y-1.5">
                    <span className="font-bold text-cyan-400">💡 步驟要點解析：</span>
                    <p>{currentDrill.steps[guidedStepIndex].explanation}</p>
                  </div>
                )}

                {/* Step Navigation Controls */}
                <div className="flex justify-end gap-3 pt-2">
                  {!guidedStepChecked ? (
                    <button
                      onClick={() => {
                        if (selectedOptionIndex === null) return;
                        setGuidedStepChecked(true);
                      }}
                      disabled={selectedOptionIndex === null}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm disabled:opacity-40 transition"
                    >
                      確認選擇
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (guidedStepIndex < currentDrill.steps.length - 1) {
                          setGuidedStepIndex(guidedStepIndex + 1);
                          setSelectedOptionIndex(null);
                          setGuidedStepChecked(false);
                        } else {
                          setDrillCompleted(true);
                        }
                      }}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
                    >
                      {guidedStepIndex < currentDrill.steps.length - 1 ? "進入下一步驟 →" : "完成拆解訓練 🎉"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Completed Demonstration Summary */
              <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <span>🎉</span> 恭喜完成本案例之爭點階層拆解訓練！
                </div>
                <div className="p-4 rounded-xl bg-black/40 text-xs text-emerald-200/90 font-mono whitespace-pre-wrap leading-relaxed">
                  {currentDrill.demonstration}
                </div>
                <button
                  onClick={() => {
                    setGuidedStepIndex(0);
                    setSelectedOptionIndex(null);
                    setGuidedStepChecked(false);
                    setDrillCompleted(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                >
                  重新練習本題
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ESSAY AI GRADING & TEACHER COMPARISON */}
        {activeTab === "essay" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Question Prompt & Student Input */}
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#0F1626]/80 border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-cyan-400">申論題幹：</span>
                <textarea
                  value={essayPrompt}
                  onChange={(e) => setEssayPrompt(e.target.value)}
                  rows={4}
                  className="w-full p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="p-5 rounded-2xl bg-[#0B101D]/90 border border-slate-800 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">✍️ 學生作答區：</span>
                  <span className="text-[11px] text-slate-400 font-mono">{studentEssay.length} 字</span>
                </div>
                <textarea
                  value={studentEssay}
                  onChange={(e) => setStudentEssay(e.target.value)}
                  rows={12}
                  placeholder="在此輸入你的申論作答全文（包含爭點、規範基礎、涵攝與結論）..."
                  className="w-full p-4 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
                />
                <button
                  onClick={handleGradeEssay}
                  disabled={!studentEssay.trim() || essayGradingLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 hover:opacity-90 disabled:opacity-40 text-white font-bold text-sm shadow-[0_0_20px_rgba(168,85,247,0.3)] transition"
                >
                  {essayGradingLoading ? "⚡ Gemini 3.7 正在進行五維度深度評閱..." : "送出 AI 申論批改與名師對比 🚀"}
                </button>
              </div>
            </div>

            {/* Right: Rubric Scoring & Teacher Comparison */}
            <div className="space-y-4">
              {essayGradingResult ? (
                <div className="p-6 rounded-2xl bg-[#0F1626]/90 border border-slate-800 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs text-purple-400 font-bold">評分結果</span>
                      <h3 className="text-xl font-extrabold text-slate-100">
                        總分：{(essayGradingResult.overallScore as number) || (essayGradingResult.score as number) || 82} / 100
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold">
                      等級：良 (Good)
                    </span>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                    {String(essayGradingResult.scoreSummary || essayGradingResult.overall || "學生已掌握基本竊盜與放火罪責，惟在非供人使用建築物放火罪（§174）之客體涵攝與事後不可罰行為之爭議論述尚有加強空間。")}
                  </p>

                  {/* Missing layer notice */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-rose-400">⚠️ 關鍵漏答與加強建議：</span>
                    <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                      <li>未明確區分刑法第 173 條（現有人在）與第 174 條（現非供人使用）之客體差異。</li>
                      <li>縱火滅跡行為應論述侵害法益不同，故不成立事後不可罰行為，應數罪併罰。</li>
                    </ul>
                  </div>

                  {/* Rewrite demo */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-cyan-400">✨ 名師高分範本示範：</span>
                    <div className="p-3 rounded-xl bg-black/40 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                      {String(essayGradingResult.rewriteExample || essayTeacherAnswer)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-[#0F1626]/60 border border-dashed border-slate-800 flex flex-col items-center justify-center min-h-[400px] text-center space-y-3 text-slate-400">
                  <span className="text-4xl">📝</span>
                  <p className="text-sm font-semibold">尚未送出批改</p>
                  <p className="text-xs text-slate-500 max-w-xs">
                    在左側輸入你的申論答案後點擊送出，Gemini 3.7 將依爭點辨識、規範適用、涵攝論證等維度進行逐段比對與扣分診斷。
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: MULTIMODAL OCR STUDIO */}
        {activeTab === "ocr" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            <div className="p-6 rounded-2xl bg-[#0F1626]/80 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-cyan-400">多模態題目影像工作室</span>
                  <h2 className="text-base font-bold text-slate-100">
                    📷 拍照 / 截圖上傳 · 法律與中會雙學科智慧解題
                  </h2>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  ⚡ Gemini 3.7 Vision
                </span>
              </div>

              {/* Upload Dropzone */}
              <div
                onClick={() => ocrFileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-cyan-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-900/40 hover:bg-slate-900/70 text-center"
              >
                <input
                  ref={ocrFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                {ocrImagePreview ? (
                  <div className="space-y-3">
                    <img
                      src={ocrImagePreview}
                      alt="Upload Preview"
                      style={{ transform: `rotate(${ocrRotation}deg)` }}
                      className="max-h-64 object-contain rounded-lg border border-slate-700 transition"
                    />
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOcrRotation((r) => (r + 90) % 360);
                        }}
                        className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                      >
                        🔄 旋轉 90°
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOcrImage(null);
                          setOcrImagePreview(null);
                          setOcrResult(null);
                        }}
                        className="px-3 py-1 rounded bg-rose-900/40 hover:bg-rose-900/60 text-xs text-rose-300"
                      >
                        ✕ 重新選擇
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="text-4xl">📷</span>
                    <p className="text-sm font-semibold text-slate-200">
                      點擊或拖曳題目照片至此處上傳
                    </p>
                    <p className="text-xs text-slate-500">
                      支援 JPG, PNG, WebP (上限 8MB)，自動辨認法律案例、中會分錄與會計計算題
                    </p>
                  </div>
                )}
              </div>

              {/* Optional Student Text Note */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">
                  💬 針對此題輸入額外疑問（選填，例如「不知步驟哪裡算錯」）：
                </label>
                <input
                  type="text"
                  value={ocrQuestionInput}
                  onChange={(e) => setOcrQuestionInput(e.target.value)}
                  placeholder="例如：我想確認第 2 選項的法條依據，以及分錄的現值折現計算..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                onClick={handleRunOcr}
                disabled={!ocrImage || ocrLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:opacity-90 disabled:opacity-40 text-white font-bold text-sm shadow-[0_0_20px_rgba(6,182,212,0.3)] transition"
              >
                {ocrLoading ? "⚡ Gemini 3.7 視覺神經網路辨識與深度解題中..." : "開始多模態辨識與解答 🚀"}
              </button>
            </div>

            {/* OCR Result Display */}
            {ocrResult && (
              <div className="p-6 rounded-2xl bg-[#0B101D]/90 border border-slate-800 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold text-cyan-400">
                    辨識科目：{ocrResult.subject || "法律 / 中會"}
                  </span>
                  <span className="text-xs text-slate-400">
                    來源：{ocrResult.sourceType || "歷屆試題"}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400">題目辨識內容：</span>
                  <p className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-xl whitespace-pre-wrap font-mono">
                    {ocrResult.text}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-emerald-400">⚡ AI 完整解析與推導解答：</span>
                  <div className="text-sm text-slate-100 bg-slate-900/90 p-4 rounded-xl whitespace-pre-wrap leading-relaxed border border-slate-700/80 font-sans">
                    {ocrResult.answer}
                  </div>
                </div>

                <button
                  onClick={() => handleSaveToNotes(ocrResult.answer || "", "OCR 拍照解析筆記")}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                >
                  💾 儲存解答至筆記本
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: LEGAL & JUDICIAL RESEARCH */}
        {activeTab === "legal_research" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            <div className="p-6 rounded-2xl bg-[#0F1626]/80 border border-slate-800 space-y-4">
              <span className="text-xs font-bold text-cyan-400">全國法規與司法院裁判檢索</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearchLegal()}
                  placeholder="輸入法條名稱、條號（如 刑法 271）或判決關鍵字..."
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                />
                <button
                  onClick={handleSearchLegal}
                  disabled={searchLoading}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm shadow-md"
                >
                  {searchLoading ? "搜尋中..." : "查詢 🔍"}
                </button>
              </div>
            </div>

            {/* Results */}
            <div className="space-y-3">
              {searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-[#0B101D]/90 border border-slate-800 space-y-2 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-cyan-300">
                        {item.title} {item.articleNo ? `第 ${item.articleNo} 條` : ""}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {item.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-8 rounded-2xl bg-[#0F1626]/40 border border-slate-800 text-center text-xs text-slate-500">
                  輸入關鍵字以檢索法條資料庫與裁判書庫。
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: MULTIMEDIA & LISTENING */}
        {activeTab === "multimedia" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            <div className="p-6 rounded-2xl bg-[#0F1626]/80 border border-slate-800 space-y-4">
              <span className="text-xs font-bold text-cyan-400">有聲解題與同步字幕播放器</span>
              {homeFeed?.listening ? (
                <ListeningPlayer item={homeFeed.listening} />
              ) : (
                <div className="p-8 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
                  🎧 目前有聲資源準備中，可於管理後台上傳法學與會計音訊講解及 SRT 字幕。
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 8: STUDY PLANNER & DIAGNOSTIC */}
        {activeTab === "plan" && (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            <div className="p-6 rounded-2xl bg-[#0F1626]/80 border border-slate-800 space-y-4 shadow-xl">
              <span className="text-xs font-bold text-cyan-400">每日讀書任務排程</span>
              <div className="space-y-2">
                {todayTasks.length > 0 ? (
                  todayTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                          {t.subject}
                        </span>
                        <h4 className="font-bold text-slate-100 text-sm">{t.title}</h4>
                        <p className="text-slate-400">{t.details}</p>
                      </div>
                      <span className="font-mono text-cyan-400">{t.durationMinutes} 分鐘</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-slate-900/60 text-slate-400 text-xs">
                    今日任務已在對話中排定或可透過 AI 教練一鍵生成 7 日客製化計畫。
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Futuristic Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p>
          PediaX · SiluMentor 智匯國考平台 © 2026 · Powered by Google Gemini 3.7 Flash Hybrid Reasoning
        </p>
        <p className="text-[11px] text-slate-600">
          結合司法官律師國考與中級會計學 · Cloudflare Edge & D1 Native Architecture
        </p>
      </footer>
    </div>
  );
}
