// "링크 지우기: 링크에서 멈추나, 지나가나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_DELETING_LINKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`j` 는 파일이 여럿 든 `C:\\data` 를 가리키는 정션이다. `rd j` 를 치면?",
      en: "`j` is a junction to `C:\\data`, which has many files in it. What does `rd j` do?",
    },
    choices: [
      {
        ko: "`C:\\data` 가 비어 있지 않다며 거절한다",
        en: "It refuses because `C:\\data` is not empty",
      },
      {
        ko: "`C:\\data` 의 파일이 지워지고 `j` 는 남는다",
        en: "The files in `C:\\data` are deleted and `j` stays",
      },
      {
        ko: "정션만 사라지고 `C:\\data` 는 그대로다",
        en: "Only the junction goes and `C:\\data` is untouched",
      },
      { ko: "둘 다 사라진다", en: "Both are gone" },
    ],
    answer: 2,
    explanation: {
      ko: "지울 이름이 링크에서 끝나니 링크 자신이 지워집니다. 대상이 비어 있는지는 상관없습니다.",
      en: "The name to delete ends at the link, so the link itself is deleted. Whether the target is empty does not matter.",
    },
  },
  {
    prompt: {
      ko: "같은 정션 `j` 에 `del /q j` 를 쳤다. 사라지는 것은?",
      en: "On the same junction `j` you type `del /q j`. What is gone?",
    },
    choices: [
      { ko: "정션 `j` 만", en: "Only the junction `j`" },
      {
        ko: "`C:\\data` 바로 아래의 파일들",
        en: "The files directly in `C:\\data`",
      },
      {
        ko: "`C:\\data` 폴더와 그 안의 모든 것",
        en: "The folder `C:\\data` with everything in it",
      },
      {
        ko: "아무것도 사라지지 않는다. `del` 은 폴더에 쓸 수 없다",
        en: "Nothing, because `del` cannot be used on folders",
      },
    ],
    answer: 1,
    explanation: {
      ko: "`del` 에 폴더를 주면 `j\\*` 로 읽힙니다. 이름이 링크를 지나가니 대상 폴더의 진짜 파일이 지워지고, 정션과 하위 폴더는 남습니다.",
      en: "Given a folder, `del` reads it as `j\\*`. The name goes through the link, so real files in the target folder are deleted, while the junction and the subfolders stay.",
    },
  },
  {
    prompt: {
      ko: "`C:\\lab` 안에 `C:\\data` 를 가리키는 정션이 있다. `C:\\data` 의 파일을 건드리지 않는 명령은?",
      en: "Inside `C:\\lab` there is a junction to `C:\\data`. Which command leaves the files in `C:\\data` alone?",
    },
    choices: [
      { ko: "`rd /s /q C:\\lab`", en: "`rd /s /q C:\\lab`" },
      { ko: "`icacls C:\\lab /reset /t`", en: "`icacls C:\\lab /reset /t`" },
      {
        ko: "`robocopy C:\\empty C:\\lab /mir`",
        en: "`robocopy C:\\empty C:\\lab /mir`",
      },
      {
        ko: "`attrib +r C:\\lab\\* /s /d`",
        en: "`attrib +r C:\\lab\\* /s /d`",
      },
    ],
    answer: 0,
    explanation: {
      ko: "`rd /s` 는 정션을 만나면 정션만 떼고 속으로 들어가지 않습니다. 나머지는 정션을 지나가서 권한을 바꾸거나, 파일을 지우거나, 읽기 전용으로 만듭니다.",
      en: "On meeting a junction, `rd /s` takes it away without going inside. The others go through it and change permissions, delete files or make them read-only.",
    },
  },
  {
    prompt: {
      ko: "`dir` 에 `<SYMLINKD>  docs [C:\\docs]` 라고 나온다. `docs` 만 깨끗이 지우는 명령은?",
      en: "`dir` shows `<SYMLINKD>  docs [C:\\docs]`. Which command removes just `docs` and leaves nothing behind?",
    },
    choices: [
      { ko: "`del docs`", en: "`del docs`" },
      {
        ko: "`fsutil reparsepoint delete docs`",
        en: "`fsutil reparsepoint delete docs`",
      },
      { ko: "`rd /s /q C:\\docs`", en: "`rd /s /q C:\\docs`" },
      { ko: "`rd docs`", en: "`rd docs`" },
    ],
    answer: 3,
    explanation: {
      ko: "`<SYMLINKD>` 는 폴더용이니 `rd` 로 지웁니다. `del` 은 안의 진짜 파일을 지우고, `fsutil` 은 표시만 떼어 빈 폴더를 남깁니다. 셋째는 대상 폴더를 지웁니다.",
      en: "`<SYMLINKD>` is for a folder, so delete it with `rd`. `del` deletes the real files inside, `fsutil` takes only the mark off and leaves an empty folder, and the third deletes the target.",
    },
  },
];
