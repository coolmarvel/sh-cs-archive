import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_ACCOUNTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "탐색기에서 Z: 로 연결한 공유 폴더를 LocalSystem 으로 도는 서비스가 읽게 하려면?",
      en: "A service that runs as LocalSystem has to read a share that you connected as Z: in Explorer. What helps?",
    },
    choices: [
      { ko: "로그아웃하지 않고 계속 로그인해 둔다", en: "Stay logged on all the time" },
      {
        ko: "설정에 \\\\nas\\data 처럼 공유 폴더의 이름을 적는다",
        en: "Write the name of the share, such as \\\\nas\\data, in its settings",
      },
      { ko: "Z: 대신 Y: 로 연결한다", en: "Connect it as Y: instead of Z:" },
      { ko: "서비스를 다시 시작한다", en: "Restart the service" },
    ],
    answer: 1,
    explanation: {
      ko: "연결한 네트워크 드라이브의 문자는 로그온 세션마다 따로다. 공유 폴더의 이름은 표를 거치지 않는다. 그다음 공유 폴더가 그 계정을 허락하면 된다.",
      en: "The letter of a connected network drive belongs to one logon session. The name of the share needs no letter. Then the share has to allow the account.",
    },
  },
  {
    prompt: {
      ko: "NetworkService 로 도는 서비스가 다른 서버에 접속했다. 서버에는 누구로 보일까?",
      en: "A service that runs as NetworkService connects to another server. Who does the server see?",
    },
    choices: [
      { ko: "지금 로그인한 사람", en: "The person who is logged on" },
      { ko: "그 서버의 관리자", en: "The administrator of that server" },
      { ko: "서비스가 도는 컴퓨터의 계정", en: "The account of the computer the service runs on" },
      { ko: "이름 없는 손님", en: "A visitor without a name" },
    ],
    answer: 2,
    explanation: {
      ko: "LocalSystem 과 NetworkService 는 컴퓨터의 계정으로 나간다. 이름 없이 나가는 것은 LocalService 다.",
      en: "LocalSystem and NetworkService go out as the computer. LocalService is the one without a name.",
    },
  },
  {
    prompt: {
      ko: "사용자 계정으로 도는 서비스가 있다. 그 계정의 비밀번호를 바꾸면 언제 탈이 날까?",
      en: "A service runs as a user account. You change the password of that account. When does it break?",
    },
    choices: [
      { ko: "바꾸는 순간 서비스가 멈춘다", en: "The service stops at that moment" },
      {
        ko: "탈이 나지 않는다. SCM 이 새 비밀번호를 안다",
        en: "Never. The SCM knows the new password",
      },
      { ko: "그 사람이 로그아웃할 때", en: "When that user logs off" },
      { ko: "서비스를 다음에 시작할 때", en: "At the next start of the service" },
    ],
    answer: 3,
    explanation: {
      ko: "SCM 은 띄울 때마다 적어 둔 비밀번호로 로그온한다. 옛 비밀번호가 남아 있으면 1069 로 실패한다.",
      en: "The SCM logs on with the stored password for every start. If the old one is still stored, the start fails with 1069.",
    },
  },
  {
    prompt: {
      ko: "새 서비스는 이 컴퓨터의 폴더 하나만 읽고 네트워크는 쓰지 않는다. 먼저 생각해 볼 계정은?",
      en: "A new service reads one folder on this computer and does not use the network. Which account comes first?",
    },
    choices: [
      { ko: "LocalService", en: "LocalService" },
      { ko: "LocalSystem", en: "LocalSystem" },
      { ko: "관리자 계정", en: "An administrator account" },
      { ko: "내 계정", en: "My own account" },
    ],
    answer: 0,
    explanation: {
      ko: "권한은 작은 것부터 준다. LocalService 에 그 폴더를 읽을 권한만 더해 주면 된다.",
      en: "Start with few rights. LocalService only needs permission to read that folder.",
    },
  },
];
