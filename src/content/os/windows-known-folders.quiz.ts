import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_KNOWN_FOLDERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "바탕 화면에 저장하는 스크립트에 %USERPROFILE%\\Desktop 이라고 적었다. 언제 틀리나?",
      en: "A script that saves to the desktop uses %USERPROFILE%\\Desktop. When is that wrong?",
    },
    choices: [
      { ko: "사용자 폴더가 D: 드라이브에 있을 때", en: "When the user's folder is on drive D:" },
      {
        ko: "바탕 화면을 다른 곳으로 옮겼을 때",
        en: "When the desktop has been moved somewhere else",
      },
      { ko: "관리자로 로그인했을 때", en: "When you are signed in as an administrator" },
      { ko: "틀리는 때가 없다", en: "Never" },
    ],
    answer: 1,
    explanation: {
      ko: "변수는 사용자 폴더만 알려 준다. 뒤의 Desktop 은 적어 둔 것이라, D: 로 옮기거나 OneDrive 백업을 켜면 옛 자리를 가리킨다.",
      en: "The variable only answers for the user's folder. The Desktop after it is written down, so once the desktop moves to D: or into OneDrive it points at the old place.",
    },
  },
  {
    prompt: {
      ko: "다시 만들 수 있는 2GB 짜리 캐시는 어디에 두나?",
      en: "Where does a 2 GB cache that can be rebuilt belong?",
    },
    choices: [
      { ko: "AppData\\Roaming", en: "AppData\\Roaming" },
      { ko: "C:\\Program Files", en: "C:\\Program Files" },
      { ko: "AppData\\Local", en: "AppData\\Local" },
      { ko: "사용자 폴더의 맨 위", en: "The top of the user's folder" },
    ],
    answer: 2,
    explanation: {
      ko: "Local 은 이 컴퓨터에만 남는다. Roaming 에 두면 로밍 프로필을 쓰는 곳에서 로그인할 때 서버를 오가야 한다.",
      en: "Local stays on this computer. In Roaming, where roaming profiles are used, the cache would travel to the server and back.",
    },
  },
  {
    prompt: {
      ko: "옛 32비트 프로그램이 C:\\Program Files (x86) 안의 제 폴더에 설정을 저장했다고 한다. 탐색기로 보니 파일이 없다. 어디를 보나?",
      en: "An old 32-bit program says it saved its settings in its folder under C:\\Program Files (x86). File Explorer shows no such file. Where do you look?",
    },
    choices: [
      { ko: "AppData\\Local\\VirtualStore", en: "AppData\\Local\\VirtualStore" },
      { ko: "C:\\ProgramData", en: "C:\\ProgramData" },
      { ko: "휴지통", en: "The Recycle Bin" },
      { ko: "C:\\Windows\\System32", en: "C:\\Windows\\System32" },
    ],
    answer: 0,
    explanation: {
      ko: "필요한 권한을 선언하지 않은 옛 32비트 프로그램이 보호된 폴더에 쓰면, 윈도우가 오류를 내는 대신 사용자마다 따로 있는 VirtualStore 에 적는다.",
      en: "When an old 32-bit program that does not declare the rights it needs writes into a protected folder, Windows writes to the user's own VirtualStore instead of reporting an error.",
    },
  },
  {
    prompt: {
      ko: "한 사용자가 C:\\ProgramData 에 만든 파일을 다른 보통 사용자가 열었다. 기본 권한이라면?",
      en: "One user created a file in C:\\ProgramData, and another ordinary user opens it. With the default permissions?",
    },
    choices: [
      { ko: "보이지도 않는다", en: "It is not even visible" },
      { ko: "읽고 고칠 수 있다", en: "It can be read and changed" },
      { ko: "지울 수만 있다", en: "It can only be deleted" },
      { ko: "읽을 수는 있지만 고치지 못한다", en: "It can be read but not changed" },
    ],
    answer: 3,
    explanation: {
      ko: "만든 사람과 관리자만 고칠 수 있다. 모두가 고쳐야 하는 파일이라면 설치할 때 권한을 따로 준다.",
      en: "Only its creator and administrators can change it. If everybody has to change a file, the installer sets its permissions.",
    },
  },
];
