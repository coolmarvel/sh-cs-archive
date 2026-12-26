// "systemd timer 의 짝" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_TIMER_PAIR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "backup.timer 와 backup.service 를 만들었다. 날마다 새벽 2시에 돌게 하려면?",
      en: "You have written backup.timer and backup.service. What makes the job run every night at two?",
    },
    choices: [
      { ko: "systemctl enable --now backup.service", en: "systemctl enable --now backup.service" },
      { ko: "systemctl enable --now backup.timer", en: "systemctl enable --now backup.timer" },
      {
        ko: "backup.service 에 [Install] 을 더해 enable 한다",
        en: "Adding [Install] to backup.service and enabling it",
      },
      { ko: "파일만 두면 저절로 켜진다", en: "Nothing; the files are enough" },
    ],
    answer: 1,
    explanation: {
      ko: "때를 지키는 것은 timer 다. 서비스를 시작하면 지금 한 번 돌 뿐 예약과는 상관이 없다. list-timers 에 보이면 제대로 켜진 것이다.",
      en: "It is the timer that keeps the time. Starting the service runs it once, right now, and schedules nothing. If list-timers shows the timer, it is on.",
    },
  },
  {
    prompt: {
      ko: "5분마다 울리는 timer 가 부른 서비스가 7분째 돌고 있다. 5분의 때에 무슨 일이 있었나?",
      en: "A timer fires every 5 minutes. The service it started has been running for 7. What happened at minute 5?",
    },
    choices: [
      { ko: "둘째가 함께 돌기 시작했다", en: "A second one started alongside it" },
      { ko: "돌던 것을 끝내고 다시 시작했다", en: "The running one was stopped and restarted" },
      {
        ko: "아무것도 띄우지 않았다. 끝나면 바로 다시 시작한다",
        en: "Nothing was started; it runs again as soon as it ends",
      },
      { ko: "timer 가 실패로 끝났다", en: "The timer failed" },
    ],
    answer: 2,
    explanation: {
      ko: "이미 돌고 있는 서비스는 그대로 둔다. 서비스가 끝나면 다음 때를 셈하는데, 5분의 때가 이미 지났으므로 곧바로 다시 시작한다.",
      en: "A service that is already running is left alone. When it ends, the next time is worked out. Minute 5 has already passed, so it starts again at once.",
    },
  },
  {
    prompt: {
      ko: "그 서비스가 14분부터 21분까지 도는 사이 15분과 20분이 지나갔다. 21분부터 몇 번 도나?",
      en: "While that service ran from minute 14 to 21, the times at 15 and 20 went by. How many runs follow at minute 21?",
    },
    choices: [
      { ko: "한 번. 지나간 때는 하나로 합쳐진다", en: "One; the times that went by are merged" },
      { ko: "두 번 잇달아", en: "Two in a row" },
      { ko: "두 번 한꺼번에", en: "Two at once" },
      { ko: "돌지 않고 25분을 기다린다", en: "None; it waits for minute 25" },
    ],
    answer: 0,
    explanation: {
      ko: "timer 는 놓친 때를 세어 두지 않는다. 마지막으로 띄운 때 다음의 때가 지났는지만 본다. 그래서 몇 번이 지나갔든 한 번만 돈다.",
      en: "The timer does not keep count of missed times. It only checks whether the first time after its last start has passed. However many went by, there is one run.",
    },
  },
  {
    prompt: {
      ko: "터미널에서는 되던 백업이 새벽에만 실패한다. 낮에 똑같은 조건으로 시험해 보려면?",
      en: "A backup works in the terminal but fails at night. How can you try it during the day under the same conditions?",
    },
    choices: [
      { ko: "run.sh 를 sudo 로 친다", en: "Run run.sh with sudo" },
      { ko: "timer 를 껐다 켠다", en: "Switch the timer off and on" },
      { ko: "서버를 다시 부팅한다", en: "Reboot the server" },
      { ko: "systemctl start backup.service", en: "systemctl start backup.service" },
    ],
    answer: 3,
    explanation: {
      ko: "timer 도 같은 서비스를 시작시킬 뿐이다. 손으로 시작해도 유닛에 적은 사용자와 환경 그대로 돌고, 출력도 저널로 간다.",
      en: "All the timer does is start the same service. Started by hand, it runs with the user and the environment given in the unit, and its output goes to the journal, just as at night.",
    },
  },
];
