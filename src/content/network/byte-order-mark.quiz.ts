// "글 맨 앞의 보이지 않는 BOM" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BYTE_ORDER_MARK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "글 파일의 처음 네 바이트가 `FF FE 48 00` 이다. 무엇으로 적은 글이고 첫 글자는 무엇인가?",
      en: "The first four bytes of a text file are `FF FE 48 00`. How was it written, and what is the first letter?",
    },
    choices: [
      { ko: "UTF-8, 첫 글자는 알 수 없다", en: "UTF-8, and the first letter can't be known" },
      {
        ko: "작은 쪽부터 적은 UTF-16, 첫 글자는 `H`(`U+0048`)",
        en: "UTF-16 with the little end first, and the letter is `H` (`U+0048`)",
      },
      {
        ko: "큰 쪽부터 적은 UTF-16, 첫 글자는 `U+4800`",
        en: "UTF-16 with the big end first, and the letter is `U+4800`",
      },
      { ko: "ASCII, 첫 글자는 `H`", en: "ASCII, and the letter is `H`" },
    ],
    answer: 1,
    explanation: {
      ko: "`FF FE` 는 작은 쪽부터 적었다는 표시입니다. 그 차례로 `48 00` 을 읽으면 `0048`, 곧 `H` 입니다.",
      en: "`FF FE` says the little end comes first. Read that way, `48 00` is `0048`, which is `H`.",
    },
  },
  {
    prompt: {
      ko: "리눅스의 bash 에서 스크립트를 실행하니 1번째 줄에서 `#!/bin/sh: No such file or directory` 라는 오류가 나고 나머지 줄은 돌아갔다. `/bin/sh` 는 멀쩡히 있다. 까닭은?",
      en: "In bash on Linux, a script reports `#!/bin/sh: No such file or directory` for line 1, and the other lines run. `/bin/sh` is there and fine. What is the cause?",
    },
    choices: [
      { ko: "줄 끝이 CRLF 다", en: "The lines end in CRLF" },
      { ko: "실행 권한이 없다", en: "The file isn't marked as executable" },
      { ko: "`/bin/sh` 의 경로가 틀렸다", en: "The path `/bin/sh` is wrong" },
      { ko: "`#!` 앞에 BOM 이 있다", en: "There is a BOM in front of `#!`" },
    ],
    answer: 3,
    explanation: {
      ko: "첫 줄이 주석이 아니라 명령으로 읽혔다는 것이 실마리입니다. 줄 끝이 CRLF 였다면 `#!` 은 알아보고 `/bin/sh^M` 을 찾다가 실패해 나머지 줄도 돌지 않습니다.",
      en: "The clue is that line 1 was read as a command, not a comment. With CRLF, `#!` would be recognized and the search for `/bin/sh^M` would fail, so the other lines wouldn't run either.",
    },
  },
  {
    prompt: {
      ko: "윈도우에서 저장한 UTF-8 CSV 의 첫 줄은 화면에 `id,name` 으로 보인다. 그런데 프로그램은 `name` 은 찾고 `id` 는 없다고 한다. 먼저 해 볼 일은?",
      en: "A UTF-8 CSV saved on Windows shows `id,name` as its first line. A program finds `name` but says there is no `id`. What do you try first?",
    },
    choices: [
      {
        ko: "파일의 처음 세 바이트를 16진수로 본다",
        en: "Look at the first three bytes of the file in hexadecimal",
      },
      { ko: "쉼표를 세미콜론으로 바꾼다", en: "Change the commas to semicolons" },
      { ko: "글꼴을 바꾼다", en: "Change the font" },
      { ko: "파일을 UTF-16 으로 바꿔 저장한다", en: "Save the file again as UTF-16" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 칸만 어긋나고 둘째 칸은 멀쩡하니 맨 앞에 보이지 않는 것이 붙었다고 의심할 만합니다. `head -c 3 파일 | xxd -p` 가 `efbbbf` 이면 BOM 입니다.",
      en: "Only the first column is off and the second is fine, so something invisible at the front is a good guess. If `head -c 3 file | xxd -p` gives `efbbbf`, it is a BOM.",
    },
  },
  {
    prompt: {
      ko: "서버가 다른 서버로 JSON 을 UTF-8 로 보낸다. 맨 앞에 BOM 을 붙여야 하나?",
      en: "A server sends JSON to another server in UTF-8. Should it put a BOM at the front?",
    },
    choices: [
      {
        ko: "붙인다. 없으면 바이트의 차례를 알 수 없다",
        en: "Yes. Without it the byte order is unknown",
      },
      { ko: "붙인다. 한글이 있을 때만 그렇다", en: "Yes, but only if there is Korean text" },
      {
        ko: "붙이지 않는다. 차례가 하나뿐이고 규격도 붙이지 말라고 한다",
        en: "No. There is only one order, and the standard says not to",
      },
      {
        ko: "붙이지 않는다. JSON 에는 유니코드 글자를 넣을 수 없다",
        en: "No. JSON can't contain Unicode characters",
      },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 8259 는 네트워크로 보내는 JSON 의 앞에 BOM 을 붙이지 말라고 정했습니다. 받는 쪽은 무시해도 되고 오류로 보아도 되어서, 붙이면 받는 프로그램에 따라 실패합니다.",
      en: "RFC 8259 says not to add a BOM to JSON sent over a network. A receiver may ignore it or treat it as an error, so adding one makes some receivers fail.",
    },
  },
];
