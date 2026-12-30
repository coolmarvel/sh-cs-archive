// "네트워크 너머의 링크: 누가 따라가나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_LINKS_OVER_NETWORK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "윈도우 서버의 공유 폴더에 `C:\\data` 를 가리키는 정션 `docs` 가 있다. 내 컴퓨터에서 `\\\\server\\share\\docs` 를 열면 어느 폴더가 열리나?",
      en: "In a shared folder on a Windows server there is a junction `docs` that points to `C:\\data`. Which folder opens when you open `\\\\server\\share\\docs` on your computer?",
    },
    choices: [
      { ko: "내 컴퓨터의 `C:\\data`", en: "`C:\\data` on your computer" },
      { ko: "`\\\\server\\share\\data`", en: "`\\\\server\\share\\data`" },
      {
        ko: "두 컴퓨터 가운데 `C:\\data` 가 먼저 나오는 쪽",
        en: "Whichever of the two has a `C:\\data` first",
      },
      { ko: "서버의 `C:\\data`", en: "`C:\\data` on the server" },
    ],
    answer: 3,
    explanation: {
      ko: "정션은 서버의 윈도우가 풉니다. 서버에서 읽으니 `C:` 도 서버의 드라이브입니다. 그 폴더를 따로 공유하지 않았어도 이어집니다.",
      en: "Windows on the server follows the junction. Read there, `C:` is the drive of the server. It leads there even if that folder is not shared itself.",
    },
  },
  {
    prompt: {
      ko: "윈도우 서버의 공유 폴더에 `C:\\data` 라고 적힌 심볼릭 링크를 두었다. 서버에서는 잘 열리는데 다른 윈도우에서 네트워크로 열면 실패한다. 설정은 모두 처음 값이다. 까닭은?",
      en: "You put a symbolic link that says `C:\\data` in a shared folder on a Windows server. It opens on the server, but fails when another Windows computer opens it over the network. All settings are at their defaults. Why?",
    },
    choices: [
      {
        ko: "여는 컴퓨터가 링크를 풀어야 하는데, 서버에 있는 링크는 따라가지 않게 되어 있다",
        en: "The computer opening it has to follow the link, and links on a server are switched off",
      },
      {
        ko: "여는 사람에게 심볼릭 링크를 만드는 특권이 없다",
        en: "The person opening it lacks the privilege to make symbolic links",
      },
      {
        ko: "공유 폴더에는 심볼릭 링크를 둘 수 없다",
        en: "Symbolic links cannot be kept in a shared folder",
      },
      {
        ko: "서버가 `C:\\data` 를 공유하지 않았다",
        en: "The server does not share `C:\\data`",
      },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 적힌 글만 돌려주고, 그것을 푸는 것은 여는 쪽입니다. 원격에 있는 링크를 따라가는 두 갈래는 처음에 꺼져 있습니다. 특권은 만들 때만 묻습니다.",
      en: "The server only sends back what is written, and the opening side follows it. The two kinds with the link on a remote computer are off at first. The privilege matters only for making links.",
    },
  },
  {
    prompt: {
      ko: "공유 폴더의 `current` 가 그때그때 새 판의 폴더로 이어지게 하고 싶다. 서버도 여는 컴퓨터도 윈도우이고, 여는 컴퓨터의 설정은 건드리지 않는다. 서버에 둘 것은?",
      en: "You want `current` in a shared folder to lead to the folder of the latest version. The server and the computers opening it run Windows, and you will not touch the settings of those computers. What goes on the server?",
    },
    choices: [
      {
        ko: "상대 경로를 적은 심볼릭 링크",
        en: "A symbolic link with a relative path",
      },
      { ko: "정션", en: "A junction" },
      {
        ko: "전체 경로를 적은 심볼릭 링크",
        en: "A symbolic link with a full path",
      },
      { ko: "하드 링크", en: "A hard link" },
    ],
    answer: 1,
    explanation: {
      ko: "정션은 서버가 풀어 주니 여는 쪽의 설정과 상관없습니다. 심볼릭 링크는 상대 경로여도 원격-원격 갈래라 처음 값에서는 막히고, 하드 링크는 폴더에 걸 수 없습니다.",
      en: "A junction is followed by the server, whatever the settings on the opening side. A symbolic link, even a relative one, is remote to remote and blocked by default, and a hard link cannot be made for a folder.",
    },
  },
  {
    prompt: {
      ko: "내 컴퓨터의 `C:\\work\\share` 로 들어가면 `\\\\server\\share` 가 열리게 하고 싶다. 관리자 창에서 칠 명령은?",
      en: "You want `C:\\work\\share` on your computer to open `\\\\server\\share`. Which command do you type in an administrator window?",
    },
    choices: [
      {
        ko: "`mklink /j C:\\work\\share \\\\server\\share`",
        en: "`mklink /j C:\\work\\share \\\\server\\share`",
      },
      {
        ko: "`mklink /h C:\\work\\share \\\\server\\share`",
        en: "`mklink /h C:\\work\\share \\\\server\\share`",
      },
      {
        ko: "`mklink /d C:\\work\\share \\\\server\\share`",
        en: "`mklink /d C:\\work\\share \\\\server\\share`",
      },
      {
        ko: "`fsutil behavior set symlinkevaluation R2R:1`",
        en: "`fsutil behavior set symlinkevaluation R2R:1`",
      },
    ],
    answer: 2,
    explanation: {
      ko: "네트워크 경로를 가리킬 수 있는 것은 심볼릭 링크입니다. 링크가 내 컴퓨터에 있는 로컬-원격 갈래는 처음부터 켜져 있어 설정을 바꿀 일이 없습니다.",
      en: "Only a symbolic link can point to a network path. With the link on your own computer it is local to remote, which is on from the start, so no setting needs to change.",
    },
  },
];
