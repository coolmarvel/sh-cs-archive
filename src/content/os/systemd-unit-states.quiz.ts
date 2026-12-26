// "유닛의 상태" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_UNIT_STATES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "systemctl status 에 activating (auto-restart) 가 보인다. 지금 무슨 일이 일어나고 있나?",
      en: "systemctl status shows activating (auto-restart). What is going on?",
    },
    choices: [
      {
        ko: "서비스가 죽었고, 다시 띄우기 전에 쉬고 있다",
        en: "The service died and is resting before the next start",
      },
      {
        ko: "처음 시작하는 중이고 아무 문제가 없다",
        en: "It is starting for the first time without trouble",
      },
      { ko: "컴퓨터가 곧 다시 켜진다", en: "The machine is about to reboot" },
      { ko: "실패해서 더는 시작하지 않는다", en: "It has failed and will not start again" },
    ],
    answer: 0,
    explanation: {
      ko: "auto-restart 는 Restart= 에 따라 다시 띄우기 전에 쉬는 상태다. ACTIVE 로는 activating 이라 실패한 유닛 목록에 잘 보이지 않는다. 죽는 까닭은 로그에서 찾는다.",
      en: "auto-restart is the rest before a restart asked for by Restart=. On the ACTIVE level it is activating, so it hardly shows up in the list of failed units. Look in the log for why it dies.",
    },
  },
  {
    prompt: {
      ko: "Type=oneshot 인 backup.service 가 일을 잘 마쳤다. RemainAfterExit= 는 적지 않았다. 상태는?",
      en: "backup.service is Type=oneshot, has no RemainAfterExit=, and finished its job well. What is its state?",
    },
    choices: [
      { ko: "active (running)", en: "active (running)" },
      { ko: "failed", en: "failed" },
      { ko: "inactive (dead)", en: "inactive (dead)" },
      { ko: "active (exited)", en: "active (exited)" },
    ],
    answer: 2,
    explanation: {
      ko: "한 번 하고 끝나는 서비스는 일하는 동안 activating 이고, 끝나면 active 를 거치지 않고 inactive 로 간다. active (exited) 로 남는 것은 RemainAfterExit=yes 를 적었을 때다.",
      en: "A one-time service is activating while it works and goes to inactive when done, without ever being active. It stays active (exited) only with RemainAfterExit=yes.",
    },
  },
  {
    prompt: {
      ko: "failed 와 inactive 는 무엇이 다른가?",
      en: "What is the difference between failed and inactive?",
    },
    choices: [
      { ko: "failed 는 프로세스가 아직 돌고 있다", en: "In failed, the process is still running" },
      {
        ko: "둘 다 멈췄지만 failed 는 실패했다는 표시와 까닭이 남는다",
        en: "Both are stopped, but failed keeps the mark and the reason",
      },
      {
        ko: "failed 인 서비스는 다시 시작할 수 없다",
        en: "A failed service can never be started again",
      },
      { ko: "이름만 다르고 같은 상태다", en: "They are two names for the same state" },
    ],
    answer: 1,
    explanation: {
      ko: "failed 도 멈춘 상태다. 왜 실패했는지가 Result 로 남고, reset-failed 를 하거나 다시 시작하면 지워진다.",
      en: "failed is a stopped state too. The reason is kept as Result and is cleared by reset-failed or by starting the service again.",
    },
  },
  {
    prompt: {
      ko: "배포 스크립트에서 app.service 가 떠 있는지 확인하려고 한다. 가장 알맞은 방법은?",
      en: "A deployment script has to check whether app.service is up. What is the best way?",
    },
    choices: [
      {
        ko: "systemctl status 출력에서 running 이라는 글자를 찾는다",
        en: "Search the output of systemctl status for the word running",
      },
      { ko: "프로세스 목록에서 server 라는 이름을 센다", en: "Count the processes named server" },
      { ko: "유닛 파일이 있는지 본다", en: "Check that the unit file exists" },
      {
        ko: "systemctl is-active 의 종료 값을 본다",
        en: "Look at the exit value of systemctl is-active",
      },
    ],
    answer: 3,
    explanation: {
      ko: "status 는 사람이 읽으라고 만든 출력이다. is-active 는 떠 있으면 종료 값 0 을 돌려주므로 스크립트가 그대로 갈라질 수 있다.",
      en: "status is made for people to read. is-active returns the exit value 0 when the unit is active, so a script can branch on it directly.",
    },
  },
];
