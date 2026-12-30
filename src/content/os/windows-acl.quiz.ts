// "윈도우의 파일 권한: 파일마다 붙은 명단" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ACL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일의 명단에 `BUILTIN\\Users:(RX)` 와 `PC\\kim:(F)` 두 줄뿐이다. Users 에 든 lee 가 이 파일에 글을 덧붙이면?",
      en: "The list of a file has only two lines, `BUILTIN\\Users:(RX)` and `PC\\kim:(F)`. lee, who is in Users, tries to append text. What happens?",
    },
    choices: [
      { ko: "거부한다는 줄이 없으니 된다", en: "It works, since no line denies it" },
      { ko: "허락하는 줄이 없으니 거절된다", en: "It is refused, since no line allows it" },
      {
        ko: "덧붙이기는 읽기에 들어 있으니 된다",
        en: "It works, since reading includes appending",
      },
      { ko: "kim 에게 물어본다", en: "kim is asked" },
    ],
    answer: 1,
    explanation: {
      ko: "lee 에게 걸리는 줄은 Users 의 `RX` 하나이고, 거기에 쓰기는 없습니다. 허락하는 줄을 찾지 못하면 거절입니다.",
      en: "The only line that applies to lee is `RX` for Users, and writing is not part of it. If no allowing line is found, the answer is no.",
    },
  },
  {
    prompt: {
      ko: "여럿이 함께 고치는 폴더다. 파일을 읽고 고치고 지우게 하되, 남에게 권한을 나눠 주지는 못하게 하려면?",
      en: "A folder is edited by several people. They should read, edit and delete files but not hand out rights to others. Which letter fits?",
    },
    choices: [
      { ko: "`F`", en: "`F`" },
      { ko: "`RX`", en: "`RX`" },
      { ko: "`W`", en: "`W`" },
      { ko: "`M`", en: "`M`" },
    ],
    answer: 3,
    explanation: {
      ko: "`M` 에는 읽기, 실행, 쓰기, 지우기가 들어 있고 명단을 고칠 권한은 없습니다. `F` 는 명단까지 고치고, `W` 만으로는 읽지 못합니다. 다만 자기가 만든 파일은 주인이라 `M` 만 있어도 명단을 고칠 수 있습니다.",
      en: "`M` holds reading, running, writing and deleting, but not the right to edit the list. `F` includes that too, and `W` alone does not even let them read. Only on files they made themselves, as the owners, can they still edit the list.",
    },
  },
  {
    prompt: {
      ko: "명단에 `S-1-5-21-...-1002:(R)` 이라는 줄이 보인다. 가장 그럴듯한 까닭은?",
      en: "A list shows the line `S-1-5-21-...-1002:(R)`. What is the most likely reason?",
    },
    choices: [
      { ko: "그 번호의 계정이 지워졌다", en: "The account with that number was deleted" },
      { ko: "그 계정의 이름이 바뀌었다", en: "The account was renamed" },
      { ko: "파일이 망가졌다", en: "The file is damaged" },
      {
        ko: "읽기만 허락한 줄은 늘 이렇게 보인다",
        en: "Lines that only allow reading always look like this",
      },
    ],
    answer: 0,
    explanation: {
      ko: "명단에는 늘 번호가 적혀 있고, 보여 줄 때 이름을 찾습니다. 찾을 계정이 없으면 번호가 그대로 나옵니다. 이름만 바뀌었다면 새 이름이 보입니다.",
      en: "A list always holds numbers, and names are looked up when it is shown. If there is no account to be found, the number appears as it is. After a renaming, you would see the new name.",
    },
  },
  {
    prompt: {
      ko: "`icacls a.txt /grant lee:R` 을 한 뒤 `icacls a.txt /grant lee:W` 를 했다. lee 에게 직접 준 권한은?",
      en: "After `icacls a.txt /grant lee:R` you run `icacls a.txt /grant lee:W`. Which rights has lee been given directly?",
    },
    choices: [
      { ko: "쓰기만", en: "Writing only" },
      { ko: "읽기만", en: "Reading only" },
      { ko: "읽기와 쓰기", en: "Reading and writing" },
      { ko: "둘이 부딪쳐 아무것도 없다", en: "None, since the two clash" },
    ],
    answer: 2,
    explanation: {
      ko: "`/grant` 는 있던 것에 더합니다. 명단에는 `(R,W)` 한 줄로 보입니다. 갈아 끼우려면 `/grant:r` 을 씁니다.",
      en: "`/grant` adds to what is there, and the list shows one line with `(R,W)`. To replace it, use `/grant:r`.",
    },
  },
];
