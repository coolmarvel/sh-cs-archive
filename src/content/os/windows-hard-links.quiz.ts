// "파일 하나에 이름 둘: 하드 링크" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_HARD_LINKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`mklink /h b.txt a.txt` 로 이름을 더한 다음 `del a.txt` 를 했다. `type b.txt` 의 결과는?",
      en: "You add a name with `mklink /h b.txt a.txt` and then run `del a.txt`. What does `type b.txt` do?",
    },
    choices: [
      { ko: "파일을 찾을 수 없다고 한다", en: "It says that the file cannot be found" },
      { ko: "빈 파일이 열린다", en: "It opens an empty file" },
      { ko: "내용이 그대로 나온다", en: "It prints the contents as before" },
      {
        ko: "휴지통에서 `a.txt` 를 되살린다",
        en: "It brings `a.txt` back from the Recycle Bin",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`del` 이 지운 것은 이름 하나입니다. `b.txt` 라는 이름이 남아 있으니 파일은 그대로입니다. 먼저 있던 이름이라고 특별하지 않습니다.",
      en: "`del` removed one name. The name `b.txt` is left, so the file is still there. The name that came first is nothing special.",
    },
  },
  {
    prompt: {
      ko: "`a.txt` 와 `b.txt` 가 하드 링크로 이어진 한 파일이다. 두 이름을 갈라놓는 명령은?",
      en: "`a.txt` and `b.txt` are two names of one file. Which command makes them part?",
    },
    choices: [
      { ko: "`move /y new.txt a.txt`", en: "`move /y new.txt a.txt`" },
      { ko: "`copy /y new.txt a.txt`", en: "`copy /y new.txt a.txt`" },
      { ko: "`echo hi>> a.txt`", en: "`echo hi>> a.txt`" },
      { ko: "`icacls a.txt /grant lee:R`", en: "`icacls a.txt /grant lee:R`" },
    ],
    answer: 0,
    explanation: {
      ko: "`move` 는 `a.txt` 라는 이름을 다른 파일에 붙입니다. 나머지 셋은 있던 파일의 내용이나 명단을 그 자리에서 고치므로 두 이름에 함께 보입니다.",
      en: "`move` puts the name `a.txt` on another file. The other three change the contents or the list of the existing file in place, so both names show it.",
    },
  },
  {
    prompt: {
      ko: "10MB 짜리 파일에 하드 링크로 이름을 셋 더했다가, 더한 셋을 지웠다. 디스크의 빈 자리는 얼마나 느나?",
      en: "A file of 10 MB got three more names as hard links, and then those three were deleted. How much disk space does the deletion free?",
    },
    choices: [
      { ko: "30MB", en: "30 MB" },
      { ko: "늘지 않는다", en: "None" },
      { ko: "10MB", en: "10 MB" },
      { ko: "40MB", en: "40 MB" },
    ],
    answer: 1,
    explanation: {
      ko: "이름을 더할 때도 자리를 더 쓰지 않았습니다. 파일은 하나이고, 이름이 하나 남아 있는 동안에는 그대로 있습니다.",
      en: "Adding the names used no extra space either. There is one file, and it stays as long as one name is left.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 하드 링크로 이을 수 있는 짝은? `C:` 와 `D:` 는 서로 다른 볼륨이다.",
      en: "Which of these pairs can be joined by a hard link? `C:` and `D:` are different volumes.",
    },
    choices: [
      {
        ko: "폴더 `C:\\work` 와 `C:\\old\\work`",
        en: "The folders `C:\\work` and `C:\\old\\work`",
      },
      {
        ko: "파일 `C:\\a.txt` 와 `D:\\a.txt`",
        en: "The files `C:\\a.txt` and `D:\\a.txt`",
      },
      {
        ko: "파일 `C:\\a.txt` 와 공유 폴더의 `\\\\FILES\\docs\\a.txt`",
        en: "The file `C:\\a.txt` and `\\\\FILES\\docs\\a.txt` in a shared folder",
      },
      {
        ko: "파일 `C:\\a.txt` 와 `C:\\old\\b.txt`",
        en: "The files `C:\\a.txt` and `C:\\old\\b.txt`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "하드 링크는 같은 볼륨의 파일에만 걸 수 있습니다. 폴더는 다른 폴더에 있어도, 이름이 달라도 상관없습니다.",
      en: "Hard links work only between files on one volume. It does not matter that the folder and the name differ.",
    },
  },
];
