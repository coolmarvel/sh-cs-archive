// "폴더에 준 권한은 어떻게 내려가나: 베껴 적은 줄" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ACL_INHERITANCE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`icacls share /grant lee:M` 을 했다. 그 뒤에 kim 이 `share` 안에 만든 파일을 lee 가 고치지 못한다. 까닭은?",
      en: "Someone ran `icacls share /grant lee:M`. A file that kim made inside `share` afterwards cannot be changed by lee. Why?",
    },
    choices: [
      { ko: "`M` 에는 쓰기가 없다", en: "`M` does not include writing" },
      {
        ko: "표시가 없는 줄이라 폴더에만 걸리고 파일로 내려가지 않았다",
        en: "The line has no mark, so it counts for the folder only and did not go down to the file",
      },
      { ko: "lee 가 로그인을 다시 하지 않았다", en: "lee has not signed in again" },
      {
        ko: "파일을 만든 kim 만 그 파일을 고칠 수 있게 정해져 있다",
        en: "Windows lets only kim, who made the file, change it",
      },
    ],
    answer: 1,
    explanation: {
      ko: '`(OI)` 가 있어야 파일로 내려갑니다. 안에 든 것까지 주려면 `icacls share /grant "lee:(OI)(CI)M"` 입니다.',
      en: 'A line needs `(OI)` to go down to files. To include what is inside, use `icacls share /grant "lee:(OI)(CI)M"`.',
    },
  },
  {
    prompt: {
      ko: "`plan.txt` 의 명단에는 `(I)` 가 붙은 줄이 하나도 없다. 위 폴더에서 Users 를 빼면 `plan.txt` 에 있던 Users 의 줄은?",
      en: "Not one line in the list of `plan.txt` is marked `(I)`. If Users is removed from the folder above, what happens to the Users line of `plan.txt`?",
    },
    choices: [
      { ko: "함께 사라진다", en: "It disappears too" },
      { ko: "거부하는 줄로 바뀐다", en: "It turns into a denying line" },
      { ko: "다음에 파일을 열 때 사라진다", en: "It disappears when the file is opened next" },
      { ko: "그대로 남는다", en: "It stays" },
    ],
    answer: 3,
    explanation: {
      ko: "폴더를 고칠 때 다시 적는 것은 `(I)` 가 붙은 줄뿐입니다. 직접 준 줄은 `plan.txt` 에서 따로 지웁니다.",
      en: "Changing a folder rewrites only the lines marked `(I)`. A direct line has to be removed on `plan.txt` itself.",
    },
  },
  {
    prompt: {
      ko: "폴더 `box` 의 명단에서 lee 를 뺐는데, lee 의 프로그램이 `C:\\box\\memo.txt` 를 전체 경로로 열어 읽는다. 어디를 봐야 하나?",
      en: "lee was removed from the list of the folder `box`, but a program run by lee still opens and reads `C:\\box\\memo.txt` by its full path. Where should you look?",
    },
    choices: [
      { ko: "`memo.txt` 의 명단", en: "The list of `memo.txt`" },
      { ko: "`box` 의 명단에 적힌 줄의 차례", en: "The order of the lines in the list of `box`" },
      { ko: "`C:\\` 의 명단", en: "The list of `C:\\`" },
      { ko: "`memo.txt` 의 크기와 고친 날짜", en: "The size and date of `memo.txt`" },
    ],
    answer: 0,
    explanation: {
      ko: "파일을 열 때는 그 파일의 명단만 봅니다. `memo.txt` 에 lee 나 lee 가 든 그룹에 직접 준 줄이 남아 있는지 봅니다.",
      en: "Opening a file reads the list of that file only. See whether `memo.txt` still has a line given directly to lee or to one of lee's groups.",
    },
  },
  {
    prompt: {
      ko: "물려받은 줄만 있던 내 파일에 `icacls a.txt /inheritance:r` 을 했다. 어떻게 되나?",
      en: "Your file had inherited lines only, and you ran `icacls a.txt /inheritance:r`. What happens?",
    },
    choices: [
      {
        ko: "물려받은 줄이 직접 준 줄로 바뀌어 전처럼 열린다",
        en: "The inherited lines become direct ones, and the file opens as before",
      },
      { ko: "누구나 열 수 있게 된다", en: "Anyone can open it now" },
      {
        ko: "명단이 비어 나도 열지 못한다",
        en: "The list is empty, and not even you can open it",
      },
      { ko: "파일이 지워진다", en: "The file is deleted" },
    ],
    answer: 2,
    explanation: {
      ko: "`r` 은 물려받은 줄을 버리고 끊습니다. 허락하는 줄이 없으니 모두 거절입니다. 주인은 `icacls a.txt /reset` 으로 되살릴 수 있습니다. 줄을 남기고 끊는 것은 `d` 입니다.",
      en: "`r` switches inheritance off and drops the inherited lines. No line allows anything, so everyone is refused. The owner can bring it back with `icacls a.txt /reset`. To keep the lines, use `d`.",
    },
  },
];
