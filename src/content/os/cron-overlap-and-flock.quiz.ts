// "겹쳐 도는 작업과 flock" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_OVERLAP_AND_FLOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "*/5 로 적은 작업이 오늘따라 8분째 돌고 있다. 다음 5분이 되면 cron 은 어떻게 하나?",
      en: "A job scheduled with */5 has been running for eight minutes today. What does cron do at the next five-minute mark?",
    },
    choices: [
      { ko: "앞의 실행이 끝날 때까지 기다린다", en: "It waits for the running job to end" },
      { ko: "하나를 더 띄운다", en: "It starts another one" },
      { ko: "앞의 실행을 끝내고 새로 띄운다", en: "It ends the running job and starts a new one" },
      { ko: "이번 차례를 건너뛰고 기록한다", en: "It skips this turn and logs it" },
    ],
    answer: 1,
    explanation: {
      ko: "cron 은 때가 맞은 줄을 띄울 뿐 앞의 실행은 살피지 않는다. 하나만 돌게 하려면 flock 같은 자물쇠를 작업 쪽에 둔다.",
      en: "cron starts every line whose time has come and does not check earlier runs. If only one may run, the job needs a lock such as flock.",
    },
  },
  {
    prompt: {
      ko: "flock -n app.lock report.sh 로 적었다. 자물쇠가 잠겨 있을 때 뜬 실행은 어떻게 되나?",
      en: "The command is flock -n app.lock report.sh. What happens to a run that finds the lock taken?",
    },
    choices: [
      {
        ko: "report.sh 를 띄우지 않고 종료 값 1 로 끝난다",
        en: "It ends with exit status 1 without starting report.sh",
      },
      { ko: "자물쇠가 풀릴 때까지 기다린다", en: "It waits until the lock is free" },
      { ko: "잠금 파일을 지우고 새로 잠근다", en: "It deletes the lock file and locks a new one" },
      { ko: "자물쇠 없이 report.sh 를 띄운다", en: "It starts report.sh without a lock" },
    ],
    answer: 0,
    explanation: {
      ko: "-n 은 기다리지 않겠다는 뜻이다. 이번 차례는 건너뛴 셈이 된다. -n 이 없으면 풀릴 때까지 기다린다.",
      en: "-n means do not wait. This turn is simply skipped. Without -n the run would wait for the lock.",
    },
  },
  {
    prompt: {
      ko: "flock 으로 감싼 작업이 SIGKILL 로 갑자기 죽었고, 남은 프로세스는 없다. 잠금 파일은 디스크에 그대로 있다. 다음 실행은?",
      en: "A job wrapped in flock was killed with SIGKILL and left no process behind. The lock file is still on the disk. What about the next run?",
    },
    choices: [
      {
        ko: "파일이 남아 있으니 계속 막힌다",
        en: "It is blocked, because the file is still there",
      },
      { ko: "사람이 파일을 지울 때까지 기다린다", en: "It waits until somebody deletes the file" },
      { ko: "오류를 내고 끝난다", en: "It ends with an error" },
      { ko: "자물쇠를 잡고 제대로 돈다", en: "It takes the lock and runs normally" },
    ],
    answer: 3,
    explanation: {
      ko: "자물쇠는 파일이 있느냐가 아니라 열린 파일에 걸린다. 프로세스가 죽으면 운영체제가 파일을 닫으면서 자물쇠도 푼다. 남은 파일은 다음 실행이 그대로 다시 쓴다.",
      en: "The lock belongs to the open file, not to the existence of the file. When the process dies, the operating system closes the file and the lock is gone. The next run simply uses the same file again.",
    },
  },
  {
    prompt: {
      ko: "늘 7분이 걸리는 작업을 5분마다, -n 없이 flock 으로 감싸 돌린다. 몇 시간 뒤의 모습은?",
      en: "A job that always takes seven minutes is started every five, wrapped in flock without -n. What does it look like after some hours?",
    },
    choices: [
      { ko: "하나만 돌고 기다리는 것은 없다", en: "One run is going on and nothing is waiting" },
      { ko: "둘이 늘 함께 돈다", en: "Two runs are always going on together" },
      {
        ko: "하나만 돌고 기다리는 프로세스가 계속 늘어난다",
        en: "One run is going on, and more and more processes are waiting",
      },
      { ko: "cron 이 작업을 끄고 더는 띄우지 않는다", en: "cron has switched the job off" },
    ],
    answer: 2,
    explanation: {
      ko: "한 번에 2분씩 밀리므로 기다리는 줄이 끝없이 길어진다. 간격보다 오래 걸릴 수 있는 작업은 -n 이나 -w 를 쓰거나 간격을 늘린다.",
      en: "Each run adds two minutes of delay, so the queue never stops growing. For a job that can take longer than its interval, use -n or -w, or make the interval longer.",
    },
  },
];
