// "폴더 자리에 놓은 표지판: 정션" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_JUNCTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`C:\\lab\\work` 안에 `data` 폴더와, 그것을 가리키는 정션 `link` 가 있다. `work` 의 이름을 `moved` 로 바꾸고 `moved\\link` 로 들어가면?",
      en: "Inside `C:\\lab\\work` there is a folder `data` and a junction `link` that points to it. You rename `work` to `moved` and go into `moved\\link`. What happens?",
    },
    choices: [
      {
        ko: "들어가진다. 둘이 함께 옮겨졌다",
        en: "It works, since both came along",
      },
      {
        ko: "정션에 적힌 경로가 `moved\\data` 로 고쳐진다",
        en: "The path in the junction is changed to `moved\\data`",
      },
      {
        ko: "경로를 찾을 수 없다고 한다. 적힌 것은 옛 자리다",
        en: "The path is not found, because the junction names the old place",
      },
      {
        ko: "정션이 빈 보통 폴더로 바뀐다",
        en: "The junction turns into an empty ordinary folder",
      },
    ],
    answer: 2,
    explanation: {
      ko: "정션에는 전체 경로 `C:\\lab\\work\\data` 가 적혀 있고, 폴더를 옮겨도 고쳐지지 않습니다. 정션을 지우고 새 자리에서 다시 만듭니다.",
      en: "The junction holds the full path `C:\\lab\\work\\data`, and moving the folder does not change it. Delete the junction and make it again at the new place.",
    },
  },
  {
    prompt: {
      ko: "`C:\\big` 폴더를 `D:\\big` 로 옮겼다. `C:\\big` 만 아는 프로그램을 고치지 않고 쓰려면?",
      en: "The folder `C:\\big` was moved to `D:\\big`. How can a program that only knows `C:\\big` go on running unchanged?",
    },
    choices: [
      { ko: "`mklink /j C:\\big D:\\big`", en: "`mklink /j C:\\big D:\\big`" },
      { ko: "`mklink /j D:\\big C:\\big`", en: "`mklink /j D:\\big C:\\big`" },
      { ko: "`mklink /h C:\\big D:\\big`", en: "`mklink /h C:\\big D:\\big`" },
      {
        ko: "`C:\\` 에 `D:\\big` 의 바로 가기를 둔다",
        en: "Put a shortcut to `D:\\big` in `C:\\`",
      },
    ],
    answer: 0,
    explanation: {
      ko: "새로 생길 이름을 먼저 적습니다. 하드 링크는 폴더에 걸 수 없고 볼륨도 건너지 못합니다. 바로 가기는 `C:\\big.lnk` 라는 파일이라 `C:\\big` 경로로는 열리지 않습니다.",
      en: "The name to be made comes first. A hard link works neither for a folder nor across volumes. A shortcut is a file called `C:\\big.lnk`, so the path `C:\\big` does not open.",
    },
  },
  {
    prompt: {
      ko: '`dir "C:\\Documents and Settings"` 는 `파일을 찾을 수 없습니다.` 라고 하는데 `dir "C:\\Documents and Settings\\Public"` 은 된다. 까닭은?',
      en: '`dir "C:\\Documents and Settings"` says `File Not Found`, but `dir "C:\\Documents and Settings\\Public"` works. Why?',
    },
    choices: [
      {
        ko: "`Public` 은 `C:\\Users` 밖에 있다",
        en: "`Public` is outside `C:\\Users`",
      },
      {
        ko: "정션이 끊겨 있다",
        en: "The junction is broken",
      },
      {
        ko: "`dir` 은 정션을 따라가지 못한다",
        en: "`dir` cannot follow junctions",
      },
      {
        ko: "정션 자신의 명단이 목록 보기만 막고, 지나가는 길은 막지 않는다",
        en: "The junction's own list bars listing it, but not passing through",
      },
    ],
    answer: 3,
    explanation: {
      ko: "명단의 첫 줄이 모두에게 목록 보기를 거부합니다. 정션이 경로의 마지막 칸일 때 이 줄에 걸리고, 가운데 칸으로 지나갈 때는 걸리지 않습니다.",
      en: "The first line of the list denies listing to everyone. It catches you when the junction is the last part of the path, not when you pass through it.",
    },
  },
  {
    prompt: {
      ko: "정션으로 할 수 없는 일은?",
      en: "Which of these can a junction not do?",
    },
    choices: [
      {
        ko: "다른 드라이브의 폴더를 가리키기",
        en: "Point to a folder on another drive",
      },
      {
        ko: "파일 하나를 다른 이름으로 열리게 하기",
        en: "Make a single file open under another name",
      },
      {
        ko: "경로의 가운데 칸이 되기",
        en: "Be a part in the middle of a path",
      },
      {
        ko: "관리자 권한 없이 만들어지기",
        en: "Be made without administrator rights",
      },
    ],
    answer: 1,
    explanation: {
      ko: "정션은 폴더만 가리킵니다. 파일을 가리키게 만들 수는 있어도 들어갈 때 거절됩니다. 파일에는 하드 링크나 심볼릭 링크를 씁니다.",
      en: "A junction only leads to folders. You can make one that names a file, but going in is refused. For a file, use a hard link or a symbolic link.",
    },
  },
];
