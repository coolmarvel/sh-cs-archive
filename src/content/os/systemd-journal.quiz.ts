// "저널" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_JOURNAL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "app 이 표준 오류에 오류를 알리는 글을 찍고 죽었다. 그런데 journalctl -u app -p err 에는 그 글이 없다. 까닭은?",
      en: "app printed an error text to standard error and died, but journalctl -u app -p err does not show it. Why?",
    },
    choices: [
      { ko: "표준 오류는 저널로 가지 않는다", en: "Standard error does not go to the journal" },
      { ko: "죽은 서비스의 로그는 지워진다", en: "The logs of a dead service are deleted" },
      {
        ko: "서비스가 그냥 찍은 줄은 중요도가 info 라서",
        en: "Lines a service simply prints have the priority info",
      },
      { ko: "-u 와 -p 는 함께 쓸 수 없다", en: "-u and -p cannot be combined" },
    ],
    answer: 2,
    explanation: {
      ko: "저널은 글의 뜻을 읽지 않는다. 줄머리에 <3> 같은 번호가 없으면 info 로 담는다. 원인을 찾을 때는 -p 를 빼고 본다.",
      en: "The journal does not interpret the text. Without a number such as <3> at the front, a line is stored as info. Leave out -p when you look for a cause.",
    },
  },
  {
    prompt: {
      ko: "journalctl -u app 이 보여 주는 것은?",
      en: "What does journalctl -u app show?",
    },
    choices: [
      { ko: "app 이 직접 쓴 줄만", en: "Only the lines written by app itself" },
      {
        ko: "app 이 쓴 줄과, systemd 가 app 에 대해 남긴 줄",
        en: "Lines written by app, and lines systemd wrote about app",
      },
      { ko: "systemd 가 쓴 모든 줄", en: "Every line written by systemd" },
      { ko: "사용자 app 이 로그인한 기록", en: "The logins of a user named app" },
    ],
    answer: 1,
    explanation: {
      ko: "시작함, 어떤 값으로 끝남, 다시 띄움 같은 줄은 systemd 가 쓴다. 이 줄들이 프로그램의 글 사이에 시간 순서로 함께 나와서 앞뒤를 맞춰 볼 수 있다.",
      en: "Lines such as started, ended with this value, or restarted are written by systemd. They appear in order of time among the program's own lines, so you can put the pieces together.",
    },
  },
  {
    prompt: {
      ko: "어젯밤 재부팅되기 전의 로그를 보려고 -b -1 을 붙였는데 그런 부팅이 없다고 한다. 가장 그럴듯한 까닭은?",
      en: "You add -b -1 to see the logs from before last night's reboot, but there is no such boot. What is the likely reason?",
    },
    choices: [
      {
        ko: "저널이 메모리에만 있어서 재부팅할 때 사라졌다",
        en: "The journal was only in memory and was lost in the reboot",
      },
      { ko: "-b 는 오늘 로그에만 쓸 수 있다", en: "-b works only for today's logs" },
      { ko: "재부팅하면 유닛 이름이 바뀐다", en: "Unit names change after a reboot" },
      { ko: "서비스가 로그를 남기지 않았다", en: "The services wrote no logs" },
    ],
    answer: 0,
    explanation: {
      ko: "저널이 /run/log/journal 에 있으면 메모리라 재부팅할 때 사라진다. /var/log/journal 에 두면 남는다. 어디에 둘지는 journald.conf 의 Storage= 가 정한다.",
      en: "A journal in /run/log/journal lives in memory and disappears with a reboot. In /var/log/journal it stays. Storage= in journald.conf decides which one is used.",
    },
  },
  {
    prompt: {
      ko: "새 서버 프로그램을 systemd 서비스로 돌린다. 로그를 남기는 가장 간단한 방법은?",
      en: "You run a new server program as a systemd service. What is the simplest way to keep its logs?",
    },
    choices: [
      {
        ko: "프로그램이 날마다 새 로그 파일을 만든다",
        en: "Let the program create a new log file every day",
      },
      {
        ko: "유닛 파일에 로그 파일을 꼭 적어야 한다",
        en: "A log file must be named in the unit file",
      },
      { ko: "로그인한 터미널에 찍는다", en: "Print to the terminal of whoever is logged in" },
      {
        ko: "표준 출력이나 표준 오류에 쓰기만 한다",
        en: "Just write to standard output or standard error",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서비스의 표준 출력과 표준 오류는 기본으로 저널에 이어져 있다. 시각과 유닛 이름은 저널이 붙이고, 오래된 것을 지우는 일도 저널이 한다.",
      en: "A service's standard output and error are connected to the journal by default. The journal adds the time and unit name, and it also removes old entries.",
    },
  },
];
