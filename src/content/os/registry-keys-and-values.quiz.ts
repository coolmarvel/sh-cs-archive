import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_KEYS_AND_VALUES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Mouse 키에 이름이 DoubleClickSpeed, 종류가 REG_SZ, 데이터가 500 인 값이 있다. 프로그램이 이 값을 읽을 때 대는 것은?",
      en: "The key Mouse holds a value with the name DoubleClickSpeed, the type REG_SZ and the data 500. What does a program give to read it?",
    },
    choices: [
      { ko: "키의 경로만", en: "Only the path of the key" },
      { ko: "키의 경로와 DoubleClickSpeed", en: "The path of the key and DoubleClickSpeed" },
      { ko: "DoubleClickSpeed 와 500", en: "DoubleClickSpeed and 500" },
      { ko: "REG_SZ 와 500", en: "REG_SZ and 500" },
    ],
    answer: 1,
    explanation: {
      ko: "값 하나는 키의 경로와 값의 이름으로 가리킨다. 종류와 데이터는 돌아오는 답이다.",
      en: "A value is addressed by the path of its key and its name. Type and data are the answer.",
    },
  },
  {
    prompt: {
      ko: "키 App 에 하위 키 Window 가 있다. App 에 이름이 Window 인 값을 만들면?",
      en: "The key App has a subkey Window. What happens if a value named Window is created in App?",
    },
    choices: [
      { ko: "이름이 겹쳐 오류가 난다", en: "It fails because the name is taken" },
      {
        ko: "하위 키가 지워지고 값이 생긴다",
        en: "The subkey is deleted and the value takes its place",
      },
      { ko: "값의 이름이 저절로 바뀐다", en: "The value is given another name" },
      { ko: "하위 키와 값이 함께 있다", en: "The subkey and the value exist side by side" },
    ],
    answer: 3,
    explanation: {
      ko: "하위 키와 값은 따로 찾는 것이라 이름이 같아도 부딪치지 않는다. 폴더와 파일은 그럴 수 없다.",
      en: "Subkeys and values are looked up apart, so equal names do not clash. A folder and a file cannot do that.",
    },
  },
  {
    prompt: {
      ko: "편집기의 목록 맨 위에 (기본값) 이라고 적힌 줄은 무엇일까?",
      en: "The first line of the list in the editor reads (Default). What is it?",
    },
    choices: [
      { ko: "이름이 없는 값", en: "The value without a name" },
      { ko: "처음 설치했을 때의 설정", en: "The setting as it was after installation" },
      { ko: "지울 수 없는 하위 키", en: "A subkey that cannot be deleted" },
      { ko: "모든 사용자에게 듣는 값", en: "A value that applies to every user" },
    ],
    answer: 0,
    explanation: {
      ko: "키마다 이름이 없는 값을 하나 둘 수 있고, 도구는 그것을 (기본값) 이라고 보여 준다. 처음 상태로 되돌린다는 뜻이 아니다.",
      en: "Every key may have one value without a name, and tools show it as (Default). It has nothing to do with restoring settings.",
    },
  },
  {
    prompt: {
      ko: "편집기로 값을 고쳤다. 켜 둔 프로그램은 전과 똑같이 움직인다. 먼저 해 볼 일은?",
      en: "A value was changed in the editor, but a running program behaves as before. What should be tried first?",
    },
    choices: [
      { ko: "값의 이름을 대문자로 바꾼다", en: "Write the name of the value in capitals" },
      { ko: "키를 지우고 다시 만든다", en: "Delete the key and create it again" },
      { ko: "그 프로그램을 껐다가 다시 켠다", en: "Close the program and start it again" },
      { ko: "같은 이름의 하위 키를 만든다", en: "Create a subkey of the same name" },
    ],
    answer: 2,
    explanation: {
      ko: "시작할 때 한 번만 읽는 프로그램은 다시 켜야 새 값을 안다. 대소문자는 가리지 않으니 이름을 바꿔도 같은 값이다.",
      en: "A program that reads its settings only at the start learns the new value when it is started again. Case does not matter in names.",
    },
  },
];
