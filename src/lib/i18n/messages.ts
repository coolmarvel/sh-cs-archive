// 화면 틀 문구. 레슨 본문은 언어별 MDX, 애니메이션 단계 설명은 각 프레임 생성 함수가 언어를 받아 만든다.
import type { Locale } from "./config";

const ko = {
  siteName: "sh-cs-archive",
  siteDescription: "단계별 애니메이션으로 CS 개념을 공부하는 개인 학습 아카이브",
  menu: { label: "주 메뉴", home: "홈", guide: "사용법", toc: "목차", otherLanguage: "English" },
  nav: {
    title: "목차",
    treeLabel: "레슨 목차",
    collapse: "접기",
    expand: "펼치기",
    planned: "준비 중",
    resize: "목차 너비 조절",
    resizeHint: "끌어서 목차 너비 조절, 두 번 누르면 처음 너비",
  },
  search: {
    label: "목차 검색",
    placeholder: "검색 (예: OSI 7계층)",
    hint: "/ 키로 검색, 위아래 화살표로 결과 이동",
    loading: "검색 목록을 받는 중입니다.",
    failed: "검색 목록을 받지 못했습니다. 잠시 뒤 다시 입력해 보세요.",
    noResults: "검색 결과가 없습니다. 다른 낱말로 찾아 보세요.",
    count: (n: number) => `검색 결과 ${n}개`,
    section: "절",
    page: "레슨 목록",
    keyword: "키워드",
    summary: "요약",
  },
  status: {
    ready: "준비",
    lessons: (published: number, planned: number) =>
      planned > 0 ? `레슨 ${published}개, 준비 중 ${planned}개` : `레슨 ${published}개`,
    copyright: "© 2026 이성현 (SeongHyun Lee)",
  },
  home: {
    title: "CS 학습 아카이브",
    lead: "개념을 글로 읽고, 단계별 애니메이션으로 값이 어떻게 바뀌는지 한 단계씩 넘겨 보며, 퀴즈로 확인합니다.",
    topic: "주제",
    unit: "단원",
    lesson: "레슨",
    state: "상태",
    published: "공개",
    planned: "준비 중",
  },
  lesson: { prev: "이전 레슨", next: "다음 레슨", nav: "레슨 이동", toc: "이 페이지" },
  crumbs: { label: "현재 위치" },
  section: {
    count: (published: number, planned: number) =>
      planned > 0
        ? `레슨 ${published + planned}개: 공개 ${published}개, 준비 중 ${planned}개`
        : `레슨 ${published}개`,
  },
  notFound: {
    title: "페이지를 찾을 수 없습니다",
    lead: "주소가 바뀌었거나 아직 준비 중인 레슨입니다. 목차에서 다시 골라 주세요.",
    home: "홈으로",
  },
  broken: {
    title: "화면을 불러오지 못했습니다",
    lead: "새 버전이 막 올라왔거나 네트워크가 잠깐 끊긴 것일 수 있습니다. 보통은 몇 초 안에 저절로 다시 열립니다. 그대로라면 새로고침을 눌러 주세요.",
    reload: "새로고침",
    home: "홈으로",
  },
  player: {
    controls: "재생 조작",
    first: "처음으로",
    firstKey: "처음으로 (Home)",
    prev: "이전 단계",
    prevKey: "이전 단계 (왼쪽 화살표)",
    next: "다음 단계",
    nextKey: "다음 단계 (오른쪽 화살표)",
    play: "재생",
    pause: "일시정지",
    playKey: "재생 (스페이스바)",
    pauseKey: "일시정지 (스페이스바)",
    seek: "진행 위치",
    speed: "재생 속도",
    speedOption: (speed: number) => `${speed}배속`,
    playing: "재생 중",
    end: "끝",
    stopped: "정지",
    step: (index: number, last: number) => `단계 ${index} / ${last}`,
    openStep: (index: number) => `재생기에서 보기 (${index}단계)`,
    code: "코드",
    input: "입력",
    inputSelect: "입력 선택",
    scenario: "시나리오",
    keys: "스페이스바 재생, 좌우 화살표 한 단계, Home 처음",
    copyLink: "이 단계 주소 복사",
    linkCopied: "주소 복사함",
    linkInBar: "주소 표시줄에 넣음",
    fullscreen: "전체 화면",
    fullscreenKey: "전체 화면 (F)",
    exitFullscreen: "전체 화면 끝내기",
    exitFullscreenKey: "전체 화면 끝내기 (F, Esc)",
  },
  quiz: {
    title: "확인 퀴즈",
    question: (n: number, total: number) => `문제 ${n} / ${total}`,
    correct: "맞았습니다.",
    wrong: (answer: string) => `틀렸습니다. 정답은 ${answer} 입니다.`,
    score: (right: number, answered: number, total: number) =>
      `맞힌 문제 ${right}개, 푼 문제 ${answered} / ${total}`,
    retry: "다시 풀기",
  },
};

export type Messages = typeof ko;

const en: Messages = {
  siteName: "sh-cs-archive",
  siteDescription: "A personal archive for studying CS concepts with step-by-step animations",
  menu: {
    label: "Main menu",
    home: "Home",
    guide: "Guide",
    toc: "Contents",
    otherLanguage: "한국어",
  },
  nav: {
    title: "Contents",
    treeLabel: "Lesson contents",
    collapse: "Collapse",
    expand: "Expand",
    planned: "Coming soon",
    resize: "Resize contents",
    resizeHint: "Drag to resize the contents, double-click to reset",
  },
  search: {
    label: "Search contents",
    placeholder: "Search (e.g. OSI 7 layers)",
    hint: "Press / to search, arrow keys to move between results",
    loading: "Loading the search list.",
    failed: "The search list could not be loaded. Type again in a moment.",
    noResults: "No results. Try another word.",
    count: (n: number) => `${n} result${n === 1 ? "" : "s"}`,
    section: "Section",
    page: "Lesson list",
    keyword: "Keyword",
    summary: "Summary",
  },
  status: {
    ready: "Ready",
    lessons: (published: number, planned: number) =>
      `${published} lesson${published === 1 ? "" : "s"}` +
      (planned > 0 ? `, ${planned} coming soon` : ""),
    copyright: "© 2026 SeongHyun Lee",
  },
  home: {
    title: "CS Study Archive",
    lead: "Read a concept, step through an animation to watch the values change, then check yourself with a quiz.",
    topic: "Topic",
    unit: "Unit",
    lesson: "Lesson",
    state: "Status",
    published: "Available",
    planned: "Coming soon",
  },
  lesson: {
    prev: "Previous lesson",
    next: "Next lesson",
    nav: "Lesson navigation",
    toc: "On this page",
  },
  crumbs: { label: "You are here" },
  section: {
    count: (published: number, planned: number) => {
      const total = published + planned;
      const head = `${total} lesson${total === 1 ? "" : "s"}`;
      return planned > 0 ? `${head}: ${published} available, ${planned} coming soon` : head;
    },
  },
  notFound: {
    title: "Page not found",
    lead: "The address may have changed, or the lesson is not ready yet. Pick one from the contents.",
    home: "Go home",
  },
  broken: {
    title: "This page could not be loaded",
    lead: "A new version may have just gone up, or the network may have dropped for a moment. The page usually opens again by itself within a few seconds. If it does not, reload it.",
    reload: "Reload",
    home: "Go home",
  },
  player: {
    controls: "Playback controls",
    first: "First step",
    firstKey: "First step (Home)",
    prev: "Previous step",
    prevKey: "Previous step (Left arrow)",
    next: "Next step",
    nextKey: "Next step (Right arrow)",
    play: "Play",
    pause: "Pause",
    playKey: "Play (Space)",
    pauseKey: "Pause (Space)",
    seek: "Position",
    speed: "Playback speed",
    speedOption: (speed: number) => `${speed}x`,
    playing: "Playing",
    end: "End",
    stopped: "Stopped",
    step: (index: number, last: number) => `Step ${index} / ${last}`,
    openStep: (index: number) => `Open in the player (step ${index})`,
    code: "Code",
    input: "Input",
    inputSelect: "Choose input",
    scenario: "Scenario",
    keys: "Space plays, Left and Right arrows step, Home goes to the start",
    copyLink: "Copy link to this step",
    linkCopied: "Link copied",
    linkInBar: "Link in the address bar",
    fullscreen: "Full screen",
    fullscreenKey: "Full screen (F)",
    exitFullscreen: "Exit full screen",
    exitFullscreenKey: "Exit full screen (F, Esc)",
  },
  quiz: {
    title: "Check quiz",
    question: (n: number, total: number) => `Question ${n} / ${total}`,
    correct: "Correct.",
    wrong: (answer: string) => `Not quite. The answer is ${answer}.`,
    score: (right: number, answered: number, total: number) =>
      `${right} correct, ${answered} / ${total} answered`,
    retry: "Try again",
  },
};

export const MESSAGES: Record<Locale, Messages> = { ko, en };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
