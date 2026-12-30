// "명단을 읽는 차례: 거부가 늘 이기지는 않는다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ACCESS_CHECK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일의 명단이 위에서부터 `kim:(M)`, `Users:(I)(DENY)(S,WD,AD)`, `kim:(I)(F)` 다. `Users` 에도 든 kim 이 이 파일에 쓰려고 하면 어떻게 되나?",
      en: "From the top, the list of a file reads `kim:(M)`, `Users:(I)(DENY)(S,WD,AD)`, `kim:(I)(F)`. What happens when kim, who is also in `Users`, wants to write to it?",
    },
    choices: [
      {
        ko: "거절된다. 거부하는 줄이 하나라도 있으면 거부가 이긴다",
        en: "Refused: if there is any line that denies, the denial wins",
      },
      {
        ko: "써진다. 사람에게 준 줄은 그룹에 준 줄보다 늘 앞선다",
        en: "It works: a line for a person always beats a line for a group",
      },
      {
        ko: "써진다. 파일에 직접 준 허락이 먼저 읽혀 거기서 답이 난다",
        en: "It works: the permission given to the file itself is read first and settles it",
      },
      {
        ko: "거절된다. 허락과 거부가 서로 지워져 아무것도 남지 않는다",
        en: "Refused: the permission and the denial cancel out and nothing is left",
      },
    ],
    answer: 2,
    explanation: {
      ko: "첫 줄에서 쓰기를 얻었으니 물려받은 거부는 읽히지 않습니다. 사람과 그룹의 차이가 아니라 직접 준 것과 물려받은 것의 차이입니다. `Users` 의 거부를 이 파일에 직접 주었다면 그 줄이 맨 앞에 놓여 거절됩니다.",
      en: "The first line gives writing, so the inherited denial is never reached. What matters is not person or group, but given to the file or inherited. Had the denial for `Users` been given to this very file, it would stand in front, and kim would be refused.",
    },
  },
  {
    prompt: {
      ko: "lee 는 `Team` 에 들어 있고, 파일의 명단은 `lee:(R)` 과 `Team:(W)` 두 줄뿐이다. lee 가 읽기와 쓰기를 한꺼번에 청하면?",
      en: "lee is in `Team`, and the list of a file has just two lines, `lee:(R)` and `Team:(W)`. What if lee asks for reading and writing at once?",
    },
    choices: [
      {
        ko: "열린다. 두 줄에서 하나씩 얻어 모은다",
        en: "It opens: one right is taken from each line",
      },
      {
        ko: "읽기만 되는 채로 열린다",
        en: "It opens, but only for reading",
      },
      {
        ko: "거절된다. 처음 맞은 lee 의 줄 하나만 본다",
        en: "Refused: only the first matching line, lee's, is looked at",
      },
      {
        ko: "거절된다. 한 줄에서 둘을 모두 얻어야 한다",
        en: "Refused: both have to come from a single line",
      },
    ],
    answer: 0,
    explanation: {
      ko: "첫 줄에서 읽기를 얻고, 모자란 쓰기를 찾아 계속 읽어 둘째 줄에서 얻습니다. 처음 맞은 한 칸만 보는 것은 리눅스의 방식입니다. 모자란 것이 있으면 일부만 열어 주지 않고 거절합니다.",
      en: "The first line gives reading, and the search for writing goes on to the second. Looking only at the first match is how Linux does it. If something is missing, Windows does not open the file partly but refuses.",
    },
  },
  {
    prompt: {
      ko: "쓰기만 막으려고 `icacls plan.txt /deny Users:W` 를 했더니 읽기도 되지 않는다. 까닭은?",
      en: "To block only writing you ran `icacls plan.txt /deny Users:W`, and now reading fails as well. Why?",
    },
    choices: [
      {
        ko: "거부하는 줄이 하나라도 생기면 그 파일의 모든 허락이 사라진다",
        en: "As soon as there is one denial, all permissions on that file are gone",
      },
      {
        ko: "`W` 는 읽기와 쓰기를 함께 뜻하는 글자다",
        en: "`W` is the letter for reading and writing together",
      },
      {
        ko: "다시 로그인해야 바뀐 명단이 듣는다",
        en: "A changed list only counts after signing in again",
      },
      {
        ko: "`W` 에 든 `S` 는 읽으려고 열 때도 함께 청하는 권한이다",
        en: "`W` contains `S`, which is asked for when opening to read as well",
      },
    ],
    answer: 3,
    explanation: {
      ko: '`W` 와 `R` 은 `S`(SYNCHRONIZE)를 함께 품고 있어서, 어느 쪽을 거부해도 읽기와 쓰기가 모두 걸립니다. `"Users:(WD,AD)"` 처럼 작은 권한만 적거나, 거부 대신 읽기만 허락합니다.',
      en: 'Both `W` and `R` contain `S` (SYNCHRONIZE), so denying either catches reading and writing alike. Write only the small rights, as in `"Users:(WD,AD)"`, or allow just reading instead of denying.',
    },
  },
  {
    prompt: {
      ko: "`icacls` 로 보니 파일 이름 뒤에 줄이 하나도 없다. 명단은 있는데 비어 있는 것이다. 이 파일은 누가 열 수 있나?",
      en: "`icacls` shows no line at all after the name of a file. It has a list, and the list is empty. Who can open the file?",
    },
    choices: [
      { ko: "누구나 열 수 있다", en: "Everyone" },
      {
        ko: "아무도 못 연다. 그래도 주인은 명단을 고쳐 되살릴 수 있다",
        en: "Nobody, but the owner can edit the list and bring it back",
      },
      { ko: "`Administrators` 의 사람들만 열 수 있다", en: "Only people in `Administrators`" },
      {
        ko: "폴더의 명단을 대신 읽어 거기에 있는 사람이 연다",
        en: "Whoever is on the list of the folder, which is read instead",
      },
    ],
    answer: 1,
    explanation: {
      ko: "허락하는 줄이 없으면 거절입니다. 주인이 `icacls` 에 `/reset` 을 주면 폴더의 것을 물려받아 다시 열립니다. 누구나 열 수 있는 것은 명단이 아예 없는 파일입니다.",
      en: "Without a line that allows, the answer is no. If the owner runs `icacls` with `/reset`, the file inherits from the folder and opens again. What everyone can open is a file that has no list at all.",
    },
  },
];
