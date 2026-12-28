import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_CLASSES_ROOT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HKCR 은 어디에 저장될까?",
      en: "Where is HKCR stored?",
    },
    choices: [
      { ko: "HKLM 과 HKCU 옆에 따로 선 나무에", en: "In a tree of its own next to HKLM and HKCU" },
      {
        ko: "제 자리가 없다. 두 Classes 를 겹쳐 보여 줄 뿐이다",
        en: "It has no place of its own: it shows the two Classes keys laid over each other",
      },
      { ko: "HKCU 에만 있다", en: "Only in HKCU" },
      { ko: "로그인할 때 HKLM 에서 베껴 온다", en: "It is copied from HKLM at logon" },
    ],
    answer: 1,
    explanation: {
      ko: "HKLM\\SOFTWARE\\Classes 위에 HKCU\\Software\\Classes 를 겹쳐 본 화면이다.",
      en: "It is a view of HKCU\\Software\\Classes laid over HKLM\\SOFTWARE\\Classes.",
    },
  },
  {
    prompt: {
      ko: "모두의 쪽 .abc 에 기본값과 Content Type 이 있다. 내 쪽 .abc 에는 기본값만 적었다. HKCR\\.abc 에 보이는 것은?",
      en: "The key .abc for everybody has a default value and Content Type. My key .abc has only a default value. What does HKCR\\.abc show?",
    },
    choices: [
      { ko: "내 기본값만", en: "Only my default value" },
      {
        ko: "모두의 기본값과 모두의 Content Type",
        en: "The default value and Content Type for everybody",
      },
      { ko: "기본값 둘과 Content Type", en: "Two default values and Content Type" },
      {
        ko: "내 기본값과 모두의 Content Type",
        en: "My default value and the Content Type for everybody",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이름이 같은 값만 가려진다. 내 쪽에 없는 이름은 모두의 것이 비친다.",
      en: "Only a value with the same name is covered. Names my side does not have show through.",
    },
  },
  {
    prompt: {
      ko: "보통 권한으로 HKCR\\.new 키를 만들려다 거부되었다. 나에게만 필요한 키다. 어떻게 할까?",
      en: "With ordinary rights, making the key HKCR\\.new was refused. Only I need the key. What now?",
    },
    choices: [
      {
        ko: "HKCU\\Software\\Classes\\.new 를 만든다",
        en: "Make HKCU\\Software\\Classes\\.new",
      },
      { ko: "로그아웃했다가 다시 한다", en: "Log off and try again" },
      {
        ko: "HKLM\\SOFTWARE\\Classes\\.new 를 만든다",
        en: "Make HKLM\\SOFTWARE\\Classes\\.new",
      },
      { ko: "값부터 적고 나서 키를 만든다", en: "Write the value first, then make the key" },
    ],
    answer: 0,
    explanation: {
      ko: "HKCR 에 만드는 새 키는 모두의 쪽으로 간다. 내 쪽의 이름을 직접 대면 내 권한으로 되고 HKCR 에도 보인다.",
      en: "A new key in HKCR goes to the side for everybody. Naming my own side works with my own rights, and the key shows up in HKCR as well.",
    },
  },
  {
    prompt: {
      ko: "관리자가 모두를 위해 HKCR\\.abc 의 기본값을 고쳤다. 오류는 없었는데 다른 사용자에게는 그대로다. 까닭은?",
      en: "An administrator changed the default value of HKCR\\.abc for everybody. There was no error, but nothing changed for the other users. Why?",
    },
    choices: [
      { ko: "HKCR 은 읽기만 되는 키다", en: "HKCR is read-only" },
      { ko: "다른 사용자는 HKCR 을 볼 수 없다", en: "Other users cannot see HKCR" },
      {
        ko: "관리자의 HKCU 에 같은 키가 있어 그쪽에 적혔다",
        en: "The administrator's own HKCU has that key, so the value was written there",
      },
      { ko: "컴퓨터를 다시 켜야 적힌다", en: "It is written only after a restart" },
    ],
    answer: 2,
    explanation: {
      ko: "내 쪽에도 있는 키라면 HKCR 에 적은 값은 내 쪽으로 간다. 모두를 위한 것은 HKLM\\SOFTWARE\\Classes 에 적는다.",
      en: "If my side has the key too, a value written through HKCR goes to my side. Settings for everybody belong in HKLM\\SOFTWARE\\Classes.",
    },
  },
];
