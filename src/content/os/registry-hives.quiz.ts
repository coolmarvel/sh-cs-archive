import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_HIVES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "계정이 여럿인 컴퓨터에서 HKU 를 열었더니 kim 의 가지가 없다. 가장 그럴듯한 까닭은?",
      en: "On a computer with several accounts, HKU has no branch for kim. What is the most likely reason?",
    },
    choices: [
      { ko: "kim 은 설정을 바꾼 적이 없다", en: "kim has never changed a setting" },
      {
        ko: "kim 이 로그인해 있지 않아 하이브가 붙지 않았다",
        en: "kim is not logged on, so the hive is not attached",
      },
      { ko: "kim 의 설정은 HKLM 에 있다", en: "The settings of kim are in HKLM" },
      { ko: "HKU 에는 늘 한 사람만 보인다", en: "HKU always shows only one person" },
    ],
    answer: 1,
    explanation: {
      ko: "사람의 하이브는 로그인할 때 붙는다. 파일은 디스크에 있어도 나무에는 가지가 없다.",
      en: "The hive of a person is attached at logon. The file is on the disk, but the tree has no branch.",
    },
  },
  {
    prompt: {
      ko: "HKCU\\Software\\App 에 적은 값은 어느 파일에 들어갈까?",
      en: "Which file does a value written into HKCU\\Software\\App go to?",
    },
    choices: [
      { ko: "System32\\config 의 SOFTWARE", en: "SOFTWARE in System32\\config" },
      { ko: "System32\\config 의 SYSTEM", en: "SYSTEM in System32\\config" },
      { ko: "내 폴더의 UsrClass.dat", en: "UsrClass.dat in my folder" },
      { ko: "내 폴더의 NTUSER.DAT", en: "NTUSER.DAT in my folder" },
    ],
    answer: 3,
    explanation: {
      ko: "HKCU 는 HKU 안의 내 가지이고 그 파일이 NTUSER.DAT 이다. UsrClass.dat 에는 Software\\Classes 만 들어간다.",
      en: "HKCU is my branch in HKU, and its file is NTUSER.DAT. Only Software\\Classes goes into UsrClass.dat.",
    },
  },
  {
    prompt: {
      ko: "HKLM\\HARDWARE 의 내용은 어디에 저장되어 있을까?",
      en: "Where are the contents of HKLM\\HARDWARE stored?",
    },
    choices: [
      {
        ko: "파일이 없다. 윈도우가 시작하면서 메모리에 만든다",
        en: "In no file. Windows builds them in memory while it starts",
      },
      { ko: "System32\\config 의 HARDWARE 파일", en: "In a file HARDWARE in System32\\config" },
      { ko: "SYSTEM 파일의 뒷부분", en: "In the last part of the file SYSTEM" },
      { ko: "장치마다 따로 있는 파일", en: "In a separate file for each device" },
    ],
    answer: 0,
    explanation: {
      ko: "hivelist 에도 HARDWARE 의 파일 칸은 비어 있다. 그래서 하이브 파일을 백업해도 들어 있지 않다.",
      en: "In hivelist the file of HARDWARE is empty. That is why a backup of the hive files does not contain it.",
    },
  },
  {
    prompt: {
      ko: "값을 바꾸자마자 다른 프로그램이 읽었다. 디스크의 파일에는 아직 적히지 않았을 수 있다. 무엇을 읽게 될까?",
      en: "A value was changed, and another program reads it right away. The file on the disk may not have it yet. What does the program get?",
    },
    choices: [
      { ko: "바꾸기 전의 값", en: "The value from before the change" },
      {
        ko: "파일에 적힐 때까지 기다리다 받은 값",
        en: "The value, after waiting until it is in the file",
      },
      { ko: "새 값", en: "The new value" },
      { ko: "값이 없다는 오류", en: "An error saying that there is no value" },
    ],
    answer: 2,
    explanation: {
      ko: "붙어 있는 하이브는 메모리에서 읽고 쓴다. 바뀐 것은 바로 보이고, 파일에는 조금 뒤에 적힌다.",
      en: "An attached hive is read and written in memory. A change is visible at once and reaches the file a little later.",
    },
  },
];
