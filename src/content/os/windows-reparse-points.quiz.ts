// "열다가 멈추는 표시: 재분석 지점" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_REPARSE_POINTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "NTFS 가 경로를 짚어 가다가 재분석 지점이 붙은 폴더를 만났다. 여는 쪽이 따로 청한 것이 없다면 다음에 하는 일은?",
      en: "While going through a path, NTFS meets a folder with a reparse point. If the program asked for nothing special, what happens next?",
    },
    choices: [
      {
        ko: "표시를 무시하고 폴더의 속을 연다",
        en: "It ignores the mark and opens the folder",
      },
      {
        ko: "자료의 뜻을 NTFS 가 직접 풀어낸다",
        en: "NTFS works out what the data means by itself",
      },
      {
        ko: "멈추고, 번호를 아는 쪽에 넘긴다",
        en: "It stops and hands over to whoever knows the number",
      },
      {
        ko: "표시를 떼어 내고 처음부터 다시 연다",
        en: "It takes the mark off and starts over",
      },
    ],
    answer: 2,
    explanation: {
      ko: "NTFS 는 번호와 자료를 보관하고 넘기기만 합니다. 정션이면 적힌 경로로 바꿔 처음부터 다시 엽니다.",
      en: "NTFS only keeps the number and the data and passes them on. For a junction, the path is rewritten and opened from the start.",
    },
  },
  {
    prompt: {
      ko: "`dir` 에는 크기 5로 보이는 `note.txt` 가 `시스템에서 파일에 액세스할 수 없습니다.` 라며 열리지 않고, `dir /al` 에도 나온다. 맞는 설명은?",
      en: "`dir` lists `note.txt` with a size of 5, but opening it says `The file cannot be accessed by the system.`, and `dir /al` lists it too. What is going on?",
    },
    choices: [
      {
        ko: "내용은 있지만, 붙은 번호를 맡을 곳이 없다",
        en: "The content is there, but nobody takes the number on it",
      },
      {
        ko: "파일의 명단이 읽기를 거부했다",
        en: "The list on the file denies reading",
      },
      {
        ko: "링크의 대상이 지워졌다",
        en: "The target of the link was deleted",
      },
      {
        ko: "다른 프로그램이 파일을 열어 두었다",
        en: "Another program has the file open",
      },
    ],
    answer: 0,
    explanation: {
      ko: "`dir /al` 에 나오면 표시가 붙은 파일입니다. 명단이 막으면 액세스가 거부되었다고 하고, 링크의 대상이 없으면 찾을 수 없다고 합니다.",
      en: "Being listed by `dir /al` means the file carries a mark. A list that says no gives access denied, and a link with no target says it cannot be found.",
    },
  },
  {
    prompt: {
      ko: "크기가 0인 `winget.exe` 를 실행하면 판 번호가 나온다. 까닭은?",
      en: "Running a `winget.exe` with a size of 0 prints a version number. Why?",
    },
    choices: [
      {
        ko: "크기만 0으로 보일 뿐 내용이 들어 있다",
        en: "It only looks like 0; the content is in there",
      },
      {
        ko: "실행하는 순간 내용을 내려받는다",
        en: "The content is downloaded the moment it is run",
      },
      {
        ko: "윈도우가 같은 이름의 파일을 PATH 에서 더 찾는다",
        en: "Windows looks further along PATH for the same name",
      },
      {
        ko: "표시에 적힌 진짜 파일이 대신 뜬다",
        en: "The real file named in the mark starts instead",
      },
    ],
    answer: 3,
    explanation: {
      ko: "앱 실행 별칭입니다. 프로그램을 띄우는 쪽이 `0x8000001B` 를 알아보고, 자료에 적힌 진짜 실행 파일을 띄웁니다. 별칭 자체에는 내용이 없어 읽거나 베낄 수 없습니다.",
      en: "It is an app execution alias. The part that starts programs recognizes `0x8000001B` and starts the program file named in the data. The alias itself has no content to read or copy.",
    },
  },
  {
    prompt: {
      ko: "정션 `a` 는 `b` 를, 정션 `b` 는 `a` 를 가리킨다. `type a\\x.txt` 를 치면?",
      en: "Junction `a` points to `b`, and junction `b` points to `a`. What does `type a\\x.txt` do?",
    },
    choices: [
      {
        ko: "멈추지 않고 영영 돈다",
        en: "It goes round for ever",
      },
      {
        ko: "한도까지 따라가다 이름을 풀지 못했다는 오류를 낸다",
        en: "It follows up to the limit, then says the name cannot be resolved",
      },
      {
        ko: "비어 있는 `x.txt` 가 열린다",
        en: "It opens an empty `x.txt`",
      },
      {
        ko: "정션 하나가 저절로 지워진다",
        en: "One of the junctions is deleted by itself",
      },
    ],
    answer: 1,
    explanation: {
      ko: "윈도우는 한 경로에서 따라간 수를 셉니다. 정션처럼 전체 경로를 적은 것은 31번까지이고, 그다음은 `시스템이 파일의 이름을 결정할 수 없습니다.` 입니다.",
      en: "Windows counts how many it has followed on one path. For ones that hold a full path, like junctions, the limit is 31; after that comes `The name of the file cannot be resolved by the system.`",
    },
  },
];
