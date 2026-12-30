// "환경 변수: 태어날 때 한 번 베껴 받는 목록" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ENV_COPIED_TO_CHILD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "셸에서 `COLOR=blue` 를 치고, 다음 줄에 `./app` 을 띄웠다. `COLOR` 는 처음 쓰는 이름이다. 프로그램에서 `COLOR` 는?",
      en: "You type `COLOR=blue` in the shell and start `./app` on the next line. The name `COLOR` was never used before. What does the program see?",
    },
    choices: [
      { ko: "`blue` 다", en: "`blue`" },
      { ko: "없다. 셸만 아는 변수다", en: "Nothing. Only the shell knows it" },
      { ko: "이름은 있고 값이 비어 있다", en: "The name with an empty value" },
      { ko: "셸이 끝나야 보인다", en: "It appears when the shell ends" },
    ],
    answer: 1,
    explanation: {
      ko: "값을 정하기만 하면 셸 변수입니다. `export COLOR` 로 목록에 올려야 다음에 띄우는 프로그램이 받습니다.",
      en: "Setting a value only makes a shell variable. It has to be put on the list with `export COLOR` before the next program receives it.",
    },
  },
  {
    prompt: {
      ko: "`./setup.sh` 안에서 `export TOKEN=abc` 를 했다. 스크립트가 끝난 뒤 내 셸의 `TOKEN` 은? 처음에는 없었다.",
      en: "Inside `./setup.sh` there is `export TOKEN=abc`. After the script has ended, what is `TOKEN` in your shell? It did not exist before.",
    },
    choices: [
      {
        ko: "`abc` 다. export 했으니 어디서나 보인다",
        en: "`abc`, since export makes it visible everywhere",
      },
      { ko: "`abc` 다. 다만 새 창에는 없다", en: "`abc`, but not in a new window" },
      { ko: "빈 값으로 남는다", en: "It stays with an empty value" },
      {
        ko: "없다. 목록은 자식 쪽으로만 간다",
        en: "It does not exist. The list only travels toward children",
      },
    ],
    answer: 3,
    explanation: {
      ko: "스크립트를 돌린 것은 새로 뜬 셸입니다. export 는 그 셸의 자식에게 건넬 목록에 올릴 뿐이고, 부모인 내 셸로 돌아오는 길은 없습니다.",
      en: "A new shell ran the script. export only puts the variable on the list for that shell's own children, and there is no way back to your shell, its parent.",
    },
  },
  {
    prompt: {
      ko: '셸에 `MODE` 가 없을 때 `MODE=test ./run` 을 돌렸다. 끝난 뒤 `echo "[$MODE]"` 를 치면?',
      en: 'The shell has no `MODE`, and you run `MODE=test ./run`. When it has ended, what does `echo "[$MODE]"` print?',
    },
    choices: [
      { ko: "`[]`", en: "`[]`" },
      { ko: "`[test]`", en: "`[test]`" },
      { ko: "`[MODE]`", en: "`[MODE]`" },
      { ko: "`MODE` 가 없다는 오류", en: "An error saying `MODE` does not exist" },
    ],
    answer: 0,
    explanation: {
      ko: "명령 앞에 적은 값은 그 명령이 받을 목록에만 얹힙니다. 셸에는 생긴 적이 없으니 빈 값으로 펴집니다.",
      en: "A value written before a command is added only to the list that command receives. It never existed in the shell, so it expands to nothing.",
    },
  },
  {
    prompt: {
      ko: "서비스가 도는 중에 셸에서 값을 고치고 `export` 했다. 서비스가 새 값을 보게 하려면?",
      en: "While a service is running, you change a value in the shell and `export` it. How do you make the service see the new value?",
    },
    choices: [
      { ko: "기다리면 곧 보인다", en: "Just wait; it will show up soon" },
      { ko: "`export` 를 한 번 더 한다", en: "Run `export` once more" },
      {
        ko: "새 값이 든 환경으로 서비스를 다시 띄운다",
        en: "Start the service again with an environment that holds the new value",
      },
      {
        ko: "`/proc/번호/environ` 에 새 값을 적는다",
        en: "Write the new value into `/proc/NUMBER/environ`",
      },
    ],
    answer: 2,
    explanation: {
      ko: "목록은 뜰 때 한 번만 건너갑니다. 이미 도는 프로그램은 셸의 새 값을 모르고, `environ` 파일은 읽기만 되는 기록입니다.",
      en: "The list is handed over once, at the start. A running program does not know the shell's new value, and the `environ` file is a record that can only be read.",
    },
  },
];
