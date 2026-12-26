// "윈도우의 파일 이름 규칙" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_FILE_NAMES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "윈도우 10 에서 C:\\work\\NUL.txt 에 글을 썼더니 성공했다. 폴더에는?",
      en: "On Windows 10 writing to C:\\work\\NUL.txt succeeds. What is in the folder?",
    },
    choices: [
      { ko: "NUL.txt 가 있다", en: "NUL.txt" },
      { ko: "이름이 NUL 인 파일이 있다", en: "A file called NUL" },
      { ko: "새 파일이 없다. 쓴 것은 버려졌다", en: "No new file; what was written is gone" },
      { ko: "크기가 0 인 NUL.txt 가 있다", en: "An empty NUL.txt" },
    ],
    answer: 2,
    explanation: {
      ko: "NUL 은 쓴 것을 버리는 장치의 이름이다. 윈도우 10 은 확장자를 붙이고 폴더를 앞에 적어도 장치로 본다.",
      en: "NUL is the name of a device that throws away what is written. Windows 10 takes it for the device even with an extension and a folder in front.",
    },
  },
  {
    prompt: {
      ko: "프로그램이 이름 끝에 마침표가 있는 notes. 을 보통 방법으로 만들었다. 폴더에 생긴 것은?",
      en: "A program creates notes. with a dot at the end, in the ordinary way. What appears in the folder?",
    },
    choices: [
      { ko: "notes.", en: "notes." },
      { ko: "notes", en: "notes" },
      { ko: "notes.txt", en: "notes.txt" },
      { ko: "오류가 나서 아무것도 없다", en: "Nothing, there is an error" },
    ],
    answer: 1,
    explanation: {
      ko: "경로를 다듬을 때 맨 끝의 마침표와 공백이 잘린다. 오류가 아니라서 알아차리기 어렵다.",
      en: "Tidying the path cuts dots and spaces at the very end. It is not an error, which makes it easy to miss.",
    },
  },
  {
    prompt: {
      ko: "폴더에 report.txt 가 있다. 글을 쓰려고 REPORT.TXT 를 열면?",
      en: "The folder holds report.txt. What happens if you open REPORT.TXT for writing?",
    },
    choices: [
      { ko: "둘째 파일 REPORT.TXT 가 생긴다", en: "A second file, REPORT.TXT, appears" },
      {
        ko: "report.txt 가 열린다. 이름은 그대로다",
        en: "report.txt opens, and its name stays as it is",
      },
      { ko: "대문자는 쓸 수 없어 오류가 난다", en: "An error, because capitals are not allowed" },
      {
        ko: "report.txt 의 이름이 REPORT.TXT 로 바뀐다",
        en: "report.txt is renamed to REPORT.TXT",
      },
    ],
    answer: 1,
    explanation: {
      ko: "윈도우는 적은 모양을 기억하지만 견줄 때는 대소문자를 가리지 않는다. 새 파일인 줄 알고 쓰면 있던 내용을 덮는다.",
      en: "Windows remembers the shape you wrote but ignores case when comparing. Writing as if it were a new file overwrites what was there.",
    },
  },
  {
    prompt: {
      ko: "리눅스와 윈도우에서 함께 쓸 저장소에 넣어도 괜찮은 이름은?",
      en: "Which name is safe in a repository used on both Linux and Windows?",
    },
    choices: [
      { ko: "12:30.log", en: "12:30.log" },
      { ko: "con.txt", en: "con.txt" },
      { ko: ".temp-2026", en: ".temp-2026" },
      { ko: "what?.md", en: "what?.md" },
    ],
    answer: 2,
    explanation: {
      ko: "앞에 오는 마침표는 괜찮다. 콜론과 물음표는 쓸 수 없는 글자이고, CON 은 장치 이름이라 확장자를 붙여도 피한다.",
      en: "A dot at the front is fine. The colon and the question mark are forbidden, and CON is a device name to avoid even with an extension.",
    },
  },
];
