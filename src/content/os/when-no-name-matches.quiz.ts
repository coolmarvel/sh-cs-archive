// "별표에 걸리는 이름이 없으면" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHEN_NO_NAME_MATCHES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "bash 에서 `rm *.tmp` 를 쳤더니 `rm: cannot remove '*.tmp': No such file or directory` 가 나왔다. 여기서 알 수 있는 것은?",
      en: "In bash you type `rm *.tmp` and get `rm: cannot remove '*.tmp': No such file or directory`. What does that tell you?",
    },
    choices: [
      { ko: "파일은 있는데 지울 권한이 없다", en: "The files exist, but you may not delete them" },
      { ko: "`rm` 에는 별표를 쓸 수 없다", en: "`rm` does not accept a star" },
      {
        ko: "지금 폴더에 `*.tmp` 에 걸리는 이름이 하나도 없다",
        en: "No name in the current folder fits `*.tmp`",
      },
      { ko: "이름에 별표가 든 파일이 있다", en: "There is a file with a star in its name" },
    ],
    answer: 2,
    explanation: {
      ko: "하나라도 걸렸다면 별표는 이름으로 바뀌어 오류에 나올 수 없습니다. 걸리는 것이 없어서 `*.tmp` 라는 글자가 그대로 `rm` 에 갔습니다.",
      en: "If even one name had fit, the star would have turned into it and could not appear in the error. Nothing fit, so the characters `*.tmp` went to `rm` as they were.",
    },
  },
  {
    prompt: {
      ko: '빈 폴더에서 bash 로 `for f in *.csv; do echo "$f"; done` 을 돌리면? 설정은 바꾸지 않았다.',
      en: 'In an empty folder, you run `for f in *.csv; do echo "$f"; done` in bash, with no settings changed. What do you get?',
    },
    choices: [
      { ko: "아무것도 찍히지 않는다", en: "Nothing is printed" },
      { ko: "`*.csv` 가 한 번 찍힌다", en: "`*.csv` is printed once" },
      { ko: "빈 줄 하나가 찍힌다", en: "One empty line is printed" },
      { ko: "셸이 오류를 내고 멈춘다", en: "The shell stops with an error" },
    ],
    answer: 1,
    explanation: {
      ko: "별표가 그대로 남아 목록의 하나뿐인 낱말이 됩니다. 반복문은 `f` 에 `*.csv` 를 넣고 한 번 돕니다.",
      en: "The star stays as it is and becomes the only word in the list. The loop runs once, with `*.csv` in `f`.",
    },
  },
  {
    prompt: {
      ko: "`find . -name *.md` 가 어제는 아래 폴더들에 든 `.md` 를 모두 찾았는데, 오늘은 지금 폴더의 `readme.md` 하나만 찾는다. 다른 `.md` 도 그대로 있다. 까닭은?",
      en: "Yesterday `find . -name *.md` found every `.md` file in the folders below. Today it finds only `readme.md` in the current folder, though the others are still there. Why?",
    },
    choices: [
      { ko: "`find` 는 하나를 찾으면 멈춘다", en: "`find` stops once it has found one" },
      {
        ko: "`find` 가 지금 폴더만 보게 바뀌었다",
        en: "`find` now looks only in the current folder",
      },
      {
        ko: "어제 찾은 것은 다시 보여 주지 않는다",
        en: "It does not show again what it found yesterday",
      },
      {
        ko: "`readme.md` 가 새로 생겨서 셸이 별표를 그 이름으로 바꾸었다",
        en: "`readme.md` is new, and the shell turned the star into that name",
      },
    ],
    answer: 3,
    explanation: {
      ko: "어제는 지금 폴더에 걸리는 이름이 없어 별표가 `find` 까지 갔습니다. 오늘은 `-name readme.md` 를 받았습니다. `-name '*.md'` 처럼 감싸면 늘 맞습니다.",
      en: "Yesterday no name in the current folder fit, so the star made it to `find`. Today `find` was given `-name readme.md`. Quoted, as in `-name '*.md'`, it is always right.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 걸리는 것이 없는 낱말을 없애는 `nullglob` 을 켜 두었다. `.txt` 가 하나도 없는 폴더에서 `ls *.txt` 를 치면?",
      en: "In bash you have turned on `nullglob`, which drops a word that nothing fits. In a folder with no `.txt` file at all, you type `ls *.txt`. What happens?",
    },
    choices: [
      { ko: "폴더에 있는 것이 모두 나온다", en: "Everything in the folder is listed" },
      { ko: "아무것도 나오지 않는다", en: "Nothing is listed" },
      { ko: "`*.txt` 가 없다는 오류가 나온다", en: "An error says there is no `*.txt`" },
      { ko: "`ls` 가 이름을 물어본다", en: "`ls` asks you for a name" },
    ],
    answer: 0,
    explanation: {
      ko: "낱말이 사라져 `ls` 만 남습니다. 인자가 없는 `ls` 는 지금 폴더에 있는 것을 보여 줍니다.",
      en: "The word disappears and only `ls` is left. With no arguments, `ls` lists what is in the current folder.",
    },
  },
];
