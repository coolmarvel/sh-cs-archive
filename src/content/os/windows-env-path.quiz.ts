// 윈도우 환경 변수와 PATH 찾기 순서 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ENV_PATH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "명령 프롬프트의 현재 디렉터리에 tool.bat 이 있고, PATH 의 첫 폴더에 tool.exe 가 있다. tool 을 치면 무엇이 실행되나?",
      en: "The Command Prompt's current directory has tool.bat, and the first PATH folder has tool.exe. What runs when you type tool?",
    },
    choices: [
      { ko: "현재 디렉터리의 tool.bat", en: "tool.bat in the current directory" },
      { ko: "PATH 의 tool.exe", en: "tool.exe in PATH" },
      { ko: "둘 다 차례로 실행된다", en: "Both, one after the other" },
      { ko: "이름이 모호하다는 오류", en: "An error saying the name is ambiguous" },
    ],
    answer: 0,
    explanation: {
      ko: "cmd.exe 는 스스로 실행 파일을 찾고, 찾을 폴더는 .;%PATH%, 곧 현재 디렉터리가 먼저다. 현재 디렉터리에서 PATHEXT 의 확장자를 붙여 보다가 tool.bat 을 찾으면 PATH 는 보지 않는다.",
      en: "cmd.exe does its own search over .;%PATH%, so the current directory comes first. Trying the PATHEXT extensions there finds tool.bat, and PATH is never consulted.",
    },
  },
  {
    prompt: {
      ko: "같은 상황에서 PowerShell 에 tool 을 치면?",
      en: "In the same situation, what happens when you type tool in PowerShell?",
    },
    choices: [
      { ko: "현재 디렉터리의 tool.bat", en: "tool.bat in the current directory runs" },
      { ko: "PATH 의 tool.exe", en: "tool.exe in PATH runs" },
      {
        ko: "PATH 에 있어도 실행하지 않는다",
        en: "Nothing runs, even though it is in PATH",
      },
      { ko: "tool.bat 과 tool.exe 중 더 새 파일", en: "Whichever of the two files is newer" },
    ],
    answer: 1,
    explanation: {
      ko: "PowerShell 은 보안 기능으로 현재 디렉터리를 찾지 않고, $Env:PATH 에 적힌 폴더의 실행 파일만 이름으로 실행한다. 현재 디렉터리의 파일은 .\\tool 처럼 경로를 붙여야 실행된다.",
      en: "As a security feature, PowerShell does not search the current directory and runs executables by name only from folders listed in $Env:PATH. A file in the current directory needs a path, such as .\\tool.",
    },
  },
  {
    prompt: {
      ko: "PATH 가 C:\\A;C:\\B 이고 PATHEXT 는 .COM;.EXE;.BAT;.CMD 다. C:\\A 에는 tool.cmd, C:\\B 에는 tool.exe 가 있다. 다른 폴더에서 cmd 로 tool 을 치면?",
      en: "PATH is C:\\A;C:\\B and PATHEXT is .COM;.EXE;.BAT;.CMD. C:\\A has tool.cmd and C:\\B has tool.exe. Typing tool in cmd from another folder runs what?",
    },
    choices: [
      {
        ko: "C:\\B\\tool.exe: .EXE 가 .CMD 보다 앞이라서",
        en: "C:\\B\\tool.exe, because .EXE comes before .CMD",
      },
      {
        ko: "C:\\A\\tool.cmd: 폴더를 먼저 고르므로",
        en: "C:\\A\\tool.cmd, because the folder is chosen first",
      },
      {
        ko: "아무것도: .cmd 는 PATH 에서 찾지 않는다",
        en: "Nothing: .cmd files are not searched in PATH",
      },
      {
        ko: "C:\\B\\tool.exe: .exe 만 찾으므로",
        en: "C:\\B\\tool.exe, because only .exe is searched",
      },
    ],
    answer: 1,
    explanation: {
      ko: "명령 프롬프트는 PATH 의 폴더를 차례로 보고, 한 폴더 안에서 PATHEXT 의 확장자를 붙여 본다. C:\\A 에서 tool.cmd 를 먼저 찾으므로 C:\\B 까지 가지 않는다. 확장자 순서는 같은 폴더 안에서만 승부를 가른다.",
      en: "The Command Prompt walks the PATH folders in turn and tries the PATHEXT extensions within each folder. It finds tool.cmd in C:\\A first and never reaches C:\\B. Extension order only decides between files in the same folder.",
    },
  },
  {
    prompt: {
      ko: "명령 창 하나에서 setx DEMO hello 를 실행하고 바로 같은 창에서 echo %DEMO% 를 했다. hello 가 나오지 않는 까닭은?",
      en: "In one command window you run setx DEMO hello and then echo %DEMO% in the same window. Why does hello not appear?",
    },
    choices: [
      {
        ko: "setx 는 재부팅해야 적용된다",
        en: "setx takes effect only after a restart",
      },
      {
        ko: "setx 는 레지스트리에 쓰고, 이 창은 시작할 때 받은 사본을 쓴다",
        en: "setx writes to the registry, while this window uses the copy it got at start",
      },
      {
        ko: "setx 는 시스템 변수만 바꾼다",
        en: "setx changes only system variables",
      },
      {
        ko: "환경 변수 이름은 대소문자를 가린다",
        en: "Environment variable names are case-sensitive",
      },
    ],
    answer: 1,
    explanation: {
      ko: "setx 는 레지스트리의 마스터 환경에 쓰고, 그 값은 앞으로 여는 명령 창에서만 쓸 수 있다. 실행 중인 프로세스는 시작할 때 받은 환경 블록의 사본을 쓰므로, 창을 새로 열어야 보인다. 재부팅은 필요 없고, setx 의 기본은 사용자 변수다(/m 이 시스템).",
      en: "setx writes to the master environment in the registry, and the value is available only in future command windows. A running process uses the copy of the environment block it received at start, so you need a new window. No restart is needed, and setx defaults to user variables (/m is system).",
    },
  },
  {
    prompt: {
      ko: '자바에서 new ProcessBuilder("tool").start() 를 했다. PATH 의 폴더에는 tool.bat 만 있다. 윈도우에서 어떻게 되나?',
      en: 'Java calls new ProcessBuilder("tool").start(). The PATH folder contains only tool.bat. What happens on Windows?',
    },
    choices: [
      { ko: "tool.bat 이 실행된다", en: "tool.bat runs" },
      { ko: "IOException: 찾지 못한다", en: "IOException: it is not found" },
      { ko: "cmd.exe 가 대신 실행된다", en: "cmd.exe runs instead" },
      {
        ko: "PATHEXT 를 차례로 붙여 tool.bat 을 찾는다",
        en: "It tries PATHEXT in turn and finds tool.bat",
      },
    ],
    answer: 1,
    explanation: {
      ko: "프로그램이 CreateProcess 로 이름만 넘기면 확장자가 없을 때 .exe 하나만 붙여 찾는다. tool.exe 가 없으니 찾지 못하고, 자바는 CreateProcess error=2 가 든 IOException 을 던진다. 배치 파일은 CreateProcess 가 바로 찾지 못하고, 문서는 cmd.exe /c 로 실행하는 방법을 적으면서 MSRC 는 이를 권하지 않는다고 덧붙인다.",
      en: "When a program passes a bare name to CreateProcess, only .exe is appended. With no tool.exe it is not found, and Java throws an IOException mentioning CreateProcess error=2. CreateProcess does not find batch files directly; the documentation describes running them through cmd.exe /c but adds that MSRC advises against it.",
    },
  },
  {
    prompt: {
      ko: '윈도우의 자바에서 System.getenv("path") 와 System.getenv().get("path") 는?',
      en: 'On Windows, what do System.getenv("path") and System.getenv().get("path") return in Java?',
    },
    choices: [
      { ko: "둘 다 PATH 값", en: "Both return the PATH value" },
      { ko: "둘 다 null", en: "Both return null" },
      {
        ko: "앞은 PATH 값, 뒤는 null 일 수 있다",
        en: "The first returns the PATH value; the second may be null",
      },
      {
        ko: "앞은 null, 뒤는 PATH 값",
        en: "The first returns null; the second returns the PATH value",
      },
    ],
    answer: 2,
    explanation: {
      ko: "자바 문서에 따르면 getenv(String) 의 이름은 윈도우에서 보통 대소문자를 가리지 않지만, getenv() 가 돌려주는 Map 은 보통 모든 플랫폼에서 대소문자를 가린다. 윈도우 자체는 이름의 대소문자를 가리지 않으므로, 맵에서 꺼낼 때는 실제 이름(Path 등)을 맞춰야 한다.",
      en: "According to the Java documentation, names passed to getenv(String) are typically case-insensitive on Windows, but the Map returned by getenv() is typically case-sensitive on all platforms. Windows itself ignores name case, so when reading from the map you must match the actual name (such as Path).",
    },
  },
];
