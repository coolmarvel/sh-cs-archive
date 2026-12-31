// "변수를 펼치면 다시 나뉜다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const VALUES_SPLIT_AGAIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "폴더에 `a`, `b.txt`, `a b.txt` 세 파일이 있고, 변수 `f` 의 값은 `a b.txt` 다. bash 에서 `cat $f` 는 어느 파일을 보여 주나?",
      en: "A folder has three files, `a`, `b.txt` and `a b.txt`, and the variable `f` holds `a b.txt`. In bash, which files does `cat $f` show?",
    },
    choices: [
      { ko: "`a b.txt` 하나", en: "Just `a b.txt`" },
      { ko: "`a` 와 `b.txt`", en: "`a` and `b.txt`" },
      { ko: "셋 모두", en: "All three" },
      { ko: "아무것도 없다. 오류가 난다", en: "None. It is an error" },
    ],
    answer: 1,
    explanation: {
      ko: "감싸지 않은 값은 빈칸에서 다시 나뉘어 이름 둘이 됩니다. 마침 그런 파일이 둘 다 있어서, 오류도 없이 엉뚱한 것이 나옵니다.",
      en: "Unquoted, the value splits at its space into two names. Both files happen to exist, so you get the wrong contents without any error.",
    },
  },
  {
    prompt: {
      ko: "`-n` 은 뒤에 온 글이 비어 있지 않은지 묻는 말이다. 그런데 `x` 가 비어 있는데도 bash 의 `[ -n $x ]` 는 참이라고 답한다. 까닭은?",
      en: "`-n` asks whether the text after it is not empty. Yet when `x` is empty, `[ -n $x ]` in bash answers true. Why?",
    },
    choices: [
      { ko: "빈 변수의 값은 0 이라서", en: "The value of an empty variable is 0" },
      { ko: "`[` 는 변수를 읽지 못해서", en: "`[` cannot read variables" },
      { ko: "`-n` 이 비었는지 묻는 말이라서", en: "`-n` really asks whether the text is empty" },
      {
        ko: "`$x` 가 사라져 `[` 가 `-n` 이라는 글 하나만 받아서",
        en: "`$x` disappears, so all `[` gets is the text `-n`",
      },
    ],
    answer: 3,
    explanation: {
      ko: '인자가 하나면 `[` 는 그 글이 비어 있지 않은지만 봅니다. `-n` 이라는 두 글자는 비어 있지 않습니다. `[ -n "$x" ]` 로 적으면 거짓이 됩니다.',
      en: 'Given a single argument, `[` only checks that this text is not empty, and the two characters `-n` are not. Written as `[ -n "$x" ]`, the answer is false.',
    },
  },
  {
    prompt: {
      ko: '스크립트에 `rm -rf "$tmp"/*` 라는 줄이 있다. `tmp` 가 비어 있으면 어떻게 되나?',
      en: 'A script contains the line `rm -rf "$tmp"/*`. What happens if `tmp` is empty?',
    },
    choices: [
      { ko: "감쌌으니 아무것도 지우지 않는다", en: "It is in quotes, so nothing is deleted" },
      { ko: "지금 있는 폴더의 것을 지운다", en: "Everything in the current folder is deleted" },
      {
        ko: "맨 위 폴더 `/` 에 있는 것을 모두 지우려고 한다",
        en: "It sets out to delete everything in the top folder, `/`",
      },
      { ko: "빈 이름이라서 `rm` 이 거절한다", en: "`rm` refuses, because the name is empty" },
    ],
    answer: 2,
    explanation: {
      ko: '빈 글에 `/*` 가 붙어 `/*` 가 되고, 셸이 그것을 맨 위 폴더의 이름들로 바꿉니다. `"${tmp:?}"/*` 로 적으면 비었을 때 거기서 멈춥니다.',
      en: 'Empty text followed by `/*` is `/*`, and the shell turns that into the names in the top folder. Written as `"${tmp:?}"/*`, it stops right there when the value is empty.',
    },
  },
  {
    prompt: {
      ko: "`file` 의 값은 `my file.txt` 다. bash 에서 큰따옴표가 없어도 값이 나뉘지 않는 것은?",
      en: "In bash, `file` holds `my file.txt`. Which of these does not split the value, even without double quotes?",
    },
    choices: [
      { ko: "`copy=$file`", en: "`copy=$file`" },
      { ko: "`cp $file /tmp`", en: "`cp $file /tmp`" },
      { ko: "`ls $file`", en: "`ls $file`" },
      { ko: "`rm -- $file`", en: "`rm -- $file`" },
    ],
    answer: 0,
    explanation: {
      ko: "변수에 담을 때는 다시 끊지 않습니다. 나머지는 명령에 건네는 인자라서 둘로 나뉩니다. `--` 는 옵션이 끝났다고 알리는 표시일 뿐입니다.",
      en: "Storing a value in a variable does not cut it again. The others are arguments to a command, so the value splits in two. `--` only marks the end of the options.",
    },
  },
];
