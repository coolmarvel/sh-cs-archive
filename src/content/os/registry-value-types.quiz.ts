import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_VALUE_TYPES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "스크립트가 reg query 에 보이는 Path 의 글자 그대로에 폴더 하나를 더해 REG_SZ 로 저장했다. 다시 로그인하면 %SystemRoot%\\system32 는 어떻게 될까?",
      en: "A script takes the text of Path exactly as reg query shows it, adds one folder and saves it as REG_SZ. What happens to %SystemRoot%\\system32 after the next logon?",
    },
    choices: [
      { ko: "레지스트리가 알아서 펼친다", en: "The registry expands it by itself" },
      { ko: "저장할 때 이미 오류가 났다", en: "Saving it has already failed" },
      {
        ko: "글자 그대로 남아 폴더를 찾지 못한다",
        en: "It stays as it is, and the folder is not found",
      },
      { ko: "Path 가 통째로 사라진다", en: "The whole Path disappears" },
    ],
    answer: 2,
    explanation: {
      ko: "펼치라는 꼬리표인 REG_EXPAND_SZ 가 사라졌으니 아무도 % 를 펼치지 않는다. 저장은 말없이 된다.",
      en: "REG_EXPAND_SZ, the label that asks for expansion, is gone, so nobody expands the % signs. Saving works without a word.",
    },
  },
  {
    prompt: {
      ko: ".reg 파일에 dword:00000020 이라고 적어 가져왔다. 들어간 수는?",
      en: "A .reg file with dword:00000020 was imported. Which number was stored?",
    },
    choices: [
      { ko: "32", en: "32" },
      { ko: "20", en: "20" },
      { ko: "14", en: "14" },
      { ko: "2", en: "2" },
    ],
    answer: 0,
    explanation: {
      ko: "dword: 뒤는 늘 16진수다. 16진수 20 은 32 다. 20 을 넣으려면 dword:00000014 라고 적는다.",
      en: "What follows dword: is always hexadecimal, and 20 in hexadecimal is 32. To store 20, write dword:00000014.",
    },
  },
  {
    prompt: {
      ko: "reg query 로는 %USERPROFILE%\\bin 이 보이고 PowerShell 의 Get-ItemProperty 로는 C:\\Users\\sh\\bin 이 보인다. 까닭은?",
      en: "reg query shows %USERPROFILE%\\bin, and Get-ItemProperty in PowerShell shows C:\\Users\\sh\\bin. Why?",
    },
    choices: [
      { ko: "값이 두 개 있다", en: "There are two values" },
      {
        ko: "Get-ItemProperty 가 읽으면서 펼친다",
        en: "Get-ItemProperty expands it while reading",
      },
      { ko: "PowerShell 이 값을 고쳐 저장했다", en: "PowerShell has changed the stored value" },
      { ko: "reg query 가 옛 값을 보여 준다", en: "reg query shows an old value" },
    ],
    answer: 1,
    explanation: {
      ko: "저장된 글자는 하나다. reg query 는 그대로, Get-ItemProperty 는 펼쳐서 보여 준다.",
      en: "Only one text is stored. reg query shows it as it is, Get-ItemProperty expands it.",
    },
  },
  {
    prompt: {
      ko: "REG_DWORD 값인데 데이터가 2바이트뿐이다. 맞는 설명은?",
      en: "A REG_DWORD value has only 2 bytes of data. Which explanation is right?",
    },
    choices: [
      { ko: "그런 값은 있을 수 없다", en: "Such a value cannot exist" },
      { ko: "레지스트리가 2바이트를 잘라 냈다", en: "The registry cut off 2 bytes" },
      { ko: "작은 수는 2바이트로 줄여 저장된다", en: "Small numbers are shortened to 2 bytes" },
      {
        ko: "적은 프로그램이 그렇게 넣었고 레지스트리는 보지 않았다",
        en: "A program stored it that way, and the registry did not look",
      },
    ],
    answer: 3,
    explanation: {
      ko: "레지스트리는 종류와 데이터가 맞는지 확인하지 않는다. 그래서 읽는 쪽이 길이까지 확인한다.",
      en: "The registry does not check whether type and data fit. That is why the reader checks the length as well.",
    },
  },
];
