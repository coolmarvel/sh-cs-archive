// "펴는 차례" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const THE_ORDER_OF_EXPANSION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 폴더에서 `n` 의 값이 5이다. bash 에 `touch file{1..$n}.txt` 를 치면 무엇이 생기나?",
      en: "You are in an empty folder and `n` is 5. What does `touch file{1..$n}.txt` create in bash?",
    },
    choices: [
      {
        ko: "`file1.txt` 부터 `file5.txt` 까지 다섯",
        en: "Five files, `file1.txt` to `file5.txt`",
      },
      { ko: "이름이 `file{1..5}.txt` 인 파일 하나", en: "One file named `file{1..5}.txt`" },
      { ko: "이름이 `file{1..$n}.txt` 인 파일 하나", en: "One file named `file{1..$n}.txt`" },
      { ko: "오류가 나고 아무것도 생기지 않는다", en: "Nothing, only an error" },
    ],
    answer: 1,
    explanation: {
      ko: "중괄호를 펼 때 `$n` 은 수가 아니어서 그대로 남았습니다. 그다음에 값 5가 들어갔지만 중괄호를 펴는 차례는 지났으니, 그 글자가 그대로 이름이 됩니다.",
      en: "When braces were expanded, `$n` was not a number, so it was left alone. The value 5 went in after that, but the turn for braces had passed, so those very characters became the name.",
    },
  },
  {
    prompt: {
      ko: "변수 `cmd` 의 값이 `ls | wc -l` 이다. bash 에 `$cmd` 만 치면?",
      en: "The value of the variable `cmd` is `ls | wc -l`. What happens if you type just `$cmd` in bash?",
    },
    choices: [
      { ko: "폴더에 있는 것의 수가 찍힌다", en: "It prints how many things are in the folder" },
      { ko: "`ls | wc -l` 이라는 글이 찍힌다", en: "It prints the text `ls | wc -l`" },
      {
        ko: "이름이 `ls | wc -l` 인 명령을 찾다가 실패한다",
        en: "It fails looking for a command named `ls | wc -l`",
      },
      {
        ko: "`ls` 가 `|` 와 `wc` 라는 이름을 찾다가 실패한다",
        en: "`ls` fails looking for things named `|` and `wc`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "값은 빈칸에서 다시 끊기지만, `|` 를 파이프로 알아보는 일은 친 줄을 읽을 때 끝났습니다. 그래서 `ls` 가 `|`, `wc`, `-l` 을 인자로 받습니다.",
      en: "The value is cut again at spaces, but recognizing `|` as a pipe was over once the typed line had been read. So `ls` gets `|`, `wc` and `-l` as arguments.",
    },
  },
  {
    prompt: {
      ko: "폴더에 `my file.txt` 하나만 있다. `ls *.txt` 에서 이 이름이 둘로 나뉘지 않는 까닭은?",
      en: "A folder holds only `my file.txt`. Why does this name not split in two in `ls *.txt`?",
    },
    choices: [
      {
        ko: "별표는 끊는 차례가 모두 지난 뒤에 이름이 되기 때문",
        en: "The star turns into names after all the cutting is over",
      },
      {
        ko: "셸이 이름마다 따옴표를 붙여 `ls` 에 넘기기 때문",
        en: "The shell hands each name to `ls` with quotes around it",
      },
      {
        ko: "`ls` 가 나뉜 이름을 다시 이어 주기 때문",
        en: "`ls` joins the pieces of the name again",
      },
      {
        ko: "셸은 친 줄이 아니면 빈칸에서 끊지 않기 때문",
        en: "The shell never cuts at spaces outside the typed line",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이름은 다섯째 차례에 들어오고, 끊는 일은 첫째와 넷째 차례에 끝났습니다. 변수에서 온 값은 넷째 차례에 끊기므로 마지막 보기는 틀립니다.",
      en: "Names come in at the fifth stage, and the cutting was done at the first and the fourth. Values from variables are cut at the fourth, so the last choice is wrong.",
    },
  },
  {
    prompt: {
      ko: "변수 `name` 에 다른 사람이 적어 넣은 글이 들어 있다. 그 글에 든 명령이 돌아 버릴 수 있는 줄은?",
      en: "The variable `name` holds text that someone else wrote. Which line could end up running a command hidden in that text?",
    },
    choices: [
      { ko: "`echo $name`", en: "`echo $name`" },
      { ko: "`printf '%s\\n' \"$name\"`", en: "`printf '%s\\n' \"$name\"`" },
      { ko: '`eval "echo $name"`', en: '`eval "echo $name"`' },
      { ko: '`echo "$name"`', en: '`echo "$name"`' },
    ],
    answer: 2,
    explanation: {
      ko: "`eval` 은 값이 들어간 글을 첫 차례부터 다시 읽으니, 글에 든 `;` 뒤가 새 명령이 됩니다. 나머지는 값에 든 `;` 를 글자로만 다룹니다.",
      en: "`eval` reads the text again from the first stage, with the value already in it, so whatever follows a `;` becomes a new command. The others treat a `;` in the value as a plain character.",
    },
  },
];
