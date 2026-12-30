// "파일도, 상대 경로도 되는 링크: 심볼릭 링크" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SYMBOLIC_LINKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`C:\\lab` 에서 `mklink /d work\\link data` 를 쳐서 링크를 만들었다. `work\\link` 로 들어가면 윈도우는 어디를 찾나?",
      en: "In `C:\\lab` you made a link with `mklink /d work\\link data`. Where does Windows look when you go into `work\\link`?",
    },
    choices: [
      { ko: "`C:\\lab\\data`", en: "`C:\\lab\\data`" },
      { ko: "`C:\\lab\\work\\data`", en: "`C:\\lab\\work\\data`" },
      { ko: "`C:\\data`", en: "`C:\\data`" },
      {
        ko: "`work\\link` 로 들어갈 때의 현재 폴더 안",
        en: "In whatever folder you are in at that moment",
      },
    ],
    answer: 1,
    explanation: {
      ko: "링크에는 `data` 가 그대로 적히고, 링크가 놓인 `C:\\lab\\work` 에서 셉니다. `C:\\lab\\data` 를 가리키려면 `..\\data` 라고 적습니다.",
      en: "The link holds just `data`, counted from `C:\\lab\\work`, the folder it is in. To point to `C:\\lab\\data`, write `..\\data`.",
    },
  },
  {
    prompt: {
      ko: "프로젝트 폴더 안에 그 안의 `data` 폴더를 가리키는 링크를 둔다. 프로젝트 폴더의 이름을 바꾸거나 다른 폴더로 옮겨도 통하는 것은?",
      en: "Inside a project folder you want a link to its own `data` folder. Which one keeps working when the project folder is renamed or moved into another folder?",
    },
    choices: [
      { ko: "정션", en: "A junction" },
      {
        ko: "전체 경로를 적은 심볼릭 링크",
        en: "A symbolic link with a full path",
      },
      { ko: "하드 링크", en: "A hard link" },
      {
        ko: "상대 경로를 적은 심볼릭 링크",
        en: "A symbolic link with a relative path",
      },
    ],
    answer: 3,
    explanation: {
      ko: "링크와 대상이 함께 움직이면 둘 사이의 길은 그대로입니다. 정션과 전체 경로는 옛 자리를 가리키고, 하드 링크는 폴더에 걸 수 없습니다.",
      en: "When link and target move together, the way from one to the other stays the same. A junction or a full path names the old place, and a hard link cannot be made for a folder.",
    },
  },
  {
    prompt: {
      ko: "`mklink docs C:\\docs` 는 잘 만들어졌는데 `cd docs` 를 하니 `디렉터리 이름이 올바르지 않습니다.` 라고 나온다. `C:\\docs` 는 있는 폴더다. 까닭은?",
      en: "`mklink docs C:\\docs` went through, but `cd docs` says `The directory name is invalid.` The folder `C:\\docs` exists. Why?",
    },
    choices: [
      {
        ko: "`/d` 를 붙이지 않아 파일용 링크가 되었다",
        en: "Without `/d`, it became a link for a file",
      },
      {
        ko: "`cd` 는 심볼릭 링크를 따라가지 못한다",
        en: "`cd` cannot follow symbolic links",
      },
      {
        ko: "전체 경로를 적으면 안 된다",
        en: "A full path is not allowed there",
      },
      {
        ko: "링크를 따라갈 특권이 없다",
        en: "The privilege to follow links is missing",
      },
    ],
    answer: 0,
    explanation: {
      ko: "링크의 종류는 만들 때 정해지고, 파일 시스템은 따라가기 전에 그 종류부터 봅니다. 링크를 지우고 `mklink /d docs C:\\docs` 로 다시 만듭니다.",
      en: "The kind of a link is settled when it is made, and the file system looks at that kind before following it. Delete the link and make it again with `mklink /d docs C:\\docs`.",
    },
  },
  {
    prompt: {
      ko: "관리자가 아닌 창에서 `mklink /j a data` 는 되고 `mklink /d b data` 는 거절된다. 개발자 모드는 꺼져 있다. 까닭은?",
      en: "In a window without administrator rights, `mklink /j a data` works but `mklink /d b data` is refused. Developer Mode is off. Why?",
    },
    choices: [
      {
        ko: "`data` 의 명단이 심볼릭 링크를 거부한다",
        en: "The list of `data` denies symbolic links",
      },
      {
        ko: "한 폴더에는 링크를 하나만 걸 수 있다",
        en: "A folder can only have one link to it",
      },
      {
        ko: "심볼릭 링크를 만들 때만 특권을 묻는다",
        en: "Only making a symbolic link asks for a privilege",
      },
      {
        ko: "`/d` 는 다른 드라이브에만 쓴다",
        en: "`/d` is only for other drives",
      },
    ],
    answer: 2,
    explanation: {
      ko: "보통 창의 표에는 `SeCreateSymbolicLinkPrivilege` 가 없습니다. 정션과 하드 링크를 만들 때는 이 특권을 묻지 않습니다.",
      en: "The token of a normal window lacks `SeCreateSymbolicLinkPrivilege`. Making junctions and hard links does not ask for it.",
    },
  },
];
