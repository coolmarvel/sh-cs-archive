import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_ROOT_KEYS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "다섯 뿌리 키 가운데 따로 선 나무 둘은?",
      en: "Which two of the five root keys are trees of their own?",
    },
    choices: [
      { ko: "HKCU 와 HKLM", en: "HKCU and HKLM" },
      { ko: "HKCR 과 HKCC", en: "HKCR and HKCC" },
      { ko: "HKLM 과 HKU", en: "HKLM and HKU" },
      { ko: "HKU 와 HKCU", en: "HKU and HKCU" },
    ],
    answer: 2,
    explanation: {
      ko: "HKCU, HKCR, HKCC 는 HKLM 이나 HKU 안의 어딘가를 가리키는 이름이다.",
      en: "HKCU, HKCR and HKCC are names for places inside HKLM or HKU.",
    },
  },
  {
    prompt: {
      ko: "내 명령 창에서 HKCU 에 설정을 적었다. LocalSystem 계정으로 도는 서비스는 그 값을 찾지 못한다. 까닭은?",
      en: "A setting was written into HKCU in my command window. A service running as LocalSystem does not find it. Why?",
    },
    choices: [
      {
        ko: "서비스의 HKCU 는 LocalSystem 의 가지다",
        en: "The HKCU of the service is the branch of LocalSystem",
      },
      { ko: "서비스는 레지스트리를 읽을 수 없다", en: "Services cannot read the registry" },
      {
        ko: "HKCU 의 값은 다시 켜야 저장된다",
        en: "Values in HKCU are stored only after a restart",
      },
      {
        ko: "HKCU 의 값은 만든 프로그램만 본다",
        en: "Values in HKCU are visible only to the program that made them",
      },
    ],
    answer: 0,
    explanation: {
      ko: "HKCU 는 연 프로그램의 계정에 따라 다른 가지로 이어진다. 둘 다 봐야 하는 설정은 HKLM 에 적는다.",
      en: "HKCU leads to a different branch for each account. A setting that both must see belongs in HKLM.",
    },
  },
  {
    prompt: {
      ko: "HKU\\.DEFAULT 는 무엇일까?",
      en: "What is HKU\\.DEFAULT?",
    },
    choices: [
      { ko: "새 사용자에게 베껴 주는 틀", en: "The template copied for new users" },
      { ko: "마지막에 로그인한 사람의 가지", en: "The branch of whoever logged on last" },
      { ko: "모든 사용자에게 먼저 듣는 설정", en: "Settings that come first for every user" },
      { ko: "LocalSystem 계정의 가지", en: "The branch of the account LocalSystem" },
    ],
    answer: 3,
    explanation: {
      ko: "이름과 달리 S-1-5-18, 곧 LocalSystem 의 가지다. 새 사용자의 틀은 C:\\Users\\Default 의 NTUSER.DAT 이다.",
      en: "Despite its name it is the branch of S-1-5-18, that is LocalSystem. The template for new users is NTUSER.DAT in C:\\Users\\Default.",
    },
  },
  {
    prompt: {
      ko: "같은 설정이 HKCU 와 HKLM 에 다 있고 데이터가 다르다. 어느 쪽을 쓸지는 누가 정할까?",
      en: "The same setting exists in HKCU and in HKLM with different data. Who decides which one is used?",
    },
    choices: [
      { ko: "레지스트리. 늘 HKLM 이 이긴다", en: "The registry: HKLM always wins" },
      { ko: "그 설정을 읽는 프로그램", en: "The program that reads the setting" },
      { ko: "나중에 적은 쪽이 이긴다", en: "Whichever was written later wins" },
      { ko: "레지스트리 편집기의 설정", en: "A setting of the Registry Editor" },
    ],
    answer: 1,
    explanation: {
      ko: "레지스트리는 두 값을 따로 보관할 뿐이다. 두 곳을 읽고 어느 쪽을 쓸지 정하는 것은 프로그램이다.",
      en: "The registry merely keeps both values. The program reads the two places and decides.",
    },
  },
];
