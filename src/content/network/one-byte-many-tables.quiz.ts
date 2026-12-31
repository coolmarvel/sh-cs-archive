// "같은 바이트, 나라마다 다른 글자" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_BYTE_MANY_TABLES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 바이트 표로 적은 글에서 바이트 `C7` 을 만났다. 무슨 글자인지 알려면 무엇이 더 필요한가?",
      en: "A text written with a one-byte table contains the byte `C7`. What else do you need to know which letter it is?",
    },
    choices: [
      { ko: "파일의 크기", en: "The size of the file" },
      { ko: "적을 때 쓴 표의 이름", en: "The name of the table it was written with" },
      { ko: "바로 앞의 바이트", en: "The byte just before it" },
      { ko: "읽는 컴퓨터의 운영체제", en: "The reader's operating system" },
    ],
    answer: 1,
    explanation: {
      ko: "뒤의 절반은 표마다 다른 글자입니다. 한 바이트 표에서는 바이트 하나가 글자 하나라서 앞의 바이트는 상관이 없습니다.",
      en: "The second half holds different letters in each table. In a one-byte table each byte is one letter, so the byte before it doesn't matter.",
    },
  },
  {
    prompt: {
      ko: "영어로만 적은 파일을 ISO 8859-5 로 저장했다. ISO 8859-1 로 열어도 멀쩡한 까닭은?",
      en: "A file with only English in it was saved with ISO 8859-5. Why does it look fine when opened with ISO 8859-1?",
    },
    choices: [
      {
        ko: "프로그램이 표를 알아내서 바꿔 읽는다",
        en: "The program works out the table and converts it",
      },
      { ko: "파일에 표의 이름이 적혀 있다", en: "The table's name is written in the file" },
      { ko: "영어는 표 없이 저장된다", en: "English is stored without any table" },
      {
        ko: "두 표의 앞 절반이 모두 ASCII 와 같다",
        en: "The first half of both tables is the same as ASCII",
      },
    ],
    answer: 3,
    explanation: {
      ko: "영문자와 숫자는 모두 `7F` 까지의 번호라서 두 표에서 같습니다. 러시아 글자가 하나라도 있었다면 그 글자는 깨져 보입니다.",
      en: "Latin letters and digits all have numbers up to `7F`, which are the same in both tables. One Russian letter in the file would have looked broken.",
    },
  },
  {
    prompt: {
      ko: "windows-1251 로 적은 러시아어 파일을 KOI8-R 로 읽었다. 무슨 일이 일어나나?",
      en: "A Russian file written with windows-1251 is read as KOI8-R. What happens?",
    },
    choices: [
      { ko: "오류 없이 다른 글자가 나온다", en: "Different letters come out, with no error" },
      { ko: "표가 다르다는 오류가 난다", en: "An error says that the table is different" },
      { ko: "러시아 글자가 모두 사라진다", en: "All the Russian letters disappear" },
      {
        ko: "둘 다 러시아 글자의 표라서 그대로 읽힌다",
        en: "Both are Russian tables, so it reads correctly",
      },
    ],
    answer: 0,
    explanation: {
      ko: "두 표는 같은 글자를 다른 자리에 놓았습니다. KOI8-R 에는 모든 바이트에 글자가 있으니 무엇이든 나오고, 프로그램은 틀린 줄 모릅니다.",
      en: "The two tables put the same letters in different places. KOI8-R has a character for every byte, so something always comes out and the program can't tell that it is wrong.",
    },
  },
  {
    prompt: {
      ko: "`я` 가 든 글을 ISO 8859-1 로 저장했더니 그 자리가 `?` 로 적혔다. 나중에 되살리려면?",
      en: "A text with `я` was saved with ISO 8859-1, and `?` was written in its place. How can it be recovered later?",
    },
    choices: [
      { ko: "ISO 8859-5 로 다시 연다", en: "Open it again with ISO 8859-5" },
      { ko: "UTF-8 로 다시 연다", en: "Open it again as UTF-8" },
      { ko: "그 파일만으로는 되살릴 수 없다", en: "It can't be recovered from that file alone" },
      { ko: "맨 앞 비트를 지우고 읽는다", en: "Clear the first bit of each byte and read it" },
    ],
    answer: 2,
    explanation: {
      ko: "저장할 때 진짜 물음표(`3F`)로 바뀌었습니다. 다른 글자로 보일 뿐이라면 바이트가 남아 있지만, 이 파일에는 원래 글자의 흔적이 없습니다.",
      en: "It became a real question mark (`3F`) when it was saved. If it only showed as other letters the bytes would still be there, but this file keeps no trace of the original letter.",
    },
  },
];
