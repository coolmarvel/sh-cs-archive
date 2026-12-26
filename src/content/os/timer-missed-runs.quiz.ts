// "놓친 실행과 Persistent=" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TIMER_MISSED_RUNS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "날마다 3시에 울리는 Persistent=true timer 가 있다. 서버가 사흘 꺼졌다가 아침 8시에 켜지면?",
      en: "A timer with Persistent=true fires every day at three. The server is off for three days and comes back at eight in the morning. What happens?",
    },
    choices: [
      { ko: "세 번 잇달아 돈다", en: "It runs three times in a row" },
      {
        ko: "8시에 한 번 돌고, 다음은 이튿날 3시다",
        en: "It runs once at eight, and next at three the following day",
      },
      {
        ko: "돌지 않고 이튿날 3시를 기다린다",
        en: "It does not run and waits for three the following day",
      },
      { ko: "이튿날 3시에 네 번 돈다", en: "It runs four times at three the following day" },
    ],
    answer: 1,
    explanation: {
      ko: "디스크에 남은 마지막 때의 다음 때가 이미 지났으므로 바로 띄운다. 다음 때 하나만 보기 때문에 몇 번을 놓쳤든 한 번이다.",
      en: "The next time after the saved last start has already passed, so it starts at once. Only one next time is looked at, so there is one run however many were missed.",
    },
  },
  {
    prompt: {
      ko: "OnCalendar=*-*-* 03:00 한 줄만 적은 timer 가 걸린 노트북이 밤새 잠들어 있었다. 새벽 3시의 실행은?",
      en: "A laptop has a timer with the single line OnCalendar=*-*-* 03:00. It sleeps through the night. What about the run at three?",
    },
    choices: [
      { ko: "노트북을 저절로 깨워 제때 돈다", en: "The laptop is woken up and it runs on time" },
      {
        ko: "사라진다. 다음 날 3시에 돈다",
        en: "It is lost; the next one is at three the following day",
      },
      { ko: "timer 가 실패 상태가 된다", en: "The timer goes into the failed state" },
      { ko: "깨어나면 바로 한 번 돈다", en: "It runs once as soon as the laptop wakes" },
    ],
    answer: 3,
    explanation: {
      ko: "잠든 동안에도 메모리는 그대로라, timer 는 깨어나서 기다리던 때가 지난 것을 안다. 꺼졌을 때와 달리 Persistent= 가 없어도 된다.",
      en: "Memory is kept during sleep, so on waking the timer knows that its time has passed. Unlike after a power-off, Persistent= is not needed.",
    },
  },
  {
    prompt: {
      ko: "Persistent=true 가 가장 어울리지 않는 작업은?",
      en: "Which job suits Persistent=true the least?",
    },
    choices: [
      { ko: "아침 9시 회의를 알리는 메시지", en: "A message announcing the meeting at nine" },
      { ko: "날마다 하는 백업", en: "A daily backup" },
      { ko: "인증서 갱신", en: "Renewing a certificate" },
      { ko: "한 달 지난 로그 지우기", en: "Deleting logs older than a month" },
    ],
    answer: 0,
    explanation: {
      ko: "따라잡은 실행은 서버가 켜진 때 돈다. 오후에 켜진 서버가 9시 회의를 알리면 뜻이 없다. 나머지는 늦더라도 하는 편이 낫다.",
      en: "A run that catches up starts when the server comes back. Announcing the nine o'clock meeting in the afternoon is pointless. The others are better late than never.",
    },
  },
  {
    prompt: {
      ko: "요즘 systemd 에서 enable 해 둔 timer 를 2시에 멈췄다가 5시에 다시 켰다. 3시에 돌 작업은?",
      en: "On a current systemd you stop an enabled timer at two and start it again at five. What about its job, due at three?",
    },
    choices: [
      {
        ko: "Persistent=true 일 때만 5시에 돈다",
        en: "It runs at five, but only with Persistent=true",
      },
      { ko: "멈춘 timer 는 다시 켤 수 없다", en: "A stopped timer cannot be started again" },
      {
        ko: "Persistent= 와 상관없이 5시에 바로 한 번 돈다",
        en: "It runs once at five, with or without Persistent=",
      },
      { ko: "언제나 다음 날 3시를 기다린다", en: "It always waits for three the next day" },
    ],
    answer: 2,
    explanation: {
      ko: "enable 해 둔 timer 는 멈춰 있어도 메모리에 남아 마지막으로 띄운 때를 안다. 그다음 때인 3시가 지났으므로 바로 띄운다. 그래서 켜기 전에 지금 돌아도 되는지 본다.",
      en: "An enabled timer stays in memory while it is stopped and still knows its last start. Three o'clock, the next time after it, has passed, so it starts the job at once. That is why you check first whether the job may run now.",
    },
  },
];
