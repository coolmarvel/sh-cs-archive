// "지난 시간으로 재는 timer" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MONOTONIC_TIMERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "[Timer] 에 OnUnitActiveSec=30min 한 줄만 적고 켰는데 한 시간이 지나도 돌지 않는다. 까닭은?",
      en: "A timer with the single line OnUnitActiveSec=30min was switched on, but after an hour nothing has run. Why?",
    },
    choices: [
      { ko: "30분은 너무 짧아 무시된다", en: "30 minutes is too short and is ignored" },
      { ko: "서버의 시간대가 UTC 라서다", en: "The server is on UTC" },
      {
        ko: "서비스가 시작한 적이 없어 잴 곳이 없다",
        en: "The service has never started, so there is nothing to measure from",
      },
      { ko: "Persistent=true 가 빠졌다", en: "Persistent=true is missing" },
    ],
    answer: 2,
    explanation: {
      ko: "OnUnitActiveSec= 은 서비스가 마지막으로 시작한 때부터 잰다. OnBootSec= 처럼 첫 시작을 맡을 줄을 함께 적어야 한다.",
      en: "OnUnitActiveSec= measures from the last start of the service. It needs a companion such as OnBootSec= that takes care of the first start.",
    },
  },
  {
    prompt: {
      ko: "일이 끝나고 나서 언제나 30분을 쉬게 하고 싶다. 일은 5분에서 50분까지 걸린다. 알맞은 설정은?",
      en: "After each run there should always be a rest of 30 minutes. A run takes anything from 5 to 50 minutes. Which setting fits?",
    },
    choices: [
      { ko: "OnUnitInactiveSec=30min", en: "OnUnitInactiveSec=30min" },
      { ko: "OnUnitActiveSec=30min", en: "OnUnitActiveSec=30min" },
      { ko: "OnCalendar=*:00/30", en: "OnCalendar=*:00/30" },
      { ko: "OnActiveSec=30min", en: "OnActiveSec=30min" },
    ],
    answer: 0,
    explanation: {
      ko: "끝난 때부터 재는 것은 OnUnitInactiveSec= 이다. 시작부터 재면 50분 걸린 날에는 쉬지 않고 바로 다시 시작한다.",
      en: "OnUnitInactiveSec= measures from the end. Measured from the start, a run of 50 minutes would be followed by the next one without any rest.",
    },
  },
  {
    prompt: {
      ko: "사흘 전에 부팅한 서버에서 OnBootSec=10min 인 timer 를 처음 켰다. 언제 도나?",
      en: "On a server that booted three days ago you switch on a timer with OnBootSec=10min for the first time. When does it run?",
    },
    choices: [
      { ko: "10분 뒤", en: "In ten minutes" },
      { ko: "바로 그 자리에서", en: "On the spot" },
      { ko: "다음에 부팅하고 10분 뒤에야", en: "Not until ten minutes after the next boot" },
      { ko: "돌지 않고 실패로 남는다", en: "Never; it ends up as failed" },
    ],
    answer: 1,
    explanation: {
      ko: "부팅에서 10분 뒤는 이미 지났다. OnBootSec= 은 지난 때라면 바로 울린다. 켠 때부터 10분을 재려면 OnActiveSec= 을 쓴다.",
      en: "Ten minutes after the boot is long past, and OnBootSec= fires at once in that case. To measure ten minutes from switching it on, use OnActiveSec=.",
    },
  },
  {
    prompt: {
      ko: "지금부터 5분 뒤에 명령 하나를 딱 한 번 돌리고, 터미널은 닫으려고 한다. 가장 간단한 방법은?",
      en: "You want to run one command exactly once, five minutes from now, and close the terminal. What is the simplest way?",
    },
    choices: [
      {
        ko: "timer 와 service 파일을 만들어 enable 한다",
        en: "Write a timer and a service file and enable them",
      },
      {
        ko: "crontab 에 5분 뒤의 시각을 적고 내일 지운다",
        en: "Put the time into a crontab and delete the line tomorrow",
      },
      { ko: "sleep 300 뒤에 명령을 이어 적는다", en: "Write the command after sleep 300" },
      {
        ko: "systemd-run --on-active=5min 뒤에 명령을 적는다",
        en: "Write the command after systemd-run --on-active=5min",
      },
    ],
    answer: 3,
    explanation: {
      ko: "systemd 가 쓰고 버릴 timer 와 서비스를 만들어 띄운다. 터미널과 상관없이 돌고, 출력은 저널에 남는다. sleep 은 터미널을 닫으면 함께 끝날 수 있다.",
      en: "systemd makes a timer and a service to be thrown away afterwards. The command runs without the terminal, and its output is kept in the journal. A sleep may die together with the terminal.",
    },
  },
];
