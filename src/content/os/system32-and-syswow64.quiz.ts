import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEM32_AND_SYSWOW64_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "64비트 윈도우에서 32비트 시스템 파일이 든 폴더는?",
      en: "On 64-bit Windows, which folder holds the 32-bit system files?",
    },
    choices: [
      { ko: "C:\\Windows\\System32", en: "C:\\Windows\\System32" },
      { ko: "C:\\Windows\\System64", en: "C:\\Windows\\System64" },
      { ko: "C:\\Windows\\SysWOW64", en: "C:\\Windows\\SysWOW64" },
      { ko: "C:\\Windows\\Sysnative", en: "C:\\Windows\\Sysnative" },
    ],
    answer: 2,
    explanation: {
      ko: "System32 는 이름을 그대로 둔 채 안에 든 것이 64비트로 바뀌었고, 32비트용은 SysWOW64 로 갔다. 윈도우 64 위의 윈도우 32 로 읽는다.",
      en: "System32 kept its name while its contents became 64-bit, and the 32-bit files went into SysWOW64. Read it as Windows 32 on Windows 64.",
    },
  },
  {
    prompt: {
      ko: "탐색기로는 System32\\OpenSSH\\ssh.exe 가 보이는데, 어떤 프로그램은 그 경로에 파일이 없다고 한다. 가장 먼저 의심할 것은?",
      en: "File Explorer shows System32\\OpenSSH\\ssh.exe, yet a program says there is no file at that path. What do you suspect first?",
    },
    choices: [
      {
        ko: "프로그램이 32비트라 SysWOW64 를 보고 있다",
        en: "It is a 32-bit program looking in SysWOW64",
      },
      { ko: "디스크가 고장 났다", en: "The disk is broken" },
      { ko: "경로가 260자를 넘었다", en: "The path is longer than 260 characters" },
      { ko: "파일이 숨겨져 있다", en: "The file is hidden" },
    ],
    answer: 0,
    explanation: {
      ko: "리디렉터가 System32 를 SysWOW64 로 돌리는데 그 안에는 OpenSSH 폴더가 없다. 돌렸다는 말은 어디에도 나오지 않는다.",
      en: "The redirector turns System32 into SysWOW64, and there is no OpenSSH folder in it. Nothing tells you that the path was redirected.",
    },
  },
  {
    prompt: {
      ko: "32비트 프로그램에서 64비트 쪽 System32 의 파일을 불러야 한다. 어떻게 적나?",
      en: "A 32-bit program has to reach a file in the 64-bit System32. How do you write the path?",
    },
    choices: [
      {
        ko: "C:\\Windows\\System32 라고 적고 관리자로 실행한다",
        en: "C:\\Windows\\System32, run as administrator",
      },
      { ko: "C:\\Windows\\Sysnative 로 적는다", en: "C:\\Windows\\Sysnative" },
      { ko: "C:\\Windows\\SysWOW64 로 적는다", en: "C:\\Windows\\SysWOW64" },
      { ko: "방법이 없다", en: "There is no way" },
    ],
    answer: 1,
    explanation: {
      ko: "Sysnative 는 32비트 프로그램에만 통하는 별명이다. 관리자로 실행해도 프로그램은 32비트라서 길은 여전히 SysWOW64 로 돌려진다.",
      en: "Sysnative is an alias that works only for 32-bit programs. Running as administrator does not help: the program is still 32-bit and still redirected.",
    },
  },
  {
    prompt: {
      ko: "관리자 권한으로 띄운 32비트 편집기로 System32\\drivers\\etc\\hosts 를 고쳤다. 64비트 프로그램이 보는 파일은?",
      en: "In a 32-bit editor started as administrator you edit System32\\drivers\\etc\\hosts. Which file do 64-bit programs see?",
    },
    choices: [
      {
        ko: "고치기 전의 파일. SysWOW64 의 것이 고쳐졌다",
        en: "The old one; the copy in SysWOW64 was changed",
      },
      { ko: "아무 파일도 없다", en: "No file at all" },
      { ko: "다시 켜기 전까지는 옛 파일", en: "The old one until the next restart" },
      { ko: "고친 그 파일", en: "The file you edited" },
    ],
    answer: 3,
    explanation: {
      ko: "drivers\\etc 는 돌리지 않는 몇 안 되는 폴더 가운데 하나다. 두 프로그램이 같은 파일을 본다.",
      en: "drivers\\etc is one of the few folders that are not redirected, so both see the same file.",
    },
  },
];
