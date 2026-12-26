// "늦게 울리는 timer" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TIMER_ACCURACY_AND_DELAY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "OnCalendar=*-*-* 09:00 만 적은 timer 의 작업이 09:00:37 에 시작했다. 까닭은?",
      en: "A timer with nothing but OnCalendar=*-*-* 09:00 started its job at 09:00:37. Why?",
    },
    choices: [
      { ko: "서버의 시계가 37초 틀렸다", en: "The clock of the server is 37 seconds off" },
      { ko: "앞의 실행이 끝나지 않아 기다렸다", en: "It waited for the run before to end" },
      {
        ko: "정확도의 기본값이 1분이라 그 안의 한 자리에서 울렸다",
        en: "The default accuracy is one minute, and it fired at a spot within it",
      },
      {
        ko: "달력 식에 초를 적지 않아 아무 초에나 울렸다",
        en: "No seconds were given, so any second will do",
      },
    ],
    answer: 2,
    explanation: {
      ko: "systemd 는 정한 때부터 AccuracySec= 까지의 여유 안에서 여러 timer 가 함께 쓰는 자리를 골라 깨어난다. 초를 빼면 00초를 뜻하므로 식 때문은 아니다.",
      en: "Between the time set and AccuracySec= later, systemd wakes at a spot shared by its timers. Leaving out the seconds means second 00, so the expression is not the reason.",
    },
  },
  {
    prompt: {
      ko: "서버 50대가 0시마다 한 저장소로 백업을 보내 저장소가 멈칫한다. 알맞은 설정은?",
      en: "Every midnight 50 servers send backups to one storage, and it stalls. Which setting helps?",
    },
    choices: [
      { ko: "RandomizedDelaySec=30min", en: "RandomizedDelaySec=30min" },
      { ko: "AccuracySec=1us", en: "AccuracySec=1us" },
      { ko: "Persistent=true", en: "Persistent=true" },
      { ko: "OnCalendar=daily 를 두 번 적기", en: "Writing OnCalendar=daily twice" },
    ],
    answer: 0,
    explanation: {
      ko: "서버마다 0분에서 30분 사이의 시간을 뽑아 늦추므로 시작이 퍼진다. AccuracySec=1us 만 적으면 오히려 50대가 똑같이 정각에 몰린다.",
      en: "Each server draws a delay between 0 and 30 minutes, so the starts are spread out. AccuracySec=1us alone would make all 50 start exactly at midnight.",
    },
  },
  {
    prompt: {
      ko: "한 서버의 여러 timer 를 RandomizedDelaySec= 로 흩으려 한다. AccuracySec=1us 도 함께 적는 까닭은?",
      en: "You spread out several timers of one server with RandomizedDelaySec=. Why add AccuracySec=1us as well?",
    },
    choices: [
      { ko: "그래야 늦추는 시간이 길어진다", en: "It makes the delay longer" },
      { ko: "그래야 날마다 같은 때에 돈다", en: "It makes the job run at the same time every day" },
      { ko: "적지 않으면 식이 거절된다", en: "Without it the setting is refused" },
      {
        ko: "적지 않으면 흩어 놓은 때가 1분에 한 자리로 다시 모인다",
        en: "Without it the scattered times are gathered at one spot per minute again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "먼저 무작위로 늦추고, 그다음에 정확도의 여유 안에서 모은다. 여유가 1분이면 같은 1분에 든 때가 한 자리로 모인다.",
      en: "First the random delay is added, and then the times are gathered within the accuracy. With a minute to spare, times within the same minute end up at one spot.",
    },
  },
  {
    prompt: {
      ko: "OnCalendar=*:*:00/20 으로 20초마다 돌리려는데 1분에 한두 번만 돈다. 고치려면?",
      en: "A timer with OnCalendar=*:*:00/20 should run every 20 seconds but runs only once or twice a minute. What fixes it?",
    },
    choices: [
      { ko: "RandomizedDelaySec=20s 를 적는다", en: "Add RandomizedDelaySec=20s" },
      { ko: "AccuracySec=1s 를 적는다", en: "Add AccuracySec=1s" },
      { ko: "Persistent=true 를 적는다", en: "Add Persistent=true" },
      {
        ko: "timer 는 1분보다 자주 울릴 수 없다",
        en: "Nothing; a timer cannot fire more than once a minute",
      },
    ],
    answer: 1,
    explanation: {
      ko: "1분의 여유 안에서 한 자리에 모이는 바람에 여러 때가 한 번으로 합쳐졌다. 여유를 1초로 줄이면 때마다 돈다.",
      en: "With a minute to spare, several due times were merged at one spot. With an allowance of one second it runs at every due time.",
    },
  },
];
