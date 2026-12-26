// "출력은 어디로 가나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_JOB_OUTPUT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "메일 프로그램이 없는 서버에 0 2 * * * /opt/app/report.sh 를 적었다. 작업이 오류 한 줄을 찍고 끝났다. 그 줄은 어디에 있나?",
      en: "A server has no mail program. Its table says 0 2 * * * /opt/app/report.sh. The job prints one error line and ends. Where is that line?",
    },
    choices: [
      { ko: "홈 디렉터리의 파일에 있다", en: "In a file in the home directory" },
      { ko: "저널에 그대로 적혀 있다", en: "In the journal, word for word" },
      {
        ko: "버려졌다. 버렸다는 사실만 저널에 남는다",
        en: "It was thrown away; the journal only says so",
      },
      { ko: "다음에 로그인하면 화면에 나온다", en: "It appears on the screen at the next login" },
    ],
    answer: 2,
    explanation: {
      ko: "cron 은 모은 출력을 메일로 보내려 한다. 보낼 프로그램이 없으면 버리고 No MTA installed, discarding output 이라고만 적는다. 남기려면 표에 갈 곳을 적어야 한다.",
      en: "cron tries to mail what it has collected. Without a mail program it discards the output and logs only: No MTA installed, discarding output. To keep it, the table has to say where it goes.",
    },
  },
  {
    prompt: {
      ko: "명령 뒤에 >> /var/log/app/report.log 를 붙였다. 보통 줄은 파일에 있는데 오류 줄은 없다. 까닭은?",
      en: "Somebody added >> /var/log/app/report.log to the command. The normal lines are in the file, the errors are not. Why?",
    },
    choices: [
      { ko: ">> 는 표준 출력만 옮긴다", en: ">> redirects standard output only" },
      { ko: "cron 이 오류 줄을 걸러 낸다", en: "cron filters out error lines" },
      { ko: ">> 대신 > 를 써야 오류가 남는다", en: "Errors are kept only with > instead of >>" },
      { ko: "오류는 root 의 파일에만 적힌다", en: "Errors are written only to a file of root" },
    ],
    answer: 0,
    explanation: {
      ko: "표준 오류는 다른 통로라서 그대로 cron 에게 간다. 뒤에 2>&1 을 붙이면 표준 출력이 가는 곳으로 함께 보낸다. > 와 >> 는 새로 쓰느냐 이어 적느냐의 차이다.",
      en: "Standard error is a separate channel and still goes to cron. Adding 2>&1 sends it where standard output goes. The difference between > and >> is only whether the file is started anew or appended to.",
    },
  },
  {
    prompt: {
      ko: "0 2 * * * /opt/app/report.sh >> /var/log/app/report.log 2>&1 라고 적었는데 /var/log/app 디렉터리가 없다. 무슨 일이 일어나나?",
      en: "The table says 0 2 * * * /opt/app/report.sh >> /var/log/app/report.log 2>&1, but the directory /var/log/app does not exist. What happens?",
    },
    choices: [
      { ko: "디렉터리를 만들고 적는다", en: "The directory is created and the file written" },
      { ko: "작업은 돌고 출력만 사라진다", en: "The job runs and only its output is lost" },
      { ko: "홈 디렉터리에 report.log 가 생긴다", en: "report.log appears in the home directory" },
      {
        ko: "셸이 파일을 열지 못해 작업을 띄우지 않는다",
        en: "The shell cannot open the file, so the job is not started",
      },
    ],
    answer: 3,
    explanation: {
      ko: "셸은 명령을 띄우기 전에 파일부터 연다. 열지 못하면 명령은 시작도 하지 않는다. 그런데도 cron 의 기록에는 CMD 줄이 남아 돈 것처럼 보인다.",
      en: "The shell opens the file before it starts the command. If that fails, the command never begins. cron's log still has its CMD line, so it looks as if the job had run.",
    },
  },
  {
    prompt: {
      ko: "journalctl -u cron 에 (app) CMD (/opt/app/report.sh) 줄이 있다. 알 수 있는 것은?",
      en: "journalctl -u cron has the line (app) CMD (/opt/app/report.sh). What does it tell you?",
    },
    choices: [
      { ko: "작업이 성공했다", en: "The job succeeded" },
      { ko: "cron 이 명령을 띄웠다", en: "cron started the command" },
      { ko: "작업이 아무것도 찍지 않았다", en: "The job printed nothing" },
      { ko: "작업이 지금도 돌고 있다", en: "The job is still running" },
    ],
    answer: 1,
    explanation: {
      ko: "기본 설정의 cron 은 시작한 것만 적는다. 성공했는지, 끝났는지는 이 줄로 알 수 없으므로 작업이 스스로 남겨야 한다.",
      en: "By default cron logs only the start of a job. Whether it ended or succeeded cannot be read from this line, so the job has to record it.",
    },
  },
];
