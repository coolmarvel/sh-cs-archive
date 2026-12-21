// 리눅스 CFS, EEVDF 와 nice 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_CFS_AND_NICE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스에서 CPU 하나에 바쁜 루프 둘을 nice 0 과 nice 5 로 올렸다. 두 루프가 나눠 갖는 CPU 몫은 대략?",
      en: "On Linux, two busy loops share one CPU at nice 0 and nice 5. Roughly how do they split the CPU?",
    },
    choices: [
      { ko: "50% 와 50%: nice 는 순서만 바꾼다", en: "50% and 50%: nice only changes the order" },
      { ko: "95% 와 5%", en: "95% and 5%" },
      { ko: "75% 와 25%", en: "75% and 25%" },
      {
        ko: "nice 5 쪽은 nice 0 쪽이 끝날 때까지 전혀 돌지 않는다",
        en: "The nice 5 loop does not run at all until the nice 0 loop ends",
      },
    ],
    answer: 2,
    explanation: {
      ko: "커널 무게 표에서 nice 0 은 1024, nice 5 는 335 다. 1024 / (1024 + 335) 는 약 75.3% 다. 실험에서는 세 번 모두 75.3 ~ 75.4% 대 24.6 ~ 24.7% 가 나왔다. 한쪽이 거의 돌지 못하는 것은 실시간 정책이 보통 정책과 다툴 때의 일이다(다음 레슨).",
      en: "In the kernel weight table nice 0 is 1024 and nice 5 is 335; 1024 / (1024 + 335) is about 75.3%. The experiment measured 75.3 to 75.4% against 24.6 to 24.7% in all three runs. Barely running at all is what happens when a real-time policy competes with a normal one (next lesson).",
    },
  },
  {
    prompt: {
      ko: "nice 5(무게 335) 태스크가 3 ms 를 돌았다. 이 태스크의 vruntime 은 얼마나 느나?",
      en: "A nice 5 task (weight 335) runs for 3 ms. How much does its vruntime grow?",
    },
    choices: [
      { ko: "약 9.2 ms", en: "About 9.2 ms" },
      { ko: "3 ms", en: "3 ms" },
      { ko: "약 1 ms", en: "About 1 ms" },
      { ko: "늘지 않는다", en: "It does not grow" },
    ],
    answer: 0,
    explanation: {
      ko: "vruntime 은 돈 시간 x 1024 / 무게만큼 는다. 3 x 1024 / 335 는 약 9.2 다. 무게가 작을수록 빨리 늘어 덜 돌게 된다. 3 ms 가 그대로 느는 것은 무게 1024 인 nice 0 태스크다.",
      en: "vruntime grows by run time x 1024 / weight, and 3 x 1024 / 335 is about 9.2. The smaller the weight, the faster it grows, so the task runs less. Growing by exactly 3 ms is what a nice 0 task with weight 1024 does.",
    },
  },
  {
    prompt: {
      ko: "CPU 하나를 cpu.weight 가 같은 컨테이너 둘이 나눈다. X 에는 바쁜 루프 하나, Y 에는 넷이 돈다. X 의 루프가 받는 몫은?",
      en: "Two containers with the same cpu.weight share one CPU. X runs one busy loop and Y runs four. What share does X's loop get?",
    },
    choices: [
      { ko: "20%", en: "20%" },
      { ko: "80%", en: "80%" },
      { ko: "12.5%", en: "12.5%" },
      { ko: "50%", en: "50%" },
    ],
    answer: 3,
    explanation: {
      ko: "그룹 스케줄링은 그룹끼리 먼저 나눈다. 무게가 같으니 X 와 Y 가 반씩 받고, X 의 루프 하나가 50% 를, Y 의 넷이 12.5% 씩을 받는다. 실험에서도 49.6 ~ 49.8% 와 12.5 ~ 12.7% 였다. 20% 씩은 그룹이 없을 때다.",
      en: "Group scheduling splits between groups first. With equal weights X and Y get half each, so X's single loop gets 50% and each of Y's four gets 12.5%. The experiment measured 49.6 to 49.8% and 12.5 to 12.7%. 20% each is what happens without groups.",
    },
  },
  {
    prompt: {
      ko: "CAP_SYS_NICE 능력도 넉넉한 RLIMIT_NICE 도 없는 사용자가 nice -n -5 로 프로그램을 띄웠다. 무슨 일이 생기나?",
      en: "A user with neither CAP_SYS_NICE nor a generous RLIMIT_NICE starts a program with nice -n -5. What happens?",
    },
    choices: [
      { ko: "nice -5 로 실행된다", en: "It runs at nice -5" },
      {
        ko: "nice 를 내리지 못해 Permission denied 를 알린다",
        en: "Lowering nice fails with Permission denied",
      },
      { ko: "nice 19 로 실행된다", en: "It runs at nice 19" },
      {
        ko: "커널이 실시간 정책으로 바꿔 실행한다",
        en: "The kernel switches it to a real-time policy",
      },
    ],
    answer: 1,
    explanation: {
      ko: "nice 를 내려 남보다 앞서려면 CAP_SYS_NICE 나 그만큼을 허락하는 RLIMIT_NICE 가 있어야 한다(setpriority(2)). 이 글의 실험에서는 Permission denied 를 알리고 nice 0 으로 실행했다. nice 를 올리는 양보는 누구나 할 수 있다.",
      en: "Lowering nice to get ahead of others takes CAP_SYS_NICE or an RLIMIT_NICE that allows it (setpriority(2)). In this lesson's experiment the command reported Permission denied and ran at nice 0. Raising nice, stepping back, is allowed for anyone.",
    },
  },
];
