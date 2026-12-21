// 다음 CPU 버스트 짐작하기: 지수 평균 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const BURST_PREDICTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "첫 예측이 8 이고 a 가 1/2 입니다. 실제 버스트가 4, 4 로 두 번 이어졌습니다. 그다음 버스트를 앞둔 예측은?",
      en: "The first guess is 8 and a is 1/2. The next two bursts are both 4. What is the guess for the burst after them?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
      { ko: "8", en: "8" },
    ],
    answer: 1,
    explanation: {
      ko: "첫 버스트 뒤의 예측은 0.5 * 4 + 0.5 * 8 = 6, 둘째 버스트 뒤는 0.5 * 4 + 0.5 * 6 = 5 다. 한 칸 오래될 때마다 무게가 반씩 줄어, 첫 예측 8 은 이제 1/4 만 남았다.",
      en: "After the first burst the guess is 0.5 * 4 + 0.5 * 8 = 6; after the second it is 0.5 * 4 + 0.5 * 6 = 5. Each step back halves the weight, so the first guess of 8 now counts for only 1/4.",
    },
  },
  {
    prompt: {
      ko: "지수 평균에서 a 를 1 로 두면 어떻게 되나?",
      en: "What happens in an exponential average when a is 1?",
    },
    choices: [
      { ko: "첫 예측을 끝까지 그대로 쓴다", en: "The first guess is used forever" },
      {
        ko: "지금까지 잰 버스트의 산술 평균을 쓴다",
        en: "The plain average of every burst measured so far is used",
      },
      {
        ko: "바로 전 버스트의 길이를 그대로 다음 예측으로 쓴다",
        en: "The length of the last burst becomes the next guess as is",
      },
      {
        ko: "지금까지 가장 길었던 버스트를 다음 예측으로 쓴다",
        en: "The longest burst so far becomes the next guess",
      },
    ],
    answer: 2,
    explanation: {
      ko: "다음 예측 = 1 * 이번 실제 + 0 * 이번 예측 이라 지난 역사는 사라진다. 첫 예측을 끝까지 쓰는 것은 a 가 0 일 때다. 산술 평균은 모든 버스트에 같은 무게를 주지만, 지수 평균은 오래된 버스트일수록 무게가 준다.",
      en: "next guess = 1 * this actual + 0 * this guess, so the past drops out. Using the first guess forever is what a = 0 does. A plain average gives every burst the same weight, while an exponential average gives older bursts less.",
    },
  },
  {
    prompt: {
      ko: "a 를 1/2 에서 1/8 로 바꾸면 예측은 어떻게 달라지나?",
      en: "How do the guesses change when a goes from 1/2 to 1/8?",
    },
    choices: [
      {
        ko: "한 번 튄 버스트에는 덜 흔들리지만, 버스트가 정말 길어져도 늦게 따라간다",
        en: "They are thrown less by one odd burst, but follow a real change in burst length slowly",
      },
      { ko: "바뀐 모습을 더 빨리 따라간다", en: "They follow a change faster" },
      { ko: "지난 버스트를 더 많이 저장해야 한다", en: "More past bursts have to be stored" },
      {
        ko: "어떤 버스트에서든 실제와 더 가깝다",
        en: "They are closer to the actual bursts in every case",
      },
    ],
    answer: 0,
    explanation: {
      ko: "a 가 작으면 새 값은 조금만 섞이고 지난 무게가 오래 남는다. 장면에서 13 이 세 번 와도 예측은 9.6 에 머물렀고, 버스트 일곱 개 뒤에도 첫 예측의 무게가 약 39% 남았다. 어느 쪽이 더 잘 맞는지는 버스트 모양에 달렸고, 저장하는 값은 어느 쪽이든 예측 하나뿐이다.",
      en: "A small a mixes in only a little of each new value, so old weight lingers. In the scene three 13s left the guess at 9.6, and after seven bursts the first guess still weighed about 39%. Which a fits better depends on the bursts, and either way only one value, the guess, is stored.",
    },
  },
  {
    prompt: {
      ko: "리눅스의 CFS 는 다음 CPU 버스트를 어떻게 다루나?",
      en: "How does Linux's CFS deal with the next CPU burst?",
    },
    choices: [
      {
        ko: "a 가 1/2 인 지수 평균으로 태스크마다 다음 버스트를 짐작한다",
        en: "It guesses each task's next burst with an exponential average at a = 1/2",
      },
      {
        ko: "사용자가 프로그램을 띄울 때 적은 시간 한도를 쓴다",
        en: "It uses the time limit the user gave when starting the program",
      },
      {
        ko: "다음 버스트의 길이 대신 지금까지 쓴 CPU 시간(vruntime)을 보고, 가장 덜 돈 태스크를 고른다",
        en: "Instead of the next burst's length, it looks at the CPU time used so far (vruntime) and runs the task that has run least",
      },
      {
        ko: "가장 짧은 작업을 먼저 돌리는 SJF 를 그대로 쓴다",
        en: "It runs plain SJF, shortest job first",
      },
    ],
    answer: 2,
    explanation: {
      ko: "커널 문서는 CFS 가 vruntime 이 가장 작은, 곧 지금까지 가장 덜 돈 태스크를 고른다고 적는다. 뒤를 이은 EEVDF 에서는 태스크가 sched_setattr() 로 원하는 시간 조각을 알릴 수 있다. 시간 한도는 UIC 강의 노트가 배치 작업에 쓴다고 적은 방법이다.",
      en: "The kernel documentation says CFS runs the task with the smallest vruntime, the one that has run least so far. Under EEVDF, which followed it, a task can state the time slice it wants with sched_setattr(). Time limits are what the UIC notes describe for batch jobs.",
    },
  },
];
