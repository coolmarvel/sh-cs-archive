// "인자를 그대로 나르기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CARRYING_ARGUMENTS_WHOLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: '스크립트 `t.sh` 에 `printf \'[%s]\\n\' "$*"` 한 줄이 있다. `./t.sh "a b" c` 로 부르면 무엇이 찍히나? `IFS` 는 바꾸지 않았다.',
      en: 'The script `t.sh` has the single line `printf \'[%s]\\n\' "$*"`. What does `./t.sh "a b" c` print? `IFS` has not been changed.',
    },
    choices: [
      { ko: "`[a b]` 와 `[c]` 두 줄", en: "Two lines, `[a b]` and `[c]`" },
      { ko: "`[a]`, `[b]`, `[c]` 세 줄", en: "Three lines, `[a]`, `[b]` and `[c]`" },
      { ko: "`[a b c]` 한 줄", en: "One line, `[a b c]`" },
      { ko: '`["a b" c]` 한 줄', en: 'One line, `["a b" c]`' },
    ],
    answer: 2,
    explanation: {
      ko: '`"$*"` 는 받은 인자를 빈칸으로 이어 낱말 하나로 만듭니다. `a b` 를 감쌌던 따옴표는 스크립트에 넘어오기 전에 지워졌습니다. `"$@"` 였다면 첫째 보기처럼 두 줄이 됩니다.',
      en: '`"$*"` joins the arguments with spaces into one word. The quotes around `a b` were removed before the script got them. With `"$@"` it would be two lines, as in the first choice.',
    },
  },
  {
    prompt: {
      ko: '폴더에 `a.txt` 와 `my file.txt` 가 있다. bash 에서 `files=(a.txt "my file.txt")` 뒤에 `rm $files` 를 치면?',
      en: 'A folder holds `a.txt` and `my file.txt`. In bash you type `files=(a.txt "my file.txt")` and then `rm $files`. What happens?',
    },
    choices: [
      { ko: "두 파일이 모두 지워진다", en: "Both files are deleted" },
      { ko: "`a.txt` 만 지워진다", en: "Only `a.txt` is deleted" },
      {
        ko: "`a.txt` 가 지워지고 `my` 와 `file.txt` 가 없다는 오류가 난다",
        en: "`a.txt` is deleted, with errors that there is no `my` and no `file.txt`",
      },
      {
        ko: "배열은 `rm` 에 넘길 수 없다는 오류가 난다",
        en: "An error says that arrays cannot be handed to `rm`",
      },
    ],
    answer: 1,
    explanation: {
      ko: '칸을 적지 않은 `$files` 는 첫 칸만 뜻합니다. 모두 넘기려면 `rm "${files[@]}"` 로 적습니다. 셋째 보기는 `rm ${files[@]}` 처럼 따옴표를 빠뜨렸을 때의 일입니다.',
      en: '`$files` without a slot means only the first slot. To hand over all of them, write `rm "${files[@]}"`. The third choice is what happens without the quotes, as in `rm ${files[@]}`.',
    },
  },
  {
    prompt: {
      ko: "파일 이름에 빈칸도 줄바꿈도 들어 있을 수 있다. 찾은 파일을 하나도 틀리지 않고 `ls` 에 넘기는 줄은?",
      en: "File names may contain spaces and even line breaks. Which line hands every file it finds to `ls` correctly?",
    },
    choices: [
      { ko: "`ls $(find . -type f)`", en: "`ls $(find . -type f)`" },
      { ko: "`find . -type f | xargs ls`", en: "`find . -type f | xargs ls`" },
      { ko: "`find . -type f | xargs -d '\\n' ls`", en: "`find . -type f | xargs -d '\\n' ls`" },
      {
        ko: "`find . -type f -print0 | xargs -0 ls`",
        en: "`find . -type f -print0 | xargs -0 ls`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이름에 들어갈 수 없는 널 문자로 끊는 줄만 어떤 이름이든 그대로 넘깁니다. `-d '\\n'` 은 줄바꿈에서만 끊으라는 옵션이라 빈칸은 견디지만, 이름에 줄바꿈이 있으면 나뉩니다.",
      en: "Only the line that cuts at the zero byte, which no name can contain, hands over every name intact. `-d '\\n'` says to cut only at line breaks. It copes with spaces, but a line break in a name still splits it.",
    },
  },
  {
    prompt: {
      ko: '스크립트를 인자 없이 불렀다. 안에 적은 `ls "$@"` 와 `ls "$*"` 는 어떻게 되나?',
      en: 'A script is called without arguments. What do `ls "$@"` and `ls "$*"` do inside it?',
    },
    choices: [
      {
        ko: "앞은 지금 폴더를 보여 주고, 뒤는 이름이 빈 파일을 찾다가 오류를 낸다",
        en: "The first shows the current folder, and the second fails looking for a file with an empty name",
      },
      {
        ko: "앞은 이름이 빈 파일을 찾다가 오류를 내고, 뒤는 지금 폴더를 보여 준다",
        en: "The first fails looking for a file with an empty name, and the second shows the current folder",
      },
      { ko: "둘 다 지금 폴더를 보여 준다", en: "Both show the current folder" },
      { ko: "둘 다 오류를 낸다", en: "Both fail" },
    ],
    answer: 0,
    explanation: {
      ko: '`"$@"` 는 인자마다 낱말 하나이니 인자가 없으면 낱말도 없습니다. `"$*"` 는 이을 것이 없어도 빈 낱말 하나를 남깁니다.',
      en: '`"$@"` is one word per argument, so with no arguments there are no words. `"$*"` leaves one empty word even when there is nothing to join.',
    },
  },
];
