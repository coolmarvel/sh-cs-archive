import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_VIEWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "32비트 설치 프로그램이 HKLM\\SOFTWARE\\App 에 폴더를 적었다고 한다. 명령 프롬프트에서 reg query HKLM\\SOFTWARE\\App 을 치니 그런 키가 없다. 먼저 해 볼 것은?",
      en: "A 32-bit setup program says it wrote its folder into HKLM\\SOFTWARE\\App. In the command prompt, reg query HKLM\\SOFTWARE\\App finds no such key. What should you try first?",
    },
    choices: [
      { ko: "컴퓨터를 다시 켠다", en: "Restart the computer" },
      { ko: "프로그램을 다시 설치한다", en: "Install the program again" },
      { ko: "같은 명령의 끝에 /reg:32 를 붙인다", en: "Add /reg:32 to the same command" },
      {
        ko: "같은 명령을 관리자 권한으로 친다",
        en: "Run the same command as administrator",
      },
    ],
    answer: 2,
    explanation: {
      ko: "명령 프롬프트의 reg 는 64비트라 이름 그대로의 자리를 본다. 32비트 프로그램이 적은 것은 WOW6432Node 안에 있다.",
      en: "The reg of the command prompt is a 64-bit program and looks exactly where the name says. What a 32-bit program wrote is inside WOW6432Node.",
    },
  },
  {
    prompt: {
      ko: "32비트 프로그램이 HKLM\\SOFTWARE\\App 에 값을 적었다. 이 프로그램이 알고 있는 자리는?",
      en: "A 32-bit program wrote a value into HKLM\\SOFTWARE\\App. Where does the program think the value is?",
    },
    choices: [
      { ko: "HKLM\\SOFTWARE\\App", en: "HKLM\\SOFTWARE\\App" },
      { ko: "HKLM\\SOFTWARE\\WOW6432Node\\App", en: "HKLM\\SOFTWARE\\WOW6432Node\\App" },
      { ko: "HKCU\\Software\\App", en: "HKCU\\Software\\App" },
      { ko: "두 자리에 모두 적혔다고 안다", en: "It thinks both places were written" },
    ],
    answer: 0,
    explanation: {
      ko: "길은 윈도우가 돌린다. 프로그램에는 제가 부른 이름만 보인다.",
      en: "Windows does the redirecting. The program sees only the name it asked for.",
    },
  },
  {
    prompt: {
      ko: "32비트 프로그램과 64비트 프로그램이 같은 값을 보는 곳은?",
      en: "Where do a 32-bit and a 64-bit program see the same values?",
    },
    choices: [
      { ko: "HKLM\\SOFTWARE\\App", en: "HKLM\\SOFTWARE\\App" },
      {
        ko: "HKLM\\SOFTWARE\\Classes\\CLSID",
        en: "HKLM\\SOFTWARE\\Classes\\CLSID",
      },
      {
        ko: "설치 목록이 든 HKLM 의 Uninstall",
        en: "The key Uninstall in HKLM with the installed programs",
      },
      { ko: "HKCU\\Software\\App", en: "HKCU\\Software\\App" },
    ],
    answer: 3,
    explanation: {
      ko: "HKCU\\Software 는 하나뿐이다. 나머지 셋은 32비트 쪽이 WOW6432Node 아래에 따로 있다.",
      en: "HKCU\\Software exists once. The other three have a separate 32-bit side below WOW6432Node.",
    },
  },
  {
    prompt: {
      ko: "64비트 프로그램을 만드는데 32비트 프로그램이 적은 값을 읽어야 한다. 알맞은 방법은?",
      en: "You write a 64-bit program that has to read a value written by a 32-bit program. What is the right way?",
    },
    choices: [
      {
        ko: "경로에 WOW6432Node 를 적어 넣는다",
        en: "Put WOW6432Node into the path",
      },
      { ko: "키를 열 때 32비트 보기를 고른다", en: "Choose the 32-bit view when opening the key" },
      {
        ko: "그 값을 64비트 쪽에 미리 베껴 둔다",
        en: "Copy the value to the 64-bit side beforehand",
      },
      { ko: "64비트 프로그램에서는 읽을 수 없다", en: "A 64-bit program cannot read it" },
    ],
    answer: 1,
    explanation: {
      ko: "WOW6432Node 는 윈도우의 몫이라 바뀔 수 있다. 이름은 그대로 두고 보기를 고른다.",
      en: "WOW6432Node belongs to Windows and may change. Keep the name and choose the view.",
    },
  },
];
