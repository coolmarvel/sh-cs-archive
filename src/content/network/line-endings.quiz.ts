// "줄의 끝을 적는 두 가지 방법" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LINE_ENDINGS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`ab` 와 `cd` 두 줄을 적은 파일이 8바이트다. 두 줄 모두 줄 끝까지 적혀 있다. 줄 끝은 무엇인가?",
      en: "A file holds two lines, `ab` and `cd`, both with their line endings, and it is 8 bytes long. What are the endings?",
    },
    choices: [
      { ko: "LF", en: "LF" },
      { ko: "CR", en: "CR" },
      { ko: "첫 줄은 LF, 둘째 줄은 CRLF", en: "LF on the first line and CRLF on the second" },
      { ko: "CRLF", en: "CRLF" },
    ],
    answer: 3,
    explanation: {
      ko: "글자가 4바이트이니 줄 끝에 4바이트, 한 줄에 2바이트씩입니다. LF 나 CR 하나씩이면 모두 6바이트, 둘을 섞으면 7바이트입니다.",
      en: "The letters take 4 bytes, so the endings take 4, two on each line. With a single LF or CR each it would be 6 bytes, and with one of each kind 7.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 `./run.sh` 를 실행했더니 `/bin/sh^M: bad interpreter: No such file or directory` 가 나왔다. `/bin/sh` 는 분명히 있다. 까닭은 무엇인가?",
      en: "On Linux, `./run.sh` fails with `/bin/sh^M: bad interpreter: No such file or directory`, although `/bin/sh` is certainly there. Why?",
    },
    choices: [
      { ko: "`run.sh` 에 실행 권한이 없다", en: "`run.sh` is not marked as executable" },
      {
        ko: "커널이 `0D` 까지 붙은 이름의 파일을 찾으려 했다",
        en: "The kernel looked for a file whose name includes a `0D`",
      },
      { ko: "`run.sh` 가 지금 폴더에 없다", en: "`run.sh` is not in the current folder" },
      { ko: "`/bin/sh` 가 윈도우용 프로그램이다", en: "`/bin/sh` is a program for Windows" },
    ],
    answer: 1,
    explanation: {
      ko: "커널은 첫 줄을 `0A` 앞까지 읽으므로 CRLF 파일에서는 이름 끝에 `0D`(`^M`)가 붙습니다. 그런 이름의 파일은 없습니다. 실행 권한이 없으면 `Permission denied` 가 나옵니다.",
      en: "The kernel reads the first line up to the `0A`, so in a CRLF file the name ends with a `0D` (`^M`), and no file has that name. A missing execute permission gives `Permission denied` instead.",
    },
  },
  {
    prompt: {
      ko: "저장소에 LF 로 들어 있는 `run.sh` 를, 누가 어떤 설정으로 받아도 LF 로 꺼내게 하려면 어떻게 하나?",
      en: "`run.sh` is stored in the repository with LF. How do you make it come out with LF for everybody, whatever their settings?",
    },
    choices: [
      {
        ko: "`.gitattributes` 에 `*.sh text eol=lf` 를 적어 커밋한다",
        en: "Commit a `.gitattributes` that says `*.sh text eol=lf`",
      },
      {
        ko: "내 컴퓨터의 `core.autocrlf` 를 `true` 로 바꾼다",
        en: "Set `core.autocrlf` to `true` on your own computer",
      },
      { ko: "`run.sh` 의 이름을 바꾼다", en: "Rename `run.sh`" },
      {
        ko: "커밋할 때 `git diff --ignore-cr-at-eol` 을 쓴다",
        en: "Use `git diff --ignore-cr-at-eol` when committing",
      },
    ],
    answer: 0,
    explanation: {
      ko: "`.gitattributes` 는 저장소에 들어 있어 받는 모두에게 똑같이 통하고, 컴퓨터마다의 `core.autocrlf` 보다 앞섭니다. `core.autocrlf` 는 그 컴퓨터에서만 통하고, `true` 이면 꺼낼 때 오히려 CRLF 가 됩니다.",
      en: "`.gitattributes` lives in the repository, so it applies to everyone who gets it, and it comes before each computer's `core.autocrlf`. That setting affects one computer only, and `true` would turn the file into CRLF on the way out.",
    },
  },
  {
    prompt: {
      ko: "세 줄을 적었는데 `wc -l` 은 2 라고 답했다. 파일의 줄 끝은 모두 LF 다. 까닭은 무엇인가?",
      en: "You wrote three lines, but `wc -l` says 2. All the line endings in the file are LF. Why?",
    },
    choices: [
      { ko: "첫 줄이 비어 있다", en: "The first line is empty" },
      { ko: "`wc -l` 은 0부터 센다", en: "`wc -l` counts from 0" },
      { ko: "마지막 줄 뒤에 LF 가 없다", en: "There is no LF after the last line" },
      { ko: "파일에 `0D` 가 섞여 있다", en: "The file has some `0D` bytes in it" },
    ],
    answer: 2,
    explanation: {
      ko: "`wc -l` 은 LF 의 수를 셉니다. 마지막 줄이 LF 없이 끝나면 그 줄은 세지 않습니다. 빈 줄도 LF 가 있으면 한 줄로 셉니다.",
      en: "`wc -l` counts LFs. If the last line ends without one, that line isn't counted. An empty line does count as long as it has its LF.",
    },
  },
];
